"""Build Sprint 4 after editing course-home/sprint04.json: python3 tools/build_sprint04.py.

One lesson per JSON line; visible=false hides its card. No browser scripts needed.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / 'sprints/computers-networks-education/index.html'
esc = html.escape


def build(data=None):
    if data is None:
        data = json.loads((ROOT / 'course-home/sprint04.json').read_text())
    ids = [lesson['id'] for lesson in data['lessons']]
    assert len(set(ids)) == len(ids), 'Duplicate lesson'
    blocks = {block['id'] for block in data['blocks']}
    for lesson in data['lessons']:
        assert lesson['block'] in blocks
        assert type(lesson['visible']) is bool
        assert lesson['status'] in ('Ready', 'Coming soon')
        for video in lesson['videos']:
            assert not video['youtube_id'] or re.fullmatch(r'[\w-]{11}', video['youtube_id'])
        if lesson['student_url']:
            assert lesson['student_url'].startswith('https://')
    page = ['''<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>''' + esc(data['title']) + '''</title>
<link rel="stylesheet" href="../../course-home/home.css">
<style>h1{font-size:clamp(32px,5vw,60px)}.card{min-width:0;overflow-wrap:anywhere}.card a{display:inline-block;padding:5px 0}.lesson-status{margin-top:auto;border-top:1px solid var(--line);padding-top:12px}.back{padding-top:20px}</style>
</head><body><a class="skip" href="#sprint-title">Skip to the sprint</a>
<header class="topbar"><div class="wrap"><span>Learning Studio</span><span>IBDS · Standard Level</span></div></header>
<main class="wrap"><p class="back"><a href="../../">◂ Course home</a></p>
<section class="section" aria-labelledby="sprint-title"><h1 id="sprint-title">''' + esc(data['title']) + '</h1><p class="section-intro">' + esc(data['i_can']) + '''</p>
<h2>How this sprint works</h2>
<p>Watch and learn.</p><p>Practise and get feedback. Practice is feedback only.</p>
<p>Make one piece on your own in each lesson. Your teacher reviews it.</p></section>
<nav class="course-nav" aria-label="Sprint blocks">''']
    for block in data['blocks']:
        page.append(f'<a href="#{esc(block["id"])}">{esc(block["title"])}</a>')
    page.append('</nav>')
    for block in data['blocks']:
        page.append(f'<section class="section" id="{esc(block["id"])}" aria-labelledby="{esc(block["id"])}-title"><h2 id="{esc(block["id"])}-title">{esc(block["title"])}</h2>')
        shown = [lesson for lesson in data['lessons'] if lesson['block'] == block['id'] and lesson['visible']]
        if not shown:
            page.append('<p>Education starts on Mon 11 January. Find each stop in <a href="../../journey/">the Journey</a>.</p>' if block['id'] == 'education' else
                        '<p>These lessons were taught in class. Practise with <a href="../../simulations/floor-shift/">Floor Shift</a> or <a href="../../simulations/cpu-bench/">CPU Bench</a>.</p>')
        page.append('<div class="cards">')
        for lesson in shown:
            title = (f'L{lesson["number"]} · ' if lesson['number'] else '') + lesson['title']
            page.append(f'<article class="card" id="{esc(lesson["id"])}"><h3>{esc(title)}</h3><p>{esc(lesson["i_can"])}</p>')
            page.append('<div><b>Watch</b>')
            for video in lesson['videos']:
                if video['youtube_id']:
                    page.append(f'<p><a href="https://www.youtube.com/watch?v={esc(video["youtube_id"])}">{esc(video["title"])}</a></p>')
                else:
                    page.append('<p>Video: coming soon</p>')
            if not lesson['videos']:
                page.append('<p>Video: coming soon</p>')
            page.append('</div><p><b>Workbook:</b> ')
            if lesson['workbook_url'] and lesson['pdf_url']:
                page.append(f'<a href="{esc(lesson["workbook_url"])}">Student page</a> · <a href="{esc(lesson["pdf_url"])}">Print PDF</a>')
            else:
                page.append('Coming soon')
            page.append('</p><p><b>Hand in:</b> ')
            page.append(f'<a href="{esc(lesson["student_url"])}">Open the hand-in Form</a>' if lesson['student_url'] else 'Your teacher will post the hand-in in Classroom')
            page.append('</p><p><b>Practise:</b> ')
            page.append(' · '.join(f'<a href="{esc(game["url"])}">{esc(game["title"])}</a>' for game in lesson['games']) or 'Use the questions in your workbook.')
            page.append('</p>')
            if lesson['note']:
                page.append(f'<p>{esc(lesson["note"])}</p>')
            page.append(f'<p class="lesson-status">{esc(lesson["status"])}</p></article>')
        page.append('</div></section>')
    page.append('<footer class="footer"><p>Digital Society SL · Explain. Investigate. Evaluate.</p><a href="#sprint-title">Back to top ↑</a></footer></main></body></html>')
    return '\n'.join(page)


if __name__ == '__main__':
    PAGE.write_text(build())
    print('Built Sprint 4 from course-home/sprint04.json')
