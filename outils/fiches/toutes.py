"""Toutes les fiches de révision, un PDF par matière (Anat, Epi, Bio, Doc, Antro), avec un sommaire cliquable et des pages numérotées de bout en bout.

Usage : NODE_PATH=$(npm root -g) python3 -B outils/fiches/toutes.py <dossier de sortie> ["Fiches Doc" | "Fiche Bio 14" …]
« Fiche Bio 14 » : un seul cours, sans sommaire. TARD : un cours arrivé après coup se met à la fin, pour ne pas bouger les pages déjà écrites dans son agenda.
"""
import glob, html, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import markdown
from pypdf import PdfReader
from fiches import CSS

ICI = os.path.dirname(os.path.abspath(__file__))
REV = os.path.join(ICI, '../../projets-claude/projet-dentaire/fiches/revision')
MATIERES = [('Fiches Anat', 'anatomia-1', 'Anatomía y fisiología I'), ('Fiches Epi', 'epidemiologia', 'Epidemiología'),
            ('Fiches Bio', 'biologia-celular', 'Biología celular'), ('Fiches Doc', 'documentacion', 'Documentación'),
            ('Fiches Antro', 'antropologia', 'Antropología')]
TARD = {'epidemiologia': ('18',)}
SOMMAIRE = """
.som{break-after:page}
.som a{display:flex;align-items:baseline;gap:8pt;color:#15181c;text-decoration:none;font-size:12.5pt;line-height:1.35;padding:4.6pt 2pt;border-bottom:1px solid #d5dee0}
.som .n{flex:none;width:34pt;font-weight:700;color:#0b5d63}.som .t{flex:1}.som .p{flex:none;color:#5f686d}"""
cle = lambda t: [int(x) for x in t.split('.')]
serre = lambda x: re.sub(r'\s+', '', x)       # un titre sur deux lignes perd son espace dans les signets


def corps(md):
    h = markdown.markdown(re.sub(r'(\d) %', '\\1\u00a0%', md), extensions=['tables', 'sane_lists'])   # « 75 % » ne se coupe jamais en fin de ligne
    h = re.sub(r'<li>\(d\)\s*', '<li class="d"><span class="tag">detalle</span> ', h)
    h = re.sub(r'<p>\(d\)\s*', '<p class="d"><span class="tag">detalle</span> ', h)
    return re.sub(r'<table>.*?</table>', lambda m: m.group(0).replace('<table>', '<table class="court">', 1) if m.group(0).count('<tr>') <= 10 else m.group(0), h, flags=re.S)


def page(fiches, matiere, pages):
    som = ''.join('<a href="#f%s"><span class="n">%s</span><span class="t">%s</span><span class="p">%s</span></a>'
                  % (t.replace('.', '-'), t, html.escape(titre), pages.get(t, '000')) for t, titre, _ in fiches)
    return ('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Fiches · %s</title><style>%s%s</style></head><body>'
            '<nav class="som"><h1>%s · toutes les fiches</h1>%s</nav>%s</body></html>'
            % (html.escape(matiere), CSS, SOMMAIRE, html.escape(matiere), som,
               ''.join('<section class="fiche" id="f%s">%s</section>' % (t.replace('.', '-'), corps(md)) for t, _, md in fiches)))


def imprime(src, pdf):
    subprocess.run(['node', os.path.join(ICI, 'pdf.cjs'), src, pdf], check=True)


def debuts(pdf, fiches):
    """La page où commence chaque fiche, lue dans les signets du PDF."""
    r = PdfReader(pdf); sig = {}
    def lit(o):
        for x in o:
            if isinstance(x, list): lit(x)
            else: sig.setdefault(serre(x.title), r.get_destination_page_number(x) + 1)
    lit(r.outline)
    return {t: sig[serre('%s · %s' % (t, titre))] for t, titre, _ in fiches}, len(r.pages)


def fait(nom, dossier, matiere, sortie, seul=None):
    fiches = []
    rang = lambda f: (os.path.basename(f)[5:-3] in TARD.get(dossier, ()), cle(os.path.basename(f)[5:-3]))
    for f in sorted(glob.glob(os.path.join(REV, dossier, 'tema-%s.md' % (seul or '*'))), key=rang):
        md = open(f, encoding='utf-8').read(); t = os.path.basename(f)[5:-3]
        fiches.append((t, re.sub(r'^#\s*%s\s*·\s*' % re.escape(t), '', md.splitlines()[0]).strip(), md))
    if not fiches: return print(nom, ': pas encore de fiches')
    src, pdf = os.path.join(sortie, dossier + '.html'), os.path.join(sortie, nom + '.pdf')
    pages = {}
    if seul:
        open(src, 'w', encoding='utf-8').write(re.sub(r'<nav class="som">.*?</nav>', '', page(fiches, matiere, pages), flags=re.S)); imprime(src, pdf); os.remove(src)
        return print(nom, len(PdfReader(pdf).pages), 'pages', flush=True)
    for _ in range(2):                       # deux passages : le premier donne les pages, le second les écrit au sommaire
        open(src, 'w', encoding='utf-8').write(page(fiches, matiere, pages)); imprime(src, pdf); pages, n = debuts(pdf, fiches)
    assert list(pages.values()) == sorted(pages.values()) and all('>%s</span></a>' % p in open(src, encoding='utf-8').read() for p in pages.values())
    os.remove(src); print(nom, len(fiches), 'fiches', n, 'pages', pages, flush=True)


if __name__ == '__main__':
    voulu = sys.argv[2:]                     # par exemple « Fiches Anat » pour une seule matière
    for m in MATIERES:
        if not voulu or m[0] in voulu: fait(*m, os.path.abspath(sys.argv[1]))
        for v in voulu:                      # « Fiche Bio 14 »
            if v.startswith(m[0].replace('Fiches', 'Fiche') + ' '): fait(v, m[1], m[2], os.path.abspath(sys.argv[1]), v.split()[-1])
