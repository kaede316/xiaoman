"""Regenerate the embedded Chinese fallback fonts after copy changes.

Run with fonttools and the SC faces from Debian fonts-noto-cjk. This is not
required to use the app or to produce a standalone HTML from the repository.
"""
import base64
import io
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

TOOLS = Path(__file__).resolve().parent
DOCS = TOOLS.parent / 'docs'
FONTS = Path('/usr/share/fonts/opentype/noto')
sources = [DOCS / 'index.html', *sorted(DOCS.glob('*.js'))]
characters = set(''.join(p.read_text(encoding='utf-8') for p in sources))
characters.update(map(chr,range(32,127)))
characters.difference_update('\r\t\n')
sheet = ['/*', (TOOLS / 'OFL.txt').read_text(encoding='utf-8').strip(), '*/']
for face, style, weight in [('Sans','Regular',400),('Serif','Bold',700)]:
    font = TTFont(FONTS / f'Noto{face}CJK-{style}.ttc', fontNumber=2)
    family = 'Xiaoman ' + face
    assert font['name'].getDebugName(1) == f'Noto {face} CJK SC'
    options = subset.Options()
    options.hinting = False
    options.layout_features = []
    options.name_IDs = [0,1,2,3,4,5,6,13,14]
    sub = subset.Subsetter(options)
    sub.populate(text=''.join(sorted(characters)))
    sub.subset(font)
    postscript = 'Xiaoman'+face+'-'+style
    for name in font['name'].names:
        labels = {1:family,3:postscript,4:family+' '+style,6:postscript}
        if name.nameID in labels:
            name.string = labels[name.nameID].encode(name.getEncoding())
    cff = font['CFF '].cff
    cff.fontNames[0] = postscript
    cff[0].FamilyName = family
    cff[0].FullName = family + ' ' + style
    font.flavor = 'woff'
    buf = io.BytesIO()
    font.save(buf)
    decoded = TTFont(io.BytesIO(buf.getvalue()))
    missing = characters - set(map(chr,decoded.getBestCmap()))
    if missing:
        raise ValueError(f'Missing letters in {face}: {sorted(missing)}')
    encoded = base64.b64encode(buf.getvalue()).decode('ascii')
    sheet.append("@font-face{font-family:'%s';font-weight:%s;font-display:swap;"
                 "src:url(data:font/woff;base64,%s) format('woff')}" % (family,weight,encoded))
    print(f'{family}: {len(characters)} characters, {len(buf.getvalue())} bytes')
(DOCS/'fonts.css').write_text('\n'.join(sheet)+'\n',encoding='utf-8')
