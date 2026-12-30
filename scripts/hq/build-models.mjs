// Builds public/assets/office/office.glb from the private source GLBs.
//
//   node scripts/office/build-models.mjs <folder with desk.glb, chair.glb, ...>
//
// The source models stay out of this repository. All seven go into one file so the
// textures they share are downloaded once, dense meshes are simplified, and the
// result is meshopt-compressed with WebP textures.
import { statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, join as joinMeshes, mergeDocuments, meshopt, prune, simplify, textureCompress, unpartition, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const source = process.argv[2];
if (!source) throw new Error('Pass the folder that holds the source GLBs.');
const target = resolve(import.meta.dirname, '../../public/assets/office/office.glb');

// Share of the triangles to keep. The chair and cart carry most of the geometry.
const keep = { desk: 1, chair: 0.24, armchair: 0.9, coffeetable: 1, floorlamp: 0.7, cart: 0.2, printer: 0.5 };
const pixels = { desk: 512, chair: 512, armchair: 1024, coffeetable: 1024, floorlamp: 256, cart: 512, printer: 256 };

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });

const all = new Document();
const scene = all.createScene('office');

for (const [name, ratio] of Object.entries(keep)) {
    const doc = await io.read(join(source, `${name}.glb`));
    await doc.transform(
        dedup(),
        weld(),
        ...(ratio < 1 ? [simplify({ simplifier: MeshoptSimplifier, ratio, error: 0.004 })] : []),
        textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [pixels[name], pixels[name]], quality: 78 }),
        joinMeshes(),
        prune(),
    );
    const node = all.createNode(name);
    const map = mergeDocuments(all, doc);
    for (const old of doc.getRoot().listScenes()) {
        const copy = map.get(old);
        copy.listChildren().forEach((child) => node.addChild(child));
        copy.dispose();
    }
    scene.addChild(node);
    const count = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives()).reduce((sum, p) => sum + p.getIndices().getCount() / 3, 0);
    console.log(name.padEnd(12), Math.round(count), 'triangles');
}

all.getRoot().setDefaultScene(scene);
await all.transform(dedup(), prune(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
await io.write(target, all);
console.log('office.glb', Math.round(statSync(target).size / 1024), 'KB');
