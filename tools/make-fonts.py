#!/usr/bin/env python3
"""Cuts the fonts for the languages Lilita One cannot write down to the characters src/text.js uses. Needs fonttools and brotli:
    ../pack-it-up/tools/.cache/venv/bin/python tools/make-fonts.py
Run it again whenever a text in one of these languages changes. The full fonts lie in tools/fonts (Open Font License)."""
import json, subprocess, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / 'fonts'
ROUND = 'MPLUSRounded1c-ExtraBold.ttf'
LANGS = {'pl': ROUND, 'tr': ROUND, 'ru': ROUND, 'ja': ROUND, 'zh-TW': ROUND, 'ko': 'Jua-Regular.ttf', 'zh-CN': 'ZCOOLKuaiLe-Regular.ttf'}
js = ("globalThis.location={search:''};globalThis.document={documentElement:{},fonts:{load:async()=>[]}};Object.defineProperty(globalThis,'navigator',{value:{languages:['en']},configurable:true});"
      "import(process.argv[1]).then(m=>{console.log(JSON.stringify(m.TEXT));process.exit()})")
TEXT = json.loads(subprocess.run(['node', '--input-type=module', '-e', js, (ROOT / 'src/text.js').as_uri()], capture_output=True, text=True, check=True).stdout)
bad = False
SPOKEN = {'level', 'restart', 'close', 'area', 'win', 'title', 'prev', 'more'} | {k for k in TEXT['en'] if k not in TEXT['de']}      # read aloud only, or not shown yet
shown = lambda words: ''.join(v for k, v in words.items() if k not in SPOKEN).replace('\u00a0', ' ')
LILITA = set('–’…')      # these may come from Lilita One, next in line in index.html
lil = TTFont(OUT / 'LilitaOne-latin.woff2').getBestCmap()
for lang, words in TEXT.items():
    if lang not in LANGS:
        miss = {c for c in shown(words) if ord(c) not in lil}
        if miss: bad = True; print(lang, 'needs a font of its own for', miss)
for lang, name in LANGS.items():
    chars = set(shown(TEXT[lang])) | set(map(chr, range(0x20, 0x7f))) | LILITA
    font = TTFont(ROOT / 'tools/fonts' / name); have = font.getBestCmap(); miss = {c for c in chars - LILITA - {'`'} if ord(c) not in have}
    if miss: bad = True; print(lang, 'missing in', name, miss)
    o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = ['ccmp', 'kern', 'locl']; o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 14]
    s = subset.Subsetter(o); s.populate(unicodes=map(ord, chars)); s.subset(font); f = OUT / f'words-{lang.lower()}.woff2'; subset.save_font(font, f, o); print(lang, f.name, f.stat().st_size)
rights = ''.join(f"{n}: {TTFont(ROOT / 'tools/fonts' / n)['name'].getDebugName(0)}\n" for n in sorted(set(LANGS.values())))
ofl = (OUT / 'OFL-lilita.txt').read_text(); (OUT / 'OFL-words.txt').write_text('The files words-*.woff2 are cut from these fonts:\n' + rights + '\n' + ofl[ofl.index('This Font Software is licensed'):])
sys.exit(bad)
