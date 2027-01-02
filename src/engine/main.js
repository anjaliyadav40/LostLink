import * as THREE from "three";
import { stage } from "./stage.js";
const mat=(color,roughness=.78,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={
 stone:mat("#b8a184"),stoneLight:mat("#d0b99a"),stoneDark:mat("#89745e"),glass:mat("#334b59",.22,.25),
 glassLit:mat("#81949a",.28,.12),roof:mat("#766c62"),grass:mat("#526c45"),grass2:mat("#6d8052"),
 road:mat("#34363a"),path:mat("#c0b6a5"),curb:mat("#ded5c5"),metal:mat("#343a3d",.38,.65),
 red:mat("#8c3d3d"),white:mat("#e8e1d4"),lime:mat("#d8ff31"),trunk:mat("#614735"),
 leaf:mat("#526f4b"),leaf2:mat("#718454"),water:mat("#547b83",.2,.25),mark:mat("#eee8d9")
};
const world=new THREE.Group();
function add(mesh,x,y,z,group=world){mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh}
function box(w,h,d,x,y,z,m,group=world){return add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,group)}
function plane(w,d,x,y,z,m){return box(w,.12,d,x,y,z,m)}
function tree(x,z,s=1){box(.32*s,2.2*s,.32*s,x,1.1*s,z,M.trunk);const c=add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.25*s,2),M.leaf2),x,2.75*s,z);c.scale.set(1,1.12,1);const c2=add(new THREE.Mesh(new THREE.IcosahedronGeometry(.86*s,1),M.leaf),x+.35*s,3.15*s,z-.12*s);c2.scale.set(1,1.15,1)}
function shrub(x,z,s=1){const o=add(new THREE.Mesh(new THREE.SphereGeometry(.55*s,8,6),M.leaf),x,.48*s,z);o.scale.set(1,.7,1)}
function sign(text,x,y,z,w,h){const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=180;const ctx=canvas.getContext("2d");ctx.fillStyle="#8c3d3d";ctx.fillRect(0,0,1024,180);ctx.fillStyle="#f5ead7";ctx.font="bold 86px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,512,92);const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:false}));add(mesh,x,y,z);return mesh}
function detailedBlock({x,z,w,h,d,floors=5,wing=0,label="",style="grid"}){
 const y=h/2;box(w,h,d,x,y,z,M.stone);
 // Warm sandstone corner piers and horizontal floor bands.
 for(const side of [-1,1]){box(.48,h+.18,d+.25,x+side*(w/2-.24),y,z,M.stoneDark)}
 for(let f=0;f<=floors;f++){const yy=.35+f*(h-.7)/floors;box(w+.12,.16,d+.14,x,yy,z,M.stoneLight)}
 // Repeated recessed window bays with dark frames and reflective glazing.
 const cols=Math.max(5,Math.floor(w/1.15));
 for(let f=0;f<floors;f++){const yy=.72+(f+.5)*(h-.7)/floors;for(let c=0;c<cols;c++){const xx=x-w/2+.7+c*(w-1.4)/(cols-1);box(.72,.9,.10,xx,yy,z-d/2-.045,M.glass);box(.08,1.02,.13,xx-.4,yy,z-d/2-.09,M.stoneDark);box(.08,1.02,.13,xx+.4,yy,z-d/2-.09,M.stoneDark);box(.78,.08,.14,xx,yy-.5,z-d/2-.09,M.stoneLight);box(.78,.08,.14,xx,yy+.5,z-d/2-.09,M.stoneLight)}}
 // Side elevation windows.
 const sideCols=Math.max(3,Math.floor(d/1.3));
 for(let f=0;f<floors;f++){const yy=.72+(f+.5)*(h-.7)/floors;for(let c=0;c<sideCols;c++){const zz=z-d/2+.65+c*(d-1.3)/Math.max(1,sideCols-1);box(.1,.82,.72,x+w/2+.045,yy,zz,M.glass);box(.14,.95,.08,x+w/2+.08,yy,zz-.4,M.stoneDark);box(.14,.95,.08,x+w/2+.08,yy,zz+.4,M.stoneDark)}}
 // Vertical architectural fins give the long elevation its distinctive rhythm.
 for(let c=0;c<=Math.floor(w/2.5);c++){const xx=x-w/2+c*2.5;box(.2,h+.35,.34,xx,y,z-d/2-.13,M.stoneLight)}
 // Ground-floor glazed lobby and deep entrance canopy.
 box(w*.56,1.65,.13,x,.95,z-d/2-.12,M.glassLit);
 box(w*.64,.22,1.55,x,1.95,z-d/2-.72,M.stoneDark);
 box(w+.35,.35,d+.35,x,h+.16,z,M.roof);
 if(label)sign(label,x,h+.55,z-d/2-.2,Math.min(w*.82,12),.72);
 if(wing){box(wing,h*.72,d*.72,x+w/2+wing/2-.2,h*.36,z,M.stone);for(let f=0;f<Math.max(2,floors-1);f++){const yy=.7+(f+.5)*(h*.72-.7)/Math.max(1,floors-1);for(let c=0;c<Math.max(3,Math.floor(wing/1.4));c++){const xx=x+w/2+c*(wing-1)/Math.max(1,Math.floor(wing/1.4)-1);box(.68,.76,.1,xx,yy,z-d*.36-.06,M.glass)}}}
}
function palm(x,z,s=1){box(.28*s,3.1*s,.28*s,x,1.55*s,z,M.trunk);for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=add(new THREE.Mesh(new THREE.ConeGeometry(.22*s,2.1*s,5),M.leaf),x+Math.cos(a)*.7*s,3.25*s,z+Math.sin(a)*.7*s);leaf.rotation.z=Math.cos(a)*.9;leaf.rotation.x=Math.sin(a)*.9}}
function car(x,z,color="#c8c6bf"){const bodyMat=mat(color,.45,.15);box(2.1,.65,3.8,x,.55,z,bodyMat);box(1.55,.65,1.75,x,1.12,z-.15,M.glass);for(const dx of [-.78,.78])for(const dz of [-1.2,1.2]){const wheel=add(new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.18,12),M.metal),x+dx,.35,z+dz);wheel.rotation.z=Math.PI/2}}
function lamp(x,z){box(.09,3,.09,x,1.5,z,M.metal);const l=add(new THREE.Mesh(new THREE.BoxGeometry(.65,.13,.3),M.white),x,3,z);l.material.emissive=new THREE.Color("#e8d9a9");l.material.emissiveIntensity=.35}
// Campus footprint, main access road, pedestrian spines and landscaped courts.
plane(96,100,0,-.18,-7,M.grass);
plane(8,100,0,-.02,-7,M.road);
plane(2.4,100,-5.2,.01,-7,M.path);plane(2.4,100,5.2,.01,-7,M.path);
plane(58,3,0,.01,18,M.road);plane(44,2.2,0,.02,3,M.path);
plane(38,2.2,0,.02,-15,M.path);
for(let z=-48;z<42;z+=8){box(.12,.025,3.2,0,.07,z,M.mark)}
// Main academic building: sandstone massing, recessed glass bays, deep fins and rooftop identity.
detailedBlock({x:-13,z:3,w:22,h:13,d:9,floors:6,wing:8,label:"GALGOTIAS UNIVERSITY"});
// A second long academic wing with a glazed central atrium.
detailedBlock({x:15,z:-7,w:19,h:11,d:8,floors:5,wing:5,label:"ACADEMIC BLOCK"});
// Newer AI & Data Science block: broad glazed frontage and a taller central frame.
detailedBlock({x:12,z:-27,w:21,h:12,d:8,floors:5,label:"AI & DATA SCIENCE BLOCK"});
box(2.2,12.8,.55,2,6.4,-22,M.stoneLight);box(2.2,12.8,.55,22,6.4,-22,M.stoneLight);
box(15,.45,.6,12,12.35,-22,M.stoneDark);
// Library / knowledge centre as a lower, wide building with a visible glass frontage.
detailedBlock({x:-17,z:-26,w:16,h:8,d:9,floors:3,label:"KNOWLEDGE CENTRE"});
// Landscaped central greens, paths, clipped hedges and small seating pockets.
plane(24,.9,0,.03,-7,M.path);plane(.9,24,0,.04,-7,M.path);
plane(19,12,-1,.02,-7,M.grass2);
for(let x=-10;x<=10;x+=5){shrub(x,-13,.75);shrub(x,-1,.75)}
for(let z of [-38,-32,-26,-20,-14,-8,-2,4,10,16,22,28]){tree(-34,z,1.05);tree(34,z,1.05)}
for(let x of [-28,-22,22,28])for(let z of [-36,-24,-12,0,12,24])tree(x,z,.8);
for(let x of [-7,7]){box(2.6,.5,1.1,x,.3,-8,M.stoneDark);box(2.8,.12,1.2,x,.62,-8,M.path)}
// Entrance gate, boundary wall, piers, security cabin and approach landscaping.
for(let x of [-13,13]){box(.8,4.8,.8,x,2.4,38,M.stoneDark);box(1.1,.35,1.1,x,4.85,38,M.stoneLight)}
box(26,.55,.7,0,4.45,38,M.stoneLight);box(26,.25,.85,0,5,38,M.stoneDark);
sign("GALGOTIAS UNIVERSITY",0,4.5,37.52,18,1.25);
box(5,2.5,4,-18,1.25,35,M.stone);box(5.3,.2,4.3,-18,2.6,35,M.roof);box(3.5,1.15,.1,-18,1.55,32.92,M.glass);
for(let x=-44;x<=44;x+=4){if(Math.abs(x)>15){box(3.8,.8,.25,x,.4,42,M.stoneDark)}}
for(let x of [-9,-5,5,9]){palm(x,30,.9);lamp(x,22)}
// Visitor parking, marked bays and a few stationary vehicles.
plane(30,16,28,.02,25,M.road);
for(let x=16;x<=40;x+=4){box(.08,.025,13,x,.08,25,M.mark)}
car(20,23,"#d7d1c6");car(28,23,"#737e88");car(36,23,"#a6a49d");
for(let x of [-30,-24,-18,18,24,30]){lamp(x,12);lamp(x,-18)}
// A few low planters and palms add scale around the front lawn.
for(let x of [-20,-10,0,10,20]){palm(x,14,.7);shrub(x,11,.8)}
const pins=[
 ["Academic block",new THREE.Vector3(-13,8,3)],
 ["Library zone",new THREE.Vector3(-17,5,-26)],
 ["Campus garden",new THREE.Vector3(0,1,-7)],
 ["Student hub",new THREE.Vector3(15,7,-7)]
];
const S=stage({
 wide:[
  [0,0,31,63,0,0,-7,37,0,.02],
  [.12,-22,16,25,-13,6,3,31,0,0],
  [.30,-20,15,23,-13,6,3,29,0,0],
  [.46,25,17,15,15,5,-7,31,0,0],
  [.62,23,16,13,15,5,-7,29,0,0],
  [.76,0,23,16,0,0,-7,34,0,0],
  [.88,-27,17,-13,-17,4,-26,30,0,0],
  [1,0,34,-65,0,0,-7,40,0,0]
 ],
 tall:[
  [0,0,36,72,0,0,-7,42,0,.02],
  [.12,-24,21,34,-13,6,3,37,0,0],
  [.30,-22,20,32,-13,6,3,35,0,0],
  [.46,27,22,24,15,5,-7,37,0,0],
  [.62,25,21,22,15,5,-7,35,0,0],
  [.76,0,28,25,0,0,-7,39,0,0],
  [.88,-30,22,-5,-17,4,-26,37,0,0],
  [1,0,40,-75,0,0,-7,45,0,0]
 ],
 sky:[[0,"#1d1e25"],[.34,"#282735"],[.66,"#20252c"],[.88,"#1d1e25"]],
 stops:{"#campus":.08,"#library":.46,"#garden":.76,"#find":.88},
 draw(p,t,dt,S){world.rotation.y=Math.sin(t*.12)*.002;S.focus(new THREE.Vector3(0,0,-7),32);for(const [name,point] of pins){const el=document.querySelector('[data-zone="'+name+'"]');if(el)S.pin(el,point,0,-25,72)}}
});
S.scene.add(world);S.start();
