import {clamp} from './trackMotion';
export const wrap=(value,length)=>((value+length/2)%length+length)%length-length/2;
// Real world coordinates in CSS px. All planes share the same CSS 3D camera.
export function trackPoint(t,config){
 const angle=t+config.phase;
 return {x:Math.sin(angle)*config.radius,z:Math.cos(angle)*config.radius,y:t*config.pitch*config.verticalSpan/600*config.trackDirection+Math.max(0,Math.cos(angle))*(config.nearArcOffset||0),angle};
}
export function galleryGeometry(index,progress,count,config){
 const length=count*config.spacing;
 const t=wrap(progress+index*config.spacing,length);
 const point=trackPoint(t,config);
 const edge=clamp((length/2-Math.abs(t))/Math.min(.45,config.spacing*.42),0,1);
 const depth=(Math.cos(point.angle)+1)/2;
 return {...point,t,opacity:edge*config.opacity,brightness:config.farBrightness+(1-config.farBrightness)*depth,
  // Keep photographs upright and legible, never expose a mirrored back face.
  rotateY:-Math.sin(point.angle)*64*config.orientation-config.cameraYaw,
 };
}
export function cameraGeometry(width,height,config){
 const scale=Math.min(width/900,height/900,1.5);
 const perspective=height/(2*Math.tan(config.cameraFov*Math.PI/360))*config.perspectiveStrength;
 // Guard against the near plane even at extreme slider combinations.
 const distance=config.cameraDistance*scale+Math.max(0,config.radius*scale-perspective*.52);
 return {scale,perspective,distance};
}
