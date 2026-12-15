"""Rapido 74 coupe, part 2: wheels, brakes, suspension, engine, exhaust, battery, interior.
Runs in the same namespace as body.py. Object names are system__instance__piece; the site reads them."""

def egg(size, center=(0, 0, 0), e=.45, rot=None, nu=14, nv=22):
    """Superellipsoid: the soft, stuffed shape of a seat cushion."""
    f = lambda v, p: math.copysign(abs(v)**p, v); V = []; c = Vector(center); R = rot or Matrix.Identity(3)
    for i in range(nu+1):
        a = -math.pi/2+math.pi*i/nu
        for j in range(nv):
            b = TAU*j/nv
            V.append(R @ Vector((size[0]/2*f(math.cos(a), e)*f(math.cos(b), e), size[1]/2*f(math.cos(a), e)*f(math.sin(b), e), size[2]/2*f(math.sin(a), e)))+c)
    F = [(i*nv+j, i*nv+(j+1) % nv, (i+1)*nv+(j+1) % nv, (i+1)*nv+j) for i in range(nu) for j in range(nv)]
    return V, F

def cyl(a, b, r, seg=20, r2=None):
    a, b = Vector(a), Vector(b); d = b-a; q = d.to_track_quat("Y", "Z").to_matrix(); r2 = r if r2 is None else r2; L = d.length
    c = min(r*.12, .004, L*.2)
    v, f = lathe([(0, 0), (r-c, 0), (r, c), (r2, L-c), (max(r2-c, 0), L), (0, L)], seg); return [q @ p+a for p in v], f

def loft(secs):
    n = len(secs[0]); V = [p for s in secs for p in s]
    F = [(i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k) for i in range(len(secs)-1) for k in range(n)]
    return V, F+[tuple(range(n))[::-1], tuple(range((len(secs)-1)*n, len(secs)*n))]

def rotated(vf, axis, a, at=(0, 0, 0)):
    R = Matrix.Rotation(a, 3, axis); c = Vector(at); return [R @ Vector(p)+c for p in vf[0]], vf[1]

def obj(name, groups, at=(0, 0, 0), rz=0., sharp=35):
    """One object from [(verts/faces, material)], local coordinates around `at`."""
    V, F, fm, ms = [], [], [], []
    for vf, m in groups:
        if m not in ms: ms.append(m)
        o = len(V); V += list(vf[0]); F += [tuple(i+o for i in f) for f in vf[1]]; fm += [ms.index(m)]*len(vf[1])
    ob = recalc(mk(name, V, F, ms, fm)); ob.data.set_sharp_from_angle(angle=math.radians(sharp))
    ob.location = at; ob.rotation_euler.z = rz; return ob

def linked(src, name, at, rz):
    o = bpy.data.objects.new(name, src.data); o.location = at; o.rotation_euler.z = rz; COL.objects.link(o); return o

CORNERS = {"FL": (FA, 1), "FR": (FA, -1), "RL": (RA, 1), "RR": (RA, -1)}

def wheels():
    # all local: +Y is the outside face
    tyre = [(.247, .112), (.262, .122), (.290, .128), (.312, .122), (.326, .108), (.332, .092)]
    for y0, y1 in ((.078, .046), (.038, .006), (-.006, -.038), (-.046, -.078)): tyre += [(.334, y0), (.334, y1), (.327, y1-.001), (.327, y1-.007)]
    tyre = tyre[:-2]+[(.332, -.092), (.326, -.108), (.312, -.122), (.290, -.128), (.262, -.122), (.247, -.112), (.240, 0)]
    T = [(lathe(tyre, 80, closed=True), "rubber"), (tube([(.292*math.cos(a), .1285, .292*math.sin(a)) for a in np.linspace(0, TAU, 65)[:-1]], .0016, 4, True), "rubber")]
    barrel = [(.249, .118), (.252, .113), (.246, .100), (.236, .094), (.231, .06), (.222, .0), (.228, -.08), (.246, -.112), (.250, -.118), (.246, -.118), (.222, -.08), (.215, 0), (.224, .06), (.228, .092), (.240, .112)]
    G = [(lathe(barrel, 72, closed=True), "barrel")]
    sp = []
    for k in range(5):
        for s in (-1, 1):
            secs = []
            for r, off, w, y, d in ((.040, .030, .020, .088, .040), (.085, .023, .0145, .092, .034), (.14, .025, .0125, .098, .028), (.19, .031, .0125, .103, .024), (.234, .040, .017, .104, .022)):
                o = s*off; c = w*.35
                secs.append([Vector((r, yy, o+xx)) for xx, yy in ((-w, y-c*1.2), (-w+c, y), (w-c, y), (w, y-c*1.2), (w*.8, y-d), (-w*.8, y-d))])
            v, f = loft(secs); sp.append(rotated((v, f), "Y", k/5*TAU+math.pi/2))
    hub = lathe([(0, .104), (.026, .104), (.030, .100), (.032, .092), (.060, .090), (.072, .080), (.074, .045), (.0, .045)], 40)
    G += [(join(sp), "alu"), (hub, "alu"), (lathe([(0, .1055), (.022, .1055), (.025, .103)], 28), "black")]
    B = [(join([cyl((.052*math.cos(a), .078, .052*math.sin(a)), (.052*math.cos(a), .098, .052*math.sin(a)), .0078, 6) for a in [k/5*TAU+.3 for k in range(5)]]), "chrome")]
    src = {}
    for c, (x, s) in CORNERS.items():
        at = (x, s*.775, WZ); rz = 0 if s > 0 else math.pi
        for n, g in (("tyre", T), ("rim", G), ("bolts", B)):
            nm = f"neumaticos__{c}__{n}"
            src[n] = obj(nm, g, at, rz) if n not in src else linked(src[n], nm, at, rz) and src[n]

def brakes():
    vent = [rbox((.050, .010, .004), 0, (0, 0, 0))]
    fins = join([rotated(([p+Vector((.128, -.002, 0)) for p in vent[0][0]], vent[0][1]), "Y", k/36*TAU) for k in range(36)])
    disc = [(lathe([(.094, .010), (.165, .010), (.165, .003), (.094, .003)], 64, closed=True), "iron"), (lathe([(.094, -.007), (.165, -.007), (.165, -.014), (.094, -.014)], 64, closed=True), "iron"), (fins, "cast"),
            (lathe([(.036, .034), (.080, .034), (.086, .028), (.095, .008)], 48), "cast")]
    holes = [cyl((r*math.cos(a), .0095, r*math.sin(a)), (r*math.cos(a), .0108, r*math.sin(a)), .0035, 8) for k in range(12) for r, a in ((.112, k/12*TAU), (.130, k/12*TAU+.18), (.148, k/12*TAU+.36))]
    disc.append((join(holes), "gap"))
    def arc(r0, r1, y0, y1, a0, a1, n=14, c=.006):
        return loft([[Vector((r*math.cos(a), y, r*math.sin(a))) for r, y in ((r0+c, y0), (r1-c, y0), (r1, y0+c), (r1, y1-c), (r1-c, y1), (r0+c, y1), (r0, y1-c), (r0, y0+c))] for a in np.linspace(a0, a1, n)])
    cal = [(join([arc(.112, .192, .018, .058, -.42, .42), arc(.112, .192, -.062, -.024, -.42, .42), arc(.170, .194, -.030, .024, -.40, .40)]), "redlens"),
           (join([cyl((.152*math.cos(a), .056, .152*math.sin(a)), (.152*math.cos(a), .062, .152*math.sin(a)), .021, 24) for a in (-.2, .2)]), "cast")]
    pad = [(join([arc(.100, .163, .0105, .0165, -.34, .34, c=.002), arc(.100, .163, -.0205, -.0145, -.34, .34, c=.002)]), "cast"), (join([arc(.100, .168, .0165, .020, -.36, .36, c=.001), arc(.100, .168, -.024, -.0205, -.36, .36, c=.001)]), "plastic")]
    src = {}
    for c, (x, s) in CORNERS.items():
        at = (x, s*.755, WZ); rz = 0 if s > 0 else math.pi
        for n, g in (("disc", disc), ("caliper", cal), ("pads", pad)):
            nm = f"frenos__{c}__{n}"
            src[n] = obj(nm, g, at, rz) if n not in src else linked(src[n], nm, at, rz) and src[n]

def suspension():
    hel = [(.062*math.cos(a), .062*math.sin(a), .05+.21*a/(TAU*5.5)) for a in np.linspace(0, TAU*5.5, 150)]
    P = {"spring": [(tube(hel, .0068, 8), "spring")],
         "damper": [(cyl((0, 0, -.17), (0, 0, .06), .027, 24), "black"), (cyl((0, 0, .06), (0, 0, .28), .0095, 14), "chrome"), (lathe([(.026, .045), (.07, .048), (.072, .054), (.026, .058)], 36, "Z"), "cast")],
         "mount": [(lathe([(0, .30), (.02, .30), (.022, .285), (.058, .278), (.066, .268), (.058, .262), (0, .262)], 36, "Z"), "cast"), (join([cyl((.044*math.cos(a), .044*math.sin(a), .272), (.044*math.cos(a), .044*math.sin(a), .296), .005, 6) for a in (0, TAU/3, 2*TAU/3)]), "chrome")],
         "arm": [(join([tube([(.17, -.27, -.17), (.08, -.10, -.185), (0, .05, -.18)], .016, 10), tube([(-.17, -.27, -.17), (-.08, -.10, -.185), (0, .05, -.18)], .016, 10)]), "alu"), (join([cyl((x, -.27, -.17), (x*1.0, -.315, -.17), .025, 16) for x in (.17, -.17)]+[cyl((0, .05, -.205), (0, .05, -.15), .023, 16)]), "rubber")]}
    src = {}
    for c, (x, s) in CORNERS.items():
        at = (x, s*.575, .47); rz = 0 if s > 0 else math.pi
        for n, g in P.items():
            nm = f"suspension__{c}__{n}"
            src[n] = obj(nm, g, at, rz) if n not in src else linked(src[n], nm, at, rz) and src[n]

def engine():
    O = (1.36, 0, .52); tilt = math.radians(38)
    def bank(s, vf): return rotated(vf, "X", -s*tilt)
    block = [rbox((.46, .30, .20), .02, (0, 0, -.06), 3)]+[bank(s, rbox((.44, .15, .13), .012, (0, 0, .05))) for s in (1, -1)]
    block += [rbox((.010, .31, .18), .003, (x, 0, -.06)) for x in (-.15, 0, .15)]
    g = [(join(block), "cast"), (rbox((.42, .26, .09), .03, (0, 0, -.19), 3), "alu"), (cyl((-.22, 0, -.06), (-.30, 0, -.06), .16, 36), "cast"), (cyl((-.30, 0, -.06), (-.72, 0, -.08), .145, 36, .075), "alu")]
    g.append((join([cyl((x, .155, -.10), (x, .166, -.10), .008, 6) for x in np.linspace(-.2, .2, 7)]+[cyl((x, -.155, -.10), (x, -.166, -.10), .008, 6) for x in np.linspace(-.2, .2, 7)]), "chrome"))
    obj("motor__0__block", g, O)
    for s, n in ((1, "headL"), (-1, "headR")):
        h = [(bank(s, rbox((.44, .15, .07), .012, (0, 0, .150), 3)), "alu"), (bank(s, rbox((.42, .135, .035), .014, (0, 0, .200), 3)), "plastic")]
        h.append((join([bank(s, cyl((x, y, .216), (x, y, .223), .006, 6)) for x in np.linspace(-.19, .19, 5) for y in (-.055, .055)]), "chrome"))
        h.append((join([bank(s, rbox((.045, .035, .05), .008, (x, 0, .235))) for x in (-.13, 0, .13)]), "black"))
        obj(f"motor__0__{n}", h, O)
        pi = []
        for x in (-.14, 0, .14):
            pi += [(bank(s, lathe([(0, .16), (.036, .16), (.039, .156), (.039, .151), (.036, .151), (.036, .148), (.039, .148), (.039, .143), (.036, .143), (.039, .139), (.038, .105), (.030, .105), (.028, .140), (0, .140)], 28, "Z", (x, 0, -.10))), "alu"), (bank(s, join([rbox((.012, .022, .115), .004, (x, 0, -.035)), cyl((x-.012, 0, -.095), (x+.012, 0, -.095), .026, 20)])), "iron")]
        obj(f"motor__0__pistons{n[-1]}", pi, O)
    crank = [cyl((-.22, 0, -.06), (.25, 0, -.06), .020, 18)]+[rotated(rbox((.014, .05, .12), .012, (x, 0, .025), 3), "X", i*TAU/3, (0, 0, -.06)) for i, x in enumerate((-.19, -.115, -.05, .025, .09, .165))]
    obj("motor__0__crank", [(join(crank), "iron")], O)
    # timing: pulleys, belt and cover on the front face
    pul = [((0, -.06), .062), ((.105, .145), .048), ((-.105, .145), .048), ((.15, -.03), .034), ((-.14, -.06), .040)]
    px = .262; W = [cyl((px-.013, y, z), (px+.013, y, z), r, 36) for (y, z), r in pul]
    pts = []
    for (y, z), r in (pul[0], pul[3], pul[1], pul[2], pul[4]):
        a0 = math.atan2(z-.03, y); pts += [(px, y+(r+.003)*math.cos(a0+d), z+(r+.003)*math.sin(a0+d)) for d in (-.75, -.35, 0, .35, .75)]
    n = len(pts); V = []
    for i, p in enumerate(pts):
        t = (Vector(pts[(i+1) % n])-Vector(pts[i-1])).normalized(); nn = Vector((0, t.z, -t.y))*.0028; p = Vector(p)
        V += [p+Vector((-.0115, 0, 0))-nn, p+Vector((.0115, 0, 0))-nn, p+Vector((.0115, 0, 0))+nn, p+Vector((-.0115, 0, 0))+nn]
    obj("motor__0__pulleys", [(join(W), "alu"), (join([cyl((px+.012, y, z), (px+.018, y, z), r*.35, 20) for (y, z), r in pul]), "black")], O)
    obj("motor__0__belt", [((V, [(i*4+k, i*4+(k+1) % 4, (i+1) % n*4+(k+1) % 4, (i+1) % n*4+k) for i in range(n) for k in range(4)]), "rubber")], O)
    # intake and the cover you see when the bonnet opens
    run = [tube([(x, s*.02, .20), (x, s*.07, .235), (x, s*.13, .20)], .019, 12) for x in (-.14, 0, .14) for s in (1, -1)]
    obj("motor__0__intake", [(join([rbox((.40, .11, .07), .028, (0, 0, .20), 4)]+run), "cast"), (tube([(.20, 0, .20), (.28, .02, .21), (.33, .12, .20), (.33, .24, .18)], .033, 18), "rubber")], O)
    cov = [(rbox((.44, .40, .035), .016, (0, 0, .262), 3), "black"), (join([rbox((.36, .006, .008), .002, (0, y, .281)) for y in (-.15, -.12, -.09, .09, .12, .15)]), "alu"), (rbox((.20, .07, .006), .003, (0, 0, .2805)), "chrome")]
    obj("motor__0__cover", cov, O)
    fb = [(rbox((.22, .17, .10), .02, (0, 0, 0), 3), "plastic"), (join([rbox((.18, .006, .03), .001, (0, y, .055)) for y in np.linspace(-.06, .06, 13)]), "plate"), (rbox((.205, .155, .012), .004, (0, 0, .045)), "spring")]
    obj("motor__0__filter", fb, (1.69, .34, .62))

def exhaust():
    O = (0, 0, .235); m = lambda p: [(a, -b, c) for a, b, c in p]
    fr = [(1.18, .17, .13), (1.05, .19, .04), (.9, .17, 0), (.62, .12, 0)]; mid = [(.22, .10, 0), (-.1, .09, 0), (-.5, .09, 0)]; re = [(-1.02, .09, 0), (-1.2, .14, .05), (-1.45, .28, .07), (-1.62, .40, .04)]
    sm = lambda p: [tuple(q) for q in (lambda f: [f(t) for t in np.linspace(0, 1, 26)])(cub([(i/(len(p)-1), *v) for i, v in enumerate(p)]))]
    two = lambda p, r: join([tube(sm(p), r, 14), tube(sm(m(p)), r, 14)])
    obj("escape__0__front", [(two(fr, .026), "iron"), (join([cyl((.645, s*.12, 0), (.63, s*.12, 0), .042, 6) for s in (1, -1)]), "cast")], O)
    prof = [(.026, 0), (.030, .03), (.058, .07), (.060, .08), (.060, .30), (.058, .31), (.030, .35), (.026, .38)]
    cat = [lathe(prof, 32, "X", (.23, s*.11, 0)) for s in (1, -1)]
    obj("escape__0__cat", [(join(cat), "alu"), (join([lathe([(.062, x), (.063, x+.004), (.062, x+.008)], 32, "X", (.23, s*.11, 0)) for s in (1, -1) for x in (.10, .18, .26)]), "copper"), (join([cyl((.50, s*.11, .02), (.50, s*.11, .075), .009, 10) for s in (1, -1)]), "chrome")], O)
    obj("escape__0__mid", [(two(mid, .025), "iron"), (egg((.52, .36, .12), (-.76, 0, 0), .35), "alu")], O)
    obj("escape__0__rear", [(two(re, .024), "iron"), (join([egg((.30, .46, .17), (-1.78, s*.42, .05), .4) for s in (1, -1)]), "alu")], O)
    tip = lambda y: lathe([(.028, 0), (.038, -.03), (.041, -.14), (.039, -.144), (.036, -.14), (.034, -.03)], 32, "X", (-2.17, y, .075))
    obj("escape__0__tips", [(join([tip(y) for y in (.46, .56, -.46, -.56)]+[cyl((-1.92, s*.48, .06), (-2.18, s*y, .075), .022, 14) for s in (1, -1) for y in (.46, .56)]), "chrome"), (join([cyl((-2.21, y, .075), (-2.22, y, .075), .034, 24) for y in (.46, .56, -.46, -.56)]), "gap")], O)

def battery():
    O = (1.02, -.50, .68)
    obj("bateria__0__case", [(rbox((.175, .29, .17), .010, (0, 0, 0), 3), "black"), (rbox((.180, .295, .022), .006, (0, 0, .078), 3), "plastic"), (rbox((.003, .20, .085), .001, (.0885, 0, -.015)), "plate"), (tube([(.0, -.13, .09), (0, -.12, .115), (0, .12, .115), (0, .13, .09)], .006, 8), "plastic")], O)
    obj("bateria__0__terminals", [(join([cyl((-.05, y, .088), (-.05, y, .112), .010, 16, .0085) for y in (-.105, .105)]), "chrome")], O)
    cl = lambda y: join([lathe([(.011, .094), (.021, .094), (.021, .108), (.011, .108)], 20, "Z", (-.05, y, 0), True), rbox((.035, .016, .014), .003, (-.08, y, .101))])
    obj("bateria__0__clamps", [(join([cl(-.105), cl(.105)]), "cast"), (tube([(-.09, .105, .101), (-.14, .11, .11), (-.19, .07, .08), (-.22, 0, .02)], .008, 10), "spring"), (tube([(-.09, -.105, .101), (-.14, -.12, .11), (-.19, -.14, .06), (-.21, -.15, 0)], .008, 10), "rubber")], O)

def interior():
    def seat(x, y):
        a = math.radians(-20); R = Matrix.Rotation(a, 3, "Y"); c = Vector((x-.20, y, .47)); g = []
        soft = [egg((.50, .30, .13), (x+.02, y, .44), .42)]+[egg((.48, .11, .17), (x+.03, y+s*.19, .46), .5) for s in (1, -1)]
        soft += [egg((.12, .30, .60), c+R @ Vector((0, 0, .27)), .42, R)]+[egg((.17, .12, .50), c+R @ Vector((.035, s*.20, .24)), .5, R) for s in (1, -1)]
        soft += [egg((.10, .26, .16), c+R @ Vector((.01, 0, .645)), .5, R)]
        g.append((join(soft), "leather"))
        pip = [tube([c+R @ Vector((.063, yy, z)) for z in np.linspace(.08, .48, 10)], .0022, 5) for yy in (-.07, 0, .07)]+[tube([(xx, y+yy, .507) for xx in np.linspace(x-.12, x+.18, 8)], .0022, 5) for yy in (-.07, 0, .07)]
        g.append((join(pip), "black")); g.append((join([cyl(c+R @ Vector((0, s*.06, .54)), c+R @ Vector((0, s*.06, .62)), .006, 10) for s in (1, -1)]), "chrome"))
        g.append((join([rbox((.50, .05, .10), .02, (x, y+s*.20, .34)) for s in (1, -1)]), "plastic")); return g
    for s, n in ((1, "seatL"), (-1, "seatR")): obj(f"interior__0__{n}", seat(-.18, s*.36))
    R = Matrix.Rotation(math.radians(-24), 3, "Y")
    rear = [egg((.46, .50, .15), (-.92, s*.28, .50), .4) for s in (1, -1)]+[egg((.13, .50, .50), (-1.15, s*.28, .72), .4, R) for s in (1, -1)]
    obj("interior__0__rear", [(join(rear), "leather")])
    def sect(y):
        k = (1-min(abs(y)/.70, 1)**6)**.5; f = lambda v, p: math.copysign(abs(v)**p, v); out = []
        for t in np.linspace(0, TAU, 29)[:-1]:
            c, s_ = math.cos(t), math.sin(t); x = .52+.20*f(c, .7)*k-(.05*(1-s_) if c < 0 else 0)*-1; out.append(Vector((x, y, .775+.155*f(s_, .7)*k)))
        return out
    d = loft([sect(y) for y in [-.698, -.69, -.675, -.65, -.6, -.45, -.2, 0, .2, .45, .6, .65, .675, .69, .698]])
    dash = [(d, "plastic"), (egg((.16, .34, .085), (.40, .36, .955), .5), "plastic"), (rbox((.012, .20, .10), .006, (.325, 0, .865)), "black"), (join([rbox((.010, .11, .035), .006, (.318, y, .80)) for y in (-.56, -.12, .12, .56)]), "chrome"), (rbox((.02, 1.24, .012), .004, (.316, 0, .770)), "alu")]
    obj("interior__0__dash", dash)
    Q = Matrix.Rotation(math.radians(-66), 3, "Y"); cc = Vector((.20, .36, .83))
    ringp = [cc+Q @ Vector((.182*math.cos(a), .182*math.sin(a)*1.0, 0)) for a in np.linspace(0, TAU, 49)[:-1]]
    sp = [tube([cc, cc+Q @ Vector((.18*math.cos(a), .18*math.sin(a), 0))], .012, 8) for a in (math.pi/2, -math.pi/2, math.pi)]
    obj("interior__0__wheel", [(tube(ringp, .0145, 12, True), "black"), (join(sp), "alu"), (egg((.11, .12, .05), cc, .6, Q), "plastic"), (tube([cc, (.42, .36, .74)], .03, 14), "plastic")])
    con = [(rbox((.95, .20, .16), .03, (.02, 0, .46), 3), "plastic"), (rbox((.36, .15, .006), .002, (.16, 0, .543)), "alu"), (cyl((.18, 0, .54), (.17, 0, .62), .010, 12), "chrome"), (egg((.06, .045, .055), (.17, 0, .64), .8), "black"), (egg((.28, .16, .06), (-.26, 0, .56), .4), "leather")]
    obj("interior__0__console", con)
    # cabin filter and A/C unit: the pieces the A/C repair is about
    obj("interior__0__filter", [(rbox((.21, .24, .010), .002, (0, 0, .018)), "plate"), (join([rbox((.20, .003, .030), 0, (0, y, 0)) for y in np.linspace(-.11, .11, 23)]), "plate")], (.60, -.38, .80))
    obj("interior__0__ac", [(rbox((.20, .34, .20), .03, (0, 0, 0), 3), "plastic"), (join([rbox((.004, .28, .15), 0, (-.102+.0, 0, 0))]+[rbox((.010, .30, .004), 0, (-.104, 0, z)) for z in np.linspace(-.07, .07, 12)]), "alu"), (join([tube([(.10, y, .02), (.16, y, .03), (.20, y, .09)], .010, 10) for y in (-.05, .03)]), "copper")], (.56, 0, .70))

def rename_shell():
    for o in list(COL.objects):
        n = o.name
        if n.startswith("shell_"): o.name = "shell__0__"+n[6:]
        elif n.startswith("lampf_"): o.name = "luces__F__"+n[6:]
        elif n.startswith("lampr_"): o.name = "luces__R__"+n[6:]
