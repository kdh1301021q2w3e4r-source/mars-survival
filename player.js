import * as THREE from 'three';
export function createPlayer(scene){
  const group=new THREE.Group();
  const suit=new THREE.MeshStandardMaterial({color:0xe6dfd1,roughness:.85});
  const orange=new THREE.MeshStandardMaterial({color:0xe47745,roughness:.7});
  const dark=new THREE.MeshStandardMaterial({color:0x343b42,roughness:.8});
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),suit);torso.position.y=1.45;group.add(torso);
  const backpack=new THREE.Mesh(new THREE.BoxGeometry(.62,.85,.32),orange);backpack.position.set(0,1.5,-.43);group.add(backpack);
  const helmet=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),suit);helmet.position.y=2.35;group.add(helmet);
  const visor=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),new THREE.MeshStandardMaterial({color:0x254d60,metalness:.65,roughness:.2}));visor.position.set(0,2.36,.18);visor.scale.set(1,.78,.5);group.add(visor);
  const legs=[];
  for(let i=0;i<2;i++){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.62,3,6),dark);leg.position.set(i===0?-.22:.22,.55,0);group.add(leg);legs.push(leg);}
  group.position.set(4,0,9);scene.add(group);
  return {group,legs};
}
