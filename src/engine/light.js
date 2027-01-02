import { THREE } from "./make.js";
export function studio(cv,low=false){
 const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:"high-performance"});
 r.setClearColor(0,0);r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=1;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,180);
 scene.add(new THREE.HemisphereLight("#f4f0ff","#343344",2.0));
 const sun=new THREE.DirectionalLight("#fff7df",3.1);sun.position.set(-12,22,14);sun.castShadow=true;sun.shadow.mapSize.setScalar(low?512:1024);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;scene.add(sun);
 return {r,scene,cam,sun,focus(p,s){sun.target.position.copy(p);sun.position.set(p.x-12,p.y+22,p.z+14)},size(w,h,d){r.setPixelRatio(d);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},draw(){r.render(scene,cam)}};
}