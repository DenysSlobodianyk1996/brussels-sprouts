#!/usr/bin/env python3
"""Screen 16: History in the New game sheet (last 3) and the /history page."""
import os
import sys

sys.path.insert(0, os.path.dirname(__file__))
from build_screens import C, btn, header, icon_btn, page, phone, row, thumb, write  # noqa: E402


def item(a, ac, b, bc, res, when):
    return (f'<div style="border-radius: 12px; background: {C["board"]}; padding: 10px 12px; display: flex; justify-content: space-between; align-items: center; font-size: 14px">'
            f'<span><span style="color: {ac}">{a}</span> vs <span style="color: {bc}">{b}</span><br><span style="font-size: 11px; color: {C["muted"]}">{when}</span></span>'
            f'<span style="font-size: 12px; color: {C["muted"]}">{res}</span></div>')


def main():
    sheet = phone("16a · New game sheet: last 3 games + All games", f"""
<div style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">New game</div>
<div style="font-size: 12px; color: {C['muted']}">… game, opponent, difficulty, players, dots …</div>
{btn('Play')}
<button style="display: flex; justify-content: space-between; padding: 8px 2px; border: 0; border-top: 1px solid {C['line']}; background: transparent; color: {C['chalk']}; font: 500 14px Rubik, sans-serif"><span>Recent games</span><span aria-hidden="true">⌃</span></button>
{item('Olena', C['p1'], 'Computer', C['dim'], 'Olena won', 'Sprouts · today 14:20')}
{item('Olena', C['p1'], 'Taras', C['p2'], 'Taras won', 'Brussels · today 13:05')}
{item('You', C['sky'], 'Computer', C['dim'], 'Computer won', 'Sprouts · yesterday')}
<a href="#" style="align-self: flex-start; font-size: 14px">All games (12)</a>""", bg=C['sheet'])

    full = phone("16b · /history page: all 20, newest first, entries open to the final board", f"""
<div style="display: flex; align-items: center; gap: 8px">{icon_btn('Back', '‹')}<span style="font-family: Caveat, cursive; font-size: 30px">History</span></div>
<div style="border-radius: 12px; background: {C['board']}; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px">
  <div style="display: flex; justify-content: space-between; font-size: 14px"><span><span style="color: {C['p1']}">Olena</span> vs <span style="color: {C['dim']}">Computer</span></span><span style="font-size: 12px; color: {C['muted']}">Olena won</span></div>
  {thumb('Final board')}
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; font-size: 12px; color: {C['dim']}"><span>Sprouts · 3 dots</span><span>7 moves</span><span>Strong computer</span><span>Today 14:20</span></div>
</div>
{item('Olena', C['p1'], 'Taras', C['p2'], 'Taras won', 'Brussels · today 13:05')}
{item('You', C['sky'], 'Computer', C['dim'], 'Computer won', 'Sprouts · yesterday')}
{item('Taras', C['p2'], 'Olena', C['p1'], 'Taras won', 'Sprouts · 2 Dec')}""", bg=C['ground'])

    body = header("Screens · history", "History page") + row(sheet, full)
    write("ScreensHistory.dc.html", page("Screens · history", 732, 820, body))


if __name__ == "__main__":
    main()
