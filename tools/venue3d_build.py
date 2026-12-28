"""川門子周邊模型。用法：blender -b -P tools/venue3d_build.py -- <預覽圖.png>
讀 venue3d-map.js（OpenStreetMap 資料），輸出 assets/venue.glb 與一張預覽圖。
座標沿用網頁：東＝+x、北＝-z；Blender 裡是 (x, -z, 高度)。"""
import bpy, json, math, os, random, sys
from mathutils import Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.loads(open(os.path.join(ROOT, 'venue3d-map.js'), encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';'))
random.seed(417)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [1]

mats = {}
def mat(color):
    if color not in mats:
        m = bpy.data.materials.new(color); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        b.inputs['Base Color'].default_value = lin(color)
        b.inputs['Roughness'].default_value = .25 if color in GLASS else .85
        mats[color] = m
    return mats[color]
GLASS = {'#6f97b8', '#8fb8d4'}

buckets = {}          # (群組, 顏色) -> [頂點, 面]
def face(pts, color, group='base'):
    """pts: [(x, z, y)] 網頁座標"""
    v, f = buckets.setdefault((group, color), [[], []])
    n = len(v)
    v.extend((x, -z, y) for x, z, y in pts)
    f.append(list(range(n, n + len(pts))))

def area(p):
    return sum(p[i-1][0] * p[i][1] - p[i][0] * p[i-1][1] for i in range(len(p))) / 2

def ring(p):
    p = [tuple(a) for a in p]
    if p[0] == p[-1]: p = p[:-1]
    return p if area(p) < 0 else p[::-1]      # 讓牆面法線朝外

def prism(p, y0, y1, color, group='base', top=None):
    p = ring(p)
    for i in range(len(p)):
        a, b = p[i-1], p[i]
        face([(*a, y0), (*b, y0), (*b, y1), (*a, y1)], color, group)
    face([(*a, y1) for a in p], top or color, group)

def box(cx, cz, y0, w, d, h, color, ang=0, group='base'):
    c, s = math.cos(ang), math.sin(ang)
    p = [(cx + c*x + s*z, cz - s*x + c*z) for x, z in ((-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2))]
    prism(p, y0, y0 + h, color, group)

def wall_boxes(p, y, h, step, width, color, group='base', depth=.18):
    """沿每一面牆等距貼窗戶"""
    p = ring(p)
    for i in range(len(p)):
        a, b = Vector(p[i-1]), Vector(p[i])
        L = (b - a).length
        n = int((L - 1) // step)
        if n < 1: continue
        ang = -math.atan2(b.y - a.y, b.x - a.x)
        for k in range(n):
            q = a.lerp(b, (k + .5) / n)
            box(q.x, q.y, y, width, depth, h, color, ang, group)

def inside(pt, poly):
    x, z = pt; c = False
    for i in range(len(poly)):
        x1, z1 = poly[i]; x2, z2 = poly[i-1]
        if (z1 > z) != (z2 > z) and x < (x2-x1)*(z-z1)/(z2-z1)+x1: c = not c
    return c

def seg_dist(p, a, b):
    p, a, b = Vector(p), Vector(a), Vector(b); ab = b - a
    t = max(0, min(1, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
    return (p - a - ab * t).length

# ---- 地面、道路、水圳 ----
box(0, 0, -1.2, 640, 640, 1.2, '#b7cf94')
def strip(p, w, y, color):
    for i in range(1, len(p)):
        a, b = Vector(p[i-1]), Vector(p[i])
        d = b - a
        if d.length < .01: continue
        n = Vector((-d.y, d.x)).normalized() * (w/2)
        q = [a+n, b+n, b-n, a-n]
        face([(x, z, y + i % 9 * .0007) for x, z in ring([tuple(v) for v in q])], color)
    for c in p:
        face([(x, z, y - .003) for x, z in ring([(c[0]+w/2*math.cos(k*math.pi/6), c[1]+w/2*math.sin(k*math.pi/6)) for k in range(12)])], color)

for w in M['w']:
    strip(w, 7.5, .02, '#d8d2bd'); strip(w, 5, .06, '#6db4d9')
for i, r in enumerate(M['r']):
    y = .1 + i * .0008
    if r['w'] > 10:
        strip(r['p'], r['w'] + 3, .08 + i * .0002, '#cfcac0'); strip(r['p'], r['w'], y + .04, '#666a74')
        for k in range(1, len(r['p'])):
            a, b = Vector(r['p'][k-1]), Vector(r['p'][k]); d = b - a
            for j in range(int(d.length // 7)):
                q = a + d.normalized() * (j*7 + 3)
                box(q.x, q.y, y + .05, 3, .3, .04, '#f2d16b', -math.atan2(d.y, d.x))
    else:
        strip(r['p'], r['w'], y, '#8d919a')

# ---- 周邊房子 ----
VENUE = next(b for b in M['b'] if inside(M['venue'], b['p']))
WALLS = ['#f4efe4', '#e9dcc6', '#dfe3e2', '#f0ddd0', '#e5e0d2']
ROOFS = ['#b8614a', '#7d8a99', '#a3a39b', '#8c5b4c', '#6f8f86']
for i, b in enumerate(M['b']):
    if b is VENUE or len(b['p']) < 4: continue
    p = b['p']; h = b['h'] or random.choice([6.5, 7, 9.6, 10, 12.8])
    c = [sum(a)/len(p) for a in zip(*ring(p))]
    wall, roof = random.choice(WALLS), random.choice(ROOFS)
    px, py = (c[0]+41.3)/.263 + 392, (c[1]+38.8)/.263 + 624
    if inside((px, py), [(190,245),(340,330),(385,400),(385,540),(415,665),(330,680),(190,540)]): continue
    dv = [((x-392)*.263 - 41.3, (y-624)*.263 - 38.8) for x, y in ((472,948),(440,900),(392,830),(345,755),(320,705),(328,668),(350,645))]
    samples = [(a0 + (a1-a0)*t/10, b0 + (b1-b0)*t/10) for (a0, b0), (a1, b1) in zip(dv, dv[1:]) for t in range(11)]
    if any(inside(q, p) or min(seg_dist(q, p[k-1], p[k]) for k in range(len(p))) < 5 for q in samples):
        print('skip building on driveway', [round(v) for v in c]); continue
    if 400 < px < 700 and 440 < py < 660: wall, roof = '#b9bbb6', '#7f837f'
    prism(p, 0, h, wall)
    prism(p, h, h + .35, roof)
    shrunk = [(c[0] + (x-c[0])*.82, c[1] + (z-c[1])*.82) for x, z in ring(p)]
    prism(shrunk, h + .35, h + 1.1, roof)
    if math.hypot(*c) < 210:
        for y in range(1, int(h // 3.2) + 1):
            wall_boxes(p, (y-1)*3.2 + 1.1, 1.4, 3.4, 1.5, '#6f97b8')

def text(s, size, pos, color, rz, group):
    cu = bpy.data.curves.new(s, 'FONT'); cu.body = s; cu.size = size; cu.align_x = 'CENTER'; cu.extrude = .12; cu.resolution_u = 2
    for f in ('msjhbd.ttc', 'msjh.ttc'):
        path = os.path.join(os.environ.get('WINDIR', r'C:\Windows'), 'Fonts', f)
        if os.path.exists(path): cu.font = bpy.data.fonts.load(path); break
    o = bpy.data.objects.new(group + '_text', cu); scene.collection.objects.link(o)
    o.location = (pos[0], -pos[1], pos[2]); o.rotation_euler = (math.pi/2, 0, rz)
    cu.materials.append(mat(color))
    return o

def blob(x, z, y, r, color):
    t = (1 + 5 ** .5) / 2
    vs = [Vector(v).normalized() * r for v in ((-1,t,0),(1,t,0),(-1,-t,0),(1,-t,0),(0,-1,t),(0,1,t),(0,-1,-t),(0,1,-t),(t,0,-1),(t,0,1),(-t,0,-1),(-t,0,1))]
    for f in ((0,11,5),(0,5,1),(0,1,7),(0,7,10),(0,10,11),(1,5,9),(5,11,4),(11,10,2),(10,7,6),(7,1,8),(3,9,4),(3,4,2),(3,2,6),(3,6,8),(3,8,9),(4,9,5),(2,4,11),(6,2,10),(8,6,7),(9,8,1)):
        face([(x + vs[i].x, z + vs[i].z, y + vs[i].y) for i in f], color)
# ---- 川門子（外觀參考網路照片：深灰現代主樓＋英式半木構宴會樓）----
TH = -.985                                   # 建築長軸角度（和網頁一致）
def L(u, v):
    """建築座標：u 往東南（靠馬路）、v 往西南（正面草地）"""
    return (.4 + .55*u - .83*v, -5.5 + .83*u + .55*v)
def lbox(u, v, y, du, dv, h, color, group='base'):
    x, z = L(u, v); box(x, z, y, du, dv, h, color, TH, group)
def quad(pts, color, group='base'):
    face([(*L(u, v), y) for u, v, y in pts], color, group)
def beam(a, b, w, color, group='upper'):
    """牆面上的斜木條。a、b: (u, v, y)，同一個 v"""
    (u1, v, y1), (u2, _, y2) = a, b
    dx, dy = u2-u1, y2-y1; n = math.hypot(dx, dy); ox, oy = -dy/n*w/2, dx/n*w/2
    quad([(u1+ox, v, y1+oy), (u2+ox, v, y2+oy), (u2-ox, v, y2-oy), (u1-ox, v, y1-oy)], color, group)

GREY, STONE, FRAME, DGLASS = '#4a4e54', '#8e8f8d', '#1f2226', '#3d5566'
WHITE, TIMBER, SLATE, WOOD = '#f2eee4', '#3f3029', '#66747c', '#a9743f'

# 主樓（現代風）
for y0, h, g in ((0, 5.3, 'base'), (5.3, 5.7, 'upper')):
    lbox(10.5, 0, y0, 25, 20, h, GREY, g)
    for k in range(5):                                   # 正面／背面：石柱＋落地窗
        u = -.2 + k*5.0
        for v, s in ((10, 1), (-10, -1)):
            lbox(u, v + s*.15, y0 + .6, 3.3, .2, h - 1.3, FRAME, g)
            lbox(u, v + s*.28, y0 + .75, 2.9, .12, h - 1.6, DGLASS, g)
            for m in (-.75, 0, .75): lbox(u + m, v + s*.38, y0 + .75, .09, .08, h - 1.6, FRAME, g)
            lbox(u + 2.5, v + s*.35, y0, 1.0, .7, h, STONE, g)
    for k in range(4):                                   # 靠馬路側
        v = -7.5 + k*5.0
        lbox(23.15, v, y0 + .6, .2, 3.3, h - 1.3, FRAME, g); lbox(23.28, v, y0 + .75, .12, 2.9, h - 1.6, DGLASS, g)
        lbox(23.35, v + 2.5, y0, .7, 1.0, h, STONE, g)
lbox(10.5, 0, 5.1, 25.6, 20.6, .35, FRAME)
lbox(10.5, 0, 11, 25.8, 20.8, .9, '#383b40', 'upper')
lbox(10.5, 0, 11.9, 24, 19, .15, '#777a7d', 'upper')

def sign(u, v, y, size, body, rz, color='#ffffff'):
    x, z = L(u, v)
    text(body, size, (x, z, y), color, rz, 'upper')
lbox(10, 10.75, 9.3, 14, .3, 2.6, '#2b2e33', 'upper')
face_sw = math.atan2(-.83, -.55)                          # 文字朝西南
sign(6.6, 11.0, 9.75, 1.9, '川門子', TH)
sign(13.4, 11.0, 10.05, 1.05, 'Chuan Men Tz', TH)
lbox(23.75, 0, 9.3, .3, 11, 2.6, '#2b2e33', 'upper')
sign(24.0, 0, 9.75, 1.9, '川門子', TH + math.pi/2)

# 入口雨遮（黑鋼＋玻璃）、木格柵大門
for k in range(9):
    lbox(14 + k*1.1, 12.9, 4.55 - .02*k, .14, 5.2, .18, FRAME)
quad([(13.8, 10.4, 4.6), (23.2, 10.4, 4.45), (23.2, 15.4, 3.9), (13.8, 15.4, 4.05)], '#8fb8d4')
lbox(18.5, 15.3, 3.85, 9.6, .25, .3, FRAME)
for u in (14.2, 22.8): lbox(u, 15.2, 0, .25, .25, 4.1, FRAME)
lbox(18.5, 10.55, 0, 4.6, .2, 3.5, FRAME)
for k in range(15): lbox(16.4 + k*.3, 10.72, 0, .12, .1, 3.3, WOOD)
for k in range(14): lbox(24.6, 4 + k*.42, 0, .25, .2, 2.3 + (k % 3)*.25, '#8a4f38')     # 木柵
for k in range(26):                                                                     # 牆邊竹子、灌木
    u = -1 + k*.55
    if 13 < u < 23: continue
    lbox(u, 10.9, 0, .09, .09, random.uniform(2, 3.6), '#8aa353')
    lbox(u, 11.1, 0, .6, .6, random.uniform(.4, .8), '#4f7f4a')

# 英式樓
def gable(u, hw, v0, v1, eave, ridge, over=.5):
    """屋脊沿 v 方向、山牆在 v1（正面）"""
    quad([(u-hw, v1, eave), (u+hw, v1, eave), (u, v1, ridge)], WHITE, 'upper')
    for s in (-1, 1):
        quad([(u + s*(hw+over), v1+over, eave-.35), (u, v1+over, ridge+.35), (u, v0, ridge+.35), (u + s*(hw+over), v0, eave-.35)], SLATE, 'upper')
        beam((u + s*(hw+.1), v1+.06, eave), (u, v1+.06, ridge), .35, TIMBER)
        beam((u, v1+.06, eave), (u + s*hw*.55, v1+.06, eave + (ridge-eave)*.45), .22, TIMBER)
    beam((u-hw, v1+.06, eave), (u+hw, v1+.06, eave), .35, TIMBER)
    beam((u, v1+.06, eave), (u, v1+.06, ridge), .25, TIMBER)

lbox(-12.5, -3, 0, 21, 14, 5.3, WHITE)
lbox(-12.5, -3, 5.3, 21, 14, 5.2, WHITE, 'upper')
for y, g in ((0, 'base'), (2.7, 'base'), (5.0, 'base'), (7.6, 'upper'), (10.25, 'upper')):   # 橫樑
    lbox(-12.5, 4.08, y, 21.1, .12, .28, TIMBER, g); lbox(-12.5, -10.08, y, 21.1, .12, .28, TIMBER, g)
    lbox(-23.08, -3, y, .12, 14.1, .28, TIMBER, g)
for k in range(11):                                        # 直柱與窗
    u = -23 + k*2.1
    for y0, h, g in ((0, 5.3, 'base'), (5.3, 5.2, 'upper')):
        lbox(u, 4.1, y0, .22, .12, h, TIMBER, g); lbox(u, -10.1, y0, .22, .12, h, TIMBER, g)
    if k < 10:
        for y, g in ((3.2, 'base'), (8.1, 'upper')):
            lbox(u + 1.05, 4.06, y, 1.0, .1, 1.5, TIMBER, g); lbox(u + 1.05, 4.13, y + .15, .75, .06, 1.2, DGLASS, g)
for s, v_e in ((1, 4.6), (-1, -10.6)):                     # 主屋頂
    quad([(-23.6, v_e, 10.2), (-1.8, v_e, 10.2), (-1.8, -3, 14.6), (-23.6, -3, 14.6)], SLATE, 'upper')
for u in (-23, -2):
    face([(*L(u, 4), 10.4), (*L(u, -10), 10.4), (*L(u, -3), 14.5)], WHITE, 'upper')
gable(-20.6, 2.4, -3, 4.3, 10.4, 13.8)
gable(-4.2, 2.2, -3, 4.3, 10.4, 13.8)
# 左翼往停車場方向延伸（依婚宴照片，牆前一整排花拱）
lbox(-27.5, -3, 0, 9, 14, 5.3, WHITE)
lbox(-27.5, -3, 5.3, 9, 14, 5.2, WHITE, 'upper')
for y, g in ((0, 'base'), (2.7, 'base'), (5.0, 'base'), (7.6, 'upper'), (10.25, 'upper')):
    lbox(-27.5, 4.08, y, 9.1, .12, .28, TIMBER, g); lbox(-27.5, -10.08, y, 9.1, .12, .28, TIMBER, g); lbox(-32.08, -3, y, .12, 14.1, .28, TIMBER, g)
for k in range(5):
    u = -32 + k*2.25
    for y0, h, g in ((0, 5.3, 'base'), (5.3, 5.2, 'upper')): lbox(u, 4.1, y0, .22, .12, h, TIMBER, g)
    if k < 4:
        for y, g in ((3.2, 'base'), (8.1, 'upper')):
            lbox(u + 1.1, 4.06, y, 1.0, .1, 1.5, TIMBER, g); lbox(u + 1.1, 4.13, y + .15, .75, .06, 1.2, DGLASS, g)
for v_e in (4.6, -10.6):
    quad([(-32.6, v_e, 10.2), (-23.6, v_e, 10.2), (-23.6, -3, 14.6), (-32.6, -3, 14.6)], SLATE, 'upper')
face([(*L(-32, 4), 10.4), (*L(-32, -10), 10.4), (*L(-32, -3), 14.5)], WHITE, 'upper')
gable(-27.6, 2.8, -3, 4.3, 10.4, 13.9)

# 正面主樓（依婚宴照片）：二樓以上整個挑出、兩根大木柱撐著，大樓梯在底下的屋簷裡
TU, TF, TY = -12.3, 13.0, 5.0                              # 中心 u、正面 v、挑出高度
lbox(TU, 8.5, TY, 12.4, 9.0, 9.2, WHITE, 'upper')
lbox(TU, 8.5, TY - .05, 12.2, 8.8, .12, '#4a3325', 'upper')      # 屋簷下天花板
lbox(TU, 8.5, 14.2, 12.8, 9.4, .4, TIMBER, 'upper')
for y in (5.0, 6.9, 10.4, 12.6, 14.0): lbox(TU, TF + .08, y, 12.5, .12, .3, TIMBER, 'upper')
for k in range(7): lbox(TU - 6.1 + k*(12.2/6), TF + .08, 6.9, .22, .12, 7.2, TIMBER, 'upper')
for du in (-2.03, 0, 2.03):
    for y in (8.0, 11.0):
        lbox(TU + du, TF + .1, y, 1.6, .08, 1.9, TIMBER, 'upper'); lbox(TU + du, TF + .16, y + .15, 1.35, .06, 1.6, DGLASS, 'upper')
for side in (-1, 1):                                       # 兩邊的斜撐
    beam((TU + side*6.0, TF + .15, 7.0), (TU + side*4.1, TF + .15, 10.3), .28, TIMBER)
sx, sz = L(TU, TF + .3)
text('Roseate  Garden', 1.25, (sx, sz, 5.55), '#2b2018', TH, 'upper')
for side in (-1, 1):
    lbox(TU + side*5.7, TF - .5, 0, .65, .65, TY, '#6e4a2f')       # 大木柱
    lbox(TU + side*4.6, TF + 1.4, 0, .5, .5, .25, '#f2eee4'); lbox(TU + side*4.6, TF + 1.4, .25, .25, .25, 1.0, '#f2eee4'); lbox(TU + side*4.6, TF + 1.4, 1.25, .75, .75, .3, '#f2eee4')   # 白色花器

# 大樓梯：中間一段上到平台，再分左右兩段上 2F
STEP, TREAD, RISER = '#35343a', '#e6e2da', .31
for i in range(8):                                         # 中間段
    v = 12.4 - i*.62; y = (i+1)*RISER
    lbox(TU, v, 0, 4.2, .62, y, STEP)
    lbox(TU, v + .27, y, 4.2, .12, .07, TREAD)
    for u in (-2.2, 2.2): lbox(TU + u, v, y + .95, .12, .66, .14, FRAME); lbox(TU + u, v, y, .09, .09, .95, FRAME)
LAND = 8*RISER
lbox(TU, 5.8, 0, 4.2, 3.3, LAND, STEP)                     # 平台
lbox(TU, 4.16, 0, 12.2, .1, TY, '#d9d0bf')                 # 後牆
lbox(TU, 4.24, LAND + .7, 1.4, .08, 1.5, '#c9a24a'); lbox(TU, 4.3, LAND + .82, 1.15, .04, 1.26, '#26232a')   # 牆上掛畫
cx, cz = L(TU, 7.0); blob(cx, cz, 4.45, .42, '#e8c96a'); lbox(TU, 7.0, 4.75, .08, .08, .25, FRAME)          # 吊燈
for side in (-1, 1):
    for i in range(8):                                     # 左右段
        u = TU + side*(2.1 + i*.48 + .24); y = LAND + (i+1)*RISER
        lbox(u, 5.8, 0, .48, 2.8, y, STEP)
        lbox(u - side*.2, 5.8, y, .1, 2.8, .07, TREAD)
        lbox(u, 7.2, y + .95, .52, .12, .14, FRAME); lbox(u, 7.2, y, .09, .09, .95, FRAME)

# ---- 草地、花圈走廊、噴水池、南瓜馬車（位置依照片推測）----
quad([(-25, 4, .3), (-25, 21, .3), (12, 21, .3), (12, 4, .3)], '#6fa84a')
quad([(12, 10, .32), (12, 21, .32), (24, 21, .32), (24, 10, .32)], '#c9c4b8')
quad([(-6, 11.8, .34), (-6, 14.2, .34), (16, 14.2, .34), (16, 11.8, .34)], '#a9a096')   # 沿黑色建築的石板走道
def arch(u, v, r=1.8):
    for k in range(19):
        a = math.pi*k/18
        x, z = L(u + random.uniform(-.15, .15), v + r*math.cos(a))
        blob(x, z, .4 + 3.2*math.sin(a)**.5, .48, random.choice(['#6f9a5c', '#5f8f4e', '#f4f1ea', '#f4f1ea', '#eeb7c2']))
for k in range(8): arch(12.4 - k*2.35, 13, 1.6)              # 花拱走道：沿黑色建築通到大樓梯
def wall_arch(u, v):                                       # 貼著半木構牆面擺的花拱
    for k in range(17):
        a = math.pi*k/16
        x, z = L(u + .75*math.cos(a), v)
        blob(x, z, .4 + 2.7*math.sin(a)**.4, .36, random.choice(['#6f9a5c', '#5f8f4e', '#f4f1ea', '#f4f1ea', '#eeb7c2']))
for u in (-4.4, -2.8): wall_arch(u, 4.7)
quad([(-35, 5.3, .34), (-35, 7.9, .34), (-18.3, 7.9, .34), (-18.3, 5.3, .34)], '#a9a096')   # 左側石板路，往停車場
for k in range(6): arch(-19.8 - k*2.35, 6.6, 1.6)
def cyl8(u, v, y, r, h, color):
    x, z = L(u, v)
    prism([(x + r*math.cos(k*math.pi/6), z + r*math.sin(k*math.pi/6)) for k in range(12)], y, y+h, color)
for y, r, h in ((.3, 2.0, .6), (.9, .35, 1.0), (1.9, 1.1, .25), (2.15, .22, .8), (2.95, .55, .18)):
    cyl8(-32, 19, y, r, h, '#e9e4d8')
x, z = L(-27, 21)                                          # 金色馬車
blob(x, z, 2.3, 1.5, '#c9a24a'); lbox(-27, 21, 1.1, 2.6, 1.6, .35, '#a98534')
for du in (-1.1, 1.1):
    for dv in (-.95, .95):
        lbox(-27 + du, 21 + dv, .3, 1.1, .14, 1.1, '#a98534')
for u, v in ((-34, 9), (-34, 13), (-24, 21), (-1.5, 8), (1, 8), (4, 8), (7, 8)):   # 細長落羽松
    x, z = L(u, v)
    box(x, z, 0, .25, .25, 3, '#8b7462')
    for k in range(4): blob(x, z, 3 + k*.9, 1.1 - k*.2, '#9fae62' if (u + v) % 2 else '#c08a4e')

# ---- 停車場（形狀與車道依衛星圖描繪；地面、標線參考現場照片）----
def S(px, py):
    """衛星圖像素 → 公尺"""
    return ((px-392)*.263 - 41.3, (py-624)*.263 - 38.8)
def flat(pts, y, color):
    face([(x, z, y) for x, z in ring([S(*p) for p in pts])], color)
def lerp(a, b, t):
    return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
LOT = [(195,248),(262,246),(335,328),(374,398),(345,432),(342,470),(384,538),(408,660),(345,678),(296,618),(296,548),(228,536),(212,470),(188,352),(184,288)]
DRIVE = [(472,948),(440,900),(392,830),(345,755),(320,705),(328,668),(350,645)]
for f, c in (([(20,330),(150,300),(165,520),(30,540)], '#8fbf5a'), ([(0,560),(175,590),(165,760),(0,740)], '#a9c96a'),
             ([(30,780),(200,790),(190,930),(20,900)], '#7fb257'), ([(0,930),(190,950),(180,1110),(0,1090)], '#98c164')):
    flat(f, .012, c)
flat(LOT, .45, '#bdb8ac')
strip([S(*p) for p in DRIVE], 9, .47, '#aaa59b')
def mline(a, b, w, y, color):
    a, b = Vector(S(*a)), Vector(S(*b)); d = b - a; m = (a + b) / 2
    box(m.x, m.y, y, d.length, w, .04, color, -math.atan2(d.y, d.x))
for off in (-1.2, 1.2):                                        # 中間雙黃線
    mline((336+off*2,546), (372+off*2,658), .25, .48, '#e8b93a')
def arrow(px, py, dirx, diry):
    c = Vector(S(px, py)); d = Vector((dirx, diry)).normalized(); n = Vector((-d.y, d.x))
    mline((px - d.x*9, py - d.y*9), (px + d.x*3, py + d.y*3), .35, .48, '#e8b93a')
    tri = [c + d*2.2, c + n*1.0 + d*.5, c - n*1.0 + d*.5]
    face([(x, z, .53) for x, z in ring([tuple(v) for v in tri])], '#e8b93a')
arrow(322, 520, -.3, -1); arrow(372, 620, .3, 1); arrow(300, 440, -.25, -1)

def car(x, z, color, ang=0):
    box(x, z, .8, 2.0, 4.3, .75, color, ang)
    box(x, z, 1.55, 1.85, 2.3, .65, '#3d5566', ang)
    box(x, z, 2.2, 1.9, 2.0, .14, color, ang)
    for dx in (-.95, .95):
        for dz in (-1.35, 1.35):
            box(x + math.cos(ang)*dx + math.sin(ang)*dz, z - math.sin(ang)*dx + math.cos(ang)*dz, .48, .3, .75, .65, '#2b2e36', ang)
CARS = ['#eeeae2', '#eeeae2', '#c9cdd1', '#3f4652', '#23252b', '#9b3a3a', '#4f7cac']
def row(a, b, n, fill):
    """沿 a→b 畫停車格，車頭垂直於這條線"""
    p, q = Vector(S(*a)), Vector(S(*b)); d = (q - p).normalized(); nn = Vector((-d.y, d.x))
    ang = math.atan2(nn.x, nn.y)
    for i in range(n + 1):
        c = p.lerp(q, i / n)
        box(c.x, c.y, .46, .14, 4.8, .04, '#f5f5f5', ang)
        if i < n and random.random() < fill:
            m = p.lerp(q, (i + .5) / n)
            car(m.x, m.y, random.choice(CARS), ang)
row((334,765), (432,892), 14, .75)
row((312,548), (342,660), 11, .8)
row((370,546), (399,655), 11, .8)
row((214,300), (232,522), 20, .3)
row((268,270), (356,402), 14, .25)
row((266,462), (330,455), 6, .4)

x, z = S(238, 488)                                             # 白色貨車
box(x, z, 1.0, 2.6, 5.2, 2.4, '#f4f4f2', .1); box(x + .4, z + 3.6, 1.0, 2.5, 1.8, 1.8, '#f4f4f2', .1)
for dz in (-1.6, .9, 3.6): box(x + dz*.1, z + dz, .46, 2.8, .8, .8, '#2b2e36', .1)
for k in range(14):                                            # 矮柱與植栽帶
    x, z = S(*lerp((402,545), (428,648), k/13))
    box(x, z, 0, .25, .25, 1.2, '#2b2e36'); box(x, z, 0, 1.6, 1.6, .6, '#5f8f4e')

bx, bz = -49.7, -45.0                                          # 接駁車（停靠位置待確認）
BA = math.atan2(9, 30)
def bbox(off, y, w, d, h, color):
    box(bx + math.sin(BA)*off, bz + math.cos(BA)*off, y, w, d, h, color, BA)
bbox(0, 1.2, 3.0, 10.5, 2.4, '#7a4fa3'); bbox(0, 2.3, 3.1, 10.6, 1.0, '#cfe4f2'); bbox(0, 3.6, 2.8, 10.0, .25, '#f4efe4')
for off in (-3.4, 3.4): bbox(off, .48, 3.3, 1.4, 1.3, '#2b2e36')

def tower(x, z):                                               # 遠處高壓電塔
    for k in range(9):
        w = 7 - k*.65
        for dx in (-w/2, w/2):
            for dz in (-w/2, w/2): box(x+dx, z+dz, k*4, .35, .35, 4.2, '#8d939b')
        box(x, z - w/2, k*4 + 4, w, .2, .2, '#8d939b'); box(x, z + w/2, k*4 + 4, w, .2, .2, '#8d939b')
        box(x - w/2, z, k*4 + 4, .2, w, .2, '#8d939b'); box(x + w/2, z, k*4 + 4, .2, w, .2, '#8d939b')
    for y in (30, 35): box(x, z, y, 13, .4, .4, '#8d939b')
tower(-125, -185)

# ---- 樹 ----
def free(x, z, pad):
    if any(inside((x, z), b['p']) or min(seg_dist((x, z), b['p'][i-1], b['p'][i]) for i in range(len(b['p']))) < pad for b in M['b'] if abs(b['p'][0][0]-x) < 70 and abs(b['p'][0][1]-z) < 70): return False
    if any(seg_dist((x, z), r['p'][i-1], r['p'][i]) < r['w']/2 + pad for r in M['r'] for i in range(1, len(r['p']))): return False
    if any(seg_dist((x, z), w[i-1], w[i]) < 4 + pad for w in M['w'] for i in range(1, len(w))): return False
    if inside((x, z), LOTM) or min(seg_dist((x, z), LOTM[i-1], LOTM[i]) for i in range(len(LOTM))) < pad: return False
    if any(seg_dist((x, z), DRIVEM[i-1], DRIVEM[i]) < 7 for i in range(1, len(DRIVEM))): return False
    if math.hypot(x - 2, z + 2) < 36: return False
    return math.hypot(x+46, z+33) > 9
def tree(x, z, r):
    box(x, z, 0, .5, .5, r, '#7b5a43')
    blob(x, z, r + r*.6, r, random.choice(['#3f6b3c', '#4f7f4a', '#5f8f4e']))
LOTM = [S(*p) for p in LOT]; DRIVEM = [S(*p) for p in DRIVE]
for a, b, n in (((178,250),(178,360),14), ((180,360),(208,545),24), ((208,545),(288,558),10), ((195,232),(268,232),9),
                ((272,240),(348,322),14), ((348,322),(392,398),12), ((286,560),(286,625),8)):
    for k in range(n):
        x, z = S(*lerp(a, b, k/n))
        for off in (0, 4.5):
            c = Vector((x, z)) - Vector(S(300,430)); c = Vector((x, z)) + c.normalized()*off
            if not inside((c.x, c.y), LOTM): tree(c.x + random.uniform(-1.5, 1.5), c.y + random.uniform(-1.5, 1.5), random.uniform(1.8, 3))
done = 0
while done < 420:
    x, z = random.uniform(-230, 210), random.uniform(-230, 200)
    if not free(x, z, 2.5): continue
    r = random.uniform(1.5, 2.6); done += 1
    box(x, z, 0, .5, .5, r, '#7b5a43')
    blob(x, z, r + r*.6, r, random.choice(['#5f8f4e', '#76a65a', '#4f7f4a']))

# ---- 建物件 ----
for (group, color), (v, f) in buckets.items():
    me = bpy.data.meshes.new(group + color); me.from_pydata(v, [], f); me.materials.append(mat(color)); me.update()
    scene.collection.objects.link(bpy.data.objects.new(group + '_' + color[1:], me))

os.makedirs(os.path.join(ROOT, 'assets'), exist_ok=True)
bpy.ops.export_scene.gltf(filepath=os.path.join(ROOT, 'assets', 'venue.glb'), export_format='GLB', export_apply=True,
                          export_normals=False, export_texcoords=False)

# ---- 預覽圖 ----
out = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else None
if out:
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.2; sun.color = (1, .93, .82); sun.angle = .08
    so = bpy.data.objects.new('sun', sun); scene.collection.objects.link(so); so.rotation_euler = (math.radians(48), 0, math.radians(-35))
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = lin('#cfe4f5'); bg.inputs['Strength'].default_value = .75
    cam = bpy.data.cameras.new('c'); cam.lens = 55
    co = bpy.data.objects.new('c', cam); scene.collection.objects.link(co); scene.camera = co
    target = Vector((-5, 4, 5)); co.location = target + Vector((-66, -40, 40))
    co.rotation_euler = (target - co.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.engine = 'CYCLES'; scene.cycles.samples = 48; scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 1400, 1000
    scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = -.3
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
    target = Vector((-48, 52, 0)); co.location = target + Vector((-25, -130, 135)); cam.lens = 50
    co.rotation_euler = (target - co.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.filepath = out.replace('preview', 'parking')
    bpy.ops.render.render(write_still=True)
print('DONE')
