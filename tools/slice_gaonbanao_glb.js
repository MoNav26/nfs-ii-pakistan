/* Fast zero-dependency glTF 2.0 subtree extractor.
 * Splits named buildings/landmarks from the 202 MB SketchUp GLB (70,256 nodes)
 * into standalone mini-GLBs in seconds, without loading the whole scene in Blender.
 */
const fs = require('fs');
const path = require('path');

const SRC = 'D:\\OneDrive\\Documents\\Vibe Coding\\Gaon Banao\\_archive\\sketchup\\Gaonbanao (2).glb';
const TMP_DIR = path.join(__dirname, 'blender', 'gb_raw');
fs.mkdirSync(TMP_DIR, { recursive: true });

const TARGETS = [
  ['Pakka Ghar_Pakka Ghar', 'gb_pakka_ghar.glb'],
  ['Kacha Ghar_Kacha Ghar', 'gb_kacha_ghar.glb'],
  ['Small Apt_Small Apt',   'gb_small_apt.glb'],
  ['Big Apt_Big Apt',       'gb_big_apt.glb'],
  ['Component#26_Bank',     'gb_bank.glb'],
  ['Mall2_Mall',            'gb_mall.glb'],
  ['Market',                'gb_market.glb'],
  ['Shops',                 'gb_shops.glb'],
  ['Jama Masjid',           'gb_masjid.glb'],
  ['Water Tower',           'gb_water_tower.glb'],
];

console.log('Reading GLB chunks...');
const buf = fs.readFileSync(SRC);
const jsonLen = buf.readUInt32LE(12);
const gltf = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
const binOff = 20 + jsonLen + 8;
const binLen = buf.readUInt32LE(20 + jsonLen);
const bin = buf.slice(binOff, binOff + binLen);
console.log(`Loaded JSON ${(jsonLen/1e6).toFixed(1)} MB + BIN ${(binLen/1e6).toFixed(1)} MB`);

function align4(n) { return (n + 3) & ~3; }

function extractNode(rootName, outFile) {
  const rootIdx = gltf.nodes.findIndex(n => n && n.name === rootName);
  if (rootIdx < 0) { console.log('SKIP missing:', rootName); return; }

  // BFS collect subtree node indices
  const oldNodes = [];
  const nodeMap = new Map();
  const stack = [rootIdx];
  while (stack.length) {
    const ni = stack.pop();
    if (nodeMap.has(ni)) continue;
    nodeMap.set(ni, oldNodes.length);
    oldNodes.push(ni);
    const n = gltf.nodes[ni];
    if (n && n.children) {
      for (const c of n.children) stack.push(c);
    }
  }

  // Remap dependencies lazily
  const meshMap = new Map(), matMap = new Map(), texMap = new Map();
  const imgMap = new Map(), sampMap = new Map(), accMap = new Map(), bvMap = new Map();
  const outMeshes = [], outMats = [], outTexs = [], outImgs = [], outSamps = [];
  const outAccs = [], outBvs = [];
  const binChunks = [];
  let curByte = 0;

  function copyBv(oldIdx) {
    if (bvMap.has(oldIdx)) return bvMap.get(oldIdx);
    const bv = gltf.bufferViews[oldIdx];
    const start = bv.byteOffset || 0;
    const len = bv.byteLength;
    const slice = bin.slice(start, start + len);
    const pad = align4(len) - len;
    const newBv = { ...bv, buffer: 0, byteOffset: curByte, byteLength: len };
    binChunks.push(slice);
    if (pad) binChunks.push(Buffer.alloc(pad));
    curByte += len + pad;
    const ni = outBvs.length;
    outBvs.push(newBv);
    bvMap.set(oldIdx, ni);
    return ni;
  }

  function copyAcc(oldIdx) {
    if (accMap.has(oldIdx)) return accMap.get(oldIdx);
    const a = { ...gltf.accessors[oldIdx] };
    if (a.bufferView !== undefined) a.bufferView = copyBv(a.bufferView);
    if (a.sparse) {
      a.sparse = JSON.parse(JSON.stringify(a.sparse));
      if (a.sparse.indices) a.sparse.indices.bufferView = copyBv(a.sparse.indices.bufferView);
      if (a.sparse.values) a.sparse.values.bufferView = copyBv(a.sparse.values.bufferView);
    }
    const ni = outAccs.length;
    outAccs.push(a);
    accMap.set(oldIdx, ni);
    return ni;
  }

  function copySamp(oldIdx) {
    if (sampMap.has(oldIdx)) return sampMap.get(oldIdx);
    const ni = outSamps.length;
    outSamps.push({ ...gltf.samplers[oldIdx] });
    sampMap.set(oldIdx, ni);
    return ni;
  }

  function copyImg(oldIdx) {
    if (imgMap.has(oldIdx)) return imgMap.get(oldIdx);
    const im = { ...gltf.images[oldIdx] };
    if (im.bufferView !== undefined) im.bufferView = copyBv(im.bufferView);
    const ni = outImgs.length;
    outImgs.push(im);
    imgMap.set(oldIdx, ni);
    return ni;
  }

  function copyTex(oldIdx) {
    if (texMap.has(oldIdx)) return texMap.get(oldIdx);
    const tx = { ...gltf.textures[oldIdx] };
    if (tx.source !== undefined) tx.source = copyImg(tx.source);
    if (tx.sampler !== undefined) tx.sampler = copySamp(tx.sampler);
    const ni = outTexs.length;
    outTexs.push(tx);
    texMap.set(oldIdx, ni);
    return ni;
  }

  function copyMat(oldIdx) {
    if (matMap.has(oldIdx)) return matMap.get(oldIdx);
    const m = JSON.parse(JSON.stringify(gltf.materials[oldIdx]));
    const fixTexRef = obj => {
      if (obj && typeof obj === 'object' && typeof obj.index === 'number') {
        obj.index = copyTex(obj.index);
      }
    };
    if (m.pbrMetallicRoughness) {
      fixTexRef(m.pbrMetallicRoughness.baseColorTexture);
      fixTexRef(m.pbrMetallicRoughness.metallicRoughnessTexture);
    }
    fixTexRef(m.normalTexture);
    fixTexRef(m.occlusionTexture);
    fixTexRef(m.emissiveTexture);
    if (m.extensions) {
      for (const ext of Object.values(m.extensions)) {
        if (ext && typeof ext === 'object') {
          for (const v of Object.values(ext)) {
            if (v && typeof v === 'object' && typeof v.index === 'number') {
              v.index = copyTex(v.index);
            }
          }
        }
      }
    }
    const ni = outMats.length;
    outMats.push(m);
    matMap.set(oldIdx, ni);
    return ni;
  }

  function copyMesh(oldIdx) {
    if (meshMap.has(oldIdx)) return meshMap.get(oldIdx);
    const ms = gltf.meshes[oldIdx];
    const prims = (ms.primitives || []).map(p => {
      const np = { ...p, attributes: {} };
      for (const [k, v] of Object.entries(p.attributes || {})) np.attributes[k] = copyAcc(v);
      if (p.indices !== undefined) np.indices = copyAcc(p.indices);
      if (p.material !== undefined) np.material = copyMat(p.material);
      return np;
    });
    const ni = outMeshes.length;
    outMeshes.push({ name: ms.name, primitives: prims });
    meshMap.set(oldIdx, ni);
    return ni;
  }

  const outNodes = oldNodes.map(oi => {
    const n = { ...gltf.nodes[oi] };
    if (n.children) n.children = n.children.map(c => nodeMap.get(c)).filter(v => v !== undefined);
    if (n.mesh !== undefined) n.mesh = copyMesh(n.mesh);
    return n;
  });

  const outGltf = {
    asset: { version: '2.0', generator: 'gt97-slice-glb' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: outNodes,
  };
  if (outMeshes.length) outGltf.meshes = outMeshes;
  if (outMats.length) outGltf.materials = outMats;
  if (outTexs.length) outGltf.textures = outTexs;
  if (outImgs.length) outGltf.images = outImgs;
  if (outSamps.length) outGltf.samplers = outSamps;
  if (outAccs.length) outGltf.accessors = outAccs;
  if (outBvs.length) outGltf.bufferViews = outBvs;
  if (curByte > 0) outGltf.buffers = [{ byteLength: curByte }];

  let jBuf = Buffer.from(JSON.stringify(outGltf), 'utf8');
  const jPad = align4(jBuf.length) - jBuf.length;
  if (jPad) jBuf = Buffer.concat([jBuf, Buffer.alloc(jPad, 0x20)]);

  const totalLen = 12 + 8 + jBuf.length + (curByte > 0 ? 8 + curByte : 0);
  const hdr = Buffer.alloc(12);
  hdr.writeUInt32LE(0x46546C67, 0);
  hdr.writeUInt32LE(2, 4);
  hdr.writeUInt32LE(totalLen, 8);

  const jHdr = Buffer.alloc(8);
  jHdr.writeUInt32LE(jBuf.length, 0);
  jHdr.writeUInt32LE(0x4E4F534A, 4);

  const parts = [hdr, jHdr, jBuf];
  if (curByte > 0) {
    const bHdr = Buffer.alloc(8);
    bHdr.writeUInt32LE(curByte, 0);
    bHdr.writeUInt32LE(0x004E4942, 4);
    parts.push(bHdr, ...binChunks);
  }

  const outPath = path.join(TMP_DIR, outFile);
  fs.writeFileSync(outPath, Buffer.concat(parts));
  console.log(`SLICED ${outFile.padEnd(20)} nodes=${String(outNodes.length).padStart(4)} meshes=${String(outMeshes.length).padStart(3)} ${(totalLen/1024).toFixed(0)} KB`);
}

for (const [srcName, dstFile] of TARGETS) {
  extractNode(srcName, dstFile);
}
console.log('Done slicing all targets!');
