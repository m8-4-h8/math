# Сова з логотипа сайту (src/assets/sova.svg), зліплена з пластиліну: ті самі контури й кольори, але з об'ємом.
import math
import bpy
import numpy as np
from shapely.geometry import LineString, Polygon
from stil import lin, shryft, sitka, studiia, zniaty

S = lambda x, y: ((x - 100) / 100, (100 - y) / 100)

studiia(720, 777, 2.36)

def plastylin(kolir, blysk=.42, lak=.12, gorby=1.0):
    m = bpy.data.materials.new('p'); m.use_nodes = True
    N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord')
    n1 = N.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value = 5.5; n1.inputs['Detail'].default_value = 2
    n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 34; n2.inputs['Detail'].default_value = 4
    # Відбитки пальців: викривлені кола, видно лише місцями.
    wv = N.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; wv.inputs['Scale'].default_value = 17; wv.inputs['Distortion'].default_value = 5; wv.inputs['Detail'].default_value = 1
    ms = N.new('ShaderNodeMapRange'); ms.inputs[1].default_value = .56; ms.inputs[2].default_value = .68
    ml = N.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'
    for t in (n1, n2, wv): L.new(tc.outputs['Object'], t.inputs['Vector'])
    L.new(n1.outputs[0], ms.inputs[0]); L.new(ms.outputs[0], ml.inputs[0]); L.new(wv.outputs[1], ml.inputs[1])
    b = None
    for h, st, d in ((n1.outputs[0], .5 * gorby, .045), (n2.outputs[0], .35 * gorby, .008), (ml.outputs[0], .5 * gorby, .004)):
        q = N.new('ShaderNodeBump'); q.inputs['Strength'].default_value = st; q.inputs['Distance'].default_value = d
        L.new(h, q.inputs['Height'])
        if b: L.new(b.outputs[0], q.inputs['Normal'])
        b = q
    L.new(b.outputs[0], p.inputs['Normal'])
    p.inputs['Base Color'].default_value = lin(kolir); p.inputs['Roughness'].default_value = blysk
    p.inputs['Coat Weight'].default_value = lak; p.inputs['Coat Roughness'].default_value = .25
    p.inputs['Subsurface Weight'].default_value = .12; p.inputs['Subsurface Scale'].default_value = .05
    return m

def elips(cx, cy, rx, ry, rz, z, kolir, kut=0, **k):
    """Справжній об'ємний еліпсоїд, трохи «зліплений руками»."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=160, ring_count=96, radius=1)
    o = bpy.context.object; o.scale = (rx / 100, ry / 100, rz); x, y = S(cx, cy); o.location = (x, y, z)
    o.rotation_euler = (0, 0, math.radians(-kut)); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.shade_smooth(); o.data.materials.append(plastylin(kolir, **k)); return o

BODY = (66, 72, .47, .0)  # rx, ry, rz, z
def tilo(x, y):
    rx, ry, rz, z = BODY; cx, cy = S(100, 115)
    q = 1 - ((x - cx) / (rx / 100)) ** 2 - ((y - cy) / (ry / 100)) ** 2
    return z + rz * np.sqrt(np.clip(q, 0, 1))

def nalipka(mezha, cx, cy, baza, t, kolir, p=4.0, q=2.0, n=260, **k):
    """Коржик, притиснутий до поверхні baza(x, y): межа — функція кута, висота спадає до країв."""
    rho = np.concatenate([np.linspace(0, .7, 24, endpoint=False), 1 - np.linspace(.3, 0, 40) ** 1.6 * (.3 ** -.6)])
    th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    bx, by = mezha(th); x0, y0 = S(cx, cy)
    X = x0 + (bx - x0)[None, :] * rho[:, None]; Y = y0 + (by - y0)[None, :] * rho[:, None]
    Z = baza(X, Y) + t * np.clip(1 - rho[:, None] ** p, 0, 1) ** (1 / q) - .004
    # Бортик униз, щоб коржик не висів у повітрі.
    X = np.concatenate([X, X[-1:]]); Y = np.concatenate([Y, Y[-1:]]); Z = np.concatenate([Z, Z[-1:] - .05])
    o = sitka(np.stack([X, Y, Z], -1), len(rho) + 1, n); o.data.materials.append(plastylin(kolir, **k)); return o

def krug(cx, cy, rx, ry=None):
    x0, y0 = S(cx, cy); ry = ry or rx
    return lambda th: (x0 + rx / 100 * np.cos(th), y0 + ry / 100 * np.sin(th))

def bahato(tochky, r, cx, cy):
    """Багатокутник із заокругленими кутами."""
    pg = Polygon([S(*t) for t in tochky]).buffer(-r / 100).buffer(r / 100, quad_segs=24)
    x0, y0 = S(cx, cy)
    def f(th):
        bx, by = [], []
        for a in th:
            l = LineString([(x0, y0), (x0 + 3 * math.cos(a), y0 + 3 * math.sin(a))]).intersection(pg.exterior)
            pt = l if l.geom_type == 'Point' else max(l.geoms, key=lambda g: g.distance(l.centroid)) if hasattr(l, 'geoms') else l
            bx.append(pt.x); by.append(pt.y)
        return np.array(bx), np.array(by)
    return f

rovno = lambda z: (lambda x, y: np.full_like(x, z))

# Лапки, крила, тулуб.
for x in (80, 120): elips(x, 187, 14, 7.5, .12, -.30, '#f59e0b')
elips(36, 126, 17, 37, .17, .03, '#6d28d9', kut=18)
elips(164, 126, 17, 37, .17, .03, '#6d28d9', kut=-18)
elips(100, 115, *BODY[:2], BODY[2], BODY[3], '#8b5cf6')
# Животик і напис.
nalipka(krug(100, 141, 41, 42), 100, 141, tilo, .035, '#ede9fe', p=8, q=2)
zhyv = lambda x, y: tilo(x, y) + .035
f = bpy.data.curves.new('t', 'FONT'); f.body = '1+2'; f.font = shryft(800); f.size = .30; f.align_x = 'CENTER'; f.align_y = 'CENTER'
f.extrude = .012; f.bevel_depth = .011; f.bevel_resolution = 4
to = bpy.data.objects.new('t', f); bpy.context.scene.collection.objects.link(to); bpy.context.view_layer.objects.active = to; to.select_set(True)
bpy.ops.object.convert(target='MESH'); to = bpy.context.object
co = np.empty(len(to.data.vertices) * 3, np.float32); to.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
tx, ty = S(100, 152); co[:, 0] += tx; co[:, 1] += ty; co[:, 2] += zhyv(co[:, 0], co[:, 1]) + .004
to.data.vertices.foreach_set('co', co.ravel()); to.data.materials.clear(); to.data.materials.append(plastylin('#6d28d9', gorby=.4))
# Очі.
for ox, zx, bl in ((72, 76, 80), (128, 124, 128)):
    b0 = float(tilo(*[np.array(v) for v in S(ox, 88)]))
    nalipka(krug(ox, 88, 25), ox, 88, lambda x, y, b0=b0: tilo(x, y) * .55 + b0 * .45, .085, '#ffffff', p=2.6, blysk=.3, lak=.5, gorby=.35)
    oko = lambda x, y, b0=b0: tilo(x, y) * .55 + b0 * .45 + .075
    nalipka(krug(zx, 91, 12.5), zx, 91, oko, .055, '#1e1b4b', p=2.2, blysk=.12, lak=1, gorby=.1)
    b1 = float(oko(*[np.array(v) for v in S(bl, 86)]))
    nalipka(krug(bl, 86, 4), bl, 86, rovno(b1 + .042), .026, '#ffffff', p=2, gorby=0)
# Щічки й дзьоб.
for x in (50, 150): nalipka(krug(x, 114, 8, 7), x, 114, tilo, .022, '#e879b9', p=3)
nalipka(bahato([(88, 106), (112, 106), (100, 126)], 3, 100, 113), 100, 113, lambda x, y: tilo(x, y) + .02, .11, '#f59e0b', p=1.7, q=1.3)
# Шапочка: обідок, дошка, шнурок і китиця.
nalipka(bahato([(76, 40), (124, 40), (126, 60), (74, 60)], 5, 100, 50), 100, 50, lambda x, y: np.maximum(tilo(x, y), .24) , .10, '#2a2563', p=5)
doshka = bahato([(100, 15), (160, 38), (100, 61), (40, 38)], 2.6, 100, 38)
nalipka(doshka, 100, 38, rovno(.47), .055, '#211d52', p=14, q=2.4, n=720, blysk=.5)
nalipka(krug(100, 38, 4.6, 3.8), 100, 38, rovno(.52), .04, '#f59e0b', p=2)
def motuz(tochky, r, kolir):
    c = bpy.data.curves.new('m', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 24
    sp = c.splines.new('BEZIER'); sp.bezier_points.add(len(tochky) - 1)
    for bp, (x, y, z) in zip(sp.bezier_points, tochky):
        X, Y = S(x, y); bp.co = (X, Y, z); bp.handle_left_type = bp.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('m', c); bpy.context.scene.collection.objects.link(o); c.materials.append(plastylin(kolir, gorby=.3)); return o
motuz([(100, 38, .55), (126, 36.5, .555), (150, 38, .55), (158, 44, .50), (159.5, 60, .42)], .013, '#f59e0b')
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=32, radius=.043); o = bpy.context.object; x, y = S(159.5, 62); o.location = (x, y, .42); bpy.ops.object.shade_smooth(); o.data.materials.append(plastylin('#f59e0b'))
for i in range(7):
    d = (i - 3) * 1.5
    motuz([(159.5 + d * .35, 64, .42), (159.5 + d, 72, .41 - abs(d) * .008), (159.5 + d * 1.35, 80 - abs(d) * .3, .39)], .0105, '#f59e0b')
zniaty('sova', -.42, 480, syla=.95, kray=.12)
