const fs = require('node:fs');
const assert = require('node:assert/strict');
global.window = global.self = global;
global.THREE = require('../vendor/three.min.js');
global.MeshoptDecoder = require('../vendor/meshopt_decoder.js');
require('../vendor/GLTFLoader.js');
require('../vendor/car-models.js');
// Node has no image elements. Exercise real GLB parsing, decoding and transforms.
THREE.TextureLoader.prototype.load = function (url, done) { done(new THREE.Texture()); };
const loader = new THREE.GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function run() {
  for (const f of fs.readdirSync('assets/models').filter(f=>f.endsWith('.glb'))) {
    const id=f.slice(0,-4);
    const data=fs.readFileSync('assets/models/'+f);
    const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'');
    NFSCarModels.registerExternalModel(id,scene);
    const car=NFSCarModels.buildCar({id,dims:[4,1.7,1.4]},'#e46622',{detail:'high'});
    const model=car.children[0];
    const box=new THREE.Box3().setFromObject(model,true);
    const size=box.getSize(new THREE.Vector3());
    assert.ok(car.userData.isExternalGLB);
    const lines=Array.from({length:6},()=>Array(39).fill(' '));
    const v=new THREE.Vector3();
    model.traverse(o=>{
      if(!o.isMesh)return;
      const pos=o.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).sub(box.min);
        lines[5-Math.round(5*v.y/size.y)][Math.round(38*v.z/size.z)]='#';
      }
    });
    console.log(id,size.toArray().map(x=>x.toFixed(2)),car.userData.wheels.length);
    console.log(lines.map(l=>l.join('')).join('\n'));
  }
}
run().catch(e=>{ console.error(e);process.exitCode=1; });
