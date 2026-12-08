"""Copy the reviewed Sprint 4 student pages into the site and make them student-clean.

Run after a lesson changes:  python3 tools/sync_sprint04_lessons.py [path-to-lessons]
Then remake the PDFs (soffice) and run tools/check_sprint04.py.

Copies only student files. Removes builder wording a student shouldn't see
(draft status, ALIGNMENT PENDING data attributes) and adds the phone-width CSS.
"""
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / 'App/.scratch/ibds-s04-computers/lessons'
DEST = ROOT / 'sprints/computers-networks-education/lessons'
LESSONS = {
    'ibds-26-s04-d06': ['L1_Workbook.html', 'L1_Workbook_print.html'],
    'ibds-26-s04-d08': ['L3_Workbook.html', 'L3_Workbook_print.html'],
    'ibds-26-s04-d09': ['L4_Workbook.html', 'L4_Workbook_print.html', 'L4_Reference.html'],
    'ibds-26-s04-d10': ['L5_Workbook.html', 'L5_Workbook_print.html', 'L5_Reference.html'],
    'ibds-26-s04-d11': ['L6_Workbook.html', 'L6_Workbook_print.html', 'L6_Reference.html'],
}
EXTRA_CSS = ('img,video{max-width:100%;height:auto}body{overflow-wrap:anywhere}table{table-layout:fixed}'
             'button,input{max-width:100%}a:focus-visible,button:focus-visible,input:focus-visible,'
             'textarea:focus-visible,summary:focus-visible{outline:3px solid #c39a3b;outline-offset:3px}')
REPLACE = [
    ('<p>Draft: no live assessment</p>', '<p>Your teacher will post the hand-in in Classroom</p>'),
    ('Drafts stay on this device.', 'Your answers stay on this device.'),
    ('data-outcome-codes="ALIGNMENT PENDING"', 'data-outcome-codes=""'),
    ("prefix=lessonId+'-draft:'", "prefix=lessonId+'-answers:'"),
    ("outcome_codes:['ALIGNMENT PENDING']", "outcome_codes:[]"),
]


def clean(text):
    for old, new in REPLACE:
        text = text.replace(old, new)
    if EXTRA_CSS not in text:
        text = text.replace('</style>', EXTRA_CSS + '</style>', 1)
    return text


def main():
    for lesson, names in LESSONS.items():
        (DEST / lesson).mkdir(parents=True, exist_ok=True)
        for name in names:
            src = SOURCE / lesson / 'student' / name
            if not src.is_file():
                continue
            (DEST / lesson / name).write_text(clean(src.read_text()))
            print('synced', lesson, name)
        # keep any images the pages use
        for img in (SOURCE / lesson / 'student').glob('*.png'):
            shutil.copy2(img, DEST / lesson / img.name)
        # and diagrams kept in student/assets/ (L5 slides use these by HTTPS URL)
        for img in (SOURCE / lesson / 'student' / 'assets').glob('*.png'):
            (DEST / lesson / 'assets').mkdir(exist_ok=True)
            shutil.copy2(img, DEST / lesson / 'assets' / img.name)


if __name__ == '__main__':
    main()
