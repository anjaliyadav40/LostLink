// Scroll-driven camera, text and colour engine adapted from 3d-website-kit.
import { THREE, clamp, min, max, abs, exp } from "./make.js";
import { studio } from "./light.js";
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
export function line(rows) {
  const n=rows.length,m=rows[0].length-1;
  const slope=rows.map((_,i)=>Array.from({length:m},(_,j)=>{if(!i||i===n-1)return 0;const a=(rows[i][j+1]-rows[i-1][j+1])/(rows[i][0]-rows[i-1][0]),b=(rows[i+1][j+1]-rows[i][j+1])/(rows[i+1][0]-rows[i][0]);return a*b<=0?0:2*a*b/(a+b)}));
  return x=>{x=clamp(x,rows[0][0],rows[n-1][0]);let i=0;while(i<n-2&&x>rows[i+1][0])i++;const h=rows[i+1][0]-rows[i][0],t=(x-rows[i][0])/h,a=2*t**3-3*t*t+1,b=t**3-2*t*t+t,e=t**3-t*t;return slope[0].map((_,j)=>a*rows[i][j+1]+b*h*slope[i][j]+(1-a)*rows[i+1][j+1]+e*h*slope[i+1][j])};
};
export function stage({wide,tall,sky,stops,draw,wipe=.14}) {
  const phone=matchMedia("(pointer: coarse)").matches,calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const light=studio($("#c"),phone),{scene,cam}=light,W=line(wide),T=line(tall),root=document.documentElement.style,v3=new THREE.Vector3();
  let vw=1,vh=1,dpr=1,p=0,t=0,mx=0,my=0,px=0,py=0;
  const S={...light,get tall(){return vw/vh<.85},get p(){return p},pin(el,at,dx=0,dy=0,edge=80){v3.copy(at).project(cam);el.style.transform=`translate(${clamp((v3.x*.5+.5)*vw+dx,edge,vw-edge).toFixed(1)}px,${clamp((-v3.y*.5+.5)*vh+dy,90,vh-60).toFixed(1)}px) translate(-50%,-50%)`},go(hash){scrollTo({top:stops[hash]*(document.documentElement.scrollHeight-vh),behavior:calm?"auto":"smooth"})},frame};
  const resize=()=>{vw=innerWidth;vh=innerHeight;dpr=min(devicePixelRatio||1,phone?1.35:1.6);if(vw*vh*dpr*dpr>3.2e6)dpr=Math.sqrt(3.2e6/(vw*vh));light.size(vw,vh,dpr)};
  addEventListener("resize",resize);resize();if(!phone)addEventListener("pointermove",e=>{px=e.clientX/vw-.5;py=e.clientY/vh-.5});
  const parts=$$("[data-on]").map(e=>({e,r:e.dataset.on.split(",").map(Number)})),nav=$$("#nav a"),burger=$("#burger"),menu=on=>{burger?.setAttribute("aria-expanded",String(on));$("header")?.classList.toggle("open",on)};
  for(const a of $$("a[href^='#']"))a.addEventListener("click",e=>{if(a.hash in stops){e.preventDefault();S.go(a.hash);menu(false)}});
  if(burger)burger.onclick=()=>menu(burger.getAttribute("aria-expanded")!=="true");
  function frame(dt,target=null){t+=dt;const want=target??clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-vh));p=target??p+(want-p)*(1-exp(-dt*(calm?30:5)));if(abs(want-p)<1e-5)p=want;const C=(S.tall?T:W)(p);mx+=(px-mx)*(1-exp(-dt*4));my+=(py-my)*(1-exp(-dt*4));cam.fov=C[6];cam.position.set(C[0]+mx*.35,C[1]-my*.2,C[2]);cam.lookAt(C[3],C[4],C[5]);cam.setViewOffset(vw,vh,C[7]*vw,C[8]*vh,vw,vh);let i=sky.length-1;while(i>0&&p<sky[i][0]-wipe)i--;const k=i?clamp((p-sky[i][0]+wipe)/wipe):1;root.setProperty("--bg",sky[max(0,i-1)][1]);root.setProperty("--bg2",sky[i][1]);root.setProperty("--wipe",(k*k*(3-2*k)).toFixed(4));draw(p,t,dt,S);for(const {e,r} of parts){e.classList.toggle("on",p>=r[0]&&p<=r[1]);e.style.setProperty("--u",((p-r[0])/(r[1]-r[0])).toFixed(4))}let cur=null;for(const a of nav)if(p>stops[a.hash]-.12)cur=a;for(const a of nav)a.setAttribute("aria-current",String(a===cur));light.draw()}
  S.start=async()=>{for(let a=.9;a>=0;a-=.15){frame(0,max(0,a));await new Promise(f=>setTimeout(f,0))}frame(0,0);document.body.classList.add("ready");if(new URLSearchParams(location.search).has("still"))return;let last=performance.now(),slow=0;(function run(now){requestAnimationFrame(run);const dt=min(.05,(now-last)/1000||0);last=now;frame(dt);slow=dt>.038?slow+1:max(0,slow-.5);if(slow>45&&dpr>.8){dpr*=.82;light.size(vw,vh,dpr);slow=0}})(last)};
  return S;
}
