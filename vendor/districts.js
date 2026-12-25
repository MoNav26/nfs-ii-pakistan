// Road-aligned scenery. A fixed set of draw calls serves the entire visible corridor.
(() => {
  const scenes = new WeakMap();
  const profiles = {
    karachi: ['SEA VIEW','CLIFTON','SADDAR',0xc5aa82,0x427968,0xe57535],
    lahore: ['MALL ROAD','ANARKALI','WALLED CITY',0xad6446,0x752238,0xf2a541],
    islamabad: ['BLUE AREA','FAISAL AVE','MARGALLA',0xc8c7b6,0x205875,0x41b3a0],
    peshawar: ['QISSA KHWANI','G.T. ROAD','KHYBER',0xc89764,0x27564b,0xc74625],
    quetta: ['JINNAH ROAD','HANNA LAKE','BOLAN',0xb8825b,0x734333,0xe9b852],
    murree: ['EXPRESSWAY','MALL ROAD','GALIYAT',0x87614a,0x283e38,0xb34736]
  };
  function build(T, scene) {
    const pools = {}, dummy = new T.Object3D(), tint = new T.Color();
    function batch(key, geometry, count, material = new T.MeshLambertMaterial()) {
      const m = new T.InstancedMesh(geometry, material, count);
      m.frustumCulled = false;
      m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.receiveShadow = true;
      m.count = 0;
      scene.add(m);
      pools[key] = m;
    }
    batch('box',new T.BoxGeometry(),3200);
    batch('light',new T.BoxGeometry(),640,new T.MeshBasicMaterial());
    batch('crown',new T.DodecahedronGeometry(1),620);
    // Uneven whorls of boughs, with drooping tips and gaps between branches.
    const pine=new T.BufferGeometry(), needles=[];
    for(let i=0;i<21;i++){
      const a=i*2*Math.PI/21, r=.78+.22*Math.cos(i*7), tip=[r*Math.cos(a),-.39-.11*Math.sin(i*4),r*Math.sin(a)];
      for(const side of [-1,1]){
        const edge=[.59*Math.cos(a+side*.22),-.16,.59*Math.sin(a+side*.22)];
        needles.push(0,.5,0,...edge,...tip,0,-.14,0,...tip,...edge);
      }
    }
    pine.setAttribute('position',new T.Float32BufferAttribute(needles,3));pine.computeVertexNormals();
    batch('pine',pine,460,new T.MeshLambertMaterial({side:T.DoubleSide,flatShading:true}));
    batch('trunk',new T.CylinderGeometry(.7,1,1,7),160);
    const leaf = new T.BufferGeometry();
    const verts = [], faces = [];
    for(let j=0;j<=8;j++){
      const t=j/8, w=Math.sin(t*Math.PI)*(.32+.05*(j%2));
      for(let k=-1;k<=1;k++) verts.push(t*3.9, 4.8*t-5.8*t*t-Math.abs(k)*w*.7, k*w);
      if(j) for(let a=3*j-3;a<3*j-1;a++) faces.push(a,a+1,a+3,a+3,a+1,a+4);
    }
    leaf.setAttribute('position', new T.Float32BufferAttribute(verts,3));
    leaf.setIndex(faces); leaf.computeVertexNormals();
    batch('leaf',leaf,640,new T.MeshLambertMaterial({side:T.DoubleSide}));
    const cv=document.createElement('canvas'); cv.width=cv.height=256;
    const c=cv.getContext('2d'), g=c.createRadialGradient(128,128,8,128,128,126);
    g.addColorStop(0,'rgba(9,7,18,.90)'); g.addColorStop(.52,'rgba(9,7,18,.52)'); g.addColorStop(1,'rgba(9,7,18,0)');
    c.fillStyle=g;c.fillRect(0,0,256,256);
    batch('shade',new T.PlaneGeometry().rotateX(-Math.PI/2),220,new T.MeshBasicMaterial({
      map:new T.CanvasTexture(cv),transparent:true,depthWrite:false
    }));
    function put(key,x,y,z,w,h,d,color,yaw=0,roll=0,pitch=0,shear=0,lift=0) {
      const m=pools[key], i=m.count;
      if(i>=m.instanceMatrix.count)return;
      dummy.position.set(x,y,z);dummy.scale.set(w,h,d);
      dummy.rotation.set(pitch,yaw,roll,'YXZ');dummy.updateMatrix();
      if(shear||lift){
        dummy.matrix.elements[8]=shear*d;
        dummy.matrix.elements[9]=lift*d;
      }
      m.setMatrixAt(i,dummy.matrix);
      m.setColorAt(i,tint.set(color));m.count++;
    }
    // Street signs face approaching traffic. Reuse the same sign faces across laps.
    function face(key,title,subtitle,bg){
      if(pools[key])return;
      const cv=document.createElement('canvas');cv.width=1024;cv.height=256;
      const c=cv.getContext('2d');
      const sg=c.createLinearGradient(0,0,0,256);
      sg.addColorStop(0,bg);sg.addColorStop(1,'#0c1218');
      c.fillStyle=sg;c.fillRect(0,0,1024,256);
      // Subtle metallic highway panel ribbing
      c.fillStyle='rgba(255,255,255,0.035)';
      for(let y=0;y<256;y+=8)c.fillRect(0,y,1024,2);
      // Crisp double-beveled retroreflective border + corner rivets
      c.strokeStyle='#fff1c8';c.lineWidth=8;c.strokeRect(10,10,1004,236);
      c.strokeStyle='rgba(255,241,200,0.32)';c.lineWidth=2;c.strokeRect(22,22,980,212);
      c.fillStyle='#9aa4b2';
      for(const [rx,ry] of [[34,34],[990,34],[34,222],[990,222]]){
        c.beginPath();c.arc(rx,ry,6,0,Math.PI*2);c.fill();
      }
      c.textAlign='center';
      // Drop-shadowed typography for crisp legibility at speed
      c.font='bold 112px Arial';
      c.fillStyle='rgba(0,0,0,0.45)';c.fillText(title,516,138,940);
      c.fillStyle='#fff9dd';c.fillText(title,512,134,940);
      c.font='bold 48px Arial';
      c.fillStyle='rgba(0,0,0,0.40)';c.fillText(subtitle,515,208,920);
      c.fillStyle='#f6e6b4';c.fillText(subtitle,512,205,920);
      const map=new T.CanvasTexture(cv);map.encoding=T.sRGBEncoding;map.anisotropy=8;
      batch(key,new T.PlaneGeometry(),24,new T.MeshBasicMaterial({map}));
    }
    return {pools,put,face};
  }
  function update(T,scene,race,path,behind,base,tier,night,project){
    if(!scenes.has(scene))scenes.set(scene,build(T,scene));
    const {pools,put,face}=scenes.get(scene);
    for(const m of Object.values(pools))m.count=0;
    const id=race.stage.id, profile=profiles[id], [, , ,wall,trim,accent]=profile;
    const {xs,ys,zs,yaws}=path, N=race.track.N;
    const low=tier==='low', coast=id==='karachi', hill=id==='murree', dry=id==='quetta';
    const box=(...args)=>put('box',...args);
    const shops=[['CHAI KHANA','چائے خانہ   •   TEA & PARATHA','#a43128'],['AUTO WORKS','TYRES    •    OIL    •    SERVICE','#194877'],['NOOR BAKERY','نان   •   FRESH NAAN','#136054']];
    shops.forEach((s,i)=>face('shop'+i,...s));
    for(let j=0;j<3;j++)face(id+j,profile[j],'↑   '+race.stage.city.toUpperCase()+'   •   '+('0'+(j+1)),'#07543e');
    const mod=window.NFSTracks[id];
    const limit=low?72:118;
    for(let k=-6;k<limit;k++){
      const i=k+behind, n=(base+k+N)%N, f=n/N;
      const cx=xs[i], y=ys[i], z=zs[i], yaw=yaws[i];
      const bend=race.track.segments[n].curve;
      const zone=mod.zones.find(a=>f>=a.startFrac&&f<a.endFrac)?.id;
      const rural=(hill&&zone!=='mall-road')||(dry&&zone!=='jinnah-road')||
        ['margalla','shakarparian','iqbal_park'].includes(zone);
      const sea=zone==='clifton'||zone==='dodarya'||zone==='hanna-lake';
      const vista=mod.landmarkPlacements?.some(l=>Math.abs(l.frac*N-n)<15);
      const far=k>52;
      const dx=(xs[i+1]-cx)/2.4, dy=(ys[i+1]-y)/2.4;
      const midX=(cx+xs[i+1])/2, midY=(y+ys[i+1])/2;
      const gallery=(zone==='bolan-pass'||zone==='kashmir-point')&&n%160<25;
      if(gallery){
        box(midX,midY+7.65,z+1.2,26,1.1,2.45,wall,0,0,0,dx,dy);
        box(midX+12,midY+3.5,z+1.2,1,7.3,2.45,trim,0,0,0,dx,dy);
        if(n%4===0){
          box(cx-11.9,y+3.55,z,.91,7.3,1.04,wall);
          box(cx,y+6.92,z,24,.44,.91,trim);
          for(const b of [-1,1])put('light',cx+b*4,y+6.64,z,2.25,.14,.33,0xffd889);
        }
      }
      if(['bluearea','shahrah','gulberg','jamrud_karkhano'].includes(zone)&&n%180===48){
        box(cx,y+7.12,z,40,1.24,7.55,0x726f6a);
        for(const b of [-1,1]){
          box(cx+b*11.8,y+3.3,z,1.15,6.6,5,0xa69882);
          box(cx,y+8.06,z+b*3.5,40,.77,.38,trim);
          for(let a=-3;a<=3;a++)put('light',cx+a*4,y+6.46,z+b*3,.79,.12,.44,0xffcd72);
        }
      }
      for(const side of [-1,1]){
        const water=sea&&side===1;
        const seed=(Math.imul(n+49+side*31,1597334677)>>>0)%1009;
        const at=d=>cx+side*d;
        // Continuous raised paving, drainage edge and earth beneath the verge.
        box(midX+side*10.27,midY-.19,z+1.2,4.6,.66,2.41,rural?0x998875:0x95877a,0,0,0,dx,dy);
        box(midX+side*8.12,midY+.09,z+1.2,.28,.20,2.41,n%2?0x393732:0xe6c987,0,0,0,dx,dy);
        box(midX+side*(water?51:27),midY-1.08,z+1.2,water?78:30,2,2.41,water?0x125268:rural?(dry?0x87563d:0x365334):0x857767,0,0,0,dx,dy);
        if(!far)box(at(10.32),y+.142,z,4.1,.01,.033,0x716b65,yaw);
        if(water||rural){
          box(midX+side*11.8,midY+.94,z+1.2,.16,.18,2.42,water?0xe3e2cc:0xb7b7a8,0,0,0,dx,dy);
          box(at(11.8),y+.55,z,.17,1.02,.17,0x3e4445);
          if(water&&n%3===0)box(at(15+seed%19),y-.048,z,.1,.025,2+seed%7,0x71bec3,yaw);
        }
        if(n%7===0&&Math.abs(bend)>1.7&&side===Math.sign(bend)){
          box(at(8.73),y+.84,z,.09,1.6,.09,0x44433e);
          box(at(8.73),y+1.58,z,1.12,1.04,.09,0x191c24);
          for(const h of [-1,1])put('light',at(8.73),y+1.58+h*.19,z-.062,.61,.17,.04,0xffc32e,0,h*side*.73);
        }
        if(n%6===0&&k>0)put('light',at(7.44),y+.036,z,.11,.04,.19,0xffc958);
        if(n%48===18&&side===-1){
          const label=id+Math.floor(f*3);
          box(at(9),y+2.3,z,.15,4.6,.15,0x40484b);
          box(at(8.1),y+4.35,z,5.64,1.49,.18,0x253c42);
          put(label,at(8.1),y+4.35,z-.11,5.5,1.38,1,0xffffff,Math.PI);
        }
        const offset=n+(side>0?3:0);
        if(!gallery&&offset%7===2&&n%14!==0&&n%48!==18){
          const x=at(8.98), h=4.5+seed%29*.09;
          put('shade',x,y+.16,z,5,1,5,0xffffff);
          if(coast){
            put('trunk',x,y+h/2,z,.22,h,.22,0x916548,0,side*.055);
            for(let a=0;a<(far?7:13);a++){
              const scale=a<7?1:.68;
              put('leaf',x-side*h*.027,y+h,z,scale,scale,scale,a%2?0x34704a:0x759044,a*2.4+seed,a<7?0:.49);
            }
          }else if(hill){
            put('trunk',x,y+h*.5,z,.22,h,.22,0x483b30);
            for(let a=0;a<6;a++)put('pine',x,y+h*(.56+a*.166),z,2.55-a*.35,h*.6,2.55-a*.35,a%2?0x193e32:0x28513d,seed+a);
          }else{
            put('trunk',x,y+h*.33,z,.26,h*.66,.26,0x604434);
            for(let a=0;a<(far?3:7);a++){
              const angle=a*2.4+seed, r=a%3*.62;
              put('crown',x+Math.sin(angle)*r,y+h*.77-r*.37,z+Math.cos(angle)*r,1.9-r*.3,1.42,1.7,
                dry?[0x887538,0x807b46,0xa69858][a%3]:[0x648c35,0x366738,0x204832][a%3],angle);
            }
          }
        }
        if(rural&&offset%4===0){
          const h=4+seed%15;
          put('crown',at(23+seed%9),y-1,z,9,h,10,dry?0xa06b49:0x475540,seed);
          if(!dry)for(let a=0;a<3;a++)put('pine',at(14+seed%4),y+2+a*2,z,3-a*.58,6,3-a*.58,a%2?0x2c4934:0x213c34);
        }
        if(!far&&!rural&&offset%7===5){
          box(at(8.93),y+.38,z,.84,.47,2.25,wall,yaw);
          for(let a=-1;a<=1;a++){
            put('crown',at(8.93),y+.79,z+a*.65,.49,.41,.55,0x416a30,seed+a);
            put('crown',at(8.81),y+1.11,z+a*.65,.18,.13,.19,a?accent:0xffede0);
          }
        }
        if(!vista&&!water&&!rural&&offset%6===0&&seed%5!==1){
          const floors=1+seed%3+(id==='islamabad'?2:0);
          const h=4+floors*3.1;
          box(at(21),y+h/2-.2,z,7,h+.4,13.9,seed%2?wall:0xcbad89,yaw);
          box(at(17.2),y+h,z,.9,.48,14.1,trim,yaw);
          if(!far){
            for(let a=0;a<floors;a++){
              box(at(17.23),y+4.42+a*3.1,z,.83,.26,13.85,trim,yaw);
              for(let b=-2;b<=2;b++){
                const dz=b*2.62;
                put(night>.24&&(seed+a+b)%3?'light':'box',at(17.4)+dz*Math.sin(yaw),y+5.78+a*3.1,z+dz*Math.cos(yaw),.38,1.94,1.72,night>.24?0xffbb64:0x263e49,yaw);
              }
            }
            box(at(17.4),y+1.62,z,.35,3.35,12.3,0x252d34,yaw);
            for(let b=-3;b<=3;b++)box(at(16.96)+2*b*Math.sin(yaw),y+1.68,z+2*b*Math.cos(yaw),.58,3.5,.21,wall,yaw);
            for(let b=-5;b<=5;b++)box(at(16.25)+b*1.2*Math.sin(yaw),y+3.1,z+b*1.2*Math.cos(yaw),2.5,.18,1.21,b%2?accent:0xead9ae,yaw,side*.22);
            if(seed%4<2)put('shop'+seed%3,at(15.24),y+3.95,z,7.35,1.84,1,0xffffff,yaw-side*Math.PI/2);
          }
        }
        if(side===1&&!rural&&(id==='lahore'||id==='peshawar')&&n%28===8){
          for(let a=-1;a<=1;a+=2)box(at(a*9),y+3.9,z,.12,7.8,.12,trim);
          for(let b=-9;b<=9;b++){
            const height=y+6.16+b*b*.02;
            box(cx+b,height,z,1.05,.045,.046,0x372820,0,b*.04);
            put('light',cx+b,height-.24,z,.54,.44,.08,[accent,0xfde3a1,0x00805d][(b+9)%3]);
          }
        }
      }
    }
    function shadow(v){
      const q=project(v.z,v.x*.9);
      if(q)put('shade',q.x,q.y-.105,q.z,3.6,1,6.2,0xffffff,q.yaw);
    }
    shadow(race.player);
    race.rivals.forEach(shadow);
    race.track.traffic.forEach(shadow);
    for(const m of Object.values(pools))if(m.count){
      m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;
    }
  }
  window.Districts={update};
})();
