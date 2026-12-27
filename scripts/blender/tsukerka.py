# Цукерка в обгортці: чотири смаки з палітри ілюстрацій сайту, кожен у двох поворотах. Номер класу сайт пише поверх
# наліпки сам. Лише деякі: python scripts/blender/tsukerka.py malyna-1 iabluko-2
import math, random, sys
import bpy
import numpy as np
from stil import lin, studiia, zniaty

LYSHE = sys.argv[1:]

SMAKY = {
    'apelsyn': ('#f0590c', '#fff6ea'),
    'iabluko': ('#23913a', '#f5fbee'),
    'malyna': ('#cf1f5c', '#fff2f5'),
    'chornytsia': ('#1b62d1', '#f0f6ff'),
}

def obhortka(seed):
    r = random.Random(seed)
    NX, NV = 420, 360
    kin = 0.86
    xs = np.linspace(-kin, kin, NX)
    v = np.linspace(0, 2 * np.pi, NV, endpoint=False)
    X, V = np.meshgrid(xs, v, indexing='ij')
    a = np.abs(X); sg = np.sign(X) + (X == 0)
    R, L, neck = 0.385, 0.535, 0.052
    t = np.clip(a / L, 0, 1)
    body = R * np.clip(1 - t ** 2.7, 0, 1) ** (1 / 2.05)
    fan_s = np.clip((a - 0.555) / (kin - 0.555), 0, 1)
    ry = np.where(a < 0.555, np.sqrt(body ** 2 + neck ** 2), neck + (0.335 - neck) * (np.sin(fan_s * np.pi / 2)) ** 0.85)
    rz = np.where(a < 0.555, np.sqrt(body ** 2 + neck ** 2), neck + 0.045 * fan_s)
    # Складки біля закрутки: спіраль, що згасає до середини цукерки.
    ph = [r.uniform(0, 6.28) for _ in range(6)]
    near = np.clip((a - 0.24) / 0.31, 0, 1) ** 1.7 * (a < 0.555)
    sp = V + sg * 2.4 * np.clip(a - 0.3, 0, 1) * 2
    pl = np.sin(15 * sp + ph[0]) * .6 + np.sin(23 * sp + ph[1]) * .35 + np.sin(9 * sp + ph[2]) * .3
    k = 1 + 0.085 * near * pl
    # Дрібні нерівності обгортки на самому тілі.
    k += 0.006 * np.sin(5 * V + 7 * X + ph[3]) * (a < 0.5)
    Y = ry * np.cos(V) * k
    Z = rz * np.sin(V) * k
    # Віяло: складки в глибину, розходяться від закрутки.
    n = 11
    ruff = (np.sin(n * V + sg * 1.1 + ph[4]) * .62 + np.sin((n + 5) * V + ph[5] + sg) * .3)
    Z = Z + fan_s ** 0.8 * 0.05 * ruff
    Y = Y + fan_s * 0.012 * np.sin(17 * V + ph[1])
    # Легкий вигин кінців.
    Y = Y + fan_s ** 2 * (0.035 * r.uniform(-1, 1)) * sg
    # Край віяла зубчиками, як у справжньої обгортки.
    zub = 2 * np.abs(((V / (2 * np.pi) * 46) % 1) - .5)
    dov = 1 - 0.10 * np.abs(np.cos(V)) ** 2.2
    X2 = np.where(a >= 0.555, sg * (0.555 + (a - 0.555) * dov + fan_s ** 6 * 0.018 * zub), X)
    Z = Z - 0.235 * fan_s ** 1.3 - 0.05 * np.clip((a - .4) / .15, 0, 1)
    P = np.stack([X2, Y, Z], -1).reshape(-1, 3)
    idx = np.arange(NX * NV).reshape(NX, NV)
    i0 = idx[:-1, :]; i1 = idx[1:, :]
    f = np.stack([i0, i1, np.roll(i1, -1, 1), np.roll(i0, -1, 1)], -1).reshape(-1, 4)
    me = bpy.data.meshes.new('obh')
    me.from_pydata(P.tolist(), [], f.tolist())
    uv = me.uv_layers.new(name='UV')
    u = (xs / kin + 1) / 2
    U = np.repeat(u[:, None], NV + 1, 1); W = np.repeat(np.linspace(0, 1, NV + 1)[None, :], NX, 0)
    luv = np.stack([
        np.stack([U[:-1, :-1], W[:-1, :-1]], -1), np.stack([U[1:, :-1], W[1:, :-1]], -1),
        np.stack([U[1:, 1:], W[1:, 1:]], -1), np.stack([U[:-1, 1:], W[:-1, 1:]], -1)], 2).reshape(-1, 2)
    uv.data.foreach_set('uv', luv.ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    me.update()
    o = bpy.data.objects.new('obh', me)
    bpy.context.scene.collection.objects.link(o)
    return o

def material(farba, svitla, shift):
    m = bpy.data.materials.new('m'); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; Lk = nt.links
    for x in list(N): N.remove(x)
    out = N.new('ShaderNodeOutputMaterial')
    def math_(op, a, b=None, c=None, clamp=False):
        q = N.new('ShaderNodeMath'); q.operation = op; q.use_clamp = clamp
        for i, val in enumerate((a, b, c)):
            if val is None: continue
            if isinstance(val, (int, float)): q.inputs[i].default_value = val
            else: Lk.new(val, q.inputs[i])
        return q.outputs[0]
    def smooth(val, lo, hi):
        q = N.new('ShaderNodeMapRange'); q.interpolation_type = 'SMOOTHSTEP'
        Lk.new(val, q.inputs[0]); q.inputs[1].default_value = lo; q.inputs[2].default_value = hi
        return q.outputs[0]
    def mix(f, a, b):
        q = N.new('ShaderNodeMix'); q.data_type = 'RGBA'
        Lk.new(f, q.inputs[0]) if not isinstance(f, (int, float)) else setattr(q.inputs[0], 'default_value', f)
        for i, val in ((6, a), (7, b)):
            if isinstance(val, tuple): q.inputs[i].default_value = val
            else: Lk.new(val, q.inputs[i])
        return q.outputs[2]
    uvn = N.new('ShaderNodeUVMap'); suv = N.new('ShaderNodeSeparateXYZ'); Lk.new(uvn.outputs[0], suv.inputs[0])
    tc = N.new('ShaderNodeTexCoord'); so = N.new('ShaderNodeSeparateXYZ'); Lk.new(tc.outputs['Object'], so.inputs[0])
    u, w = suv.outputs[0], suv.outputs[1]
    x, y, z = so.outputs
    # Смужки спіраллю.
    t = math_('ADD', math_('MULTIPLY', w, 7), math_('MULTIPLY', u, 3.4))
    t = math_('FRACT', math_('ADD', t, shift + 10))
    tri = math_('ABSOLUTE', math_('SUBTRACT', t, .5))
    smuha = math_('SUBTRACT', 1, smooth(tri, .135, .155))
    kol = mix(smuha, lin(farba), lin(svitla))
    # Кругла паперова наліпка під номер.
    rr = math_('SQRT', math_('ADD', math_('MULTIPLY', x, x), math_('MULTIPLY', y, y)))
    verh = smooth(z, 0.0, 0.05)
    nal = math_('MULTIPLY', math_('SUBTRACT', 1, smooth(rr, .238, .243)), verh)
    kil = math_('MULTIPLY', math_('MULTIPLY', smooth(rr, .204, .208), math_('SUBTRACT', 1, smooth(rr, .214, .218))), verh)
    kol = mix(nal, kol, lin('#fffefb'))
    kol = mix(math_('MULTIPLY', kil, .85), kol, lin(farba))
    # Мікроскладки.
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2.2, 9, 9); Lk.new(tc.outputs['Object'], mp.inputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.2; nz.inputs['Detail'].default_value = 5; Lk.new(mp.outputs[0], nz.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .33; bump.inputs['Distance'].default_value = .03
    Lk.new(nz.outputs[0], bump.inputs['Height'])
    b2 = N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .6; b2.inputs['Distance'].default_value = .006
    Lk.new(math_('SUBTRACT', 1, smooth(rr, .238, .248)), b2.inputs['Height']); Lk.new(bump.outputs[0], b2.inputs['Normal'])
    p = N.new('ShaderNodeBsdfPrincipled')
    Lk.new(kol, p.inputs['Base Color'])
    rough = N.new('ShaderNodeMix'); Lk.new(nal, rough.inputs[0]); rough.inputs[2].default_value = .3; rough.inputs[3].default_value = .55
    Lk.new(rough.outputs[0], p.inputs['Roughness'])
    coat = N.new('ShaderNodeMix'); Lk.new(nal, coat.inputs[0]); coat.inputs[2].default_value = .8; coat.inputs[3].default_value = .0
    Lk.new(coat.outputs[0], p.inputs['Coat Weight']); p.inputs['Coat Roughness'].default_value = .035
    Lk.new(b2.outputs[0], p.inputs['Normal'])
    tr = N.new('ShaderNodeBsdfTranslucent'); Lk.new(kol, tr.inputs[0])
    ms = N.new('ShaderNodeMixShader')
    ax = math_('ABSOLUTE', x)
    Lk.new(math_('MULTIPLY', smooth(ax, .54, .62), .38), ms.inputs[0]); Lk.new(p.outputs[0], ms.inputs[1]); Lk.new(tr.outputs[0], ms.inputs[2])
    Lk.new(ms.outputs[0], out.inputs[0])
    return m

i = 0
for nazva, (f, s) in SMAKY.items():
    for var in (1, 2):
        i += 1
        im = f'{nazva}-{var}'
        if LYSHE and im not in LYSHE: continue
        studiia(600, 372, 2.06)
        o = obhortka(i * 17)
        o.data.materials.append(material(f, s, .13 + .37 * var))
        o.rotation_euler = (0.0, 0, math.radians({1: -5, 2: 4}[var]))
        zniaty(f'tsukerka-{im}', -0.375, 480, syla=.95)
