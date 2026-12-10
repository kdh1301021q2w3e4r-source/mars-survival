import * as THREE from 'three';
export const BUILDINGS=[
 {id:'habitat',name:'거주 모듈',desc:'안전한 휴식 공간 · 철 12 / 부품 3',cost:{iron:12,parts:3},color:0xd8d0c3},
 {id:'oxygen',name:'산소 발생기',desc:'산소 공급 시설 · 철 10 / 부품 4',cost:{iron:10,parts:4},color:0x6da9b0},
 {id:'farm',name:'수경 재배실',desc:'식량 생산 시설 · 철 8 / 얼음 8',cost:{iron:8,ice:8},color:0x6d9b63},
 {id:'solar',name:'태양광 발전기',desc:'전력 생산 시설 · 알루미늄 8 / 실리콘 5',cost:{aluminum:8,silicon:5},color:0x315d83},
 {id:'storage',name:'자원 창고',desc:'자원 보관 시설 · 철 8 / 알루미늄 4',cost:{iron:8,aluminum:4},color:0xb58b65},
 {id:'lab',name:'연구소',desc:'기술 연구 시설 · 철 12 / 실리콘 8',cost:{iron:12,silicon:8},color:0x8d79ad},
 {id:'medical',name:'의료실',desc:'회복 및 건강 관리 · 철 10 / 부품 5',cost:{iron:10,parts:5},color:0xb75e5e},
 {id:'mine',name:'채굴 기지',desc:'광물 탐사 시설 · 철 10 / 알루미늄 5',cost:{iron:10,aluminum:5},color:0x9c765b},
 {id:'comms',name:'통신탑',desc:'장거리 통신 시설 · 알루미늄 8 / 부품 4',cost:{aluminum:8,parts:4},color:0x76a4b8}
];
export function placeBuilding(scene,def,position){
 const g=new THREE.Group(),mat=new THREE.MeshStandardMaterial({color:def.color,roughness:.65});
 const base=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.8,.5,8),new THREE.MeshStandardMaterial({color:0x55443b}));
 base.position.y=.25;g.add(base);
 const body=new THREE.Mesh(def.id==='solar'?new THREE.BoxGeometry(4,.18,2.8):new THREE.CylinderGeometry(1.7,2,2.6,8),mat);
 body.position.y=def.id==='solar'?1.3:1.6;g.add(body);
 if(def.id==='habitat'||def.id==='farm'){const dome=new THREE.Mesh(new THREE.SphereGeometry(1.8,12,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:def.id==='farm'?0x75b878:0x9acbd0,transparent:true,opacity:.65,roughness:.25}));dome.position.y=2.9;g.add(dome);}
 if(def.id==='solar'){const panel=new THREE.Mesh(new THREE.BoxGeometry(5,.12,3),new THREE.MeshStandardMaterial({color:0x173e68,metalness:.5}));panel.position.y=1.8;g.add(panel);}
 g.position.copy(position);g.position.y=0;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(g);return g;
}
