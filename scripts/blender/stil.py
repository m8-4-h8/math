"""Спільна студія для картинок на головній: світло з вікна згори ліворуч, вигляд згори, прозоре тло, м'яка тінь.

Сайту ці файли не потрібні: він бере готові .webp із src/assets/holovna/. Вони тут, щоб картинку можна було змінити.

    pip install bpy==5.3.1 numpy pillow scipy shapely opencv-python-headless fonttools brotli
    python scripts/blender/tsukerka.py               # або sova.py, olivets.py: перемалює картинки в src/assets/holovna/
    PROBY=16 TEKA=/tmp python scripts/blender/sova.py  # швидка чернетка в іншу папку
"""
import math, os, tempfile
from pathlib import Path

import bpy, cv2, mathutils
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

KORIN = Path(__file__).resolve().parents[2]
PROBY = int(os.environ.get('PROBY', 110))
TEKA = Path(os.environ.get('TEKA', KORIN / 'src/assets/holovna'))
TYMCH = Path(tempfile.mkdtemp())

def lin(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)

def studiia(shyr, vys, scale, svitlo=1.0, nebo=.42):
    """shyr×vys — пікселі, scale — скільки одиниць сцени вміщає ширина кадру."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = PROBY
    s.cycles.use_denoising = True; s.cycles.max_bounces = 8
    s.render.film_transparent = True
    s.render.resolution_x = shyr; s.render.resolution_y = vys
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'
    s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (0.95, 0.96, 1.0, 1); bg.inputs[1].default_value = nebo
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = scale if shyr >= vys else scale * vys / shyr
    co = bpy.data.objects.new('c', cam); co.location = (0, 0, 8); s.collection.objects.link(co); s.camera = co
    w.cycles_visibility.glossy = False
    def shybka(x, y, z, sx, sy, e, col, blysk=False):
        l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size = sx; l.size_y = sy; l.energy = e * svitlo; l.color = col
        o = bpy.data.objects.new('l', l); o.location = (x, y, z)
        o.rotation_euler = mathutils.Vector((-x, -y, -z)).to_track_quat('-Z', 'Y').to_euler(); s.collection.objects.link(o)
        if blysk: o.visible_diffuse = False; o.visible_transmission = False
        else: o.visible_glossy = blysk is None
    shybka(-1.7, 2.3, 4.6, 2.3, 2.3, 175, (1, .965, .91))
    shybka(3.0, -1.6, 3.0, 1.6, 1.6, 13, (1, .92, .84))
    # Вікно, яке видно лише у відблисках: чотири шибки ліворуч згори.
    for dx in (-0.62, 0.62):
        for dy in (-0.62, 0.62):
            shybka(-4.3 + dx * .35, 3.0 + dy + dx * .4, 2.3 - dx * .9, 1.0, 1.0, 95, (1, .99, .97), True)
    shybka(4.4, -2.4, 2.0, 2.6, .7, 40, (1, .97, .94), True)
    return s

def stil_(z):
    me = bpy.data.meshes.new('stil'); q = 8
    me.from_pydata([(-q, -q, z), (q, -q, z), (q, q, z), (-q, q, z)], [], [(0, 1, 2, 3)])
    o = bpy.data.objects.new('stil', me); bpy.context.scene.collection.objects.link(o)
    m = bpy.data.materials.new('stil'); m.use_nodes = True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = lin('#fbf8f0'); o.data.materials.append(m)
    return o

def sitka(P, NX, NV, zamknuta=True, nazva='m', uv=None):
    idx = np.arange(NX * NV).reshape(NX, NV)
    if zamknuta: i0 = idx[:-1]; i1 = idx[1:]; f = np.stack([i0, i1, np.roll(i1, -1, 1), np.roll(i0, -1, 1)], -1).reshape(-1, 4)
    else: f = np.stack([idx[:-1, :-1], idx[1:, :-1], idx[1:, 1:], idx[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new(nazva); me.from_pydata(P.reshape(-1, 3).tolist(), [], f.tolist())
    if uv is not None:
        l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', uv.ravel())
    me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.update()
    o = bpy.data.objects.new(nazva, me); bpy.context.scene.collection.objects.link(o)
    return o

def zniaty(nazva, z_stolu, shyryna, tin='#2a2140', syla=.9, kray=.16):
    """Предмет і його тінь знімаємо окремо, тінь гасне до країв кадру, далі все складаємо в один webp такої ширини."""
    s = bpy.context.scene
    pl = stil_(z_stolu)
    others = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'FONT') and o is not pl]
    pl.visible_camera = False
    s.render.filepath = str(TYMCH / 'a.png'); bpy.ops.render.render(write_still=True)
    s.cycles.samples = max(32, PROBY // 2)
    pl.visible_camera = True; pl.is_shadow_catcher = True
    for o in others: o.visible_camera = False
    s.render.filepath = str(TYMCH / 'b.png'); bpy.ops.render.render(write_still=True)
    a = cv2.imread(str(TYMCH / 'a.png'), cv2.IMREAD_UNCHANGED)[..., [2, 1, 0, 3]].astype(np.float32) / 65535
    b = cv2.imread(str(TYMCH / 'b.png'), cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 65535
    h, w = b.shape
    ring = np.concatenate([b[0], b[-1], b[:, 0], b[:, -1]])
    fon = np.percentile(ring, 60)
    sh = np.clip((b - fon) / (1 - fon), 0, 1)
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.minimum.reduce([xx, w - 1 - xx, yy, h - 1 - yy]) / (kray * min(h, w))
    sh = sh * np.clip(d, 0, 1) ** 1.2 * syla
    sh = gaussian_filter(sh, .6)
    t = np.array([int(tin[i:i+2], 16) / 255 for i in (1, 3, 5)], np.float32)
    A = a[..., 3]; out = np.zeros_like(a)
    out[..., 3] = A + sh * (1 - A)
    # PNG від Blender уже не премультиплікований.
    out[..., :3] = (a[..., :3] * A[..., None] + t * (sh * (1 - A))[..., None]) / np.maximum(out[..., 3:], 1e-6)
    im = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    im = im.resize((shyryna, round(shyryna * h / w)), Image.LANCZOS)
    im.save(TEKA / f'{nazva}.webp', quality=88, alpha_quality=92, method=6)
    print(TEKA / f'{nazva}.webp', flush=True)

def shryft(zhyrnist):
    """Nunito потрібної жирності: Blender не читає змінних шрифтів."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
    f = TTFont(KORIN / 'node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2')
    f = instantiateVariableFont(f, {'wght': zhyrnist}); f.flavor = None
    f.save(TYMCH / 'nunito.ttf')
    return bpy.data.fonts.load(str(TYMCH / 'nunito.ttf'))
