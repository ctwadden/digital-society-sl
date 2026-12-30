"""Persist one teacher-selected visibility change; strict inputs, no arbitrary paths.

"show" means now, so it also clears an "opens" date. "hide" wins over any date.
"""
from pathlib import Path
import json
import sys

def update(config, section, visibility):
    assert visibility in ('show', 'hide'), 'Choose show or hide'
    # A course section, a single game or a Journey route: all use the same show/hide switch.
    matches = [s for s in config['sections'] + config.get('games', []) + config.get('journey', []) if s['id'] == section]
    assert len(matches) == 1, 'Unknown section'
    matches[0]['visible'] = visibility == 'show'
    if visibility == 'show':
        matches[0].pop('opens', None)
    return config

if __name__ == '__main__':
    path = Path(__file__).resolve().parents[1] / 'course-release.json'
    path.write_text(json.dumps(update(json.loads(path.read_text()), *sys.argv[1:]), indent=2)+'\n')
