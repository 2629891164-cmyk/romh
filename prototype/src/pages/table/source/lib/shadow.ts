const clamp=(v,min,max,fallback)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):fallback;
export function defaultShadow(object){
  const enabled=object.type==='image'&&object.category!=='decoration';
  return {enabled,x:3,y:7,blur:9,opacity:.2,color:'#493d32',...(object.id==='placemat'?{x:1,y:3,blur:4,opacity:.14}:{})};
}
export function normalizeShadow(value,object){
  const base=defaultShadow(object),s=value&&typeof value==='object'?value:{};
  return {enabled:typeof s.enabled==='boolean'?s.enabled:base.enabled,x:clamp(s.x,-80,80,base.x),y:clamp(s.y,-80,80,base.y),blur:clamp(s.blur,0,60,base.blur),opacity:clamp(s.opacity,0,1,base.opacity),color:/^#[0-9a-f]{6}$/i.test(s.color)?s.color:base.color};
}
export function shadowStyle(object){
  const s=normalizeShadow(object.shadow,object);
  if(!s.enabled||object.id==='basket')return {filter:'none'};
  const rgb=[1,3,5].map(i=>parseInt(s.color.slice(i,i+2),16)).join(',');
  return {filter:`drop-shadow(${s.x}px ${s.y}px ${s.blur}px rgba(${rgb},${s.opacity}))`};
}
export const SHADOW_PRESETS={
  '贴桌':{enabled:true,x:1,y:3,blur:4,opacity:.18,color:'#493d32'},
  '柔和':{enabled:true,x:3,y:7,blur:9,opacity:.2,color:'#493d32'},
  '悬浮':{enabled:true,x:5,y:15,blur:16,opacity:.24,color:'#493d32'},
};

export function copyImageShadows(doc,sourceId){
  const source=doc.objects.find(o=>o.id===sourceId&&o.type==='image');
  if(!source)return doc;
  const shadow=normalizeShadow(source.shadow,source);
  return {...doc,objects:doc.objects.map(o=>o.type==='image'&&o.category!=='decoration'?{...o,shadow:{...shadow}}:o)};
}
export function syncCatShadowOnce(doc){
  if(doc.photoShadowSyncVersion===1)return doc;
  const synced=copyImageShadows(doc,'cat');
  return synced===doc?doc:{...synced,photoShadowSyncVersion:1};
}

// Approximate the wicker base's footprint, not the handle or bread silhouette.
export function basketContactStyle(object){
  const s=normalizeShadow(object.shadow,object),ratio=326/210;
  const width=Math.min(object.w,object.h*ratio),height=width/ratio;
  return {left:(object.w-width)/2+width*.18+s.x,top:(object.h-height)/2+height*.81+s.y,width:width*.65,height:height*.11,backgroundColor:s.color,opacity:s.enabled?s.opacity:0,filter:`blur(${s.blur}px)`,transform:'rotate(-13deg)'};
}
