export const STORAGE_KEY='photography-spiral-independent-v1';
export const CONFIG_REVISION='approved-2026-11-21';
export const DEFAULT_CONFIG: any = Object.freeze({
  "imageWidth": 200,
  "aspect": "1:1",
  "cornerRadius": 8,
  "spacing": 0.52,
  "fit": "cover",
  "opacity": 1,
  "border": false,
  "borderColor": "#ffffff",
  "borderWidth": 0,
  "shadow": false,
  "shadowStrength": 0.18,
  "farBrightness": 0.35,
  "shadowIntensity": 0.065,
  "shadowSoftness": 18,
  "farOpacity": 0.58,
  "farContrast": 0.78,
  "farSaturation": 0.72,
  "depthFade": 0.9,
  "revealDuration": 2.2,
  "revealStagger": 0.045,
  "revealSpeed": 1,
  "revealEasing": "easeOutSine",
  "revealDirection": "down",
  "revealOvershoot": 0.08,
  "radius": 340,
  "pitch": 96,
  "verticalSpan": 770,
  "phase": 0.12,
  "orientation": 0.8,
  "centerWidth": 248,
  "centerY": -48,
  "centerClearance": 122,
  "cameraFov": 52,
  "cameraDistance": 120,
  "cameraYaw": -8,
  "cameraTilt": -3,
  "cameraX": -50,
  "cameraY": 0,
  "perspectiveStrength": 1.04,
  "dragSensitivity": 0.006,
  "wheelSensitivity": 0.007,
  "momentum": 0.95,
  "friction": 2.9,
  "maxVelocity": 5,
  "stopThreshold": 0.012,
  "reverse": false,
  "dragAxis": "both",
  "trackDirection": 1,
  "showTrack": false,
  "showFps": false,
  "closeOnBackdrop": true,
  "objectPositions": {}
});
export const RANGES={
 imageWidth:[100,360,2],cornerRadius:[0,40,1],spacing:[.45,1.3,.01],opacity:[.2,1,.01],
 borderWidth:[0,6,.25],shadowStrength:[0,.6,.01],farBrightness:[.2,1,.01],
 shadowIntensity:[0,.2,.005],shadowSoftness:[4,48,1],farOpacity:[.25,1,.01],farContrast:[.5,1,.01],farSaturation:[.2,1,.01],depthFade:[0,1,.01],
 revealDuration:[1.2,5,.1],revealStagger:[0,.12,.005],revealSpeed:[.4,2,.05],revealOvershoot:[0,.18,.005],
 radius:[110,340,2],pitch:[25,100,1],verticalSpan:[320,850,10],phase:[-3.14,3.14,.01],orientation:[0,1,.01],
 centerWidth:[100,380,2],centerY:[-180,180,2],centerClearance:[0,340,2],
 cameraFov:[32,75,1],cameraDistance:[0,500,5],cameraYaw:[-35,35,1],cameraTilt:[-20,20,1],cameraX:[-250,250,5],cameraY:[-200,200,5],perspectiveStrength:[.65,1.5,.01],
 dragSensitivity:[.001,.016,.0005],wheelSensitivity:[.001,.02,.0005],momentum:[0,1.5,.05],friction:[.8,9,.1],maxVelocity:[.5,10,.1],stopThreshold:[.003,.1,.001],
};
export function sanitizeConfig(input: any = {}){
 const value={...DEFAULT_CONFIG};
 for(const [key,range] of Object.entries(RANGES)){
  if(Number.isFinite(Number(input[key])))value[key]=Math.max(range[0],Math.min(range[1],Number(input[key])));
 }
 for(const key of ['border','shadow','reverse','showTrack','showFps','closeOnBackdrop'])if(typeof input[key]==='boolean')value[key]=input[key];
 if(['3:4','2:3','1:1','4:3','original'].includes(input.aspect))value.aspect=input.aspect;
 if(['cover','contain'].includes(input.fit))value.fit=input.fit;
 if(['both','vertical','horizontal'].includes(input.dragAxis))value.dragAxis=input.dragAxis;
 if(['easeOutSine','easeOutCubic','linear'].includes(input.revealEasing))value.revealEasing=input.revealEasing;
 if(['down','up'].includes(input.revealDirection))value.revealDirection=input.revealDirection;
 if(/^#[0-9a-f]{6}$/i.test(input.borderColor||''))value.borderColor=input.borderColor;
 if(input.trackDirection===-1)value.trackDirection=-1;
 if(input.objectPositions&&typeof input.objectPositions==='object'){
  value.objectPositions={};
  for(const [id,position] of Object.entries(input.objectPositions) as [string, any][]){
   if(position&&Number.isFinite(position.x)&&Number.isFinite(position.y))value.objectPositions[id]={x:Math.max(0,Math.min(100,position.x)),y:Math.max(0,Math.min(100,position.y))};
  }
 }
 return value;
}
export function loadConfig(){
 try{
  // Apply the owner's approved preset once, including in browsers with an older saved preset.
  if(localStorage.getItem(STORAGE_KEY+'-revision')!==CONFIG_REVISION){
   const config=sanitizeConfig();localStorage.setItem(STORAGE_KEY,JSON.stringify(config));localStorage.setItem(STORAGE_KEY+'-revision',CONFIG_REVISION);return config;
  }
  return sanitizeConfig(JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}'));
 }catch{return sanitizeConfig()}
}
export function imageRatio(config,photo){if(config.aspect==='original')return photo.aspectRatio||.75;const [w,h]=config.aspect.split(':').map(Number);return w/h}
