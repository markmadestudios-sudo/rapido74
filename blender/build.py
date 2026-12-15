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

# the bodywork moves as one, so join it: far fewer draw calls on a phone
bpy.context.view_layer.update()
bpy.ops.object.select_all(action="DESELECT")
for o in COL.objects:
    if o.name.startswith("shell__"): o.select_set(True)
bpy.context.view_layer.objects.active = COL.objects["shell__0__paint"]; bpy.ops.object.join()
bpy.ops.object.select_all(action="DESELECT")
for o in COL.objects: o.select_set(True)
bpy.context.view_layer.objects.active = COL.objects[0]
out = os.path.join(HERE, "car-raw.glb")
bpy.ops.export_scene.gltf(filepath=out, export_format="GLB", use_selection=True, use_active_scene=True, export_apply=True, export_texcoords=False, export_animations=False, export_yup=True)
bpy.ops.object.select_all(action="DESELECT")
tri = sum(len(p.vertices)-2 for o in COL.objects for p in o.data.polygons)
print(f"built {len(COL.objects)} objects, {tri} triangles, {os.path.getsize(out)//1024} KB raw, {time.time()-t0:.0f}s")
