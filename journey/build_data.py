"""Compile the student manifest. Run from any directory with Python 3."""
from collections import Counter
from html import unescape
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.parse import urlsplit, urljoin

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
HOME = ROOT / 'course-home'


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read(path):
    return path.read_text(encoding='utf-8')


def load(path):
    return json.loads(read(path))


def local(url):
    """Check the actual packaged target, including directory indexes and anchors."""
    parts = urlsplit(url)
    require(not (parts.scheme or parts.netloc or parts.query), f'Unexpected URL {url}')
    path = (ROOT / parts.path).resolve()
    if path.is_dir():
        path /= 'index.html'
    require(ROOT in path.parents and path.is_file() and path.suffix not in {'.json', '.md', '.py', '.yml'},
            f'Missing or unpublished target: {url}')
    if parts.fragment:
        require(re.search(r'''\bid=["']''' + re.escape(parts.fragment) + '''["']''', read(path)),
                f'Missing anchor: {url}')
    return '../' + url


class Page(HTMLParser):
    def __init__(self, folder):
        super().__init__()
        self.folder, self.links, self.card = folder, {}, ''
        self.feed(read(ROOT / folder / 'index.html'))

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        if tag == 'article':
            self.card = attr.get('id', '')
        if tag == 'a' and attr.get('href'):
            self.links.setdefault(self.card, []).append(attr['href'])

    def handle_endtag(self, tag):
        if tag == 'article':
            self.card = ''

    def target(self, href):
        require(href in self.links[''], f'Missing sprint link {self.folder}{href}')
        return urljoin(self.folder, href)


def form_info(path):
    source = '\n'.join(line for line in read(path).splitlines() if not line.lstrip().startswith('//'))
    linked = re.search(r"""(?:url|studentFormUrl)\s*:\s*['"](https://docs.google.com/forms/d/(?:e/)?[\w-]{20,}/viewform)['"]""", source)
    if not linked:
        return 'Copy only'
    return 'Live · prefill' if re.search(r'entry\.\d+', source) else 'Live · paste answers'


HEALTH_CHAPTER = 'https://ctwadden.github.io/digital-society-3d/textbook-3d/ib-ds/4-4-health-data/'


def build(config):
    sprints = load(HOME / 'sprints.json')['sprints']
    lessons = load(HOME / 'sprint04.json')['lessons']
    games = load(HOME / 'games.json')['games']
    switches = config['sections'] + config['games'] + config.get('labs', []) + config.get('journey', [])
    flags = {s['id']: s['visible'] for s in switches}
    require(len(flags) == len(switches) and all(type(v) is bool for v in flags.values()), 'Bad release switches')
    require(len(sprints) == 16 and [s['number'] for s in sprints] == list(range(1, 17)), 'Expected 16 sprints')
    for source in [*games, *sprints]:
        require(source['id'] in flags, 'Missing switch for ' + source['id'])
    pages = {s['number']: Page(s['workbook_url']) for s in sprints if s['workbook_url']}
    course = [{k: s[k] for k in ('id', 'number', 'title', 'brief', 'product', 'new_learning')} |
              {'open': flags[s['id']]} for s in sprints]
    routes, activities, forms = {}, {}, []

    def route(key, title, sprint=None, gate=None):
        if sprint:
            gate = gate or course[sprint-1]['id']
        routes[key] = dict(title=title, sprint=sprint, open=flags[gate] if gate else True, stops=[])

    def stop(key, sid, kind, title, url='', note='', *, active=True, pdf='', **props):
        item = dict(id=sid, type=kind, title=title, note=note, **props)
        enabled = routes[key]['open'] and active
        for name, target in [('href', url), ('pdf', pdf)]:
            if not target:
                continue
            if target.startswith('https://'):
                require(re.fullmatch(r'https://(?:www\.youtube\.com/watch\?v=[\w-]{11}|docs\.google\.com/forms/d/(?:e/)?[\w-]+/viewform|ctwadden\.github\.io/digital-society-3d/textbook-3d/[\w/-]+/)', target),
                        'Invalid external lesson URL ' + target)
                link = target
            else:
                link = local(target)
            if enabled:
                item[name] = link
        if not enabled:
            item['locked'] = True
        routes[key]['stops'].append(item)

    # Catalogue switches are independent of sprint visibility on the course home.
    for g in games:
        folder = g['url'].rstrip('/').split('/')[-1]
        code = folder if g['url'].startswith('simulations/') else g['id'][5:]
        require(code not in activities, 'Duplicate activity ' + code)
        local(g['url'])
        activities[code] = dict(title=g['title'], url=g['url'], note=g['description'],
                                category=g['category'], active=flags[g['id']], switch=g['id'])
    sims = ROOT / 'simulations'
    extra = {'school-tech-plan': 'School Tech Plan', 'hospital-tech': 'Hospital · Who feels it?',
             'ai-lab': 'AI Lab', 'robot-works': 'Harbour Robot Works', 'lab-policy': 'Who makes the rule?'}
    for code, label in extra.items():
        folder = sims / code
        available = (folder / 'index.html').is_file()
        if code != 'robot-works':
            require(available, 'Missing simulation ' + code)
        if available:
            local('simulations/' + code + '/')
            require('<title>' in read(folder / 'index.html'), 'Missing page title ' + code)
        if code not in activities:
            keys = [k for k in (code, 'sim-'+code, 'game-'+code, 'lab-'+code) if k in flags]
            activities[code] = dict(title=label, url=f'simulations/{code}/' if available else '',
                                    note='', category='security' if code == 'lab-policy' else 'story',
                                    active=available and all(flags[k] for k in keys), switch=', '.join(keys))
    labs = sorted(p.name for p in sims.iterdir() if (p / 'FORM_SPEC.md').is_file() and p.name not in ('school-tech-plan', 'hospital-tech', 'ai-lab', 'robot-works'))
    require(set(labs) <= activities.keys(), 'Lab absent from catalogue')
    for code in ['lantern-city', 'school-tech-plan', 'hospital-tech', 'ai-lab', *labs]:
        a = activities[code]
        path = sims / code / ('index.html' if code in labs else 'form.js')
        if code == 'lantern-city':
            path = ROOT / a['url']
            path = path.with_name('form.js')
        if code == 'floor-shift':
            path = sims / code / 'submission-config.mjs'
        forms.append(dict(code=code, title='Job log · Lantern Line City' if code == 'lantern-city' else a['title'],
                          status=form_info(path), switch=a['switch']))

    def game(key, code, sid, *, title='', note='', held=False, **props):
        a = activities[code]
        kind = 'Lab' if a['category'] in ('lab', 'security') else 'Game'
        stop(key, sid, kind, title or a['title'], a['url'], note or a['note'], active=a['active'] and not held,
             game=code, **props)

    # Keep the original 38 usable stops and the explicit L2 gap. The self-check and
    # policy lab are additional practice, not replacements for published lesson Forms.
    route('networks', 'Networks · 3.4', 4)
    net = pages[4]
    linked = {a['url']: code for code, a in activities.items()}
    for lesson in lessons:
        if lesson['block'] != 'networks':
            continue
        lid, n = lesson['id'], lesson['number']
        group = f"L{n} · {lesson['title']}"
        if lesson['visible']:
            videos = ['https://www.youtube.com/watch?v=' + v['youtube_id'] for v in lesson['videos']]
            expected = videos + [lesson[k] for k in ('workbook_url', 'pdf_url', 'student_url')] + [g['url'] for g in lesson['games']]
            require(Counter(filter(None, expected)) == Counter(net.links.get(lid, [])), 'Lesson links disagree: ' + lid)
            for v, url in zip(lesson['videos'], videos):
                stop('networks', lid+'-'+v['youtube_id'], 'Watch', v['title'], url, lesson['i_can'], group=group)
            stop('networks', lid+'-learn', 'Learn', f'L{n} workbook', net.folder+lesson['workbook_url'],
                 lesson['i_can'], pdf=net.folder+lesson['pdf_url'], group=group)
            for g in lesson['games']:
                code = linked[urljoin(net.folder, g['url'])]
                game('networks', code, lid+'-'+activities[code]['switch'], title=g['title'], group=group)
        else:
            stop('networks', lid+'-learn', 'Learn', f'L{n} workbook', active=False, group=group)
        if n in (2, 6):
            for g in games:
                if g['category'] == ('story' if n == 2 else 'security') and g['url'].startswith(('connect-the-clinic/', 'simulations/')):
                    game('networks', linked[g['url']], lid+'-'+g['id'], group=group)
        if lesson['visible'] and lesson['student_url']:
            stop('networks', lid+'-check', 'Check', f'L{n} lesson Form', lesson['student_url'],
                 'Recall the idea first. Submit in Google only when your teacher asks.', group=group)
    stop('networks', 'case', 'Case', 'The British Library outage', 'case-brief.txt', 'Which service would you restore first? Explain who would benefit.', group='Fieldwork')
    stop('networks', 'write', 'Write', 'Who gets the bandwidth?', writing='networks', group='Fieldwork')
    stop('networks', 'show', 'Show it', 'British Library source-lens dossier', 'assessment/assignment.html',
         'Build and defend your judgement. Follow the hand-in instructions in class.', group='Fieldwork', active=flags['assessment-guide'])
    for code in ('floor-shift', 'cpu-bench'):
        game('networks', code, 'computers-'+activities[code]['switch'], group='Computer practice')
    stop('networks', 'outage', 'Learn', 'When the service goes offline', 'sprints/service-offline/', group='Computer practice')

    route('review', 'Networks review · 3.4', gate='practice-library')
    stop('review', 'networks-check', 'Check', 'Follow a message', quiz='networks')
    for code, a in activities.items():
        if code in labs or a['url'].startswith(('games/', 'connect-the-clinic/')):
            game('review', code, 'review-'+code, group='Labs' if code in labs else 'Games')

    route('education', 'Education · 4.5A', 4)
    route('health', 'Health · 4.4', gate='journey-health')
    route('ai', 'AI · 3.6', 5, gate='journey-ai')
    route('robots', 'Robots · 3.7', 5, gate='journey-robots')
    for key, title in [('education', 'Who can join the lesson?'), ('health', 'Where does a reading go?'), ('ai', 'What did the model learn?')]:
        if key == 'health':
            stop(key, 'health-learn', 'Learn', title, HEALTH_CHAPTER, 'Follow one step count through seven stages in the 3D chapter. Then answer the Form your teacher posts in Classroom.')
        elif key != 'ai':  # The AI recap comes after mission 3, below.
            stop(key, key+'-learn', 'Learn', title, lesson=key)
        if key == 'education':
            game(key, 'school-tech-plan', 'school-plan', note='Plan four terms with $120,000. Compare the busiest minute with the capacity of both links. Keep one change you can defend.')
            stop(key, 'education-data', 'Lab', 'Where does the data go?', 'simulations/where-does-the-data-go/',
                 'Follow one piece of data through a made-up school app, then audit its privacy policy. Copy your card into the class Form.')
        if key == 'health':
            # The Hospital sim and its quiz are taught in April. Remove both holds then.
            game(key, 'hospital-tech', 'hospital-plan', held=True, note='Run four quarters. Compare wait time and rural reach. Find someone who gains and someone who carries a new burden.')
            thread = read(ROOT / 'thread/index.html')
            if 'step count' in thread.lower():
                title = re.search(r"watch:\{paper:'p1',title:'([^']+)'", thread)[1]
                stop(key, 'health-watch', 'Case', title, 'thread/', f'In Thread, choose “{title}” in Practice set. Trace a step count from watch to insurer. Who can say no?')
        if key == 'ai':
            source = read(sims / 'ai-lab/content.js').split('const missions = [')[1].split('const checks')[0]
            missions = re.findall(r"""^    \[["'](.+?)["'],\s*'([^']+)',\s*'([^']+)'""", source, re.M)
            require(len(missions) == 5, 'AI Lab mission list changed')
            for i, (name, place, task) in enumerate(missions, 1):
                game(key, 'ai-lab', f'ai-mission-{i}', title=f'{i}. {name}', mission=i,
                     note=f'In AI Lab, choose mission {i} at {place}. {task} Finish both quick checks.' +
                     (' Then explore Hiring at the Harbour.' if i == 5 else ''))
                if i == 3:  # Recap after the predictions, so the cards don't give the missions away.
                    stop(key, 'ai-learn', 'Learn', title, lesson=key)
        stop(key, key+'-check', 'Check', 'Eight quick questions', quiz=key, active=key != 'health')
        stop(key, key+'-write', 'Write', {'education':'Paper 1 · Part (c)', 'health':'Paper 2 · Q3 comparison', 'ai':'Paper 2 · Q4 synthesis'}[key], writing=key)
    stop('education', 'education-panel', 'Show it', 'Pitch to the advisory panel', note='In class on Fri 22 Jan, your team pitches its app audit in 2 minutes. Cite one figure and one real case. Name who gains and who pays. Answer two panel challenges, then adapt your condition.')
    game('robots', 'robot-works', 'robot-works', note='Test a robot at the harbour. Explain how one sensor changes its next move.')

    def story(key, number):
        article = re.search(f'id="title-{number}"><a [^>]+>([^<]+)', read(ROOT / 'newsroom/index.html'))
        require(article, 'Missing newsroom story ' + str(number))
        stop(key, key+'-story-'+str(number), 'Case', unescape(article[1]), 'newsroom/#story-'+str(number),
             'Find one claim. Which person would challenge it, and what evidence would help?')
    for n in (11, 18):
        story('robots', n)
    route('ia', 'Inquiry project', gate='ia-workspace')
    stop('ia', 'ia-focus', 'Learn', 'Focus your question', 'ia-inquiry-question-starter/')
    stop('ia', 'ia-sources', 'Lab', 'Check your three sources', 'lessons/source-power-criterion-b/')
    stop('ia', 'ia-final', 'Show it', 'IA final · 19 March', note='Check that your sources support each claim. Follow your teacher’s hand-in instructions for the final project.')
    route('return', 'Re-entry', gate='practice-library')
    stop('return', 'return-learn', 'Learn', 'Revisit a network journey', note='Sketch the route from a school laptop to a website. Mark where a name becomes an address. Check your route in Device to Internet.')
    game('return', 'device-to-internet', 'return-lab')
    route('exams', 'Exams', gate='practice-library')
    stop('exams', 'exam-recall', 'Learn', 'Recall before you reread', note='Close your notes. Sketch one system, trace the data and name two people affected. Then check one weak link against your notes.')
    game('exams', 'city-tour', 'exam-city-tour')
    game('exams', 'case-run', 'exam-case-run')
    game('exams', 'bellwater-gazette', 'exam-bellwater-gazette')
    # Keep overview-only sprints useful without manufacturing course workbooks.
    resources = {
        1: [('Learn','Enter the Inquiry','enter-the-inquiry.html'), ('Case','Who owns your face?', 'case-file-01/')],
        2: [('Case','Social media under 16','case-file-02/')],
        3: [('Lab','Who shapes your feed?', 'who-shapes-your-feed/'), ('Learn','Algorithms, rules and consequences','algo-unit/')],
        6: [('Lab','Seven lenses on participation','concepts-command-lab/')],
        8: [('Lab','Operation 7 student dossier','operation-7-dossier.html')],
        9: [('Learn','Compare three sample responses','operation-7-calibration.html'), ('Write','Repair a Paper 1 answer','lift/')],
        10: [('Write','Paper 2 · Compare sources',pages[3].target('paper-practice.html')+'#p2')],
        11: [('Learn','IA inquiry question starter','ia-inquiry-question-starter/'), ('Lab','Four lenses for three sources','lessons/source-power-criterion-b/')],
        14: [('Learn','Paragraph planner','paper1-planner.txt'), ('Write','Thread · Paper 1 part (c)','thread/')],
        15: [('Write','Thread · Paper 2','thread/'), ('Write','Lift · Paper 2 and evidence','lift/')],
        16: [('Write','Repair one answer','lift/')]
    }
    for s in course:
        n = s['number']
        if n in (4, 5):
            s['routes'] = ['networks', 'education'] if n == 4 else ['ai', 'robots']
            continue
        key = f's{n:02d}'
        s['routes'] = [key]
        route(key, s['title'], n)
        if n in pages:
            page = pages[n]
            pdf = next(u for u in page.links[''] if u.endswith('.pdf'))
            stop(key, key+'-book', 'Learn', 'Sprint workbook', page.folder, s['brief'], pdf=page.target(pdf))
        else:
            stop(key, key+'-brief', 'Learn', s['brief'], note=s['new_learning']+' Explain the idea using one example from class.')
        for i, (kind, title, url) in enumerate(resources.get(n, [])):
            gate = 'ia-workspace' if n == 11 else 'practice-library'
            stop(key, key+'-'+str(i), kind, title, url, active=flags[gate] and (n != 10 or course[2]['open']))
        if n == 16:
            game(key, 'city-tour', 's16-city-tour')
            game(key, 'case-run', 's16-case-run')
            game(key, 'bellwater-gazette', 's16-bellwater-gazette')
        if n in (6, 7):
            for number in ([6] if n == 6 else [16, 5]):
                story(key, number)
        if n == 3:
            for kind, title, file in [('Watch','Teaching decks','teaching-decks/index.html'), ('Case','Case file','case-file.html'),
                                      ('Check','Chapter review','chapter-review.html'), ('Write','Paper practice','paper-practice.html')]:
                stop(key, key+'-'+kind.lower(), kind, title, pages[n].target(file))
        stop(key, key+'-show', 'Show it', 'Share your work in class', note=s['product']+' Explain one decision and point to the evidence that shaped it.')

    ids = [s['id'] for r in routes.values() for s in r['stops']]
    require(len(ids) == len(set(ids)), 'Duplicate stop ID')
    robot = sims / 'robot-works'
    robot_reader = all((robot / f).is_file() for f in ['index.html', 'model.js', 'content.js', 'state.js'])
    return dict(robotReader=robot_reader, course=course, routes=routes, forms=forms, switches=switches, flags=flags)


if __name__ == '__main__':
    data = build(load(ROOT / 'course-release.json'))
    content = '// Generated by journey/build_data.py. Edit the sources, then rebuild.\n'
    content += 'globalThis.JOURNEY_DATA = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n'
    (HERE / 'data.js').write_text(content, encoding='utf-8')
    print(f"{len(data['course'])} sprints, {len(data['routes'])} routes, {len(data['forms'])} Form configurations")
