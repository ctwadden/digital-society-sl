"""Verify release behavior, canonical IDs and local assets, including JS-disabled delivery."""
import copy
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from build_home import ROOT, build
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
                path=ROOT/value
                assert path.is_file() or (path/'index.html').is_file(), value
all_on=copy.deepcopy(config)
for x in all_on['sections']:x['visible']=True
parser=Links();parser.feed(build(all_on));assert all(a in parser.ids for a in parser.anchors)
assert 'teacher/answer-key' not in build() and 'teacher-guide' not in build()
assert '<script' not in build(), 'Home release visibility should not depend on JavaScript'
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
