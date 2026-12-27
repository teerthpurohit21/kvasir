#!/usr/bin/env python3
"""Turns a video into pictures an AI can read: contact sheets with the true time above every tile.

    python3 snapshots.py <video> [--from 1.0] [--to 3.75] [--out DIR]

Times are seconds (3.75) or a clock (1:02:03.5), always counted from the start of the video. The same time in --from
and --to gives that one picture, large. Needs ffmpeg and ffprobe. Sends nothing anywhere.
"""
import argparse
import json
import math
import shlex
import shutil
import subprocess
import sys
import tempfile
from bisect import bisect_right
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

PER_SHEET = 24
MAX_TILES = 4 * PER_SHEET
SHEET_SIDE = 1920  # image models shrink anything much larger
STRIP = 28  # the time stands above the picture, so that it hides nothing
MIN_CELL = 160  # room for the time
TIMEOUT = 300


def stop(message):
    sys.exit(f"snapshots: {message}")


def run(command, stdin=None):
    try:
        return subprocess.run(command, input=stdin, stdin=None if stdin else subprocess.DEVNULL,
                              capture_output=True, timeout=TIMEOUT)
    except subprocess.TimeoutExpired:
        stop(f"{command[0]} took longer than {TIMEOUT} seconds. Try a shorter part with --from and --to.")


def probe(video, *wanted):
    result = run(["ffprobe", "-v", "error", *wanted, "-of", "json", str(video)])
    return json.loads(result.stdout) if result.returncode == 0 else {}


def seconds(text):
    return sum(float(part) * 60 ** place for place, part in enumerate(reversed(text.split(":"))))


def clock(time):
    ms = round(time * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02}.{ms % 1000:03}"


def inspect(video):
    info = probe(video, "-show_format", "-show_streams")
    form = info.get("format", {})
    kind = form.get("format_name", "")
    streams = info.get("streams", [])
    picture = next((s for s in streams
                    if s.get("codec_type") == "video" and not s["disposition"]["attached_pic"]), None)
    # ffprobe also opens photos and plain text files, as a "video" of one frame.
    if not picture or kind in ("tty", "image2") or kind.endswith("_pipe"):
        stop(f"{video.name} is not a video that ffmpeg can read.")

    # The real time of every frame. A screen recording often has frames only when something changes.
    packets = probe(video, "-select_streams", str(picture["index"]), "-show_entries", "packet=pts_time,dts_time,flags")
    start = float(form.get("start_time", 0))
    stamps = [p.get("pts_time", p.get("dts_time")) for p in packets.get("packets", []) if "D" not in p["flags"]]
    times = sorted({float(t) - start for t in stamps if t is not None})
    if not times:
        stop(f"{video.name} has no frame times. Copy it into an mp4 first: ffmpeg -i <video> copy.mp4")

    top, _, bottom = picture.get("sample_aspect_ratio", "1:1").partition(":")
    width, height = picture["width"] * (int(top) / int(bottom) if int(top) else 1), picture["height"]
    turned = [d["rotation"] for d in picture.get("side_data_list", []) if "rotation" in d]
    if turned and round(turned[0]) % 180:
        width, height = height, width
    return {
        "stream": picture["index"], "times": times, "width": round(width), "height": height,
        "length": max(float(form.get("duration", 0)), times[-1]),
        "audio": any(s.get("codec_type") == "audio" for s in streams),
    }


def choose_times(times, start, end):
    """24 tiles for a short part, one a second for a longer one, at most 4 sheets. Each is the frame then on screen."""
    count = min(MAX_TILES, max(PER_SHEET, math.ceil(end - start)))
    targets = [start + (end - start) * i / (count - 1) for i in range(count)]
    # Half a millisecond of slack, because printed times are rounded.
    return sorted({times[max(0, bisect_right(times, t + 0.0005) - 1)] for t in targets})


def layout(count, width, height):
    """The number of columns that makes the tiles largest: (columns, tile width, tile height)."""
    def tile_width(columns):
        row = SHEET_SIDE / math.ceil(count / columns) - STRIP
        return min(width, SHEET_SIDE / columns, row * width / height)
    columns = max(range(1, min(count, SHEET_SIDE // MIN_CELL) + 1), key=tile_width)
    tile = tile_width(columns)
    return columns, max(1, int(tile)), max(1, int(tile * height / width))


def label(time):
    text = clock(time).replace(":", r"\:")
    return f",drawtext=text='{text}':x=6:y=5:fontsize=20:fontcolor=white"


def can_label():
    """Some ffmpeg builds have no drawtext, or no font for it."""
    return run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=s=200x40", "-vf", "null" + label(0),
                "-frames:v", "1", "-f", "null", "-"]).returncode == 0


def grab(video, stream, time, cell, tile, labelled):
    (cell_w, cell_h), (tile_w, tile_h) = cell, tile
    look = (f"scale=iw*sar:ih,scale={tile_w}:{tile_h}:force_original_aspect_ratio=decrease,setsar=1,"
            f"pad={cell_w}:{cell_h}:(ow-iw)/2:{STRIP}+({tile_h}-ih)/2") + (label(time) if labelled else "")
    result = run(["ffmpeg", "-v", "error", "-ss", f"{max(0, time - 0.0005):.6f}", "-i", str(video),
                  "-map", f"0:{stream}", "-frames:v", "1", "-vf", look, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
    return result.stdout if len(result.stdout) == cell_w * cell_h * 3 else None


def write_sheet(file, tiles, columns, cell):
    result = run(["ffmpeg", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{cell[0]}x{cell[1]}",
                  "-i", "-", "-vf", f"tile={columns}x{math.ceil(len(tiles) / columns)}:padding=4:color=gray",
                  "-frames:v", "1", "-update", "1", str(file)], b"".join(tiles))
    if result.returncode:
        stop(f"could not write {file}: {result.stderr.decode(errors='replace').strip()}")


def rate(times):
    if len(times) < 2:
        return "one frame"
    gaps = [b - a for a, b in zip(times, times[1:])]
    steady = "steady" if max(gaps) < 1.5 * min(gaps) else f"variable, longest gap {max(gaps):.2f} s"
    return f"{1 / (sum(gaps) / len(gaps)):.2f} frames a second ({steady})"


def main():
    parser = argparse.ArgumentParser(description="Contact sheets with the true time above every tile.")
    parser.add_argument("video", type=Path)
    parser.add_argument("--from", dest="start", type=seconds, default=0, help="seconds or h:mm:ss, default the start")
    parser.add_argument("--to", dest="end", type=seconds, default=math.inf, help="seconds or h:mm:ss, default the end")
    parser.add_argument("--out", type=Path, help="a new folder, default a temporary one")
    asked = parser.parse_args()

    missing = [tool for tool in ("ffmpeg", "ffprobe") if not shutil.which(tool)]
    if missing:
        stop(f"{' and '.join(missing)} not found. Install ffmpeg: brew install ffmpeg (Mac), "
             "winget install ffmpeg (Windows), or your package manager (Linux).")
    video = asked.video.resolve()
    if not video.is_file():
        stop(f"no such file: {asked.video}")
    if asked.out and asked.out.exists():
        stop(f"{asked.out} already exists and stays as it is. Choose a new folder.")

    facts = inspect(video)
    end = min(asked.end, facts["length"])
    if not 0 <= asked.start <= end:
        stop(f"--from must be 0 or more, and not after --to or the end of the video ({clock(facts['length'])}).")

    times = choose_times(facts["times"], asked.start, end)
    columns, *tile = layout(min(PER_SHEET, len(times)), facts["width"], facts["height"])
    cell = (max(MIN_CELL, tile[0]), tile[1] + STRIP)
    labelled = can_label()
    with ThreadPoolExecutor(4) as pool:
        pictures = list(pool.map(lambda t: grab(video, facts["stream"], t, cell, tile, labelled), times))
    unreadable = [clock(t) for t, picture in zip(times, pictures) if not picture]
    shown = [(t, picture) for t, picture in zip(times, pictures) if picture]
    if not shown:
        stop(f"no picture could be read from {video.name}. The file may be damaged.")

    if asked.out:
        asked.out.mkdir(parents=True)
    out = asked.out.resolve() if asked.out else Path(tempfile.mkdtemp(prefix="snapshots-"))
    notes = [
        f"# Snapshots of {video.name}", "",
        f"- Length: {clock(facts['length'])}, last new frame at {clock(facts['times'][-1])}",
        f"- Size: {facts['width']} x {facts['height']}",
        f"- Frame rate: {rate(facts['times'])}",
        f"- Audio: {'yes, these pictures leave it out' if facts['audio'] else 'no'}",
        f"- Part shown: {clock(asked.start)} to {clock(end)}",
    ]
    if not labelled:
        notes.append("- This ffmpeg cannot write text, so the times are only in this file, not on the tiles.")
    if unreadable:
        notes.append(f"- Could not be read, so missing here: {', '.join(unreadable)}")
    notes += ["", "Times count from the start of the video. A tile shows the frame that appeared at that time."]
    for number, first in enumerate(range(0, len(shown), PER_SHEET), 1):
        part = shown[first:first + PER_SHEET]
        write_sheet(out / f"sheet-{number}.png", [picture for _, picture in part], columns, cell)
        notes += ["", f"## sheet-{number}.png", ""]
        for row, left in enumerate(range(0, len(part), columns), 1):
            notes.append(f"- Row {row}: " + ", ".join(clock(t) for t, _ in part[left:left + columns]))
    again = f"python3 {shlex.quote(str(Path(__file__).resolve()))} {shlex.quote(str(video))}"
    notes += ["", "## Look closer", "",
              "A shorter part gives a denser sheet. The same time twice gives one large picture.", "",
              "```bash", f"{again} --from <start> --to <end>", "```", ""]
    (out / "notes.md").write_text("\n".join(notes), encoding="utf-8")
    print("\n".join(str(file) for file in sorted(out.iterdir())))
    if not labelled:
        print("This ffmpeg cannot write text: the time of each tile is only in notes.md.", file=sys.stderr)
    if unreadable:
        print(f"Could not be read, so missing: {', '.join(unreadable)}", file=sys.stderr)


if __name__ == "__main__":
    main()
