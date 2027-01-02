import * as THREE from "three";
export { THREE };
export const {sin,cos,min,max,abs,exp,PI}=Math;
export const clamp=(x,a=0,b=1)=>min(b,max(a,x));
