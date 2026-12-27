# Олівець: шестигранник із заточеним кінчиком, фіолетовий, як чорнило на сайті.
import math
import bpy
import numpy as np
from stil import lin, sitka, studiia, zniaty

studiia(640, 358, 2.5)
DOV, R = 2.0, .072
NX, NV = 900, 360
xs = np.concatenate([np.linspace(-DOV / 2, DOV / 2 - .36, 260, endpoint=False), np.linspace(DOV / 2 - .36, DOV / 2, NX - 260)])
v = np.linspace(0, 2 * np.pi, NV, endpoint=False)
X, V = np.meshgrid(xs, v, indexing='ij')
kut = (V + np.pi / 6) % (np.pi / 3) - np.pi / 6
shest = R / np.cos(kut); shest = np.minimum(shest, R * 1.115)  # грані з ледь стертими ребрами
stozhok = np.clip((DOV / 2 - X) * .30, 0, 1) + .006
r = np.minimum(shest, stozhok)
P = np.stack([X, r * np.sin(V), r * np.cos(V)], -1)
P[0, :, 1:] = 0; P[-1, :, 1:] = 0
o = sitka(P, NX, NV)
derevo = (stozhok < shest)
def mat(k, rough, coat, tekstura=False):
    m = bpy.data.materials.new('m'); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; L = m.node_tree.links; N = m.node_tree.nodes
    p.inputs['Base Color'].default_value = lin(k); p.inputs['Roughness'].default_value = rough; p.inputs['Coat Weight'].default_value = coat; p.inputs['Coat Roughness'].default_value = .06
    if tekstura:
        tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (2, 60, 60); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 2.2; nz.inputs['Detail'].default_value = 6
        cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = lin('#d9a567'); cr.color_ramp.elements[1].color = lin('#f2cf9b'); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[1].position = .65
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], nz.inputs['Vector']); L.new(nz.outputs[0], cr.inputs[0]); L.new(cr.outputs[0], p.inputs['Base Color'])
    return m
for k in (mat('#6d28d9', .32, .7), mat('#ecc48c', .75, 0, True), mat('#4c1d95', .35, .2)): o.data.materials.append(k)
fi = []
for i in range(NX - 1):
    for j in range(NV):
        a = xs[i]
        fi.append(2 if a > DOV / 2 - .085 else 1 if derevo[i, j] else 0)
o.data.polygons.foreach_set('material_index', fi)
o.data.polygons.foreach_set('use_smooth', [True] * len(fi))
# Обідок і гумка.
def tsyl(x0, x1, r, k, rough=.3, metal=0, hv=0):
    n = 120; q = np.linspace(0, 1, 90); th = np.linspace(0, 2 * np.pi, n, endpoint=False)
    Q, T = np.meshgrid(q, th, indexing='ij')
    kr = np.clip(np.minimum(Q, 1 - Q) / .08, 0, 1); rr = r * (1 - .12 * (1 - np.sqrt(np.clip(1 - (1 - kr) ** 2, 0, 1)))) * (1 + hv * np.sin(Q * 2 * np.pi * 5) * (kr >= 1))
    PP = np.stack([x0 + (x1 - x0) * Q, rr * np.sin(T), rr * np.cos(T)], -1); PP[0, :, 1:] *= .0; PP[-1, :, 1:] *= .0
    s = sitka(PP, 90, n); m = mat(k, rough, 0); m.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = metal; s.data.materials.append(m); return s
g = [tsyl(-DOV / 2 - .13, -DOV / 2 + .03, .081, '#e9c46a', .5, .6, .02), tsyl(-DOV / 2 - .24, -DOV / 2 - .10, .073, '#f08a9b', .75)]
for q in [o] + g: q.rotation_euler = (0, 0, math.radians(154))
zniaty('olivets', -.082, 640, kray=.12)
