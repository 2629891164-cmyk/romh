import {clamp} from './trackMotion';

// Appearance only: the shared 3D path, perspective and motion are untouched.
export function lightEnvironment(point,config){
 const yaw=config.cameraYaw*Math.PI/180,tilt=config.cameraTilt*Math.PI/180;
 const cameraZ=Math.cos(tilt)*(-Math.sin(yaw)*point.x+Math.cos(yaw)*point.z)+Math.sin(tilt)*point.y;
 const near=clamp((cameraZ/Math.max(1,config.radius)+1)/2,0,1);
 const fade=(1-near)*config.depthFade;
 const opacity=1+(config.farOpacity-1)*fade;
 const contrast=1+(config.farContrast-1)*fade;
 const saturation=1+(config.farSaturation-1)*fade;
 const shadowAlpha=config.shadowIntensity*(1-.85*fade);
 const offset=Math.max(1,config.shadowSoftness*.18);
 return {
  fade,opacity,contrast,saturation,
  filter:`contrast(${contrast}) saturate(${saturation})`,
  shadow:shadowAlpha>0?`0 ${offset}px ${config.shadowSoftness}px rgba(95,75,65,${shadowAlpha})`:'none',
 };
}
