#!/usr/bin/env python3
"""Generate Chalk Garden screen artboards for the design canvas."""
import os

OUT = os.path.dirname(os.path.abspath(__file__))

C = dict(ground="#17211B", board="#1F2B24", sheet="#2A3830", line="#3A4A40", chalk="#EEF2E6",
         dim="#C9D3C5", muted="#A9B7A6", hint="#F2C14E", err="#FF8A7A", p1="#B5E655", p2="#F49AC1",
         sky="#8FD3F4", bezel="#0C120E")

FONTS = '<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&amp;family=Rubik:wght@400;500;700&amp;display=swap" rel="stylesheet">'


def page(title, w, h, body, script="", props=None):
    props = props or '{"$preview":{"width":%d,"height":%d}}' % (w, h)
    script = script or "class Component extends DCLogic {\n  renderVals() { return {}; }\n}"
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
a{{color:{C['p1']}}}a:hover{{color:{C['chalk']}}}
</style>
</helmet>
<div style="width: {w}px; height: {h}px; box-sizing: border-box; padding: 48px; background: {C['ground']}; color: {C['chalk']}; font-family: Rubik, system-ui, sans-serif; display: flex; flex-direction: column; gap: 24px">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{props}'>
{script}
</script>
</body>
</html>
"""


def header(kicker, title):
    return f"""<div style="display: flex; align-items: baseline; gap: 16px">
  <h1 style="margin: 0; font-family: Caveat, cursive; font-size: 52px; line-height: 1">{title}</h1>
  <span style="font-size: 13px; letter-spacing: 0.12em; text-transform: uppercase; color: {C['muted']}">{kicker}</span>
</div>"""


def phone(caption, inner, bg=None, pad="16px 14px", extra=""):
    bg = bg or C['board']
    return f"""<div style="display: flex; flex-direction: column; gap: 10px; align-items: center">
  <div style="width: 270px; height: 584px; box-sizing: border-box; border-radius: 34px; border: 6px solid {C['bezel']}; background: {bg}; padding: {pad}; display: flex; flex-direction: column; gap: 10px; position: relative; overflow: hidden{extra}">
{inner}
  </div>
  <div style="font-size: 13px; color: {C['muted']}; text-align: center; max-width: 270px">{caption}</div>
</div>"""


def row(*phones):
    return '<div style="display: flex; gap: 24px; align-items: flex-start">\n' + "\n".join(phones) + "\n</div>"


def btn(label, primary=True, mt=False):
    style = (f"background: {C['p1']}; color: {C['ground']}; font-weight: 700" if primary
             else f"background: transparent; color: {C['chalk']}; border: 1.5px solid {C['line']}; font-weight: 500")
    return f'<a href="#" style="{"margin-top: auto; " if mt else ""}display: block; text-align: center; padding: 13px; border-radius: 999px; {style}; font-size: 15px; text-decoration: none">{label}</a>'


def icon_btn(label, glyph, ring=False):
    border = f"1.5px solid {C['chalk']}" if ring else "0"
    bg = "transparent" if ring else C['sheet']
    return f'<button aria-label="{label}" style="width: 40px; height: 40px; border-radius: 20px; border: {border}; background: {bg}; color: {C["chalk"]}; font: 22px Caveat, cursive; line-height: 1">{glyph}</button>'


def topbar(center):
    return f"""<div style="display: flex; justify-content: space-between; align-items: center">
  {icon_btn('Menu', '≡')}
  <span style="font-size: 12px; color: {C['muted']}">{center}</span>
  {icon_btn('How to play', 'i', ring=True)}
</div>"""


def pill(text, color, extra=""):
    return f"""<div style="display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-radius: 999px; background: {C['sheet']}{extra}">
  <span style="width: 12px; height: 12px; border-radius: 6px; background: {color}; flex-shrink: 0"></span>
  <span style="font-family: Caveat, cursive; font-size: 24px; line-height: 1">{text}</span>
</div>"""


def toggle(a, b, first=True):
    on = f"background: {C['chalk']}; color: {C['ground']}"
    off = f"background: transparent; color: {C['dim']}"
    return f"""<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; padding: 4px; border-radius: 999px; background: {C['board']}">
  <button style="padding: 9px 0; border-radius: 999px; border: 0; {on if first else off}; font: 500 13px Rubik, sans-serif">{a}</button>
  <button style="padding: 9px 0; border-radius: 999px; border: 0; {off if first else on}; font: 500 13px Rubik, sans-serif">{b}</button>
</div>"""


# ---------- board drawings (viewBox 0 0 200 200) ----------

def dot(x, y, full=False, r=5):
    if full:
        return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["muted"]}"></circle>'
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C["board"]}" stroke="{C["chalk"]}" stroke-width="2.5"></circle>'


def curve(d, color, w=3, dash=None, extra=""):
    da = f' stroke-dasharray="{dash}"' if dash else ""
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round"{da}{extra}></path>'


SP_BASE = [  # Sprouts mid-game: 3 dots, two moves played
    curve("M55 95 C 70 40, 130 40, 145 95", C['p1']),
    curve("M145 95 C 160 140, 130 160, 100 150", C['p2']),
]
SP_DOTS = [dot(55, 95), dot(145, 95), dot(100, 150), dot(100, 54), dot(139, 143)]

BS_BASE = [
    curve("M72 100 C 90 60, 110 60, 128 100", C['p1']),
    curve("M60 88 C 55 40, 95 30, 100 60", C['p2']),
]
BS_MARKS = (f'<g stroke="{C["chalk"]}" stroke-width="3" stroke-linecap="round">'
            '<line x1="48" y1="100" x2="72" y2="100"></line><line x1="60" y1="88" x2="60" y2="112"></line>'
            '<line x1="128" y1="100" x2="152" y2="100"></line><line x1="140" y1="88" x2="140" y2="112"></line>'
            '<line x1="100" y1="60" x2="100" y2="80"></line><line x1="71.9" y1="35.7" x2="80.5" y2="53.8"></line></g>')


def board(label, parts, style="width: 100%; flex: 1", vb="0 0 200 200"):
    return f'<svg viewBox="{vb}" style="{style}" role="img" aria-label="{label}">' + "".join(parts) + "</svg>"


def sp_board(label, extra=(), style="width: 100%; flex: 1", glow=()):
    rings = [f'<circle cx="{x}" cy="{y}" r="10" fill="none" stroke="{C["hint"]}" stroke-width="2"></circle>' for x, y in glow]
    return board(label, SP_BASE + list(extra) + SP_DOTS + rings, style)


def thumb(label, final=True):
    parts = SP_BASE + [curve("M55 95 C 30 150, 80 185, 100 150", C['p1']),
                       curve("M100 54 C 60 70, 60 120, 100 150", C['p2'])] + SP_DOTS
    return board(label, parts, f"width: 100%; height: 120px; background: {C['ground']}; border-radius: 8px")


SCRIPT_NONE = None


def write(name, html):
    with open(os.path.join(OUT, name), "w") as f:
        f.write(html)
    print(name, len(html))


# ---------- Setup ----------

def setup():
    welcome = phone("1 · Welcome, first visit", f"""
<div style="position: absolute; top: 14px; right: 12px">{icon_btn('Language', 'EN')}</div>
<div style="font-family: Caveat, cursive; font-size: 32px; line-height: 0.95; padding-right: 48px">Sprouts &amp;<br>Brussels Sprouts</div>
<div style="font-size: 13px; color: {C['dim']}">Two pencil games. One board, no luck.</div>
<dc-import name="HowTo" variant="sprouts" hint-size="238px,380px"></dc-import>
{btn('Start', mt=True)}""", bg=C['ground'], pad="16px 10px 12px")

    returning = phone("2 · Welcome, returning: a game in progress", f"""
<div style="display: flex; justify-content: space-between">{icon_btn('Language', 'EN')}{icon_btn('How to play', 'i', ring=True)}</div>
<div style="font-family: Caveat, cursive; font-size: 40px; line-height: 0.95">Welcome back</div>
<div style="border-radius: 14px; background: {C['board']}; padding: 12px; display: flex; flex-direction: column; gap: 8px">
  <div style="font-size: 12px; color: {C['muted']}">Sprouts · Olena vs Taras · move 5</div>
  {sp_board('Unfinished game', style='width: 100%; height: 170px')}
  {btn('Resume')}
</div>
{btn('New game', primary=False)}
<div style="font-size: 12px; color: {C['muted']}; text-align: center">No game in progress? Start goes straight to New game.</div>""", bg=C['ground'])

    def swatches(sel, taken):
        cols = [C['p1'], C['p2'], C['sky'], "#C3A6F2", "#F7B58A", "#7FE0C2", "#F5E663", "#FF8A7A"]
        out = []
        for i, c in enumerate(cols):
            ring = f"border: 3px solid {C['chalk']}" if i == sel else "border: 0"
            op = "; opacity: 0.2" if i == taken else ""
            out.append(f'<button aria-label="Colour {i + 1}" style="width: 26px; height: 26px; border-radius: 13px; padding: 0; background: {c}; {ring}{op}"></button>')
        return '<div style="display: flex; gap: 4px">' + "".join(out) + "</div>"

    def sheet(inner, h=520):
        return f"""<svg viewBox="0 0 200 200" style="position: absolute; top: 16px; left: 30px; width: 200px; height: 200px; opacity: 0.25" aria-hidden="true">{''.join(SP_DOTS[:3])}</svg>
<div style="position: absolute; left: 0; right: 0; bottom: 0; height: {h}px; box-sizing: border-box; background: {C['sheet']}; border-radius: 24px 24px 0 0; padding: 12px 16px 16px; display: flex; flex-direction: column; gap: 10px">
  <div style="width: 40px; height: 4px; border-radius: 2px; background: #5A6B5F; align-self: center"></div>
{inner}
</div>"""

    stepper = f"""<div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px">
  <span>Dots</span>
  <span style="display: flex; align-items: center; gap: 10px"><button aria-label="Fewer" style="width: 34px; height: 34px; border-radius: 17px; border: 1.5px solid #5A6B5F; background: transparent; color: {C['chalk']}">−</button><span style="font-family: Caveat, cursive; font-size: 28px">3</span><button aria-label="More" style="width: 34px; height: 34px; border-radius: 17px; border: 1.5px solid #5A6B5F; background: transparent; color: {C['chalk']}">+</button></span>
</div>"""

    def name_field(label, value, color):
        return f'<label style="display: flex; align-items: center; gap: 8px; font-size: 12px; color: {C["dim"]}"><span style="width: 56px; flex-shrink: 0">{label}</span><input value="{value}" style="flex: 1; min-width: 0; padding: 8px 12px; border-radius: 10px; border: 1.5px solid {color}; background: {C["board"]}; color: {C["chalk"]}; font: 14px Rubik, sans-serif"></label>'

    history_row = f'<button style="display: flex; justify-content: space-between; padding: 8px 2px; border: 0; border-top: 1px solid {C["line"]}; background: transparent; color: {C["dim"]}; font: 13px Rubik, sans-serif"><span>Recent games · 12</span><span aria-hidden="true">⌄</span></button>'

    friend = phone("3 · New game: two players", sheet(f"""
  <div style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">New game</div>
  {toggle('Sprouts', 'Brussels Sprouts')}
  {toggle('Friend', 'Computer')}
  {name_field('Player 1', 'Olena', C['p1'])}
  {swatches(0, 1)}
  {name_field('Player 2', 'Taras', C['p2'])}
  {swatches(1, 0)}
  {stepper}
  {btn('Play', mt=True)}
  {history_row}""", h=556), bg="#141C17", pad="0")

    computer = phone("4 · New game: vs computer, Brussels Sprouts", sheet(f"""
  <div style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">New game</div>
  {toggle('Sprouts', 'Brussels Sprouts', first=False)}
  {toggle('Friend', 'Computer', first=False)}
  {name_field('You', 'Olena', C['p1'])}
  {swatches(0, -1)}
  <div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: {C['board']}; font-size: 14px"><span style="width: 12px; height: 12px; border-radius: 6px; background: {C['dim']}"></span>Computer</div>
  <div style="font-size: 12px; line-height: 1.45; color: {C['muted']}">In Brussels Sprouts the number of crosses decides the winner. Play to find out why.</div>
  {stepper.replace('>Dots<', '>Crosses<').replace('>3<', '>2<')}
  {btn('Play', mt=True)}
  {history_row}""", h=556), bg="#141C17", pad="0")

    def hist_item(a, ac, b, bc, res, open_=False):
        head = f'<div style="display: flex; justify-content: space-between; align-items: center; font-size: 14px"><span><span style="color: {ac}">{a}</span> vs <span style="color: {bc}">{b}</span></span><span style="font-size: 12px; color: {C["muted"]}">{res}</span></div>'
        if not open_:
            return f'<div style="border-radius: 12px; background: {C["board"]}; padding: 10px 12px">{head}</div>'
        return f"""<div style="border-radius: 12px; background: {C['board']}; padding: 10px 12px; display: flex; flex-direction: column; gap: 8px">
  {head}
  {thumb('Final board')}
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 10px; font-size: 12px; color: {C['dim']}"><span>Sprouts · 3 dots</span><span>7 moves</span><span>Olena started</span><span>4 Dec, 14:20</span></div>
</div>"""

    history = phone("5 · History open: last 20 games, newest first", f"""
<div style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">New game</div>
<div style="font-size: 12px; color: {C['muted']}">… game, opponent, players, dots …</div>
<button style="display: flex; justify-content: space-between; padding: 8px 2px; border: 0; border-top: 1px solid {C['line']}; background: transparent; color: {C['chalk']}; font: 500 14px Rubik, sans-serif"><span>Recent games · 12</span><span aria-hidden="true">⌃</span></button>
{hist_item('Olena', C['p1'], 'Taras', C['p2'], 'Olena won', True)}
{hist_item('You', C['sky'], 'Computer', C['dim'], 'Computer won')}
{hist_item('Taras', C['p2'], 'Olena', C['p1'], 'Taras won')}
{hist_item('Olena', C['p1'], 'Computer', C['dim'], 'Olena won')}""", bg=C['sheet'])

    body = header("Screens · start", "Welcome and new game") + row(welcome, returning, friend, computer, history)
    write("ScreensStart.dc.html", page("Screens · start", 1544, 820, body))


# ---------- Game ----------

def game():
    turn = phone("6 · Your turn (first move announces who starts)", f"""
{topbar('Sprouts · move 3')}
<div style="align-self: center; padding: 6px 12px; border-radius: 999px; border: 1px dashed {C['line']}; font-size: 12px; color: {C['dim']}">Coin toss: Olena goes first</div>
{sp_board('Board, three dots, two lines', glow=[(55, 95), (100, 150), (100, 54)])}
{pill('Olena, your move', C['p1'])}""")

    drawing = phone("7 · Drawing: legal line follows the finger", f"""
{topbar('Sprouts · move 3')}
{sp_board('Drawing a line', extra=[curve('M55 95 C 30 150, 80 185, 100 150', C['p1'], dash='6 5')], glow=[(100, 150)])}
<div style="font-size: 12px; color: {C['dim']}; text-align: center">Lift your finger on a dot with room left.</div>
{pill('Olena, your move', C['p1'])}""")

    illegal = phone("8 · Drawing: crossing line turns red, nothing is placed", f"""
{topbar('Sprouts · move 3')}
{sp_board('Illegal line crossing another', extra=[curve('M55 95 C 80 20, 120 120, 160 60', C['err'], dash='6 5')])}
<div role="status" style="padding: 8px 12px; border-radius: 10px; background: {C['sheet']}; font-size: 13px; color: {C['err']}">That line crosses another one.</div>
{pill('Olena, your move', C['p1'])}""")

    thinking = phone("9 · vs computer: computer is thinking, board locked", f"""
{topbar('Sprouts · move 4')}
{sp_board('Computer drawing its line', extra=[curve('M100 54 C 60 70, 60 120, 100 150', C['dim'], dash='3 6')])}
{pill('Computer is thinking…', C['dim'], extra='; opacity: 0.85')}""")

    result = phone("10 · Game over: result sheet over the final board", f"""
{board('Final board', SP_BASE + [curve('M55 95 C 30 150, 80 185, 100 150', C['p1']), curve('M100 54 C 60 70, 60 120, 100 150', C['p2'])] + SP_DOTS, style='width: 100%; height: 200px; opacity: 0.6')}
<div style="position: absolute; left: 0; right: 0; bottom: 0; box-sizing: border-box; background: {C['sheet']}; border-radius: 24px 24px 0 0; padding: 16px; display: flex; flex-direction: column; gap: 10px">
  <div style="font-family: Caveat, cursive; font-size: 46px; line-height: 1; color: {C['p1']}">Olena wins!</div>
  <div style="font-size: 13px; color: {C['dim']}">Taras had no move left after move 7.</div>
  <div style="font-size: 12px; line-height: 1.45; color: {C['muted']}; padding: 10px; border-radius: 10px; background: {C['board']}">Brussels Sprouts reveals the trick here: "2 crosses always last 8 moves, so the second player always wins."</div>
  {btn('Rematch')}
  {btn('Change settings', primary=False)}
</div>""")

    body = header("Screens · game", "Playing") + row(turn, drawing, illegal, thinking, result)
    write("ScreensGame.dc.html", page("Screens · game", 1544, 820, body))


# ---------- Help & system ----------

def help_():
    info = phone("11 · Info panel: tabs per game, same animated steps", f"""
<div style="position: absolute; inset: 0; background: {C['board']}; opacity: 0.4"></div>
<div style="position: absolute; top: 0; right: 0; bottom: 0; width: 258px; box-sizing: border-box; background: {C['ground']}; border-left: 1px solid {C['line']}; padding: 16px 10px; display: flex; flex-direction: column; gap: 10px">
  <div style="display: flex; justify-content: space-between; align-items: center; padding: 0 6px">
    <span style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">How to play</span>
    <button aria-label="Close" style="width: 40px; height: 40px; border-radius: 20px; border: 0; background: {C['sheet']}; color: {C['chalk']}">×</button>
  </div>
  {toggle('Sprouts', 'Brussels Sprouts')}
  <dc-import name="HowTo" variant="sprouts" hint-size="238px,380px"></dc-import>
  <a href="#" style="padding: 0 6px; font-size: 13px">Full rules</a>
</div>""", pad="0")

    def sec(t, body):
        return f'<div><div style="font-family: Caveat, cursive; font-size: 24px; line-height: 1.1">{t}</div><div style="font-size: 13px; line-height: 1.5; color: {C["dim"]}">{body}</div></div>'

    rules = phone("12 · Full rules: one scrolling page, both games", f"""
<div style="display: flex; align-items: center; gap: 8px">{icon_btn('Back', '‹')}<span style="font-family: Caveat, cursive; font-size: 30px">Rules</span></div>
{toggle('Sprouts', 'Brussels Sprouts', first=False)}
{sec('Setup', 'Start with n crosses. Each has four free arms.')}
{sec('A move', 'Join two free ends with a curve that crosses nothing. Then draw a short stroke across it: a new cross with two new arms, one on each side.')}
{sec('The end', 'When no two free ends share a region, the game is over. The last player to move wins.')}
{sec('The trick', 'Every game lasts exactly 5n − 2 moves. With 2 crosses that is 8, so the second player always wins.')}""", bg=C['ground'])

    langs = [("English", True), ("Українська", False), ("Deutsch", False), ("Français", False), ("Italiano", False), ("Español", False)]
    items = "".join(
        f'<button style="display: flex; justify-content: space-between; padding: 12px 14px; border: 0; border-radius: 10px; background: {C["sheet"] if on else "transparent"}; color: {C["chalk"]}; font: 15px Rubik, sans-serif"><span>{n}</span><span aria-hidden="true">{"✓" if on else ""}</span></button>'
        for n, on in langs)
    lang = phone("13 · Language menu: native names, applies at once", f"""
<div style="display: flex; justify-content: space-between">{icon_btn('Language', 'EN')}{icon_btn('How to play', 'i', ring=True)}</div>
<div role="menu" aria-label="Language" style="position: absolute; top: 64px; left: 14px; width: 200px; padding: 6px; border-radius: 14px; background: {C['board']}; border: 1px solid {C['line']}; display: flex; flex-direction: column; gap: 2px">{items}</div>""", bg=C['ground'])

    menu = phone("14 · Game menu and leave confirmation", f"""
<div style="position: absolute; inset: 0; background: #0C120E; opacity: 0.55"></div>
<div role="dialog" aria-label="Leave game" style="position: absolute; left: 16px; right: 16px; top: 150px; padding: 18px; border-radius: 18px; background: {C['sheet']}; display: flex; flex-direction: column; gap: 10px">
  <div style="font-family: Caveat, cursive; font-size: 30px; line-height: 1">Leave this game?</div>
  <div style="font-size: 13px; line-height: 1.45; color: {C['dim']}">Unfinished games don't go into history.</div>
  {btn('Keep playing')}
  <a href="#" style="display: block; text-align: center; padding: 12px; border-radius: 999px; border: 1.5px solid {C['err']}; color: {C['err']}; font-size: 15px; text-decoration: none">Leave game</a>
</div>
<div style="position: absolute; left: 0; right: 0; bottom: 0; padding: 14px 16px 20px; background: {C['board']}; border-radius: 24px 24px 0 0; display: flex; flex-direction: column; gap: 4px; font-size: 15px; opacity: 0.5">
  <span>New game</span><span>Language</span><span>How to play</span><span style="color: {C['err']}">Leave game</span>
</div>""", pad="0")

    body = header("Screens · help & system", "Rules, language, leaving") + row(info, rules, lang, menu)
    write("ScreensHelp.dc.html", page("Screens · help", 1250, 820, body))


# ---------- Tablet ----------

def tablet():
    inner = f"""<div style="width: 1100px; height: 640px; box-sizing: border-box; border-radius: 28px; border: 8px solid {C['bezel']}; background: {C['board']}; display: flex; overflow: hidden">
  <div style="flex: 1; display: flex; flex-direction: column; padding: 16px">
    {topbar('Sprouts · move 3 · Olena vs Taras')}
    {sp_board('Board, landscape', glow=[(55, 95), (100, 150), (100, 54)])}
  </div>
  <div style="width: 300px; box-sizing: border-box; background: {C['ground']}; border-left: 1px solid {C['line']}; padding: 20px; display: flex; flex-direction: column; gap: 14px">
    {pill('Olena, your move', C['p1'])}
    <div style="display: flex; flex-direction: column; gap: 8px; font-size: 14px">
      <div style="display: flex; justify-content: space-between"><span style="color: {C['p1']}">Olena</span><span style="color: {C['muted']}">2 lines</span></div>
      <div style="display: flex; justify-content: space-between"><span style="color: {C['p2']}">Taras</span><span style="color: {C['muted']}">2 lines</span></div>
    </div>
    <div style="font-family: Caveat, cursive; font-size: 24px">How to play</div>
    <dc-import name="HowTo" variant="sprouts" hint-size="238px,380px"></dc-import>
  </div>
</div>"""
    body = header("Screens · tablet", "Landscape game") + f'<div style="display: flex; gap: 32px; align-items: flex-start">{inner}<div style="font-size: 14px; line-height: 1.55; color: {C["dim"]}; max-width: 280px">15 · Tablet and wide screens: the board takes the left, a 300px rail on the right holds the turn, the players and the always-open How to play. Phones in landscape use the same layout with the rail collapsed to the turn pill.</div></div>'
    write("ScreensTablet.dc.html", page("Screens · tablet", 1520, 860, body))


if __name__ == "__main__":
    setup(); game(); help_(); tablet()
