import {sceneViewport,watchScene} from '../lib/sceneViewport';
import React,{useEffect,useRef,useState,useLayoutEffect} from 'react';
import {motion} from 'framer-motion';
import {bagelCategories as categories} from './categories';
import layout from '../data/layout.json';
import {BagelGallery} from './BagelGallery';
import {BreadIcon} from '../components/ToastCases';
import './style.css';

export function BagelExperience({stageRef,onDismiss,onDepthChange,reduced}){
 const root=useRef<any>(null),buttons=useRef<any>([]),closeRef=useRef<any>(null),phaseRef=useRef<any>('loading'),selectedRef=useRef<any>(null),[phase,setPhase]=useState('loading'),[selected,setSelected]=useState<any>(null),[hovered,setHovered]=useState<any>(null),[attraction,setAttraction]=useState({x:0,y:0}),[viewport,setViewport]=useState(()=>sceneViewport(stageRef)),[failed,setFailed]=useState(false);
 const homeOrigin=()=>{const r=stageRef.current.getBoundingClientRect(),b=(layout.objects as any[]).find((o:any)=>o.id==='basket')!,s=r.width/1600;return {x:(b.x+b.w*.5)*s,y:(b.y+b.h*.52)*s}};
 const [origin]=useState(()=>{const source=document.querySelector('[data-object="basket"]')?.getBoundingClientRect(),r=source||stageRef.current.getBoundingClientRect();const area=sceneViewport(stageRef);return {x:r.left-area.left+r.width*.50,y:r.top-area.top+r.height*.52}});
 const mode=v=>{phaseRef.current=v;setPhase(v)};
 const depth=phase!=='closing',mobile=viewport.w<650;
 const width=Math.min(mobile?180:270,viewport.w*(mobile?.43:.23),viewport.h*.31),height=width*.73;
 const coordinates=mobile?[[.27,.26],[.73,.40],[.29,.61],[.72,.77]]:[[.28,.38],[.57,.25],[.43,.73],[.75,.62]];
 const transition={duration:reduced?.10:.68,ease: [.4, 0, .2, 1] as const};
 useEffect(()=>{let cancelled=false;Promise.all(categories.map(c=>new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=reject;image.src=c.src}))).then(()=>{if(!cancelled&&phaseRef.current==='loading')mode('opening')}).catch(()=>{if(!cancelled)setFailed(true)});return()=>{cancelled=true}},[]);
 useEffect(()=>{onDepthChange(depth);return()=>onDepthChange(false)},[depth,onDepthChange]);
 useEffect(()=>{const old=document.body.style.overflow;document.body.style.overflow='hidden';const resize=()=>setViewport(sceneViewport(stageRef));window.addEventListener('resize',resize);const stop=watchScene(stageRef,resize);return()=>{stop();document.body.style.overflow=old;window.removeEventListener('resize',resize)}},[]);
 function close(){if(phaseRef.current==='closing')return;if(phaseRef.current==='loading'){onDismiss();return}mode('closing');setHovered(null)}
 function back(){if(selectedRef.current===null||phaseRef.current==='closing')return;mode('returning');setHovered(null)}
 function pick(i){if(phaseRef.current!=='floating')return;selectedRef.current=i;setSelected(i);setHovered(null);mode('centering')}
 function completed(i){if(i!==(selectedRef.current??0))return;const current=phaseRef.current;if(current==='opening'){mode('floating');requestAnimationFrame(()=>closeRef.current?.focus({preventScroll:true}))}else if(current==='centering')mode('docking');else if(current==='docking')mode('gallery');else if(current==='returning'){const old=selectedRef.current;selectedRef.current=null;setSelected(null);mode('floating');requestAnimationFrame(()=>(buttons.current[old] as any)?.focus({preventScroll:true}))}else if(current==='closing')onDismiss()}
 useEffect(()=>{const key=e=>{if(e.key==='Escape'){e.preventDefault();if(selectedRef.current!==null&&phaseRef.current!=='returning')back();else close()}if(e.key==='Tab'){const nodes=[...root.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,a[href],video[controls],[tabindex="0"]')].filter((node:any)=>node.getClientRects().length&&getComputedStyle(e).visibility!=='hidden');e.preventDefault();if(nodes.length){const index=nodes.indexOf((document.activeElement as HTMLElement | null));nodes[(index+(e.shiftKey?-1:1)+nodes.length)%nodes.length].focus({preventScroll:true})}}};window.addEventListener('keydown',key);closeRef.current?.focus({preventScroll:true});return()=>window.removeEventListener('keydown',key)},[]);
 function target(i){const c=categories[i];if(phase==='loading'||phase==='closing'){const point=phase==='closing'?homeOrigin():origin;return {x:point.x-width*.28,y:point.y-height*.28,scale:.56,rotate:c.rotate*.4,opacity:0}};if(selected!==null&&!['returning','floating'].includes(phase)){if(i!==selected)return {x:viewport.w*coordinates[i][0]-width/2+(i%2?90:-90),y:viewport.h*coordinates[i][1]-height/2,scale:.85,rotate:c.rotate,opacity:0};if(phase==='centering')return {x:viewport.w/2-width*.75,y:viewport.h*.45-height*.75,scale:1.5,rotate:0,opacity:1};return {x:viewport.w-width*.34-25,y:Math.min(85,viewport.h*.20),scale:.34,rotate:0,opacity:1}}
 return {x:viewport.w*coordinates[i][0]-width/2,y:viewport.h*coordinates[i][1]-height/2,scale:1,rotate:c.rotate,opacity:1}}
 return <section ref={root} className="bagel-experience" role="dialog" aria-modal="true" aria-label="内容创作贝果" data-bagel-phase={phase}>
  <motion.div className="bagel-depth" aria-hidden="true" initial={{ backdropFilter:'blur(0px)',WebkitBackdropFilter:'blur(0px)',backgroundColor:'rgba(255,250,245,0)' } as any} animate={{backdropFilter:`blur(${depth?8:0}px)`,WebkitBackdropFilter:`blur(${depth?8:0}px)`,backgroundColor:`rgba(255,250,245,${depth?.25:0})`} as any} transition={transition}/>
  {failed&&<p className="bagel-loading" role="alert">贝果素材未能加载，请关闭后重试。</p>}
  {phase==='loading'&&!failed&&<p className="bagel-loading" role="status">正在准备上桌……</p>}
  {categories.map((c,i)=><motion.button key={c.id} ref={el=>buttons.current[i]=el} type="button" data-bagel={c.id} className="floating-bagel" aria-label={`查看${c.name}作品`} disabled={phase!=='floating'} initial={{x:origin.x-width*.28,y:origin.y-height*.28,scale:.56,rotate:c.rotate*.4,opacity:0}} animate={target(i)} transition={{...transition,delay:phase==='opening'&&!reduced?i*.045:0}} onAnimationComplete={()=>completed(i)} onClick={()=>pick(i)} onPointerEnter={e=>{if(e.pointerType!=='touch'){setHovered(i);setAttraction({x:0,y:0})}}} onPointerMove={e=>{if(e.pointerType==='touch'||phase!=='floating')return;const r=e.currentTarget.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2,d=Math.hypot(dx,dy)||1;setAttraction({x:dx/d*Math.min(7,d*.08),y:dy/d*Math.min(7,d*.08)})}} onPointerLeave={()=>setHovered(null)} onFocus={()=>{setHovered(i);setAttraction({x:0,y:0})}} onBlur={()=>setHovered(null)} style={{width,height,transformOrigin:'0 0','--float-height':`${c.amplitude}px`,'--float-duration':`${c.duration}s`,'--float-delay':`${c.delay}s`}}>
   <div className="bagel-idle" data-paused={hovered===i||phase!=='floating'||reduced}>
    <motion.div className="bagel-attraction" initial={false} animate={{x:hovered===i?attraction.x:0,y:hovered===i?attraction.y:0,scale:hovered===i?1.1:1}} transition={{duration:reduced?.05:.3,ease: [.2, .8, .2, 1] as const}}>
     <svg viewBox={c.crop.join(' ')} className="bagel-photo" aria-hidden="true"><image href={c.src} width="1536" height="1536"/></svg>
    </motion.div>
   </div>
  </motion.button>)}
  {phase==='gallery'&&selected!==null&&<BagelGallery key={categories[selected].id} category={categories[selected]} onBack={back} reduced={reduced}/>}
  <button ref={closeRef} type="button" className="bagel-close" aria-label="关闭贝果并返回餐桌" onClick={close} disabled={phase==='closing'}><BreadIcon type="close"/></button>
 </section>;
}
