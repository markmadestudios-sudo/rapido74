"""Rebuild the Rapido 74 coupe from scratch and export it for the site.

In Blender: Scripting tab, open this file, Run. It only touches the scene called "Rapido74".
Then, in the project folder: npm run car
"""
import bpy, os, time

HERE = os.path.dirname(os.path.abspath(globals().get("__file__", r"C:\Users\mark2\Desktop\morning\rapido74\blender\build.py")))
t0 = time.time()
sc = bpy.data.scenes.get("Rapido74") or bpy.data.scenes.new("Rapido74")
bpy.context.window.scene = sc
old = bpy.data.collections.get("car")
if old:
    for o in list(old.objects):
        me = o.data; bpy.data.objects.remove(o)
        if me and me.users == 0: bpy.data.meshes.remove(me)
    bpy.data.collections.remove(old)
g = {"__name__": "r74"}
for f in ("body.py", "mechanics.py"):
    p = os.path.join(HERE, f); exec(compile(open(p, encoding="utf8").read(), p, "exec"), g)
COL = g["COL"] = bpy.data.collections.new("car"); sc.collection.children.link(COL)
for f in ("make_materials", "flank", "greenhouse", "details", "lamps", "rename_shell", "wheels", "brakes", "suspension", "engine", "exhaust", "battery", "interior"): g[f]()

# closed painted parts must face outwards: the site paints the inside of the body dark
for o in list(COL.objects):
    if o.name.split("__")[-1].split(".")[0] in ("mirror", "fin", "handle", "intake_edge"): g["recalc"](o)

# the bodywork moves as one, so join it: far fewer draw calls on a phone
# thin trim would leave smudges in the baked shading, so it joins after the bake
thin = lambda o: o.name.startswith("shell__") and any(k in o.name for k in ("gaps", "plate", "wiper", "diffuser_fins", "splitter", "handle", "slats", "_led"))
bpy.context.view_layer.update()
bpy.ops.object.select_all(action="DESELECT")
for o in COL.objects:
    if o.name.startswith("shell__") and not thin(o): o.select_set(True)
bpy.context.view_layer.objects.active = COL.objects["shell__0__paint"]; bpy.ops.object.join()

# ---- bake soft shading into the corners (ambient occlusion), stored per vertex: no textures to download
bpy.context.view_layer.update()
others = [o for o in sc.objects if o.name not in COL.objects]; keep = {o: o.hide_render for o in others}
for o in others: o.hide_render = True
floor = bpy.data.meshes.new("ao_floor"); floor.from_pydata([(-6, -6, 0), (6, -6, 0), (6, 6, 0), (-6, 6, 0)], [], [(0, 1, 2, 3)]); fo = bpy.data.objects.new("ao_floor", floor); sc.collection.objects.link(fo)
eng, smp = sc.render.engine, None
sc.render.engine = "CYCLES"; smp = sc.cycles.samples; sc.cycles.samples = 128
sc.render.bake.target = "VERTEX_COLORS"; sc.world.light_settings.distance = .45
done = set()
for o in list(COL.objects):
    if o.data.name in done or thin(o): continue
    done.add(o.data.name); part = o.name.split("__"); body = part[0] in ("shell", "luces")
    for p in COL.objects:      # the body is shaded with wheels and floor in place; each mechanical part only by itself, since it flies out alone
        p.hide_render = thin(p) or not (p == o or (body and p.name.split("__")[0] in ("shell", "neumaticos") and not (part[0] == "luces" and p != o)))
    fo.hide_render = not (body and part[0] == "shell")
    o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color_name = "ao"; o.data.color_attributes.render_color_index = o.data.color_attributes.find("ao")
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type="AO")
    at = o.data.color_attributes["ao"].data; import numpy as np
    v = np.empty(len(at)*4, np.float32); at.foreach_get("color", v); v = v.reshape(-1, 4); a = np.clip(v[:, :3]*1.08, .06, 1); v[:, :3] = a; v[:, 3] = 1; at.foreach_set("color", v.ravel())
for p in COL.objects: p.hide_render = False
bpy.ops.object.select_all(action="DESELECT")
for o in [o for o in COL.objects if thin(o)]:
    c = o.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT"); c.data.foreach_set("color", [1.]*(4*len(c.data))); o.select_set(True)
paint = COL.objects["shell__0__paint"]; paint.select_set(True); bpy.context.view_layer.objects.active = paint; bpy.ops.object.join()
for o, h in keep.items(): o.hide_render = h
bpy.data.objects.remove(fo); bpy.data.meshes.remove(floor); sc.cycles.samples = smp; sc.render.engine = eng

bpy.context.view_layer.update()
bpy.ops.object.select_all(action="DESELECT")
for o in COL.objects: o.select_set(True)
bpy.context.view_layer.objects.active = COL.objects[0]
out = os.path.join(HERE, "car-raw.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, use_active_scene=True, export_apply=True, export_texcoords=False, export_animations=False, export_vertex_color="ACTIVE", export_yup=True)
bpy.ops.object.select_all(action="DESELECT")
tri = sum(len(p.vertices)-2 for o in COL.objects for p in o.data.polygons)
print(f"built {len(COL.objects)} objects, {tri} triangles, {os.path.getsize(out)//1024} KB raw, {time.time()-t0:.0f}s")
