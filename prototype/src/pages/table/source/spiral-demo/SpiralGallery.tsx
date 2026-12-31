import {BreadBackButton} from '../components/BreadBackButton';
import {EDITORS_ENABLED} from '../editorAccess';
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {useReducedMotion} from './useReducedMotion';
import {galleryData} from './galleryData';
import {DEFAULT_CONFIG,imageRatio,loadConfig,sanitizeConfig,STORAGE_KEY} from './galleryConfig';
import {cameraGeometry,galleryGeometry,trackPoint} from './helixGeometry';
import {normalizeWheel,TrackMotion} from './trackMotion';
import {GallerySettings} from './GallerySettings';
import {PhotoDetail} from './PhotoDetail';
import {lightEnvironment} from './lightEnvironment';
import {SpiralReveal,revealOpacity,revealSignature} from './spiralReveal';
import {centerTransition} from './centerTransition';
import './style.css';
const GALLERY_EDITORS_ENABLED=EDITORS_ENABLED;


export function SpiralGallery({photos=galleryData,embedded=false,centerpiece=null,centerOrigin=null,onBack}: any){
 const [config,setConfig]=useState(loadConfig),[present,setPresent]=useState(()=>!embedded&&new URLSearchParams(location.search).has('present'));
 const [detail,setDetail]=useState<any>(null),[failed,setFailed]=useState<any>([]),[retry,setRetry]=useState(0),[loaded,setLoaded]=useState(0),[fallback,setFallback]=useState(false);
 const reduced=useReducedMotion(),configRef=useRef<any>(config),reducedRef=useRef<any>(reduced);
 configRef.current=config;reducedRef.current=reduced;
 const root=useRef<any>(null),viewport=useRef<any>(null),camera=useRef<any>(null),world=useRef<any>(null),toolbar=useRef<any>(null),fps=useRef<any>(null),imageRefs=useRef<any>([]),center=useRef<any>(null);
 const controller=useRef<any>(null),schedule=useRef<any>(()=>{}),paint=useRef<any>(()=>{}),selectedRef=useRef<any>(null);
 const entrance=useRef<any>(null),replay=useRef<any>(()=>{}),ready=useRef<any>(false),previousRevealConfig=useRef<any>(revealSignature(config));
 ready.current=loaded+failed.length>=photos.length;
 selectedRef.current=detail?.photo.id||null;
 const suppressClick=useRef<any>(0);

 function updateConfig(value){setConfig(sanitizeConfig(value))}
 function presentation(value){setPresent(value);}
 function localBounds(node){
  if(!node||!root.current)return null;
  const bounds=node.getBoundingClientRect(),area=root.current.getBoundingClientRect(),scale=area.width/root.current.clientWidth||1;
  return {left:(bounds.left-area.left)/scale,top:(bounds.top-area.top)/scale,width:bounds.width/scale,height:bounds.height/scale};
 }
 function navigate(direction){
  if(fallback){viewport.current?.scrollBy({top:direction*220});return}
  const motion=controller.current;if(!motion||motion.paused)return;
  motion.stop();motion.progress+=direction*configRef.current.spacing*.3;paint.current();
 }
 function openPhoto(photo,index){
  if(Date.now()<suppressClick.current||selectedRef.current||entrance.current?.active)return;
  const motion=controller.current;motion?.freeze();
  const bounds=localBounds(imageRefs.current[index]);if(!bounds)return;
  setDetail({photo,index,sourceRect:bounds});
 }
 function closePhoto(){
  const index=detail?.index;setDetail(null);controller.current?.resume();
  requestAnimationFrame(()=>imageRefs.current[index]?.focus({preventScroll:true}));
 }
 useEffect(()=>{try{localStorage.setItem(STORAGE_KEY,JSON.stringify(config))}catch{}},[config]);
 useLayoutEffect(()=>{
  controller.current?.configure(config,reduced);
  if(entrance.current)entrance.current.reduced=reduced;
  const signature=revealSignature(config);
  if(signature!==previousRevealConfig.current){previousRevealConfig.current=signature;if(embedded)replay.current()}
  paint.current();if(config.showFps||entrance.current?.active)schedule.current();
 },[config,reduced,photos,loaded,failed.length]);
 useEffect(()=>{
  if(viewport.current)viewport.current.inert=!!detail;
  if(toolbar.current)toolbar.current.inert=!!detail;
 },[detail]);

 useLayoutEffect(()=>{
  const element=viewport.current;
  const motion=new TrackMotion(configRef.current,reducedRef.current);controller.current=motion;
  const supported=CSS.supports('transform-style','preserve-3d');
  const reveal=new SpiralReveal(embedded&&supported,reducedRef.current,centerOrigin?.04:.3);entrance.current=reveal;
  if(reveal.active)motion.freeze();
  let frame=0,lastTime=0,drag: any = null, disposed = false,dimensions={w:element.clientWidth,h:element.clientHeight};
  let fpsStart=0,fpsCount=0,centerElapsed=0;
  const centerDuration=reducedRef.current?.1:.68;
  setFallback(!supported);
  function render(){
   const cfg=configRef.current;
   const trackConfig=embedded?{...cfg,nearArcOffset:cfg.centerClearance}:cfg;
   const unfolding=reveal.sample(cfg,photos.length);
   if(embedded){
    root.current.style.setProperty('--sg-shadow-opacity',String(cfg.shadowIntensity));
    root.current.style.setProperty('--sg-shadow-softness',`${cfg.shadowSoftness}px`);
   }
   const {scale,perspective,distance}=cameraGeometry(dimensions.w,dimensions.h,cfg);
   if(centerOrigin){
    const pitch=Math.max(1,cfg.pitch*cfg.verticalSpan/600);
    unfolding.visibleSpan=Math.min(photos.length*cfg.spacing,dimensions.h/scale*(1+distance/perspective)/pitch);
   }
   element.style.perspective=`${perspective}px`;
   root.current.style.setProperty('--sg-height',`${dimensions.h}px`);
   camera.current.style.transform=`translate3d(${-cfg.cameraX*scale}px,${-cfg.cameraY*scale}px,${-distance}px) rotateX(${cfg.cameraTilt}deg) rotateY(${cfg.cameraYaw}deg) scale3d(${scale},${scale},${scale})`;
   photos.forEach((photo,index)=>{
    const node=imageRefs.current[index];if(!node)return;
    const point=galleryGeometry(index,motion.progress+unfolding.offset,photos.length,trackConfig);
    const light=embedded?lightEnvironment(point,cfg):null;
    const opacity=point.opacity*(light?.opacity??1)*revealOpacity(point,photos.length,cfg,unfolding);
    const width=cfg.imageWidth,height=width/imageRatio(cfg,photo),position=cfg.objectPositions[photo.id]||photo.objectPosition||{x:50,y:50};
    node.style.width=`${width}px`;node.style.height=`${height}px`;
    node.style.left=`${-width/2}px`;node.style.top=`${-height/2}px`;
    node.style.transform=`translate3d(${point.x}px,${point.y}px,${point.z}px) rotateY(${point.rotateY}deg)`;
    node.style.zIndex=String(1000+Math.round(point.z));
    node.style.opacity=String(opacity);node.style.filter=light?light.filter:`brightness(${point.brightness})`;
    node.style.borderRadius=`${cfg.cornerRadius}px`;
    node.style.border=cfg.border?`${cfg.borderWidth}px solid ${cfg.borderColor}`:'0px solid transparent';
    node.style.boxShadow=light?light.shadow:cfg.shadow?`0 7px 22px rgba(0,0,0,${cfg.shadowStrength})`:'none';
    node.style.pointerEvents=reveal.active||opacity<.08?'none':'auto';
    node.tabIndex=reveal.active||opacity<.08?-1:0;
    node.disabled=reveal.active;
    const img=node.querySelector('img');
    if(img){img.style.objectFit=cfg.fit;img.style.objectPosition=`${position.x}% ${position.y}%`}
   });
   if(center.current){
    const node=center.current;node.style.width=`${cfg.centerWidth}px`;node.style.height=`${cfg.centerWidth*.73}px`;
    node.style.left=`${-cfg.centerWidth/2}px`;node.style.top=`${-cfg.centerWidth*.73/2}px`;
    const progress=Math.min(1,centerElapsed/centerDuration);
    const pose=centerOrigin&&supported?centerTransition(centerOrigin,cfg,camera.current.style.transform,perspective,dimensions,progress):{x:0,y:cfg.centerY,z:0,rotate:0,scale:1};
    node.style.transform=`translate3d(${pose.x}px,${pose.y}px,${pose.z}px) rotateY(${-cfg.cameraYaw}deg) rotateX(${-cfg.cameraTilt}deg) rotateZ(${pose.rotate}deg) scale(${pose.scale})`;
    node.style.zIndex='1000';
    root.current.dataset.centerProgress=String(centerOrigin?progress:1);
   }
   root.current.dataset.progress=motion.progress.toFixed(6);
   root.current.dataset.velocity=motion.velocity.toFixed(6);
   root.current.dataset.dragging=String(!!motion.drag);
   root.current.dataset.revealProgress=unfolding.progress.toFixed(6);
   root.current.dataset.revealOffset=unfolding.offset.toFixed(6);
   root.current.dataset.entrance=unfolding.phase;
   root.current.dataset.settled=String(ready.current&&!reveal.active);
   root.current.setAttribute('aria-busy',String(reveal.active));
   toolbar.current?.querySelectorAll('.sg-navigation button').forEach(button=>{button.disabled=reveal.active});
  }
  paint.current=render;
  function tick(time){
   frame=0;if(disposed)return;
   const dt=lastTime?Math.min(.064,Math.max(0,(time-lastTime)/1000)):1/60;lastTime=time;
   centerElapsed=Math.min(centerDuration,centerElapsed+dt);
   if(reveal.active){reveal.advance(dt,configRef.current,ready.current);if(!reveal.active)motion.resume()}
   else motion.advance(dt);
   render();
   if(configRef.current.showFps){
    fpsCount++;if(!fpsStart)fpsStart=time;
    if(time-fpsStart>450){if(fps.current)fps.current.textContent=`${Math.round(fpsCount*1000/(time-fpsStart))} FPS · ${motion.progress.toFixed(2)} rad · ${motion.velocity.toFixed(2)} rad/s`;fpsStart=time;fpsCount=0}
   }
   if(reveal.active||(centerOrigin&&centerElapsed<centerDuration)||motion.velocity||configRef.current.showFps)wake();else lastTime=0;
  }
  function wake(){if(!frame&&!disposed&&!document.hidden)frame=requestAnimationFrame(tick)}
  schedule.current=wake;
  replay.current=()=>{
   if(disposed||selectedRef.current||!reveal.enabled)return;
   const id=drag?.id;drag=null;motion.freeze();motion.progress=0;reveal.restart();lastTime=0;
   if(id!==undefined&&element.hasPointerCapture(id))element.releasePointerCapture(id);
   render();wake();
  };
  const observer=new ResizeObserver(()=>{if(element.clientWidth<=0||element.clientHeight<=0)return;dimensions={w:element.clientWidth,h:element.clientHeight};render()});observer.observe(element);
  function wheel(event){
   if(reveal.active){event.preventDefault();return}
   if(motion.paused||document.hidden||element.classList.contains('sg-flat'))return;
   event.preventDefault();motion.wheel(normalizeWheel(event,dimensions.h));render();if(motion.velocity)wake();
  }
  function down(event){
   if(motion.paused||drag||event.button!==0||event.isPrimary===false||element.classList.contains('sg-flat'))return;
   drag={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
   motion.begin(performance.now());render();
  }
  function move(event){
   if(!drag||drag.id!==event.pointerId)return;
   const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<6)return;
   if(!drag.moved){drag.moved=true;element.setPointerCapture(event.pointerId)}
   const axis=configRef.current.dragAxis;
   motion.move(axis==='horizontal'?dx:axis==='vertical'?dy:dy+dx*.75,performance.now());render();
  }
  function up(event,cancelled=false){
   if(!drag||drag.id!==event.pointerId)return;
   const gesture=drag;drag=null;
   if(gesture.moved)suppressClick.current=Date.now()+300;
   motion.release(performance.now(),cancelled);
   if(element.hasPointerCapture(event.pointerId))element.releasePointerCapture(event.pointerId);
   render();if(motion.velocity)wake();
  }
  const cancel=event=>up(event,true);
  // Touch starts with implicit capture on the photo. Its loss while capture
  // transfers to the viewport is expected; only losing our own capture cancels.
  const lostCapture=event=>{if(event.target===element)cancel(event)};
  const leave=event=>{if(drag&&!drag.moved)cancel(event)};
  function stop(){
   const id=drag?.id;drag=null;motion.stop();lastTime=0;
   if(id!==undefined&&element.hasPointerCapture(id))element.releasePointerCapture(id);
   if(frame){cancelAnimationFrame(frame);frame=0}
   render();
  }
  const resume=()=>{if(reveal.active||configRef.current.showFps)wake()};
  const visibility=()=>{if(document.hidden)stop();else resume()};
  element.addEventListener('wheel',wheel,{passive:false});element.addEventListener('pointerdown',down);element.addEventListener('pointermove',move);
  element.addEventListener('pointerup',up);element.addEventListener('pointercancel',cancel);element.addEventListener('lostpointercapture',lostCapture);element.addEventListener('pointerleave',leave);
  window.addEventListener('blur',stop);window.addEventListener('focus',resume);document.addEventListener('visibilitychange',visibility);
  render();if(reveal.active||centerOrigin)wake();
  return()=>{
   disposed=true;cancelAnimationFrame(frame);observer.disconnect();motion.stop();
   element.removeEventListener('wheel',wheel);element.removeEventListener('pointerdown',down);element.removeEventListener('pointermove',move);
   element.removeEventListener('pointerup',up);element.removeEventListener('pointercancel',cancel);element.removeEventListener('lostpointercapture',lostCapture);element.removeEventListener('pointerleave',leave);
   window.removeEventListener('blur',stop);window.removeEventListener('focus',resume);document.removeEventListener('visibilitychange',visibility);
   schedule.current=()=>{};paint.current=()=>{};replay.current=()=>{};entrance.current=null;
  };
 },[photos,embedded,centerpiece,centerOrigin]);

 useEffect(()=>{
  const key=event=>{
   if(selectedRef.current||(event.target as HTMLElement | null)?.closest('.sg-settings,input,select,textarea,summary'))return;
   if(GALLERY_EDITORS_ENABLED&&event.key.toLowerCase()==='g'){event.preventDefault();presentation(!present)}
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)){
    if(viewport.current?.classList.contains('sg-flat'))return;
    event.preventDefault();navigate(event.key==='ArrowLeft'||event.key==='ArrowUp'?-1:1);
   }
  };
  window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key);
 },[present]);

 const Container=embedded?'section':'main';
 return <Container ref={root} className={`sg-demo ${embedded?'photography-gallery':''}`} data-environment={embedded?'light':'dark'} data-embedded={embedded} data-category="photography" data-reduced={!!reduced} data-detail={!!detail} aria-label={embedded?'摄影贝果螺旋画廊':'独立 3D 螺旋摄影画廊'}>
  <div ref={viewport} className={`sg-viewport ${fallback?'sg-flat':''}`} aria-label="拖动或滚动浏览摄影作品">
   <div ref={camera} className="sg-camera"><div ref={world} className="sg-world">
    {centerpiece&&<div ref={center} className="sg-centerpiece" aria-label="中央摄影贝果"><svg viewBox={centerpiece.crop.join(' ')} aria-hidden="true"><image href={centerpiece.src} width="1536" height="1536"/></svg></div>}
    {photos.map((photo,index)=><button type="button" ref={node=>imageRefs.current[index]=node} key={photo.id} className="sg-photo" data-photo={photo.id} data-error={failed.includes(photo.id)} aria-label={`查看${photo.alt}`} onClick={()=>openPhoto(photo,index)} style={{visibility:detail?.photo.id===photo.id?'hidden':undefined}}>
     <img key={`${photo.id}-${retry}`} src={`${photo.src}${retry?`?retry=${retry}`:''}`} alt={photo.alt} decoding="async" draggable={false} onLoad={()=>setLoaded(value=>value+1)} onError={()=>setFailed(value=>value.includes(photo.id)?value:[...value,photo.id])}/>
     {!failed.includes(photo.id)&&<span className="sg-watermark" aria-hidden="true">© 2026 YINGSHAN XU</span>}
     {failed.includes(photo.id)&&<span>照片暂未加载</span>}
    </button>)}
    {GALLERY_EDITORS_ENABLED&&config.showTrack&&Array.from({length:160},(_,i)=>{
     const point=trackPoint((i/159-.5)*photos.length*config.spacing,embedded?{...config,nearArcOffset:config.centerClearance}:config);
     return <span className="sg-track-dot" key={i} style={{transform:`translate3d(${point.x}px,${point.y}px,${point.z}px)`}} aria-hidden="true"/>;
    })}
   </div></div>
  </div>
  {!present&&<div ref={toolbar} className="sg-tools">
   {onBack&&<BreadBackButton className="sg-back" onClick={onBack}/>}
   {GALLERY_EDITORS_ENABLED&&<GallerySettings config={config} photos={photos} centerpiece={!!centerpiece} lightEnvironment={embedded} onReplayEntrance={embedded&&!fallback?()=>replay.current():undefined} onChange={updateConfig} onReset={()=>setConfig(sanitizeConfig(DEFAULT_CONFIG))} onPresent={()=>presentation(true)}/>}
   <div className="sg-navigation" role="group" aria-label="无需拖动的轨道控制"><button type="button" aria-label="沿轨道后退" onClick={()=>navigate(-1)}>←</button><button type="button" aria-label="沿轨道前进" onClick={()=>navigate(1)}>→</button></div>
   {GALLERY_EDITORS_ENABLED&&config.showFps&&<output ref={fps} className="sg-fps" aria-label="渲染帧率">静止 · 0 rad/s</output>}
  </div>}
  {!loaded&&!failed.length&&<p className="sg-status" role="status">正在加载摄影作品…</p>}
  {failed.length>0&&<div className="sg-status" role="status">{failed.length} 张照片加载失败 <button type="button" onClick={()=>{setFailed([]);setLoaded(0);setRetry(value=>value+1)}}>重试</button></div>}
  {fallback&&<p className="sg-status">浏览器不支持 CSS 3D，已改为基础图片列表。</p>}
  {detail&&<PhotoDetail key={detail.photo.id} {...detail} containerRef={root} config={config} getReturnRect={()=>localBounds(imageRefs.current[detail.index])} onClosed={closePhoto}/>}
 </Container>;
}
