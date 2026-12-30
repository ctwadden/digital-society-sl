"""Verify release behavior, canonical IDs and local assets, including JS-disabled delivery."""
import copy
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from datetime import date
from build_home import ROOT, build, build_games as build_games_page
from build_data import opening_dates
from set_release import update

config = json.loads((ROOT/'course-release.json').read_text())
for entry in config['sections']:
    for visibility in ('show', 'hide'):
        candidate = update(copy.deepcopy(config), entry['id'], visibility)
        output = build(candidate)
        assert (f'id="{entry["id"]}"' in output) == (visibility == 'show')
        assert (f'href="#{entry["id"]}"' in output) == (visibility == 'show')
try:
    update(copy.deepcopy(config), 'unknown-course', 'show')
    raise RuntimeError('Unknown section accepted')
except AssertionError:
    pass
journey_data=json.loads((ROOT/'journey/data.js').read_text().split('globalThis.JOURNEY_DATA = ',1)[1].rstrip().rstrip(';'))
ROUTES={'route/'+k for k in journey_data['routes']}|{f"s{s['number']:02}" for s in journey_data['course']}
class Links(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=set(); self.anchors=[]
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids; self.ids.add(a['id'])
        for key in ('href','src'):
            value=a.get(key,'')
            if value.startswith('#'): self.anchors.append(value[1:])
            elif value and not value.startswith('https://'):
                value,_,route=value.partition('#')
                if route: assert route in ROUTES, route
                path=ROOT/value
                assert path.is_file() or (path/'index.html').is_file(), value
all_on=copy.deepcopy(config)
for x in all_on['sections']:x['visible']=True;x.pop('opens',None)
parser=Links();parser.feed(build(all_on));assert all(a in parser.ids for a in parser.anchors)
assert 'teacher/answer-key' not in build() and 'teacher-guide' not in build()
# One script only: it adds dated links on their day. Which sections appear, and every undated link, still work without it.
home_now=build()
assert re.findall(r'<script[^>]*>',home_now)==['<script type="module" src="course-home/opens.js">'], 'Home release visibility should not depend on JavaScript'
assert 'course-home/opens.js' not in build_games_page(), 'The games page needs no script'
dated=re.findall(r'<p class="card-link" data-opens="(\d{4}-\d\d-\d\d)" data-href="([^"]+)" data-label="([^"]+)">(Opens [A-Z][a-z]{2} \d+ [A-Z][a-z]+)</p>',home_now)
expected={x['id']:x['opens'] for x in config['sections'] if x['visible'] and x.get('opens')}
assert sorted(d[0] for d in dated)==sorted(expected.values()) and expected.keys()<=opening_dates(config['sections']).keys(), 'A dated section lost its date'
for day,href,_,text in dated:
    assert f' href="{href}"' not in home_now, 'Clickable before its date: '+href
    page_part,_,route=href.partition('#')
    assert (ROOT/page_part/'index.html').is_file() and route in ROUTES, href
    d=date.fromisoformat(day); assert text==f'Opens {d:%a} {d.day} {d:%B}'
for section,day in expected.items():
    part=home_now.split(f'<section class="section" id="{section}"')[1].split('</section>')[0]
    assert f'data-opens="{day}"' in part, section
shown_now=update(copy.deepcopy(config),'ia-workspace','show')
assert 'opens' not in next(s for s in shown_now['sections'] if s['id']=='ia-workspace') and ' href="journey/#route/ia"' in build(shown_now), 'Show must open it now'
hidden=update(copy.deepcopy(config),'ia-workspace','hide')
assert 'route/ia' not in build(hidden), 'Hide must win over a date'
# A missing or mistyped date stops the build. It never opens the section.
for bad in ({'opens':''},{'opens':None},{'opens':'soon'},{'opens':'2027-4-6'},{'opens':'20270406'},{'opens':'2027-04-31'},{'opens':'2027-04-10'},{'opens':'2026-04-06'},{'open':'2027-04-06'}):
    typo=copy.deepcopy(config); entry=next(s for s in typo['sections'] if s['id']=='ibds-26-s06')
    entry.pop('opens',None); entry.update(visible=True,**bad)
    try: build(typo)
    except ValueError: continue
    raise RuntimeError('Bad date accepted: '+repr(bad))
# Every switch still builds after a show or hide, for the home and the Journey.
import build_data
for entry in config['sections']+config['journey']:
    for visibility in ('show','hide'):
        d=build_data.build(update(copy.deepcopy(config),entry['id'],visibility)); shown=visibility=='show'
        assert d['flags'][entry['id']]==shown
        for r in d['routes'].values():
            if not r['open']: assert 'opens' not in r and all(s.get('locked') and 'href' not in s and 'opens' not in s for s in r['stops'])
        if entry['id']=='ia-workspace': assert d['routes']['ia']['open']==shown and 'opens' not in d['routes']['ia']
assert not re.search(r'being prepared|coming soon|in production|coming next|not ready|as they are ready',home_now,re.I), 'Empty promise on the home page'
assert len([x for x in config['sections'] if x['id'].startswith('ibds-26-s')])==16
home = build()
assert 'id="current-sprint"' in home
assert 'href="sprints/computers-networks-education/"' in home
assert home.index('id="current-sprint"') < home.index('id="practice-library"')
# Games: each switch shows or hides that game on the games page, and the home links to the page only when one is shown.
from build_home import build_games
ids=[g['id'] for g in config['games']]
assert ids, 'No game switches'
none=copy.deepcopy(config)
for g in none['games']: g['visible']=False
assert 'id="games"' not in build(none) and 'No games are released yet' in build_games(none)
for gid in ids:
    one=update(copy.deepcopy(none), gid, 'show')
    page=build_games(one); home_one=build(one)
    url=next(g['url'] for g in json.loads((ROOT/'course-home/games.json').read_text())['games'] if g['id']==gid)
    assert f'href="../{url}"' in page and 'id="games"' in home_one and 'href="games/"' in home_one, gid
    others=[g for g in json.loads((ROOT/'course-home/games.json').read_text())['games'] if g['id']!=gid]
    assert all(f'href="../{g["url"]}"' not in page for g in others), gid
all_games=copy.deepcopy(config)
for g in all_games['games']: g['visible']=True
gp=build_games(all_games); assert '<script' not in gp and 'teacher' not in gp.lower().replace('your teacher','')
bad=copy.deepcopy(config); bad['games'].append({'id':'game-unknown','title':'x','visible':True})
try:
    build_games(bad); raise RuntimeError('Unknown game accepted')
except AssertionError:
    pass
# Released game pages are student pages: no teacher-only section, notes or controls inside them (Chad, 17 Dec 2026).
TEACHER_BLOCK=re.compile(r'>\s*For teachers\b|class="[^"]*\bteacher\b[^"]*"|>\s*Teacher (notes?|guide|answers?|only)\b|data-act="unlock"', re.I)
for g in json.loads((ROOT/'course-home/games.json').read_text())['games']:
    target=ROOT/g['url']; folder=target if target.is_dir() else target.parent
    for f in sorted(folder.rglob('*')):
        if f.suffix not in ('.html','.js') or 'test' in f.name or 'node_modules' in f.parts: continue
        hit=TEACHER_BLOCK.search(f.read_text(errors='ignore'))
        assert not hit, f'Teacher-only content on a student game page: {f.relative_to(ROOT)}: {hit.group(0)!r}'
print('PASS: games page, '+str(len(ids))+' game switches, home link only when a game is released, no teacher sections inside game pages.')
print('PASS: 40 visibility states, invalid ID, anchors/assets, 16 canonical sprint IDs, no student-home teacher links.')
