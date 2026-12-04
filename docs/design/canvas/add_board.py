#!/usr/bin/env python3
"""Add an artboard (and optional note) to the canvas index. Usage: add_board.py NAME X Y W H TITLE [interactive]"""
import json, os, sys

p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "canvas.json")
d = json.load(open(p))
name, x, y, w, h, title = sys.argv[1], *map(int, sys.argv[2:6]), sys.argv[6]
entry = {"x": x, "y": y, "w": w, "h": h, "title": title}
if len(sys.argv) > 7:
    entry["is_interactive"] = True
d["boards"][name] = entry
if name not in d["order"]:
    d["order"].append(name)
if name == "ScreensStart.dc.html":
    d["notes"]["screens"] = {"x": 0, "y": y - 300, "text": "All screens · Chalk Garden", "kind": "title1", "maxW": 1544}
    d["notes"]["how"]["text"] = ("Rows A–C: the three directions (A chosen). A · Flows: the How to play component, "
                                 "colours, history. 'All screens' below: every screen to approve before implementation.")
json.dump(d, open(p, "w"), ensure_ascii=False)
print(d["order"])
