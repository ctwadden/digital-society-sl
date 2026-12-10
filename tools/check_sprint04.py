"""Offline SITE-S04 checks. Run: python3 tools/check_sprint04.py.

Requires Poppler's pdftotext for PDF checks. The source lessons stay read-only.
Reading grade is an estimated Flesch–Kincaid grade using vowel-group syllables.
"""
import copy
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
from build_sprint04 import ROOT, PAGE, build

SOURCE = ROOT.parent / 'ibds-s04-computers'
FORBIDDEN = re.compile(r'\b(?:independent sample|capture|evidence map|ALIGNMENT PENDING|drafts?|lead|answer[ -]key)\b', re.I)


class Document(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.text = []
        self.suppressed = 0
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag in ('style', 'script'):
            self.suppressed += 1
        if 'id' in a:
            assert a['id'] not in self.ids, 'Duplicate HTML ID'
            self.ids.add(a['id'])
        self.links += [a[k] for k in ('href', 'src') if k in a]
        assert not (tag == 'script' and 'src' in a), 'External script'
        if tag in ('h1','h2','h3','p','li'):
            self.text.append('. ')

    def handle_endtag(self, tag):
        if tag in ('style', 'script'):
            self.suppressed -= 1

    def handle_data(self, text):
        if not self.suppressed:
            self.text.append(text)


def normalized(text):
    return ' '.join(re.findall(r'\w+', text.casefold()))


def check_link(value, path):
    url = urlsplit(value)
    if url.scheme:
        assert url.scheme == 'https' and url.netloc, f'Non-HTTPS URL in {path.name}'
        return
    assert not url.netloc, 'Protocol-relative URL'
    target = (path.parent / unquote(url.path)).resolve() if url.path else path
    assert target.is_relative_to(ROOT), 'Link outside worktree'
    if target.is_dir():
        target /= 'index.html'
    assert target.is_file(), f'Missing link: {path.relative_to(ROOT)} → {value}'
    if url.fragment and target.suffix == '.html':
        assert unquote(url.fragment) in Document(target.read_text()).ids, f'Missing anchor: {value}'


def syllables(word):
    word = word.lower()
    groups = len(re.findall(r'[aeiouy]+', word))
    if word.endswith('e') and not word.endswith(('le', 'ye')) and groups > 1:
        groups -= 1
    return max(1, groups)


def main():
    data = json.loads((ROOT / 'course-home/sprint04.json').read_text())
    for path in (ROOT/'course-home').glob('*.json'):
        json.loads(path.read_text())
    assert PAGE.read_text() == build(), 'Rebuild Sprint 4 after editing JSON'
    assert [b['id'] for b in data['blocks']] == ['computers', 'networks', 'education']
    shown = [x for x in data['lessons'] if x['visible']]
    assert [x['id'] for x in shown] == [f'ibds-26-s04-d{d:02}' for d in (6,8,9,10,11)]
    assert all(x['status'] == ('Ready' if x['visible'] else 'Coming soon') for x in data['lessons'])
    reorder = json.loads((SOURCE/'plan_changes_ibds-26-s04_2026-11-28_reorder.json').read_text())
    assert [x['title'] for x in data['lessons'][:5]] == [x['title'] for x in reorder['lessons'][:5]]
    for lesson in data['lessons']:
        for visible in (False, True):
            candidate = copy.deepcopy(data)
            next(x for x in candidate['lessons'] if x['id'] == lesson['id'])['visible'] = visible
            assert (f'<article class="card" id="{lesson["id"]}">' in build(candidate)) == visible
    assert 'Two classes: Part A, then Part B' in build()
    candidate = copy.deepcopy(data)
    for item in candidate['lessons']:
        for video in item['videos']:
            video['youtube_id'] = ''
    assert 'Video: coming soon' in build(candidate)
    for video_id in ['eDuCAx_-k_Q', 'VmECut7TIDE', 'XLYvVjGIaOc', 't3Csg_ik9-Y', 'A5_iUJ-3acA', 'xGYwisEcd1k', 'SZmrtkmJacc']:
        assert f'https://www.youtube.com/watch?v={video_id}' in build()
    candidate = copy.deepcopy(data)
    for item in candidate['lessons']:
        item['student_url'] = ''
    assert 'Your teacher will post the hand-in in Classroom' in build(candidate)
    assert build().count('docs.google.com/forms/d/') == 5
    candidate = copy.deepcopy(data)
    candidate['lessons'][5]['student_url'] = 'https://example.org/synthetic-form'
    assert 'href="https://example.org/synthetic-form"' in build(candidate)
    assert '<script' not in build()
    pages = list(PAGE.parent.rglob('*.html'))
    for path in pages:
        raw = path.read_text()
        assert '/Users/' not in raw and not FORBIDDEN.search(raw), f'Internal text in {path.name}'
        doc = Document(raw)
        for value in doc.links:
            check_link(value, path)
    pdf_count = 0
    for lesson in shown:
        src = SOURCE/'lessons'/lesson['id']
        content = json.loads((src/'content.json').read_text())['lessons'][0]
        assert lesson['i_can'] == content['i_can'][0]
        expected_videos = [{'title':v['title'], 'youtube_id':v['youtube_id']} for v in content['videos']]
        assert lesson['videos'] == expected_videos
        assert lesson['student_url'] == json.loads((src/'forms-spec.json').read_text()).get('student_url', '')
        number = lesson['number']
        expected_games = ['Packet Race'] + (['Device to Internet (Part B)', 'Fast Lane (Part B)'] if number == 3 else []) if number in (1,3) else [] if number == 5 else ['Packet Run'] + (['House Rules'] if number == 6 else [])
        assert [g['title'] for g in lesson['games']] == expected_games
        texts = []
        dest = PAGE.parent/'lessons'/lesson['id']
        for path in dest.rglob('*'):
            if path.is_dir():
                continue
            assert not re.search(r'key|answer|teacher|capture', path.name, re.I), 'Non-student filename'
            if path.suffix == '.html':
                texts.append(normalized(' '.join(Document(path.read_text()).text)))
            elif path.suffix == '.pdf':
                text = subprocess.check_output(['pdftotext', str(path), '-'], text=True)
                assert '/Users/' not in text and not FORBIDDEN.search(text), f'Internal PDF text in {path.name}'
                texts.append(normalized(text))
                pdf_count += 1
            else:
                assert path.suffix in ('.png','.jpg','.jpeg','.svg','.webp'), 'Unexpected student file'
        for q in content['questions']:
            key = q.get('key')
            if key:
                assert isinstance(key, str), 'Unexpected answer-key format'
                key = normalized(key)
                assert all(key not in text for text in texts), f'Answer-key text in {lesson["id"]}'
        check_link(lesson['workbook_url'], PAGE)
        check_link(lesson['pdf_url'], PAGE)
    assert pdf_count == 5
    s04 = next(x for x in json.loads((ROOT/'course-home/sprints.json').read_text())['sprints'] if x['id']=='ibds-26-s04')
    assert s04['title'] == 'Computers, networks and education'
    assert s04['workbook_url'] == 'sprints/computers-networks-education/'
    text = ' '.join(Document(PAGE.read_text()).text)
    words = re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", text)
    sentences = max(1, len(re.findall(r'[.!?]+', text)))
    grade = .39 * len(words)/sentences + 11.8 * sum(map(syllables, words))/len(words) - 15.59
    assert grade <= 8.5, f'Reading grade {grade:.2f} exceeds 8.5'
    assert 'minmax(0,1fr)' in (ROOT/'course-home/home.css').read_text()
    assert '@media(max-width:600px)' in (ROOT/'course-home/home.css').read_text()
    print(f'PASS: {len(pages)} HTML pages, {pdf_count} PDFs, local/HTTPS links and anchors, JSON, 12 lesson switches, source metadata, no internal/key text.')
    print(f'PASS: sprint page {len(words)} words; estimated Flesch–Kincaid grade {grade:.2f} (vowel-group heuristic).')
    print('NOT RUN: browser layout at 375px and keyboard interaction (Chromium sandbox launch denied).')


if __name__ == '__main__':
    main()
