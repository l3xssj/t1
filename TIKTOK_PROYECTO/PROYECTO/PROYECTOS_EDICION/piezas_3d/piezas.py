"""Piezas de ordenador en 3D, hechas a mano con cajas y cilindros. Sin marcas reales.
Uso: python piezas.py PIEZA salida [desde hasta [ancho [muestras]]]   (1 unidad = 1 cm)"""
import bpy, sys, math, random, os
from mathutils import Vector, Matrix
V = Vector; pi = math.pi; AQ = os.path.dirname(os.path.abspath(__file__))
nom, sal = sys.argv[1], sys.argv[2]; a = sys.argv[3:]; F0, F1 = (int(a[0]), int(a[1])) if len(a) > 1 else (0, -1); ANCHO = int(a[2]) if len(a) > 2 else 1080; SPP = int(a[3]) if len(a) > 3 else 24
bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; C = S.collection; rnd = random.Random(7)
def hexa(h): return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)
MATS = {}
def mat(n, col='#888888', met=0., rug=.5, coat=0., em=0., trans=0., bump=0., esc=40., spec=.5, alpha=1.):
    if n in MATS: return MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Base Color'].default_value = hexa(col); I['Metallic'].default_value = met; I['Roughness'].default_value = rug; I['Coat Weight'].default_value = coat; I['Specular IOR Level'].default_value = spec; I['Transmission Weight'].default_value = trans; I['Alpha'].default_value = alpha
    if em: I['Emission Color'].default_value = hexa(col); I['Emission Strength'].default_value = em
    if bump:
        no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = esc; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = bump; bu.inputs['Distance'].default_value = .02; tc = nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(tc.outputs['Object'], no.inputs['Vector']); nt.links.new(no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], I['Normal'])
    MATS[n] = m; return m
VERDE = lambda: mat('pcb', '#0b4a38', 0, .38, .5, bump=.12, esc=9); NEGRO = lambda: mat('negro', '#0d1012', 0, .42, .25, bump=.1, esc=60); PCBN = lambda: mat('pcbn', '#10201c', 0, .35, .55, bump=.12, esc=9)
ORO = lambda: mat('oro', '#f0b23c', 1, .22); ACERO = lambda: mat('acero', '#c9cfd2', 1, .28); ALU = lambda: mat('alu', '#a9b1b6', 1, .42, bump=.05, esc=120); CHIP = lambda: mat('chip', '#16181a', 0, .55, .1, bump=.15, esc=90); PLAS = lambda: mat('plas', '#1b1f22', 0, .5); BLANCO = lambda: mat('blanco', '#f2f4f1', 0, .5); OSC = lambda: mat('osc', '#050607', 0, .7); CREMA = lambda: mat('crema', '#d8c39a', 0, .5); GRIS = lambda: mat('gris', '#565e63', .2, .45)
def une(o, padre=None, m=None, bis=0., seg=3):
    if m: o.data.materials.append(m)
    if bis:
        x = o.modifiers.new('b', 'BEVEL'); x.width = bis; x.segments = seg; x.limit_method = 'ANGLE'
        for p in o.data.polygons: p.use_smooth = True
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL')
    if padre: o.parent = padre
    return o
def malla(n, vs, fs): me = bpy.data.meshes.new(n); me.from_pydata(vs, [], fs); me.update(); o = bpy.data.objects.new(n, me); C.objects.link(o); return o
def caja(x, y, z, w, d, h, m, padre=None, bis=.0, rz=0): # centro en x,y; base en z
    o = malla('c', [(sx * w / 2, sy * d / 2, sz * h) for sz in (0, 1) for sy in (-1, 1) for sx in (-1, 1)], [(0, 2, 3, 1), (4, 5, 7, 6), (0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]); o.location = (x, y, z); o.rotation_euler.z = rz; return une(o, padre, m, bis)
def cil(x, y, z, r, h, m, padre=None, bis=.0, n=64, r2=None):
    r2 = r if r2 is None else r2; vs = [(r * math.cos(2 * pi * i / n), r * math.sin(2 * pi * i / n), 0) for i in range(n)] + [(r2 * math.cos(2 * pi * i / n), r2 * math.sin(2 * pi * i / n), h) for i in range(n)]
    o = malla('y', vs, [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); o.location = (x, y, z)
    for p in o.data.polygons[2:]: p.use_smooth = True
    return une(o, padre, m, bis)
def aro(x, y, z, r1, r2, h, m, padre=None, bis=0, n=96): # anillo
    vs = []; fs = []
    for i in range(n): c, s = math.cos(2 * pi * i / n), math.sin(2 * pi * i / n); vs += [(r1 * c, r1 * s, 0), (r2 * c, r2 * s, 0), (r2 * c, r2 * s, h), (r1 * c, r1 * s, h)]
    for i in range(n): j = (i + 1) % n; q = lambda k: (4 * i + k, 4 * j + k); fs += [(4*i+1, 4*j+1, 4*j+2, 4*i+2), (4*i+2, 4*j+2, 4*j+3, 4*i+3), (4*i+3, 4*j+3, 4*j, 4*i), (4*i, 4*j, 4*j+1, 4*i+1)]
    o = malla('a', vs, fs); o.location = (x, y, z)
    return une(o, padre, m, bis)
def prisma(pts, z, h, m, padre=None, bis=0): # contorno 2D antihorario extruido
    n = len(pts); o = malla('p', [(x, y, 0) for x, y in pts] + [(x, y, h) for x, y in pts], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]); o.location.z = z; return une(o, padre, m, bis)
FU = {}
def texto(s, x, y, z, t, m, padre=None, rz=0, al='CENTER', peso=''):
    f = FU.get(peso) or bpy.data.fonts.load(f'{AQ}/fuentes/Archivo{peso}.ttf'); FU[peso] = f; cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.font = f; cu.size = t; cu.align_x = al; cu.align_y = 'CENTER'; cu.extrude = .002; o = bpy.data.objects.new('t', cu); C.objects.link(o); o.location = (x, y, z); o.rotation_euler.z = rz; cu.materials.append(m)
    if padre: o.parent = padre
    return o
def vacio(x=0, y=0, z=0, padre=None): o = bpy.data.objects.new('v', None); C.objects.link(o); o.location = (x, y, z); o.parent = padre; return o
def smd(x0, y0, x1, y1, z, n, padre, evita=()): # condensadores y resistencias sueltos
    for _ in range(n):
        for _ in range(30):
            x, y = rnd.uniform(x0, x1), rnd.uniform(y0, y1)
            if not any(abs(x - e[0]) < e[2] / 2 + .14 and abs(y - e[1]) < e[3] / 2 + .14 for e in evita): break
        else: continue
        g = rnd.random() < .5; w, d = (.16, .08) if g else (.08, .16); caja(x, y, z, w * .56 if g else w, d if g else d * .56, .06, rnd.choice([CREMA(), CHIP()]), padre); [caja(x + (k * w * .39 if g else 0), y + (0 if g else k * d * .39), z, w * .22 if g else w, d if g else d * .22, .062, ACERO(), padre) for k in (-1, 1)]
def dedos(x0, x1, y, z, h, n, padre, saltos=(), eje='x', ancho=.6, gros=.012): # contactos dorados
    for i in range(n):
        u = x0 + (x1 - x0) * (i + .5) / n; p = (x1 - x0) / n
        if any(q0 < u < q1 for q0, q1 in saltos): continue
        caja(*((u, y) if eje == 'x' else (y, u)), z, *((p * ancho, h) if eje == 'x' else (h, p * ancho)), gros, ORO(), padre)
def tornillo(x, y, z, r, padre): cil(x, y, z, r, .12, ACERO(), padre, .02); [caja(x, y, z + .121, r * 1.1, r * .24, .004, OSC(), padre, rz=q) for q in (.4, .4 + pi / 2)]
def chip(x, y, z, w, d, h, padre, t=None, tt=.2): caja(x, y, z, w, d, h, CHIP(), padre, .02); cil(x - w / 2 + .1, y + d / 2 - .1, z + h, .03, .003, GRIS(), padre, n=16); (t and texto(t, x, y, z + h + .001, tt, mat('serig', '#9aa3a1', 0, .6), padre))
# ---------- piezas ----------
def m2(padre=None, rot=None):
    g = vacio(padre=padre); r = .175; arco = [(4 - r * math.sin(t * pi / 12), r * math.cos(t * pi / 12)) for t in range(13)]; mu = (.5, .67); pts = [(-4, -1.1), (4, -1.1)] + arco[::-1] + [(4, 1.1), (-4, 1.1), (-4, mu[1]), (-3.62, mu[1]), (-3.62, mu[0]), (-4, mu[0])]
    prisma(pts, 0, .08, PCBN(), g, .008); dedos(-1.02, 1.02, -3.82, .08, .3, 36, g, [(mu[0] - .04, mu[1] + .04)], 'y')
    chip(-2.2, .05, .08, 1.15, 1.35, .1, g); chip(-.85, .3, .08, 1., .8, .1, g); chip(.75, 0, .08, 1.35, 1.75, .12, g); chip(2.45, 0, .08, 1.35, 1.75, .12, g)
    smd(-3.4, -.95, 3.5, .95, .08, 60, g, [(-2.2, .05, 1.15, 1.35), (-.85, .3, 1, .8), (.75, 0, 1.35, 1.75), (2.45, 0, 1.35, 1.75), (4, 0, .7, .7)]); aro(3.98, 0, .08, .19, .3, .006, ORO(), g)
    if rot: caja(.8, 0, .202, 4.7, 1.5, .012, mat('etiq', '#e9ece8', 0, .55), g, .004); texto(rot, .8, 0, .215, .8, mat('tinta', '#10261f', 0, .6), g, peso='B')
    return g
def sata(padre=None):
    g = vacio(padre=padre); caja(0, 0, 0, 10, 7, .7, mat('carcasa', '#23282b', .85, .4, bump=.06, esc=150), g, .12); caja(.2, 0, .69, 7.6, 5.4, .02, mat('etiq2', '#eef1ec', 0, .5), g, .008); texto('SSD', -.9, .45, .715, 2.1, mat('tinta2', '#10261f', 0, .6), g, peso='B'); texto('2,5"', -2.15, -1.45, .715, .75, mat('tinta2'), g); caja(2.6, -1.4, .711, 1.7, 1.1, .004, ORO(), g)
    caja(-5.02, .4, .12, .5, 4.6, .42, OSC(), g, .03); dedos(-1.6, 2.4, -5.18, .3, .3, 22, g, [(.05, .55)], 'y'); [cil(sx * 4.4, sy * 3.05, .7, .13, .02, ACERO(), g) for sx in (-1, 1) for sy in (-1, 1)]; return g
def hdd(padre=None):
    g = vacio(padre=padre); f = mat('fund', '#8d959a', 1, .5, bump=.25, esc=70); caja(0, 0, 0, 14.7, 10.2, .5, f, g, .1); [caja(0, s * 4.95, 0, 14.7, .32, 2., f, g, .08) for s in (-1, 1)]; [caja(s * 7.2, 0, 0, .32, 10.2, 2., f, g, .08) for s in (-1, 1)]; aro(-2.2, 0, .5, 4.72, 4.95, 1.1, f, g)
    esp = mat('plato', '#e6ebee', 1, .24); d = vacio(-2.2, 0, 0, g); [cil(0, 0, .8 + k * .38, 4.6, .1, esp, d, .02, 160) for k in range(2)]; cil(0, 0, 1.2, 1.25, .28, ACERO(), d, .05); aro(0, 0, 1.48, .7, 1.1, .03, mat('alu'), d) if 'alu' in MATS else aro(0, 0, 1.48, .7, 1.1, .03, ALU(), d); [tornillo(.9 * math.cos(k * pi / 3), .9 * math.sin(k * pi / 3), 1.48, .14, d) for k in range(6)]
    b = vacio(4.35, -2.7, 0, g); cil(0, 0, .5, .85, 1.25, ALU(), b, .06); tornillo(0, 0, 1.75, .3, b); L = 5.6; prisma([(-.75, -.45), (.2, -.75), (.2, .75), (-.75, .55), (-L, .16), (-L, -.16)], 1.42, .12, ALU(), b, .02); caja(-L - .28, 0, 1.36, .5, .28, .09, OSC(), b, .01); prisma([(.2, -.6), (1.7, -1.3), (2.1, 0), (1.7, 1.3), (.2, .6)], 1.2, .3, mat('cobre', '#b8713a', 1, .35), b, .06)
    prisma([(5.2, -4.6), (7., -4.6), (7., -.5), (5.8, -.9)], .5, 1.45, ACERO(), g, .08); caja(5.4, 3, .5, 2.6, 2.6, .25, VERDE(), g, .02); [cil(sx * 6.75, sy * 4.45, 2., .2, .03, OSC(), g) for sx in (-1, 1) for sy in (-1, 1)]; return g, d, b
def ram(padre=None, tipo=4, col=None, rot=True):
    """De pie en el plano XY: la muesca queda abajo. DDR4 y DDR5 la tienen en sitios distintos."""
    g = vacio(padre=padre); mu = {4: .55, 5: -.42}[tipo]; W, H = 13.3, 3.1; p = VERDE() if tipo == 4 else PCBN(); cu = .17; pts = [(-W/2, -H/2), (mu - cu, -H/2), (mu - cu, -H/2 + .42), (mu + cu, -H/2 + .42), (mu + cu, -H/2), (W/2, -H/2), (W/2, -.3), (W/2 - .22, -.2), (W/2 - .22, .1), (W/2, .2), (W/2, H/2), (-W/2, H/2), (-W/2, .2), (-W/2 + .22, .1), (-W/2 + .22, -.2), (-W/2, -.3)]
    prisma(pts, 0, .12, p, g, .012); dedos(-W/2 + .3, W/2 - .3, -H/2 + .19, .12, .3, 72, g, [(mu - .24, mu + .24)]); xs = [-5.35, -3.95, -2.55, -1.15, 1.15, 2.55, 3.95, 5.35]; [chip(x, .35, .12, 1.05, 1.35, .11, g) for x in xs]; chip(0, .45, .12, .55, .8, .09, g); smd(-6.3, -.85, 6.3, -.45, .12, 46, g); smd(-6.3, 1.2, 6.3, 1.4, .12, 26, g)
    if rot: caja(-3.2, .38, .232, 5.4, 1.2, .012, mat('etiq', '#e9ece8', 0, .55), g, .004); texto(f'DDR{tipo}', -3.2, .4, .246, .95, mat('tinta', '#10261f', 0, .6), g, peso='B')
    return g
def ventilador(x, y, z, r, padre, n=9, m=None):
    aro(x, y, z, r, r + .16, 1.1, PLAS(), padre, .04); cil(x, y, z - .1, r + .02, .1, OSC(), padre); v = vacio(x, y, z + .28, padre); m = m or mat('aspa', '#2a3135', 0, .38, .3); cil(0, 0, -.1, r * .3, .72, PLAS(), v, .08); cil(0, 0, .62, r * .2, .015, ORO(), v); vs, fs = [], []; K = 9
    for b in range(n):
        q = 2 * pi * b / n; base = len(vs)
        for i in range(K):
            t = i / (K - 1); rr = r * (.27 + .69 * t); av = q + .55 * t; w = .36 + .1 * t
            for s in (0, 1): an = av + (s - .5) * w * (1.25 - .3 * t); vs.append((rr * math.cos(an), rr * math.sin(an), (.06 if s == 0 else .5) + .05 * math.sin(t * pi)))
        for i in range(K - 1): fs.append((base + 2*i, base + 2*i + 2, base + 2*i + 3, base + 2*i + 1))
    o = malla('aspas', vs, fs); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; x_ = o.modifiers.new('s', 'SOLIDIFY'); x_.thickness = .06; une(o, v, m); return v
def gpu(padre=None, L=24.):
    g = vacio(padre=padre); H = 11.2; caja(0, -.2, 0, L - .6, H - 1.2, .16, PCBN(), g, .01); caja(0, 0, -.35, L, H - .4, .3, mat('placa_tr', '#2f363a', .9, .4, bump=.05, esc=140), g, .08); c = mat('coraza', '#1a1e21', .15, .42, .2); caja(0, 0, .5, L - .8, H - 1.6, 1.9, ALU(), g)
    k = .9; pts = [(-L/2, -H/2 + k), (-L/2 + k, -H/2 + .2), (L/2 - 2.2, -H/2 + .2), (L/2, -H/2 + 2), (L/2, H/2 - k), (L/2 - k, H/2), (-L/2 + 2.2, H/2), (-L/2, H/2 - 2)]; R = 4.55; vs = []; xs = (-L/4 - .1, L/4 + .1)
    o = prisma(pts, 2., 1.5, c, g)
    for x in xs:
        q = cil(x, 0, 1., R + .1, 4, None, None, n=96); q.hide_render = True; q.parent = g; b = o.modifiers.new('h', 'BOOLEAN'); b.object = q; b.solver = 'EXACT'
    b = o.modifiers.new('b', 'BEVEL'); b.width = .14; b.segments = 3; b.limit_method = 'ANGLE'
    fs = [ventilador(x, 0, 2.3, R, g) for x in xs]; [prisma([(x0, y0), (x0 + 1.5 * s, y0), (x0 + 1.9 * s, y0 + .55 * s2), (x0 + .4 * s, y0 + .55 * s2)][::(1 if s * s2 > 0 else -1)], 3.5, .03, ORO(), g) for x0, y0, s, s2 in ((-1.1, 3.9, 1, 1), (1.1, -4.4, -1, -1))]
    caja(-L/2 - .15, .3, -.4, .14, H + 1.2, 4.2, ACERO(), g, .02); [caja(-L/2 - .22, y, .5, .06, 1.7, .7, OSC(), g, .02) for y in (-3.4, -1., 1.4)]; [caja(-L/2 - .22, -4.6 + k * .55, 2.2, .06, .3, 1.1, OSC(), g) for k in range(17)]; caja(-2.6, -H/2 - .25, .0, 8.4, .9, .16, PCBN(), g); dedos(-6.7, 1.5, -H/2 - .38, .16, .5, 40, g, [(-4.4, -4.05)]); caja(L/2 - 4, H/2 - .2, .3, 2.2, .7, 1.1, OSC(), g, .05); return g, fs
def cpu(padre=None, t='CPU'):
    g = vacio(padre=padre); caja(0, 0, 0, 3.75, 3.75, .1, VERDE(), g, .01); smd(-1.8, -1.8, 1.8, -1.58, .1, 16, g); smd(-1.8, 1.58, 1.8, 1.8, .1, 16, g); prisma([(-1.72, -1.3), (-1.3, -1.3), (-1.3, -1.5), (1.3, -1.5), (1.3, -1.3), (1.72, -1.3), (1.72, 1.3), (1.3, 1.3), (1.3, 1.5), (-1.3, 1.5), (-1.3, 1.3), (-1.72, 1.3)], .1, .12, ALU(), g, .03); caja(0, 0, .2, 2.7, 2.7, .16, mat('ihs', '#c3c9cc', 1, .3, bump=.06, esc=200), g, .05); prisma([(-1.84, 1.5), (-1.5, 1.84), (-1.84, 1.84)][::-1], .1, .006, ORO(), g)
    if t: texto(t, 0, .05, .362, 1.0, mat('laser', '#3b4144', .6, .6), g, peso='B')
    return g
def ranuraram(x, y, z, L, padre): caja(x, y, z, .72, L, .75, OSC(), padre, .04); caja(x, y, z + .74, .2, L - .9, .03, mat('hueco', '#000000', 0, .9), padre); [caja(x, y + s * (L / 2 + .1), z, .56, .5, 1.15, BLANCO(), padre, .06) for s in (-1, 1)]; caja(x, y + .55, z + .4, .22, .16, .36, mat('osc'), padre)
def placa(padre=None, ram_en=(1, 3), conm2=True, zocalo=True, solo=False):
    g = vacio(padre=padre); caja(0, 0, -.16, 24.4, 24.4, .16, VERDE(), g, .02); tr = mat('pista', '#17745a', .1, .35, .5)
    for k in range(110): # pistas en ángulo, cada una a su altura para que no se pisen
        x, y = rnd.uniform(-11, 11), rnd.uniform(-11, 11); z = .002 + k * .00006; h = rnd.random() < .5
        for _ in range(3):
            L = rnd.uniform(.6, 3.2) * rnd.choice((-1, 1)); h = not h
            if abs((x if h else y) + L) > 11.6: L = -L
            caja(x + L / 2 if h else x, y if h else y + L / 2, 0, abs(L) + .05 if h else .05, .05 if h else abs(L) + .05, z, tr, g); x, y = (x + L, y) if h else (x, y + L)
    ds = mat('disip', '#2b3236', .9, .38, bump=.05, esc=140)
    [caja(-3.6, 11 - 0, 0, 9, .1, .1, ds, g)]; [caja(-8.1 + .0, 4.6 + i * .62, 0, 2., .42, 2.3, ds, g, .05) for i in range(9)]; [caja(-6. + i * .62, 11.0, 0, .42, 1.6, 2., ds, g, .05) for i in range(13)]
    for i, (h, w) in enumerate(((1.6, 1.5), (3., 1.7), (1.4, 3.), (2.6, 1.6))): caja(-11.2, 10.2 - i * 2.3, 0, 2.2, w, h, ACERO(), g, .06)
    caja(-2., 6., 0, 4.7, 4.7, .3, mat('marco', '#3b4448', .9, .35), g, .06); c = cpu(g); c.location = (-2, 6, .3)
    rs = []; [ranuraram(4. + i * 1.08, 5., 0, 14.2, g) for i in range(4)]
    for i in ram_en: r = ram(g, 4, rot=False); r.matrix_local = Matrix.Translation((4. + i * 1.08 + .06, 5., 1.95)) @ Matrix(((0, 0, -1, 0), (-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))); rs.append(r)
    for y in (-3.4, -8.6): caja(-3.4, y, 0, 9.2, .75, 1.05, OSC(), g, .04); caja(-3.4, y, 1.04, 8.6, .16, .02, mat('hueco'), g); caja(1.45, y, 0, .5, .6, 1.2, BLANCO(), g, .05)
    if conm2: r = m2(g); r.location = (-3., -6., .35); caja(-7.15, -6, 0, .5, 2.3, .5, OSC(), g, .03); cil(1.1, -6, 0, .25, .34, ORO(), g); tornillo(1., -6, .42, .28, g)
    caja(6.8, -6.6, 0, 4.6, 4.6, .9, ds, g, .12); [caja(5.1 + i * .68, -6.6, .88, .34, 4.2, .35, ds, g, .05) for i in range(6)]; texto('1', 6.8, -6.6, 1.24, 1.8, ORO(), g, peso='B') if False else None
    for x, y in [(-6.2, 2.6), (-5.3, 2.6), (-4.4, 2.6), (-3.5, 2.6), (1.6, 9.6), (1.6, 8.7), (1.6, 7.8), (-9.8, -1), (-9.8, -2), (2.6, -1.4), (2.6, -11), (3.4, -11), (9.6, -10.6)]: cil(x, y, 0, .33, .95, mat('cond', '#22282b', .3, .4), g, .04, 32); cil(x, y, .95, .27, .01, ACERO(), g, n=32)
    for i in range(4): caja(11.2, -1.5 - i * 1.15, 0, 1.6, 1., .8, OSC(), g, .04)
    caja(11.4, 5, 0, 1.1, 5.2, 1.1, BLANCO(), g, .04); smd(-11, -11.4, 11, 3.5, 0, 170, g, [(-3.4, -3.4, 9.6, 1.2), (-3.4, -8.6, 9.6, 1.2), (-3, -6, 9.5, 2.6), (6.8, -6.6, 5, 5)]); [chip(x, y, 0, w, w, .14, g) for x, y, w in ((-9.3, -5, 1.3), (-9.6, -8.8, 1.), (3.1, -3.3, 1.1), (9.3, -1.6, .9))]; return g, rs
def torre(padre=None):
    """Como en una caja de verdad vista por el cristal: puertos detrás (izquierda) y ventiladores delante (derecha)."""
    g = vacio(padre=padre); ch = mat('chapa', '#1b2023', .7, .4, bump=.04, esc=150); den = mat('dentro', '#3a4449', .5, .5, bump=.03, esc=120); W, D, H = 21., 42., 44.; caja(0, 0, 0, W, D, .5, ch, g, .15); caja(0, 0, H - .5, W, D, .5, mat('techo', '#14181a', .1, .75), g, .15); caja(-W/2 + .15, 0, 0, .3, D, H, den, g, .1); caja(0, -D/2 + .15, 0, W, .3, H, den, g, .1); caja(0, 0, 0, W, D, 9.5, ch, g, .2); caja(0, D/2 - .3, 0, W, .8, H, mat('malla', '#20272a', .6, .5), g, .3); [caja(W/2 - .15, s * (D/2 - .35), .5, .3, .7, H - 1, ch, g, .08) for s in (-1, 1)]
    luz = mat('luz', '#ffb938', 0, .4, em=6.); vs = []
    for k in range(3): q = vacio(0, D/2 + .1, 14.5 + k * 11.6, g); q.rotation_euler = (-pi / 2, 0, 0); aro(0, 0, 0, 5.05, 5.4, .25, luz, q); v = ventilador(0, 0, -.7, 4.9, q, 9, mat('aspa2', '#9aa8a6', 0, .35, .3)); vs.append(v)
    p, rs = placa(g); p.matrix_local = Matrix.Translation((-W/2 + .9, -7.5, 27.)) @ Matrix(((0, 0, 1, 0), (1, 0, 0, 0), (0, 1, 0, 0), (0, 0, 0, 1))); [caja(0, 1.58, -.14, 12.7, .42, .5, mat('luz2', '#ffcf6a', 0, .4, em=3.), r, .05) for r in rs]
    t, fs = gpu(g, 24.); t.matrix_local = Matrix.Translation((-2.4, -8., 22.6)) @ Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, -1, 0), (0, 0, 0, 1))); caja(1, 5.62, 1.6, 15, .12, .45, luz, t, .03); q = vacio(-4.2, -9.5, 33, g); q.rotation_euler = (0, pi / 2, 0); [caja(0, 0, -1.5 + k * .42, 10.6, 10.6, .22, ALU(), q, .02) for k in range(11)]; vs.append(ventilador(0, 0, 3.3, 5.2, q, 9, mat('aspa2'))); aro(0, 0, 4.3, 5.25, 5.55, .2, luz, q)
    for y, z, e in ((-2, 41, 2300), (10, 28, 2000), (-6, 13, 1000)): l = bpy.data.lights.new('i', 'AREA'); l.energy = e; l.size = 12; l.color = (1, .93, .8); o = bpy.data.objects.new('i', l); C.objects.link(o); o.parent = g; o.location = (7, y, z); o.rotation_euler = (V((-8, -8, 28)) - V((7, y, z))).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = False
    return g, vs, fs
def fuente(padre=None):
    g = vacio(padre=padre); ch = mat('chapa', '#1a1f22', .7, .42, bump=.05, esc=150); caja(0, 0, 0, 15, 14, 8.6, ch, g, .18); cil(0, 0, 8.4, 6.2, .24, OSC(), g, n=96); v = ventilador(0, 0, 7.6, 5.9, g, 9); [aro(0, 0, 8.72, r, r + .12, .12, ACERO(), g) for r in (1.5, 2.9, 4.3, 5.7)]; [caja(0, 0, 8.7, 12.2, .14, .12, ACERO(), g, rz=q) for q in (pi / 4, 3 * pi / 4)]
    e = vacio(0, -7.02, 4.3, g); e.rotation_euler = (pi / 2, 0, 0); caja(0, 0, 0, 12.4, 6.4, .03, mat('etiq', '#e9ece8', 0, .55), e); texto('650 W', 0, .55, .04, 3.1, mat('tinta', '#10261f', 0, .6), e, peso='B'); texto('potencia total', 0, -1.75, .04, 1.15, mat('tinta'), e); return g, v
def enchufe(n, x, padre):
    fil, col = 2, (6 if n == 16 else n // 2); p = .52 if n == 16 else .62; W, H = col * p + .22, fil * p + .22; g = vacio(x, 0, 0, padre); caja(0, 0, 0, W, 2., H, OSC(), g, .05)
    for i in range(col):
        for j in range(fil): u = (i - (col - 1) / 2) * p; w = .11 + p / 2 + j * p; q = p / .62; caja(u, -1.02, w - .22 * q, .46 * q, .1, .44 * q, ORO(), g, .03); caja(u, -1.055, w - .13 * q, .25 * q, .1, .26 * q, mat('hueco', '#000000', 0, .9), g); c = cil(u, 0, 0, .19, 9, mat('cable', '#202527', 0, .5), g, n=20); c.rotation_euler = (-pi / 2, 0, 0); c.location = (u, .95, w)
    if n == 16: caja(0, 0, H - .03, 1.5, 2., .34, OSC(), g, .04); [caja((k - 1.5) * .32, -1.02, H + .05, .2, .1, .17, ORO(), g, .02) for k in range(4)]
    else: caja(0, -.2, H - .02, .9, 1.2, .2, PLAS(), g, .05)
    return g
def externo(padre=None):
    g = vacio(padre=padre); caja(0, 0, 0, 11, 7.6, 1.3, mat('azulado', '#2c3a42', .5, .38, .3), g, .35, ); caja(0, 0, 1.29, 9.2, .5, .03, ORO(), g, .01); cil(4.4, -2.7, 1.3, .16, .02, mat('led', '#7dffb0', 0, .4, em=8), g); caja(-5.6, 0, .4, .5, 1.1, .5, ACERO(), g, .03); k = vacio(-6.0, 0, 0, g); caja(-1., 0, .28, 1.9, 1.5, .75, OSC(), k, .12); caja(-.0, 0, .45, .5, .9, .38, ACERO(), k); c = cil(0, 0, 0, .24, 14, mat('cable', '#202527', 0, .5), k, n=24); c.rotation_euler = (0, -pi / 2, 0); c.location = (-1.8, 0, .65); return g, k
# ---------- escena ----------
def luz(x, y, z, e, t, col=(1, 1, 1), a=(0, 0, 0)):
    l = bpy.data.lights.new('l', 'AREA'); l.energy = e; l.size = t; l.color = col; o = bpy.data.objects.new('l', l); C.objects.link(o); o.location = (x, y, z); o.rotation_euler = (V(a) - V((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); C.objects.link(cam); S.camera = cam; cam.data.sensor_fit = 'HORIZONTAL'
def mira(p, a, lente=70, foco=None, f=None):
    cam.location = p; cam.rotation_euler = (V(a) - V(p)).to_track_quat('-Z', 'Y').to_euler(); cam.data.lens = lente; cam.data.clip_end = 1000
    if f: cam.data.dof.use_dof = True; cam.data.dof.focus_distance = foco or (V(a) - V(p)).length; cam.data.dof.aperture_fstop = f
def orbita(az, el, d, a=(0, 0, 0), lente=70, f=None): az, el = math.radians(az), math.radians(el); mira((a[0] + d * math.cos(el) * math.sin(az), a[1] - d * math.cos(el) * math.cos(az), a[2] + d * math.sin(el)), a, lente, f=f)
def ida(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def fuerte(x): x = max(0, min(1, x)); return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2
def estudio(k=1., suelo=True, z=0.):
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = next(n for n in nt.nodes if n.type == 'BACKGROUND'); e = nt.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{AQ}/hdri/studio_small_09.hdr'); mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value = (0, 0, 1.9); nt.links.new(tc.outputs['Generated'], mp.inputs[0]); nt.links.new(mp.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .75
    luz(-14 * k, -10 * k, 20 * k, 5200 * k * k, 9 * k); luz(16 * k, 9 * k, 12 * k, 4200 * k * k, 6 * k, (1, .86, .62)); luz(2 * k, 18 * k, 9 * k, 2600 * k * k, 10 * k, (.8, .92, 1))
    if suelo: o = malla('suelo', [(-200, -200, z), (200, -200, z), (200, 200, z), (-200, 200, z)], [(0, 1, 2, 3)]); o.is_shadow_catcher = True
ALTO = 1080; N = 72
def monta():
    """Devuelve (número de fotogramas, función que coloca todo en el fotograma u de 0 a 1)."""
    global ALTO
    if nom in ('m2encaja', 'vuelo', 'ranuras'): ALTO = 1920; cam.data.shift_y = -.3
    if nom == 'm2': g = m2(rot='M.2'); g.location.z = .6; g.rotation_euler.x = .1; estudio(.5, z=-.35); return 60, lambda u: (orbita(-34 + 60 * u, 42 - 6 * u, 20.5, (0, 0, .5), 78), setattr(g, 'rotation_euler', (.1, .0, .05 * math.sin(u * pi))))
    if nom == 'm2encaja':
        b = vacio(); caja(0, 0, -.16, 90, 90, .16, VERDE(), b); tr = mat('pista', '#17745a', .1, .35, .5)
        for k in range(150):
            x, y = rnd.uniform(-20, 20), rnd.uniform(-24, 24); h = rnd.random() < .5
            for _ in range(3): L = rnd.uniform(.6, 4) * rnd.choice((-1, 1)); h = not h; caja(x + L / 2 if h else x, y if h else y + L / 2, 0, abs(L) + .05 if h else .05, .05 if h else abs(L) + .05, .002 + k * .00005, tr, b); x, y = (x + L, y) if h else (x, y + L)
        caja(-4.35, 0, 0, .75, 2.5, .62, OSC(), b, .04); caja(-4.05, 0, .28, .2, 2.1, .1, mat('hueco', '#000000', 0, .9), b); cil(4.05, 0, 0, .28, .3, ORO(), b, .03); smd(-16, -20, 16, 20, 0, 420, b, [(0, 0, 9.6, 2.8), (-1, 4.6, 10, 1.2), (-1, -5., 10, 1.2)])
        [(caja(-1, y, 0, 9.4, .8, 1.05, OSC(), b, .04), caja(-1, y, 1.04, 8.8, .16, .02, mat('hueco'), b), caja(4.05, y, 0, .5, .6, 1.2, BLANCO(), b, .05)) for y in (4.6, -5.)]
        [(cil(x, y, 0, .4, 1.15, mat('cond', '#22282b', .3, .4), b, .04, 32), cil(x, y, 1.15, .33, .01, ACERO(), b, n=32)) for x, y in ((-7, 2.6), (-7, 1.5), (-7, -2.4), (6.6, 6.2), (7.6, 6.2), (6.4, -7.4), (-8.4, -8.6), (-7.4, -8.6), (5.4, 9.4), (6.4, 9.4))]
        [chip(x, y, 0, w, w, .16, b) for x, y, w in ((7.2, 2.6, 1.9), (-9.4, 6.8, 2.2), (0, -9, 2.6), (7.4, -4.4, 1.5), (-3, 9.6, 2.4), (2.6, 12.4, 1.8), (-7.4, 14, 2.4))]
        ds = mat('disip', '#2b3236', .9, .38, bump=.05, esc=140); [caja(-5 + i * .75, 16.5, 0, .45, 4, 2.2, ds, b, .05) for i in range(16)]
        q = vacio(-4.02, 0, .36); g = m2(q, 'M.2'); g.location = (4.02, 0, 0); t = vacio(4., 0, 0); tornillo(0, 0, .45, .3, t); estudio(.6, False)
        def pon(u): e = fuerte(u / .42); b_ = fuerte((u - .45) / .22); q.location.x = -4.02 + 3.2 * (1 - e); q.location.z = .36 + 1.6 * (1 - e); q.rotation_euler.y = -.44 * (1 - b_); t.location.z = 2.6 * (1 - fuerte((u - .7) / .25)); t.rotation_euler.z = -9 * ida((u - .7) / .28); t.scale = (1,) * 3 if u > .66 else (0,) * 3; orbita(-30 + 18 * u, 41, 27 - 2.5 * u, (.1, 0, .3), 72)
        return 66, pon
    if nom == 'pareja':
        for y, t, sa in ((1.5, 'SATA', 1), (-1.5, 'NVMe', 0)): g = m2(rot=t); g.location = (0, y, .5); sa and caja(-3.82, -.6, .0, .42, .17, .2, OSC(), g)
        estudio(.55, z=-.3); return 48, lambda u: orbita(-26 + 44 * u, 50 - 6 * u, 22, (0, 0, .5), 78)
    if nom == 'sata': g = sata(); g.location.z = .5; estudio(.55, z=-.2); return 60, lambda u: (orbita(-32 + 58 * u, 40 - 5 * u, 29, (0, 0, .8), 78))
    if nom == 'hdd':
        g, d, b = hdd(); estudio(.75); seq = [.1, .52, .22, .66, .05, .4, .6, .1]
        def pon(u): k = u * (len(seq) - 1); i = min(int(k), len(seq) - 2); e = fuerte((k - i) * 1.7); b.rotation_euler.z = -(seq[i] + (seq[i + 1] - seq[i]) * e) - .02; d.rotation_euler.z = u * 2 * pi * 6; orbita(-24 + 30 * u, 50 - 6 * u, 41, (-.1, -.2, 1), 80)
        return 84, pon
    if nom in ('ddr4', 'ddr5'): g = ram(tipo=int(nom[3])); g.rotation_euler.x = pi / 2; g.location.z = 2.1; estudio(.6, z=0.); ALTO = 720; return 48, lambda u: orbita(-24 + 48 * u, 9, 29, (0, 0, 2.05), 72)
    if nom == 'modulos': gs = [ram(tipo=4), ram(tipo=4)]; [(setattr(o, 'rotation_euler', (pi / 2 - .12, 0, .0)), setattr(o, 'location', (.6 - i * 1.4, i * 3.4 - 1.2, 1.75))) for i, o in enumerate(gs)]; estudio(.65); return 60, lambda u: orbita(-36 + 50 * u, 20, 36, (0, .3, 1.7), 74)
    if nom == 'gpu': g, fs = gpu(); q = vacio(0, 0, 6.6); g.parent = q; g.rotation_euler = (pi / 2, 0, 0); estudio(1.25); return 72, lambda u: ([setattr(f, 'rotation_euler', (0, 0, -u * N * .105)) for f in fs], orbita(-38 + 62 * u, 13, 62, (0, -.6, 5.9), 80))
    if nom == 'gpulargo': g, fs = gpu(); g.rotation_euler = (pi / 2, 0, 0); g.location.z = 6.6; estudio(1.25); ALTO = 720; return 36, lambda u: ([setattr(f, 'rotation_euler', (0, 0, -u * N * .105)) for f in fs], mira((0, -66, 9.5), (0, 0, 6.2), 86))
    if nom == 'cpu': g = cpu(); g.location.z = .5; estudio(.32, z=0.); return 60, lambda u: orbita(-40 + 66 * u, 44 - 8 * u, 11.6, (0, 0, .55), 86)
    if nom == 'placa': placa(); estudio(1.2, z=-.4); return 90, lambda u: orbita(-30 + 46 * u, 46 - 6 * u, 62, (.3, .2, 0), 78)
    if nom == 'vuelo': # la cámara recorre procesador, memoria y discos
        placa(); estudio(1.2, False); P = [((-9, -9, 15), (-2, 6, .4)), ((-3.5, -9.5, 13.5), (5.6, 5, 1.2)), ((-9, -19, 11), (-2.6, -6, .3))]
        def pon(u): k = u * 2; i = min(int(k), 1); e = fuerte((k - i) * 1.25 - .125); p = V(P[i][0]).lerp(V(P[i + 1][0]), e); q = V(P[i][1]).lerp(V(P[i + 1][1]), e); p.z += 3 * math.sin(e * pi); mira(p, q, 44)
        return 90, pon
    if nom == 'ranuras':
        g, rs = placa(ram_en=(1, 3)); estudio(1.2, False); zs = [r.location.z for r in rs]
        def pon(u):
            for i, r in enumerate(rs): r.location.z = zs[i] + 7 * (1 - fuerte((u - .06 - i * .42) / .3)); r.scale = (1,) * 3
            orbita(-46 + 12 * u, 37, 33, (3., 5, 2.2), 62)
        return 84, pon
    if nom == 'torre': g, vs, fs = torre(); g.rotation_euler.z = 0; estudio(3.2); return 72, lambda u: ([setattr(v, 'rotation_euler', (0, 0, u * N * .12)) for v in vs + fs], orbita(140 - 30 * u, 11, 184, (0, 0, 21.5), 100))
    if nom == 'fuente': g, v = fuente(); estudio(1.1); return 60, lambda u: (setattr(v, 'rotation_euler', (0, 0, -u * N * .105)), orbita(-34 + 46 * u, 26, 50, (0, 0, 4), 84))
    if nom == 'enchufes': g = vacio(); [enchufe(n, x, g) for n, x in ((6, -3.9), (8, -.5), (16, 3.6))]; estudio(.6); ALTO = 720; return 48, lambda u: orbita(-20 + 34 * u, 26, 27, (0, .6, .5), 74)
    if nom == 'externo':
        g, k = externo(); estudio(.7)
        def pon(u): k.location.x = -6. - 4.2 * fuerte((u - .35) / .35); orbita(-28 + 26 * u, 34, 38, (-2.4, 0, .5), 76)
        return 60, pon
    if nom.startswith('tecla'):
        t = nom.split('_')[1]; w = {1: 3.2, 3: 3.2}.get(len(t), 4.6); g = vacio(); vs = []; h = 1.7
        for z, k in ((0, 0), (h, .42)): vs += [(-w/2 + k, -1.6 + k * .8, z), (w/2 - k, -1.6 + k * .8, z), (w/2 - k, 1.6 - k * 1.1, z), (-w/2 + k, 1.6 - k * 1.1, z)]
        cap = mat('tecla', '#eef1ee', 0, .42, .15, bump=.05, esc=130); o = malla('t', vs, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); une(o, g, cap, .2, 6); texto(t, 0, -.02, h + .004, 1.22 if len(t) < 4 else 1.05, mat('ley', '#10261f', 0, .6), g, peso='B')
        caja(0, 0, -.62, w + .34, 3.5, .5, mat('base', '#15191b', .5, .45), None, .2); bc = next(x for x in cap.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color']; A, B = hexa('#eef1ee'), hexa('#f3b52e')
        estudio(.5, z=-.65); ALTO = 1080
        def pon(u): e = ida(u); g.location.z = .5 * (1 - e) - .35; bc.default_value = tuple(A[k] + (B[k] - A[k]) * e for k in range(4)); orbita(0, 58, 13.6, (0, 0, .5), 72)
        return 6, pon
    if nom == 'tpm':
        b = vacio(); caja(0, 0, -.16, 40, 40, .16, VERDE(), b); tr = mat('pista', '#17745a', .1, .35, .5); [caja(rnd.uniform(-8, 8), y, 0, rnd.uniform(2, 9), .05, .003 + i * .0002, tr, b) for i, y in enumerate([rnd.uniform(-7, 9) for _ in range(46)])]; caja(0, 0, 0, 2.6, 2.6, .3, CHIP(), b, .04); [[caja(s * 1.42 if e else (i - 4.5) * .25, (i - 4.5) * .25 if e else s * 1.42, 0, .28 if e else .1, .1 if e else .28, .05, ACERO(), b) for i in range(10)] for s in (-1, 1) for e in (0, 1)]
        texto('TPM', 0, 0, .305, 1.0, mat('laser2', '#e9ece8', 0, .5), b, peso='B'); cil(-1.05, 1.05, .3, .09, .004, GRIS(), b, n=24); smd(-8, -8, 8, 9, 0, 150, b, [(0, 0, 3.6, 3.6)]); [chip(x, y, 0, w, d, .16, b) for x, y, w, d in ((4.6, 1.6, 1.6, 2.2), (-4.4, -1.2, 1.4, 1.4), (-4.2, 3.6, 2.2, 1.2), (3.6, -3.8, 2, 1.2))]; [cil(x, y, 0, .4, 1.1, mat('cond', '#22282b', .3, .4), b, .04, 32) for x, y in ((4.4, 4.6), (5.4, 4.6), (-4.8, -4.4), (-1.2, 5.6))]
        estudio(.5, False); ALTO = 1920; cam.data.shift_y = -.3; return 40, lambda u: orbita(-34 + 34 * u, 44, 19 - 4 * u, (0, 0, .2), 74)
    raise SystemExit('no existe ' + nom)
N, pon = monta(); N = {'hdd': 84, 'm2encaja': 48, 'vuelo': 48, 'ranuras': 44, 'tpm': 28, 'gpulargo': 20, 'cpu': 32, 'fuente': 32, 'ddr4': 32, 'ddr5': 32, 'enchufes': 32}.get(nom, 6 if nom.startswith('tecla') else 40); R = S.render; R.engine = 'CYCLES'; cy = S.cycles; cy.device = 'CPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_prefilter = 'FAST'; cy.denoising_quality = 'BALANCED'; cy.use_light_tree = False; cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.transmission_bounces = 4; cy.transparent_max_bounces = 6; cy.caustics_reflective = False; cy.caustics_refractive = False
R.film_transparent = True; R.use_persistent_data = True; R.resolution_percentage = 100; R.image_settings.file_format = 'WEBP'; R.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = .25; R.threads_mode = 'FIXED'; R.threads = int(os.environ.get('HILOS', '4'))
suelo = next((o for o in S.objects if o.is_shadow_catcher and o.type == 'MESH'), None); LISTA = range(F0, (N if F1 < 0 else min(F1, N))) if F1 != -2 else [0, N // 2, N - 1]; os.makedirs(f'{sal}/{nom}/s', exist_ok=True)
def tanda(carpeta, an, q):
    R.resolution_x = an; R.resolution_y = int(ALTO * an / 1080); R.image_settings.quality = q
    for i in LISTA:
        f = f'{sal}/{nom}/{carpeta}{i:03d}.webp'
        if os.path.exists(f): continue
        pon(i / (N - 1)); bpy.context.view_layer.update(); R.filepath = f; bpy.ops.render.render(write_still=True)
if suelo: suelo.hide_render = True
tanda('', ANCHO, 95)
if suelo: # la sombra es borrosa: se calcula aparte, en pequeño, y se junta después
    suelo.hide_render = False; [setattr(o, 'visible_camera', False) for o in S.objects if o.type in ('MESH', 'CURVE', 'FONT') and o != suelo]; tanda('s/', max(64, ANCHO // 4), 90)
print(nom, 'listo', N)
