import sys, os, glob, subprocess
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, 'outils')
from planches import P
from PIL import Image
veut = sys.argv[1:]
def un(p):
    tema, pre = p['src'].split('/'); f = sorted(glob.glob('cours/brut/%s/%s_*.jpg' % (tema, pre)))
    if len(f) != 1: return p['id'] + ' : ' + str(f)
    W, H = Image.open(f[0]).size; b = [float(v) for v in p['box'].split(',')]
    box = '%d,%d,%d,%d' % (W * b[0] / 100, H * b[1] / 100, W * b[2] / 100, H * b[3] / 100)
    r = subprocess.run(['python3', '-I', 'outils/ocr.py', f[0], box, p['id'], 'lam', p['cx']], capture_output=True, text=True, env=dict(os.environ, OMP_THREAD_LIMIT='1'))
    return r.stdout + r.stderr[-300:]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(un, [p for p in P if not veut or p['id'] in veut]): print(r.strip())
