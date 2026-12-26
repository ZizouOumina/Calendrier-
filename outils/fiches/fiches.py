"""Fiches de révision : fiches/revision/<matière>/tema-X.md → une page HTML (puis PDF avec pdf.cjs).

Usage : python3 fiches.py <sortie.html> "<titre>" tema-a.md tema-b.md …
Une puce ou un paragraphe qui commence par « (d) » est un détail (carte detalle) : il sort en gris.
"""
import html, re, sys
import markdown

CSS = """@page{size:A4;margin:13mm 14mm 14mm}
*{box-sizing:border-box}
body{font:10.5pt/1.45 'Helvetica Neue',Arial,sans-serif;color:#15181c;margin:0}
.fiche+.fiche{break-before:page}
h1{font-size:18pt;line-height:1.2;margin:0 0 10pt;padding:8pt 11pt;background:#0b5d63;color:#fff;border-radius:4px}
h2{font-size:13.5pt;color:#0b5d63;margin:14pt 0 6pt;padding-bottom:2pt;border-bottom:1.5px solid #0b5d63;break-after:avoid}
h3{font-size:11.5pt;margin:11pt 0 4pt;break-after:avoid}
p{margin:0 0 5pt}
ul,ol{margin:0 0 6pt;padding-left:16pt}
li{margin:0 0 2.5pt}
li>ul,li>ol{margin:2pt 0 0}
strong{color:#000}
table{border-collapse:collapse;width:100%;margin:4pt 0 9pt;font-size:9.5pt}
th,td{border:1px solid #c5d1d4;padding:3pt 5pt;vertical-align:top;text-align:left}
th{background:#e3eef0}
tr{break-inside:avoid}
.court{break-inside:avoid}
td:first-child{font-weight:600;background:#f5f9f9}
.d{color:#5f686d;font-size:9.5pt}
.d strong{color:#3c4448}
.tag{font-size:7pt;font-weight:400;border:1px solid #9aa3a7;border-radius:3px;padding:0 3px;margin-right:3px;color:#5f686d;vertical-align:1px}"""


def rendre(mds, titre, out):
    parts = []
    for p in mds:
        h = markdown.markdown(open(p, encoding='utf-8').read(), extensions=['tables', 'sane_lists'])
        h = re.sub(r'<li>\(d\)\s*', '<li class="d"><span class="tag">detalle</span> ', h)
        h = re.sub(r'<p>\(d\)\s*', '<p class="d"><span class="tag">detalle</span> ', h)
        # un petit tableau (une table 2×2 surtout) reste entier sur sa page
        h = re.sub(r'<table>.*?</table>', lambda m: m.group(0).replace('<table>', '<table class="court">', 1) if m.group(0).count('<tr>') <= 10 else m.group(0), h, flags=re.S)
        parts.append('<section class="fiche">%s</section>' % h)
    doc = ('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>%s</title><style>%s</style></head><body>%s</body></html>'
           % (html.escape(titre), CSS, ''.join(parts)))
    open(out, 'w', encoding='utf-8').write(doc)


if __name__ == '__main__':
    out, titre, *mds = sys.argv[1:]
    rendre(mds, titre, out)
    print(out, len(mds), 'fiche(s)')
