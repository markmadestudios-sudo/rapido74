"""Rapido 74 coupe, part 1: helpers, materials and bodywork.
Real Audi A5 coupe proportions in metres. +X front, +Z up. Run through build.py."""
import bpy, bmesh, math
import numpy as np
from mathutils import Vector, Matrix
from mathutils.geometry import delaunay_2d_cdt

SCENE = "Rapido74"
TAU = math.tau

# ------------------------------------------------------------------ helpers
def cub(pts):
    """Natural cubic spline through (x, y) control points, clamped at the ends."""
    pts = sorted(pts)
    x = np.array([p[0] for p in pts], float); y = np.array([p[1:] for p in pts], float)
    n = len(x); h = np.diff(x)
    A = np.eye(n); r = np.zeros_like(y)
    for i in range(1, n - 1):
        A[i, i-1:i+2] = h[i-1], 2*(h[i-1]+h[i]), h[i]
        r[i] = 3*((y[i+1]-y[i])/h[i] - (y[i]-y[i-1])/h[i-1])
    c = np.linalg.solve(A, r)
    b = np.array([(y[i+1]-y[i])/h[i] - h[i]*(2*c[i]+c[i+1])/3 for i in range(n-1)])
    d = np.array([(c[i+1]-c[i])/(3*h[i]) for i in range(n-1)])
    def f(t):
        t = min(max(t, x[0]), x[-1]); i = min(int(np.searchsorted(x, t, side="right"))-1, n-2)
        s = t-x[i]; v = y[i]+b[i]*s+c[i]*s*s+d[i]*s**3
        return float(v[0]) if len(v) == 1 else Vector(v)
    return f

def mk(name, verts, faces, mats, fm=None, smooth=True, parent=None, sharp=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    for m in (mats if isinstance(mats, (list, tuple)) else [mats]): me.materials.append(M[m])
    if fm: me.polygons.foreach_set("material_index", fm)
    me.polygons.foreach_set("use_smooth", [smooth]*len(me.polygons))
    if sharp: me.set_sharp_from_angle(angle=math.radians(sharp))
    me.validate(); me.update()
    ob = bpy.data.objects.new(name, me); COL.objects.link(ob)
    if parent: ob.parent = parent
    return ob

def recalc(ob, flip=False):
    bm = bmesh.new(); bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if flip: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(ob.data); bm.free(); return ob

def tube(pts, r, seg=8, closed=False):
    """Verts/faces of a round tube along a polyline (parallel-transport frame)."""
    P = [Vector(p) for p in pts]; n = len(P); V = []; F = []
    up = None
    for i, p in enumerate(P):
        a = P[(i-1) % n] if closed or i else P[i]; b = P[(i+1) % n] if closed or i < n-1 else P[i]
        t = (b-a).normalized()
        if up is None: up = t.orthogonal().normalized()
        up = (up - t*up.dot(t)).normalized(); s = t.cross(up)
        rr = r(i/(n-1)) if callable(r) else r
        V += [p + (up*math.cos(k/seg*TAU) + s*math.sin(k/seg*TAU))*rr for k in range(seg)]
    for i in range(n if closed else n-1):
        j = (i+1) % n
        F += [(i*seg+k, i*seg+(k+1) % seg, j*seg+(k+1) % seg, j*seg+k) for k in range(seg)]
    if not closed: F += [tuple(range(seg))[::-1], tuple(range((n-1)*seg, n*seg))]
    return V, F

def join(parts):
    V, F = [], []
    for v, f in parts:
        o = len(V); V += list(v); F += [tuple(i+o for i in q) for q in f]
    return V, F

def both(vf):
    """Mirror across the car's centre line and keep both sides."""
    v, f = vf
    return join([(v, f), ([Vector((p[0], -p[1], p[2])) for p in v], [tuple(reversed(q)) for q in f])])

def lathe(profile, seg=48, axis="Y", center=(0, 0, 0), closed=False):
    """Revolve (radius, axial) pairs."""
    V, F, n, c = [], [], len(profile), Vector(center)
    for s in range(seg):
        a = s/seg*TAU; C, S = math.cos(a), math.sin(a)
        for r, h in profile:
            V.append(c + Vector({"Y": (r*C, h, r*S), "X": (h, r*C, r*S), "Z": (r*C, r*S, h)}[axis]))
    for s in range(seg):
        t = (s+1) % seg
        F += [(s*n+i, s*n+(i+1) % n, t*n+(i+1) % n, t*n+i) for i in range(n if closed else n-1)]
    return V, F

def rbox(size, r=0.01, center=(0, 0, 0), seg=2, rot=None):
    """Box with rounded edges."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x*size[0], v.co.y*size[1], v.co.z*size[2]))
    if r: bmesh.ops.bevel(bm, geom=list(bm.edges), offset=min(r, min(size)*.49), segments=seg, profile=.5, affect="EDGES")
    R = rot or Matrix.Identity(3); c = Vector(center)
    bm.verts.index_update()
    V = [R @ v.co + c for v in bm.verts]; F = [tuple(v.index for v in f.verts) for f in bm.faces]; bm.free()
    return V, F

# ------------------------------------------------------------------ materials
M = {}
def mat(name, col, rough=.5, metal=0., coat=0., alpha=1., emit=0.):
    old = bpy.data.materials.get("R74_"+name)
    if old: bpy.data.materials.remove(old)
    m = bpy.data.materials.new("R74_"+name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED"); i = b.inputs
    i["Base Color"].default_value = (*col, 1); i["Roughness"].default_value = rough; i["Metallic"].default_value = metal
    i["Coat Weight"].default_value = coat; i["Coat Roughness"].default_value = .03; i["Alpha"].default_value = alpha
    if emit: i["Emission Color"].default_value = (*col, 1); i["Emission Strength"].default_value = emit
    if alpha < 1: m.surface_render_method = "BLENDED"
    m.use_backface_culling = False; M[name] = m

def make_materials():
    mat("paint", (.80, .81, .82), .38, 0, 1)
    mat("glass", (.012, .016, .022), .03, 0, 0, .62)
    mat("lens", (.10, .12, .15), .02, 0, 0, .14)
    mat("redlens", (.42, .006, .01), .08, 0, 1)
    mat("black", (.008, .009, .011), .12, 0, 1)
    mat("plastic", (.018, .02, .024), .6)
    mat("gap", (.004, .004, .005), .9)
    mat("chrome", (.82, .84, .86), .1, 1)
    mat("alu", (.62, .64, .67), .28, 1)
    mat("cast", (.34, .36, .39), .5, .85)
    mat("iron", (.2, .21, .22), .45, .9)
    mat("rubber", (.013, .013, .015), .82)
    mat("leather", (.23, .012, .018), .46)
    mat("led", (1, 1, 1), .3, 0, 0, 1, 3)
    mat("redled", (1, .03, .03), .3, 0, 0, 1, 2)
    mat("plate", (.85, .86, .87), .4)
    mat("copper", (.75, .36, .17), .35, 1)
    mat("spring", (.35, .02, .025), .35, .2, .6)

# ------------------------------------------------------------------ body surface
XC, LF, LR, HW = -0.10, 2.415, 2.215, 0.927
NF, NR = 3.9, 4.6
FA, RA, WZ, WR, AR = 1.452, -1.299, .334, .334, .372      # axles, wheel centre height, tyre and arch radius

zs_ = cub([(-2.32, .945), (-1.9, .965), (-1.3, .965), (-.5, .935), (.3, .91), (.9, .885), (1.4, .858), (1.85, .815), (2.1, .785), (2.32, .755)])
zb_ = cub([(-2.32, .30), (-1.9, .235), (-1.2, .17), (0, .165), (1.2, .165), (1.9, .18), (2.32, .205)])
wt_ = cub([(0, .935), (.07, .968), (.22, .982), (.45, .998), (.62, .992), (.76, .979), (.82, .992), (.87, .984), (.94, .958), (1, .905)])
lf_ = cub([(0, .955), (.12, .985), (.3, 1.0), (.55, .996), (.75, .986), (.88, .968), (1, .925)])
lr_ = cub([(0, .95), (.18, .985), (.42, 1.0), (.6, .990), (.78, .985), (.92, .992), (1, .975)])
hc_ = cub([(-2.32, .03), (-1.7, .055), (-1, .07), (.6, .10), (1.2, .098), (1.7, .085), (2.1, .06), (2.32, .03)])

def swell(x):
    return 1 + .010*math.exp(-((x-FA)/.38)**2) + .014*math.exp(-((x-RA)/.42)**2) - .006*math.exp(-((x-.1)/.5)**2)

def S(sg, a, yr, t):
    """Point on the wrap-around flank: sg front/rear, (a, yr) position on the plan curve, t height."""
    Lb = LF if sg > 0 else LR; xb = XC + sg*a*Lb
    zs, zb = zs_(xb), zb_(xb)
    return Vector((XC + sg*a*Lb*(lf_ if sg > 0 else lr_)(t), HW*wt_(t)*swell(xb)*yr, zb+(zs-zb)*t))

def yr_of(a, sg): n = NF if sg > 0 else NR; return max(0., 1-min(a, 1)**n)**(1/n)

def side(x, z):
    sg = 1 if x > XC else -1; a = abs(x-XC)/(LF if sg > 0 else LR)
    for _ in range(5):
        xb = XC+sg*a*(LF if sg > 0 else LR); t = (z-zb_(xb))/(zs_(xb)-zb_(xb)); t = min(max(t, 0), 1)
        a = abs(x-XC)/((LF if sg > 0 else LR)*(lf_ if sg > 0 else lr_)(t))
    return Vector((x, S(sg, a, yr_of(a, sg), t).y, z))

def end(y, z, sg=1):
    """Point on the nose (sg=1) or tail (sg=-1) for a given y, z."""
    n = NF if sg > 0 else NR; xb = XC+sg*(LF if sg > 0 else LR)
    for _ in range(6):
        t = min(max((z-zb_(xb))/(zs_(xb)-zb_(xb)), 0), 1)
        yr = min(abs(y)/(HW*wt_(t)*swell(xb)), .9995); a = (1-yr**n)**(1/n); xb = XC+sg*a*(LF if sg > 0 else LR)
    p = S(sg, a, yr, t); return Vector((p.x, y, z))

def nrm(fn, u, v, *k):
    e = .004; a = fn(u+e, v, *k)-fn(u-e, v, *k); b = fn(u, v+e, *k)-fn(u, v-e, *k); n = a.cross(b).normalized()
    p = fn(u, v, *k); return n if n.dot(p-Vector((XC*.5+p.x*.6, 0, .6))) > 0 else -n

def ring(x):
    """Half width of the shoulder ring (t=1) at x."""
    sg = 1 if x > XC else -1; L = (LF*lf_(1) if sg > 0 else LR*lr_(1)); a = min(abs(x-XC)/L, 1)
    xb = XC+sg*a*(LF if sg > 0 else LR); return HW*wt_(1)*swell(xb)*yr_of(a, sg), xb

def cap(x, y):
    """Hood / deck height."""
    Y, xb = ring(x); r = min(abs(y)/max(Y, 1e-4), 1)
    e = min(Y/.5, 1); z = zs_(xb)+hc_(xb)*(1-r**3.2)*e*e*(3-2*e)
    if x > .6: z += .010*math.exp(-((abs(y)-.40-.10*(1.9-x))/.05)**2)*min(1, (x-.6)/.3)*min(1, max(0, (2.15-x)/.3))   # hood power creases
    return z

cowl = lambda y: .985-.30*(abs(y)/.72)**2.2
tail = lambda y: -1.70+.10*(abs(y)/.62)**2

def stations(N):
    raw = []
    for sg, n in ((1, NF), (-1, NR)):
        ph = np.linspace(0, math.pi/2, 4000)
        s = [(sg, math.cos(p)**(2/n), math.sin(p)**(2/n) if p else 0.) for p in ph]
        raw += s if sg > 0 else s[::-1][1:]
    P = np.array([S(*q, .5) for q in raw]); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    out = [raw[int(np.argmin(abs(d-v)))] for v in np.linspace(0, d[-1], N)]
    out[0] = (1, 1., 0.); out[-1] = (-1, 1., 0.); return out

def flank():
    """Half body (y >= 0) as bmesh, wheel arches trimmed exactly, then mirrored and welded."""
    st = stations(230)
    ts = [0, .03, .07, .13, .2, .28, .36, .44, .52, .6, .66, .71, .75, .78, .805, .825, .845, .865, .885, .91, .935, .96, .98, 1]
    rs = [.985, .965, .94, .91, .87, .82, .76, .69, .61, .52, .42, .32, .21, .1, 0]
    bm = bmesh.new(); G = []
    for q in st:
        col = [S(*q, t) for t in ts]; e = col[-1]
        col += [Vector((e.x, e.y*r, cap(e.x, e.y*r))) for r in rs]
        G.append([bm.verts.new(p) for p in col])
    nt = len(ts)
    for i in range(len(G)-1):
        for j in range(len(G[0])-1):
            q = [G[i][j], G[i][j+1], G[i+1][j+1], G[i+1][j]]
            c = sum((v.co for v in q), Vector())/4
            if j >= nt-1 and tail(c.y)+.09 < c.x < cowl(c.y)-.09 and abs(c.y) < belt_y(c.x)-.03: continue   # open to the cabin
            bm.faces.new(q)
    for cx in (FA, RA):
        R = lambda v: math.hypot(v.co.x-cx, v.co.z-WZ)
        near = lambda v: v.co.y > .6 and R(v) < AR+.1
        for e in [e for e in bm.edges if near(e.verts[0]) and near(e.verts[1]) and (R(e.verts[0])-AR)*(R(e.verts[1])-AR) < 0]:
            a, b = e.verts; A, B = a.co.copy(), b.co.copy(); lo, hi = 0., 1.; sA = R(a) < AR
            for _ in range(24):
                m = (lo+hi)/2; p = A.lerp(B, m)
                if (math.hypot(p.x-cx, p.z-WZ) < AR) == sA: lo = m
                else: hi = m
            bmesh.utils.edge_split(e, a, lo)
        cut = {v for v in bm.verts if near(v) and abs(R(v)-AR) < 2e-5}
        for f in list(bm.faces):
            c = [v for v in f.verts if v in cut]
            if len(c) == 2 and not any(set(e.verts) == set(c) for e in f.edges): bmesh.utils.face_split(f, c[0], c[1])
        bmesh.ops.delete(bm, geom=[f for f in bm.faces if all(v in cut or (near(v) and R(v) < AR) for v in f.verts)], context="FACES")
        rim = [e for e in bm.edges if e.is_boundary and e.verts[0] in cut and e.verts[1] in cut]
        mp = {}
        for v in {v for e in rim for v in e.verts}:     # rolled fender lip
            o = v.co; mp[v] = [bm.verts.new(o), bm.verts.new((cx+(o.x-cx)*.985, o.y-.012, WZ+(o.z-WZ)*.985)), bm.verts.new((cx+(o.x-cx)*.985, o.y-.07, WZ+(o.z-WZ)*.985))]
        for e in rim:
            a, b = e.verts
            for k in (0, 1): bm.faces.new((mp[a][k], mp[b][k], mp[b][k+1], mp[a][k+1]))
    bmesh.ops.mirror(bm, geom=bm.verts[:]+bm.edges[:]+bm.faces[:], axis="Y", merge_dist=1e-5)
    bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context="VERTS")
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("shell_paint"); bm.to_mesh(me); bm.free(); me.materials.append(M["paint"])
    me.polygons.foreach_set("use_smooth", [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(50))
    ob = bpy.data.objects.new("shell_paint", me); COL.objects.link(ob); return ob

# ------------------------------------------------------------------ greenhouse
_by = cub([(-1.75, .60), (-1.5, .675), (-1.1, .745), (-.6, .785), (0, .80), (.4, .79), (.72, .755), (1, .70)])
def belt_y(x): return _by(x)

def greenhouse():
    uC = [0, .17, .36, .50, .66, .83, 1]
    C = cub([(u, *p) for u, p in zip(uC, [(.985, 0, cap(.985, 0)-.004), (.57, 0, 1.180), (.08, 0, 1.338), (-.36, 0, 1.372), (-.88, 0, 1.318), (-1.30, 0, 1.175), (-1.70, 0, cap(-1.70, 0)-.002)])])
    R = cub([(u, *p) for u, p in zip(uC, [(.690, .715, cap(.69, .715)+.002), (.335, .662, 1.118), (-.06, .598, 1.272), (-.43, .582, 1.312), (-.93, .572, 1.252), (-1.30, .585, 1.128), (-1.60, .600, cap(-1.6, .6)+.004)])])
    bx = cub(list(zip(uC, [.735, .41, .02, -.42, -.90, -1.28, -1.62])))
    def B(u): x = bx(u); y = belt_y(x); return Vector((x, y, cap(x, y)-.004))
    us = sorted(set([round(v, 4) for v in np.linspace(0, 1, 79)] + [.06, .36, .375, .645, .66, .505, .545, .80, .975]))
    sv = [0, .1, .2, .3, .4, .5, .6, .7, .78, .85, .90, .935, .97, 1]; qv = [.05, .10, .15, .3, .45, .6, .72, .82, .90, 1]
    rows = []
    for u in us:
        c, r, b = C(u), R(u), B(u); row = []
        for s in sv: row.append(Vector((c.x+(r.x-c.x)*s**2.1, r.y*s, c.z+(r.z-c.z)*s**2.5)))
        for q in qv:
            p = r.lerp(b, q); k = math.sin(math.pi*q)*min(1, (r.z-b.z)/.15); row.append(p+Vector((0, .016*k, .004*k)))
        rows.append(row)
    ns = len(sv); A = np.array([[tuple(p) for p in r] for r in rows])
    for _ in range(5):      # soften the roof rail
        B0 = A.copy()
        for j in range(ns-4, ns+3): A[:, j] = .5*B0[:, j]+.25*(B0[:, j-1]+B0[:, j+1])
    A[:, 0, 1] = 0; nv = A.shape[1]
    paint, glass, black = [], [], []
    for i in range(len(us)-1):
        u = (us[i]+us[i+1])/2
        for j in range(nv-1):
            f = (i*nv+j, i*nv+j+1, (i+1)*nv+j+1, (i+1)*nv+j); k = paint
            if j < ns-4: k = glass if u < .36 or .66 < u < .975 else black if u < .375 or u > .645 and u < .66 else paint
            elif j < ns-3: k = black if u < .375 or u > .645 else paint
            elif j >= ns+2 and .06 < u < .80: k = black if .505 < u < .545 or j >= nv-2 else glass
            k.append(f)
    V = [Vector(p) for p in A.reshape(-1, 3)]
    obs = []
    # shared normals come from one welded mesh, so split by material but keep it a single object
    v2, f2 = both((V, paint+glass+black)); n1 = [0]*len(paint)+[1]*len(glass)+[2]*len(black)
    ob = mk("shell_cabin", v2, f2, ["paint", "glass", "black"], n1+n1)
    bm = bmesh.new(); bm.from_mesh(ob.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.dissolve_degenerate(bm, dist=1e-5, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(ob.data); bm.free(); obs.append(ob)
    # bright window trim
    g = lambda i, j, o=.003: Vector(A[i, j])+Vector((0, o, 0))
    i0, i1 = us.index(.06), us.index(.80)
    low = [g(i, nv-2, .005) for i in range(i0, i1+1)]; top = [g(i, ns+2) for i in range(i0, i1+1)]
    back = [g(i1, j) for j in range(ns+2, nv-1)]
    obs.append(mk("shell_trim", *both(join([tube(low, .0055, 6), tube(top, .0045, 6), tube(back, .0045, 6)])), "chrome"))
    return obs, A, us

# ------------------------------------------------------------------ things laid on the surface
def patch(outline, fn, off=.003, step=.03, args=(), thick=0):
    """Fill a 2D outline and drape it on the body, optionally with a skirt so it reads as a solid part."""
    O = [Vector(p) for p in outline]; n = len(O)
    lo = [min(p[k] for p in O) for k in (0, 1)]; hi = [max(p[k] for p in O) for k in (0, 1)]
    inner = []
    def inside(p):
        c = False
        for i in range(n):
            a, b = O[i], O[i-1]
            if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < (b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]: c = not c
        return c
    def clear(p): return all(((p-O[i]).length > step*.45) for i in range(n))
    for a in np.arange(lo[0]+step/2, hi[0], step):
        for b in np.arange(lo[1]+step/2, hi[1], step):
            p = Vector((a, b))
            if inside(p) and clear(p): inner.append(p)
    vs, _, fs, *_ = delaunay_2d_cdt(O+inner, [], [list(range(n))], 1, 1e-6)
    V = [fn(p[0], p[1], *args)+nrm(fn, p[0], p[1], *args)*off for p in vs]; F = [tuple(f) for f in fs]
    if thick:
        o = len(V); V += [fn(p[0], p[1], *args)+nrm(fn, p[0], p[1], *args)*off for p in O]; V += [fn(p[0], p[1], *args)+nrm(fn, p[0], p[1], *args)*(off-thick) for p in O]
        F += [(o+i, o+(i+1) % n, o+n+(i+1) % n, o+n+i) for i in range(n)]
    return V, F

def rounded(poly, r=.02, k=5):
    P = [Vector(p) for p in poly]; out = []; n = len(P)
    for i in range(n):
        a, b, c = P[i-1], P[i], P[(i+1) % n]; d = min(r, (a-b).length*.45, (c-b).length*.45)
        s, e = b+(a-b).normalized()*d, b+(c-b).normalized()*d
        out += [s*(1-t)**2+b*2*t*(1-t)+e*t*t for t in np.linspace(0, 1, k)]
    return out

def dense(line, d=.03, closed=False):
    P = [Vector(p) for p in line]; P = P+[P[0]] if closed else P; out = []
    for a, b in zip(P, P[1:]):
        k = max(1, int((b-a).length/d)); out += [a.lerp(b, i/k) for i in range(k)]
    return out if closed else out+[P[-1]]

def drape(line, fn, off=.001, args=(), closed=False, d=.03):
    return [fn(p[0], p[1], *args)+nrm(fn, p[0], p[1], *args)*off for p in dense(line, d, closed)]

top = lambda x, y: Vector((x, y, cap(x, y)))
def bez(a, b, c, n=12): a, b, c = map(Vector, (a, b, c)); return [tuple(a*(1-t)**2+b*2*t*(1-t)+c*t*t) for t in np.linspace(0, 1, n)]

def details():
    obs = []; add = lambda n, vf, m, **k: obs.append(mk("shell_"+n, *vf, m, **k))
    mir = lambda line: [(-p[0], p[1]) for p in line]
    # ---- panel gaps
    gaps = []
    dl = [(.70, .88), (.69, .6), (.64, .34), (.60, .235)]; dr = bez((-.66, .925), (-.70, .60), (-.80, .42))+bez((-.80, .42), (-.85, .28), (-.74, .235))
    gaps += [drape(dl, side), drape(dr, side), drape([(.60, .235), (-.74, .235)], side)]
    gaps.append(drape(bez((1.99, .735), (1.93, .62), (1.815, .46)), side))                    # front bumper to wing
    gaps.append(drape(bez((-2.0, .80), (-1.85, .70), (-1.665, .40)), side))                   # rear bumper
    gaps.append(drape([(-1.02+.072*math.cos(a), .80+.06*math.sin(a)) for a in np.linspace(0, TAU, 28)][:-1], lambda x, z: side(x-.42, z), closed=True, d=.05))
    hood = [(x, ring(x)[0]*.93) for x in np.linspace(.78, 1.98, 26)]
    gaps.append(drape(hood, top)); lid = [(x, ring(x)[0]*.86) for x in np.linspace(-1.68, -2.12, 12)]; gaps.append(drape(lid, top))
    g = both(join([tube(p, .0032, 5) for p in gaps]))
    nose = [(y, 0) for y in np.linspace(-hood[-1][1], hood[-1][1], 40)]
    nx = lambda y, _: Vector((1.98+.135*(1-(abs(y)/hood[-1][1])**2.6), y, cap(1.98+.135*(1-(abs(y)/hood[-1][1])**2.6), y)))
    g = join([g, tube([nx(*p)+Vector((0, 0, .001)) for p in nose], .0032, 5), tube(drape([(-.72, .865), (.72, .865)], end, args=(-1,)), .0032, 5)])
    add("gaps", g, "gap")
    # ---- black cowl and parcel shelf: cover the edge of the body under the glass
    for nm, fn, d in (("cowl", cowl, -.19), ("shelf", tail, .19)):
        yy = np.linspace(-.70, .70, 41) if nm == "cowl" else np.linspace(-.60, .60, 41); V = []
        for y in yy:
            for k in np.linspace(.03, 1, 7): x = fn(y)+d*k; V.append(Vector((x, y, cap(x, y)+.0025-.03*max(0, k-.6)**1.5)))
        add(nm, (V, [(i*7+j, i*7+j+1, (i+1)*7+j+1, (i+1)*7+j) for i in range(40) for j in range(6)]), "plastic")
    # ---- single-frame grille
    G = rounded([(-.30, .705), (.30, .705), (.345, .655), (.265, .275), (.235, .250), (-.235, .250), (-.265, .275), (-.345, .655)], .05, 6)
    add("grille_bed", patch(G, end, .004, .05), "gap")
    add("grille_frame", tube(drape(G, end, .012, closed=True, d=.04), .011, 8, True), "chrome")
    halfw = lambda z: np.interp(z, [.25, .275, .655, .705], [.235, .262, .338, .30])
    bars = []
    for y in np.linspace(-.30, .30, 13):
        zz = [z for z in np.linspace(.262, .695, 16) if abs(y) < halfw(z)-.008]
        if len(zz) > 2:
            for o in (-.006, .006): bars.append(tube([end(y+o, z)+Vector((.011, 0, 0)) for z in zz], .0036, 6))
    add("grille_bars", join(bars), "chrome")
    add("grille_slats", join([tube([end(y, z)+Vector((.005, 0, 0)) for y in np.linspace(-halfw(z)+.01, halfw(z)-.01, 14)], .004, 5) for z in (.33, .42, .60, .66)]), "black")
    # ---- number plate, ours rather than a car maker's badge
    px = end(0, .50).x+.018
    add("plate", rbox((.008, .50, .108), .004, (px, 0, .495)), "plate"); add("plate_edge", rbox((.006, .515, .122), .004, (px-.003, 0, .495)), "black")
    add("plate_r", rbox((.008, .50, .108), .004, (end(0, .62, -1).x-.018, 0, .63)), "plate"); add("plate_r_edge", rbox((.030, .515, .122), .004, (end(0, .62, -1).x-.004, 0, .63)), "black")
    for nm, x, z, ry in (("f", px+.0045, .495, 1), ("r", end(0, .62, -1).x-.0225, .63, -1)):
        cu = bpy.data.curves.new("t", "FONT"); cu.body = "RAPIDO 74"; cu.size = .088; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.resolution_u = 3; cu.extrude = .0006; cu.offset = .0012
        t = bpy.data.objects.new("t", cu); COL.objects.link(t); bpy.context.view_layer.update()
        me = bpy.data.meshes.new_from_object(t.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(t)
        me.transform(Matrix(((0, 0, ry, x), (ry, 0, 0, 0), (0, 1, 0, z), (0, 0, 0, 1)))); me.materials.clear(); me.materials.append(M["black"])
        o = bpy.data.objects.new("shell_platetext_"+nm, me); COL.objects.link(o); obs.append(o)
    # ---- lower intakes with fog lamps, splitter, diffuser
    I = rounded([(.425, .425), (.70, .450), (.735, .40), (.70, .285), (.44, .262), (.405, .30)], .03)
    add("intake", both(patch(I, end, .004, .05)), "gap")
    add("intake_edge", both(tube(drape(I, end, .006, closed=True, d=.04), .007, 6, True)), "paint")
    add("intake_slats", both(join([tube([end(y, z)+nrm(end, y, z)*.008 for y in np.linspace(.43, .70, 12)], .0035, 5) for z in (.305, .335, .365, .395)])), "black")
    fp, fn_ = end(.62, .365), nrm(end, .62, .365); q = fn_.to_track_quat("Y", "Z").to_matrix()
    fog = lathe([(.0, .012), (.034, .012), (.037, .018), (.047, .020), (.052, .012), (.052, -.01)], 32)
    add("fog", both(([q @ v+fp for v in fog[0]], fog[1])), "chrome")
    add("splitter", tube([end(y, .222)+nrm(end, y, .222)*.004 for y in np.linspace(-.80, .80, 50)], .012, 8), "alu")
    D = rounded([(-.62, .43), (.62, .43), (.58, .315), (-.58, .315)], .03)
    add("diffuser", patch(D, end, .004, .06, (-1,)), "plastic")
    add("diffuser_fins", join([rbox((.05, .008, .10), .003, (end(y, .37, -1).x-.012, y, .37)) for y in (-.3, -.1, .1, .3)]), "black")
    # ---- sills, door handles, mirrors
    add("sill", both(tube([side(x, .20)+Vector((0, .004, 0)) for x in np.linspace(1.02, -.88, 40)], .017, 8)), "paint")
    h = side(-.50, .765); hb = rbox((.215, .026, .030), .012, h+Vector((0, .026, 0)), 4)
    add("handle", both(join([hb, rbox((.03, .03, .022), .006, h+Vector((.085, .008, 0))), rbox((.03, .03, .022), .006, h+Vector((-.085, .008, 0)))])), "paint", sharp=40)
    add("handle_cup", both(patch([(-.50+.085*math.cos(a), .765+.028*math.sin(a)) for a in np.linspace(0, TAU, 25)[:-1]], side, .0015, .04)), "plastic")
    mV, mF = [], []
    for i in range(13):       # mirror housing: a flattened, swept-back egg
        ph = math.pi*i/12
        for j in range(24):
            th = TAU*j/24; x = .080*math.copysign(abs(math.cos(ph))**.8, math.cos(ph)); rad = math.sin(ph)**.55
            sq = lambda v: math.copysign(abs(v)**.72, v); mV.append(Vector((.60+(x if x > 0 else x*.42)-.035*math.cos(th)*rad, .940+.112*rad*sq(math.cos(th)), 1.005+.064*rad*sq(math.sin(th))*(1-.16*math.cos(th)))))
    for i in range(12): mF += [(i*24+j, i*24+(j+1) % 24, (i+1)*24+(j+1) % 24, (i+1)*24+j) for j in range(24)]
    add("mirror", both((mV, mF)), "paint")
    add("mirror_glass", both(([Vector((.560-.028*math.cos(a)*k, .945+.095*k*math.cos(a), 1.005+.056*k*math.sin(a))) for k in (0.001, 1) for a in np.linspace(0, TAU, 25)[:-1]], [(j, (j+1) % 24, 24+(j+1) % 24, 24+j) for j in range(24)])), "black")
    add("mirror_arm", both(tube([(.60, .77, .925), (.60, .82, .945), (.60, .88, .965)], lambda t: .024-.006*t, 8)), "black")
    # ---- wheel-well liners and floor
    arc = [(a, math.cos(a), math.sin(a)) for a in np.linspace(-.35, math.pi+.35, 30)]
    lin = []
    for cx in (FA, RA):
        V = [Vector((cx+AR*.99*c, y, max(.17, WZ+AR*.99*s))) for y in (.86, .56) for _, c, s in arc]; n = len(arc)
        lin.append((V+[Vector((cx, .56, WZ))], [(i, i+1, n+i+1, n+i) for i in range(n-1)]+[(n+i, n+i+1, 2*n) for i in range(n-1)]))
    add("liner", both(join(lin)), "gap")
    fl = [S(*q, 0) for q in stations(70)]; n = len(fl)
    add("floor", ([p*1 for p in fl]+[Vector((p.x, -p.y, p.z)) for p in fl], [(i, i+1, n+i+1, n+i) for i in range(n-1)]), "gap", smooth=False)
    return obs

def lamps():
    """Head and tail lights: their own system so they can come off the car."""
    F, R = [], []
    H = rounded([(.395, .730), (.60, .755), (.755, .772), (.80, .745), (.775, .680), (.62, .625), (.43, .605), (.372, .655)], .022)
    F.append(mk("lampf_bed", *both(patch(H, end, .003, .035)), "gap"))
    F.append(mk("lampf_edge", *both(tube(drape(H, end, .004, closed=True, d=.03), .0042, 6, True)), "black"))
    F.append(mk("lampf_lens", *both(patch(H, end, .017, .03, thick=.016)), "lens"))
    eyes, rings, leds = [], [], []
    for y, z, r in ((.505, .672, .034), (.635, .690, .030)):
        p, q = end(y, z)+Vector((.004, 0, 0)), Vector((1, .12, 0)).to_track_quat("Y", "Z").to_matrix()
        e = lathe([(0, .010), (r*.5, .0085), (r*.85, .004), (r, -.004)], 28); eyes.append(([q @ v+p for v in e[0]], e[1]))
        g = lathe([(r, 0), (r+.002, .007), (r+.007, .007), (r+.011, -.004)], 28); rings.append(([q @ v+p for v in g[0]], g[1]))
    low = [(.395, .628), (.50, .629), (.62, .640), (.70, .658), (.765, .688)]
    for y, z in dense(low, .020): p = end(y, z); leds.append(([v+p+nrm(end, y, z)*.008 for v in rbox((.006, .010, .007), .002)[0]], rbox((.006, .010, .007), .002)[1]))
    F += [mk("lampf_eye", *both(join(eyes)), "black"), mk("lampf_ring", *both(join(rings)), "chrome"), mk("lampf_led", *both(join(leds)), "led")]
    T = rounded([(.46, .835), (.70, .862), (.865, .862), (.875, .80), (.82, .725), (.60, .715), (.45, .735)], .022)
    R.append(mk("lampr_body", *both(patch(T, end, .006, .035, (-1,), .006)), "redlens"))
    R.append(mk("lampr_edge", *both(tube(drape(T, end, .004, (-1,), True, .03), .0038, 6, True)), "black"))
    R.append(mk("lampr_led", *both(join([tube([end(y, z0+k*(y-.47), -1)+nrm(end, y, z0, -1)*.009 for y in np.linspace(.49, .80, 12)], .0045, 6) for z0, k in ((.765, .06), (.805, .07))])), "redled"))
    return F, R
