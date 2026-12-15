// Shrinks blender/car-raw.glb for the web. Run with: npm run car
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import { statSync } from "node:fs";

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.encoder": MeshoptEncoder });
const doc = await io.read("blender/car-raw.glb");
// Normals keep 12 bits: at the usual 8 the paint shows faint facets.
await doc.transform(dedup(), weld(), prune(), meshopt({ encoder: MeshoptEncoder, level: "medium", quantizePosition: 14, quantizeNormal: 12, quantizeColor: 8 }));
await io.write("public/car.glb", doc);
console.log(`car.glb ${Math.round(statSync("public/car.glb").size / 1024)} KB`);
