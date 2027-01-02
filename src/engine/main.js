import * as THREE from "three";
import { stage } from "./stage.js";
const $=s=>document.querySelector(s);
const mat=(color,roughness=.82)=>new THREE.MeshStandardMaterial({color,roughness});
const materials={wall:mat("#d9d5d0"),glass:mat("#687b8a",.35),roof:mat("#77717d"),grass:mat("#536c48"),road:mat("#34343d"),path:mat("#b8b1a8"),lime:mat("#d8ff31"),trunk:mat("#6b4b3b"),leaf:mat("#647d55"),window:mat("#9fb3bb",.32)};
const world=new THREE.Group();
function box(w,h,d,x,y,z,m){const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;world.add(mesh);return mesh}
function tree(x,z,s=1){box(.16*s,1.1*s,.16*s,x,.55*s,z,materials.trunk);const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(.72*s,1),materials.leaf);crown.position.set(x,1.45*s,z);crown.castShadow=true;world.add(crown)}
function building(x,z,w,h,d,levels=3){box(w,h,d,x,h/2,z,materials.wall);box(w+.2,.22,d+.2,x,h+.11,z,materials.roof);box(w*.62,.18,.12,x,h+.23,z-d*.49,materials.lime);for(let f=0;f<levels;f++){const y=.8+f*(h-.9)/levels;for(let col=0;col<Math.max(2,Math.floor(w/1.1));col++){const xx=x-w/2+.65+col*(w-1.3)/Math.max(1,Math.floor(w/1.1)-1);box(.48,.48,.045,xx,y,z-d/2-.026,materials.window);box(.48,.48,.045,xx,y,z+d/2+.026,materials.window)}}box(w*.28,.55,.08,x,h*.28,z-d/2-.08,materials.glass)}
// Lightweight illustrative campus blockout. Building positions are not a surveyed campus plan.
box(42,.18,58,0,-.12,-5,materials.grass);
box(4,.08,58,0,-.015,-5,materials.road);
box(1.5,.04,58,-3,-.005,-5,materials.path);box(1.5,.04,58,3,-.005,-5,materials.path);
for(let z=-31;z<23;z+=5){box(.16,.025,1.5,0,.04,z,materials.lime)}
building(-7,7,8,5.5,5,3);building(7,-1,8,6.5,5.5,4);building(-7,-15,9,5,5,3);building(7,-22,7,4.5,5,3);
for(let z of [15,10,5,0,-5,-10,-15,-20,-25]){tree(-13,z,.9);tree(13,z,.9)}
for(let x of [-10,-6,6,10]){tree(x,-7,.78);tree(x,18,.8)}
for(let x of [-2.2,2.2]){box(.35,.45,2,x,.22,-8,materials.roof);box(.4,.06,2.1,x,.48,-8,materials.path)}
box(13,.28,.45,0,.15,23,materials.roof);box(.25,2.2,.35,-6.2,1.1,23,materials.wall);box(.25,2.2,.35,6.2,1.1,23,materials.wall);box(12,.18,.35,0,2.2,23,materials.lime);
const pins=[["Academic block",new THREE.Vector3(-7,5.8,7)],["Library zone",new THREE.Vector3(7,6.8,-1)],["Campus garden",new THREE.Vector3(0,1,-8)],["Student hub",new THREE.Vector3(-7,5.2,-15)]];
const S=stage({
 // Each scroll chapter has an overview/approach, a close-up hold, then a transition.
 wide:[
  [0,0,19,43,0,0,-5,32,0,.02],
  [.12,-7,11,21,-7,2.5,7,27,0,0],
  [.30,-7,10,19,-7,2.5,7,25,0,0],
  [.46,15,12,13,7,3,-1,27,0,0],
  [.62,14,11,11,7,3,-1,25,0,0],
  [.76,0,17,10,0,0,-8,29,0,0],
  [.88,-16,12,-3,-7,2.5,-15,27,0,0],
  [1,0,20,-38,0,0,-5,34,0,0]
 ],
 tall:[
  [0,0,22,49,0,0,-5,37,0,.02],
  [.12,-10,14,26,-7,2.5,7,32,0,0],
  [.30,-10,13,24,-7,2.5,7,30,0,0],
  [.46,17,15,18,7,3,-1,32,0,0],
  [.62,16,14,16,7,3,-1,30,0,0],
  [.76,0,20,15,0,0,-8,34,0,0],
  [.88,-18,15,2,-7,2.5,-15,32,0,0],
  [1,0,24,-43,0,0,-5,39,0,0]
 ],
 sky:[[0,"#1d1e25"],[.34,"#282735"],[.66,"#20252c"],[.88,"#1d1e25"]],
 stops:{"#campus":.08,"#library":.46,"#garden":.76,"#find":.88},
 draw(p,t,dt,S){world.rotation.y=Math.sin(t*.12)*.012;S.focus(new THREE.Vector3(0,0,-6),22);for(const [name,point] of pins){const el=document.querySelector('[data-zone="'+name+'"]');if(el)S.pin(el,point,0,-25,72)}}
});
S.scene.add(world);S.start();
