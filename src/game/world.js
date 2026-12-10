import * as THREE from 'three';

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);
  const groundGeo = new THREE.PlaneGeometry(900, 900, 180, 180);
  const pos = groundGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const hills = Math.sin(x * .018) * 2.4 + Math.cos(y * .022) * 2.1 +
      Math.sin((x + y) * .009) * 4 + Math.cos(x * .045) * Math.sin(y * .035) * 1.2;
    pos.setZ(i, hills);
  }
  groundGeo.computeVertexNormals();
  const ground = new THREE.Mesh(groundGeo, new THREE.MeshStandardMaterial({color:0xa94f32, roughness:1, flatShading:true}));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -1.1;
  ground.receiveShadow = true;
  world.add(ground);

  const rockMat = new THREE.MeshStandardMaterial({color:0x713a2d, roughness:1, flatShading:true});
  const rockLight = new THREE.MeshStandardMaterial({color:0xc16a45, roughness:1, flatShading:true});
  for (let i=0;i<260;i++) {
    const a = Math.random()*Math.PI*2, r = 12+Math.random()*390;
    const s = .35+Math.random()*3.2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(s,0), Math.random()>.6?rockLight:rockMat);
    rock.position.set(Math.cos(a)*r, -0.5 + Math.random()*1.2, Math.sin(a)*r);
    rock.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3);
    rock.scale.y=.45+Math.random()*.8;
    rock.castShadow=true; rock.receiveShadow=true; world.add(rock);
  }
  const mountainMat = new THREE.MeshStandardMaterial({color:0x65372f,flatShading:true,roughness:1});
  for(let i=0;i<22;i++){
    const a=i/22*Math.PI*2, r=250+Math.random()*65, h=22+Math.random()*45;
    const m=new THREE.Mesh(new THREE.ConeGeometry(18+Math.random()*25,h,5),mountainMat);
    m.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);m.rotation.y=Math.random()*2;m.castShadow=true;world.add(m);
  }
  // distant stylized moons
  const moon = new THREE.Mesh(new THREE.SphereGeometry(13,24,16),new THREE.MeshStandardMaterial({color:0xe2b99a,roughness:1}));
  moon.position.set(-170,125,-270);world.add(moon);
  // landing craft and starter cargo
  const ship = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4,3.2,5,8),new THREE.MeshStandardMaterial({color:0xc9c6bd,metalness:.35,roughness:.55}));
  body.position.y=3;ship.add(body);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(2.4,2.8,8),new THREE.MeshStandardMaterial({color:0xd87545,metalness:.2,roughness:.6}));
  nose.position.y=6.8;ship.add(nose);
  for(let i=0;i<4;i++){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.18,3,6),new THREE.MeshStandardMaterial({color:0x55545a}));leg.position.set(Math.cos(i*Math.PI/2)*2.7,1,Math.sin(i*Math.PI/2)*2.7);leg.rotation.z=.35;ship.add(leg);}
  ship.position.set(0,0,0);world.add(ship);
  const cargoMat=new THREE.MeshStandardMaterial({color:0x477d83,roughness:.8});
  for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(2,1.7,2),cargoMat);c.position.set(6+i*2.5,.1,4);c.castShadow=true;world.add(c);}
  // solar panels
  const panelMat=new THREE.MeshStandardMaterial({color:0x183c59,metalness:.5,roughness:.35});
  for(let i=0;i<4;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(3,.12,5),panelMat);p.position.set(-7-i*3,.5,4);p.rotation.y=.25;p.castShadow=true;world.add(p);}
  return {world, ship};
}

export function createResourceNodes(scene) {
  const nodes=[];
  const types=[
    {name:'철 광맥',key:'iron',color:0x777b7d,shape:'rock'},
    {name:'얼음 결정',key:'ice',color:0x83d7e8,shape:'crystal'},
    {name:'알루미늄 광석',key:'aluminum',color:0xc4a88d,shape:'rock'},
    {name:'실리콘 광석',key:'silicon',color:0x9a83bb,shape:'crystal'}
  ];
  for(let i=0;i<65;i++){
    const t=types[i%types.length],a=Math.random()*Math.PI*2,r=15+Math.random()*170;
    const geo=t.shape==='crystal'?new THREE.OctahedronGeometry(.9+Math.random()*.6):new THREE.DodecahedronGeometry(1+Math.random(),0);
    const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:t.color,roughness:.8,flatShading:true,emissive:t.color,emissiveIntensity:.08}));
    mesh.position.set(Math.cos(a)*r,.4,Math.sin(a)*r);mesh.castShadow=true;mesh.userData={...t,amount:3+Math.floor(Math.random()*5),collected:false};
    scene.add(mesh);nodes.push(mesh);
  }
  return nodes;
}
