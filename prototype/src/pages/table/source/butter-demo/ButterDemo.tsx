import {svgPaint} from '../svgPaint';
import {sceneViewport,watchScene} from '../lib/sceneViewport';
import React,{useId,useRef,useState,useEffect,useLayoutEffect} from 'react';
import {motion} from 'framer-motion';
import layout from '../data/layout.json';
import {SceneObject} from '../components/SceneObject';
import {HomeToaster} from '../components/HomeToaster';
import {useReducedMotion} from '../hooks/useToasting';
import {BreadIcon} from '../components/ToastCases';
import {ButterCanvasSurface} from './ButterCanvasSurface';
import {shadowStyle} from '../lib/shadow';
const butter={...(layout.objects as any[]).find(o=>o.id==='butter'),src:'https://toastfolio.pages.dev/assets/butter-demo/butter-hd.webp'},knife={...(layout.objects as any[]).find(o=>o.id==='knife'),src:'https://toastfolio.pages.dev/assets/butter-demo/knife-hd.webp'},toaster=(layout.objects as any[]).find(o=>o.id==='toaster');
const bounds={x:Math.min(butter.x,knife.x),y:Math.min(butter.y,knife.y),w:Math.max(butter.x+butter.w,knife.x+knife.w)-Math.min(butter.x,knife.x),h:Math.max(butter.y+butter.h,knife.y+knife.h)-Math.min(butter.y,knife.y)};
const spread={x:0,y:0,w:180,h:120,src:'https://toastfolio.pages.dev/assets/butter-demo/butter-spread.webp'};
const knifeShape='M 132 0 Q 142 -3 153 9 L 210 66 Q 214 75 209 82 L 304 157 Q 313 172 299 181 Q 291 188 280 176 L 194 96 Q 189 87 178 84 Q 161 83 150 70 Q 139 57 136 43 L 130 13 Q 129 5 132 0 Z';
export function ButterDemo({embedded=false,homeStageRef,onDismiss,onDepthChange}: any){
 const windowRef=useRef<any>(null),leverRef=useRef<any>(null),groupRef=useRef<any>(null),plateRef=useRef<any>(null),knifeRef=useRef<any>(null),closeRef=useRef<any>(null),focusFrom=useRef<any>('butter'),restoreFocus=useRef<any>(false),phaseRef=useRef<any>('closed'),id=useId().replace(/:/g,''),reduced=useReducedMotion();
 const surfaceRef=useRef<any>(null),[revealed,setRevealed]=useState(false),[coverage,setCoverage]=useState(0);
 const resetSurface=()=>{surfaceRef.current?.reset();setRevealed(false);setCoverage(0)};
 const [held,setHeld]=useState(false),[knifePose,setKnifePose]=useState({x:0,y:0,rotate:0}),tool=useRef<any>({held:false,pressing:false,pickup:null}),knifeMotion=useRef<any>(null);
 const [scale,setScale]=useState(1),[phase,setPhase]=useState('closed'),[pose,setPose]=useState(()=>resting());
 function resting(){if(embedded&&homeStageRef?.current){const r=homeStageRef.current.getBoundingClientRect(),s=r.width/1600;return {x:bounds.x*s,y:bounds.y*s,scale:s,rotate:0}}const s=Math.min(innerWidth/1600,innerHeight/900,1);return {x:(innerWidth-1600*s)/2+bounds.x*s,y:(innerHeight-900*s)/2+bounds.y*s,scale:s,rotate:0}}
 function centered(){const area=sceneViewport(embedded?homeStageRef:null),s=Math.min(700/bounds.w,area.w*.84/bounds.w,area.h*.74/bounds.h);return {x:area.w/2-s*bounds.w/2,y:area.h/2-s*bounds.h/2,scale:s,rotate:0}}
 const mode=p=>{phaseRef.current=p;setPhase(p)};
 const active=phase!=='closed',expanded=['opening','open'].includes(phase),transition={duration:reduced?.12:.7,ease: [.4, 0, .2, 1] as const};
 function open(from){if(phaseRef.current!=='closed')return;resetSurface();focusFrom.current=from;mode('opening');setPose(centered())}
 function putKnife(){surfaceRef.current?.end();tool.current={held:false,pressing:false,pickup:null};setHeld(false);setKnifePose({x:0,y:0,rotate:0})}
 function close(){resetSurface();putKnife();if(['closed','closing'].includes(phaseRef.current))return;mode('closing');setPose(resting())}
 function completed(){if(phaseRef.current==='opening'){mode('open');requestAnimationFrame(()=>closeRef.current?.focus({preventScroll:true}))}else if(phaseRef.current==='closing'){restoreFocus.current=true;mode('closed');if(embedded)onDismiss?.()}}
 useLayoutEffect(()=>{if(!embedded&&phase==='closed'&&restoreFocus.current){restoreFocus.current=false;(focusFrom.current==='knife'?knifeRef:plateRef).current?.focus({preventScroll:true})}},[phase]);
 useLayoutEffect(()=>{const observer=new ResizeObserver(([entry])=>setScale(Math.min(entry.contentRect.width/1600,entry.contentRect.height/900,1)));if(windowRef.current)observer.observe(windowRef.current);return()=>observer.disconnect()},[]);
 useEffect(()=>{const resize=()=>{putKnife();setPose(['opening','open'].includes(phaseRef.current)?centered():resting())};window.addEventListener('resize',resize);const stop=watchScene(embedded?homeStageRef:null,resize);return()=>{stop();window.removeEventListener('resize',resize)}},[]);
 useEffect(()=>{if(!active)return;const original=document.body.style.overflow;document.body.style.overflow='hidden';const key=e=>{if(e.key==='Escape'){e.preventDefault();if(tool.current.held)putKnife();else close()}else if(e.key==='Tab'){e.preventDefault();const buttons=[knifeRef.current,...document.querySelectorAll('.butter-image-link[tabindex="0"]'),closeRef.current].filter(n=>n&&!n.disabled);const i=buttons.indexOf((document.activeElement as HTMLElement | null));buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus({preventScroll:true})}};window.addEventListener('keydown',key);return()=>{document.body.style.overflow=original;window.removeEventListener('keydown',key)}},[active]);
 function followKnife(e){
  if(!tool.current.held||!groupRef.current)return;
  const matrix=new DOMMatrix(getComputedStyle(groupRef.current).transform).inverse(),area=sceneViewport(embedded?homeStageRef:null),point=new DOMPoint(e.clientX-area.left,e.clientY-area.top).matrixTransform(matrix);
  if(e.buttons===1||tool.current.pressing){const a=-9*Math.PI/180,dx=knife.w*(.53-.75),dy=knife.h*(.26-.63),blade={x:point.x+dx*Math.cos(a)-dy*Math.sin(a),y:point.y+dx*Math.sin(a)+dy*Math.cos(a)};scratch(blade);if(!tool.current.held)return}
  setKnifePose({x:point.x-(knife.x-bounds.x)-knife.w*.75,y:point.y-(knife.y-bounds.y)-knife.h*.63,rotate:-9});
 }
 function scratch(blade){if(phaseRef.current!=='open')return;surfaceRef.current?.stroke((blade.x-spread.x)*1536/spread.w,(blade.y-spread.y)*1024/spread.h)}
 function pickKnife(e){if(phaseRef.current!=='open'||tool.current.held)return;if(e.button!==0)return;e.preventDefault();tool.current={held:true,pressing:false,pickup:{x:e.clientX,y:e.clientY,type:e.pointerType}};setHeld(true);followKnife(e);knifeRef.current?.focus({preventScroll:true})}
 useEffect(()=>{
  const move=e=>followKnife(e),down=e=>{if(!tool.current.held||(e.target as HTMLElement | null)?.closest?.('.butter-close'))return;if(!tool.current.pickup)tool.current.pressing=true;followKnife(e)},up=e=>{const t=tool.current;if(!t.held)return;const moved=t.pickup&&Math.hypot(e.clientX-t.pickup.x,e.clientY-t.pickup.y)>6;if(t.pressing||moved||t.pickup?.type==='touch')putKnife();else t.pickup=null};
  const cancel=()=>putKnife();window.addEventListener('pointermove',move);window.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);window.addEventListener('blur',cancel);return()=>{window.removeEventListener('pointermove',move);window.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',cancel)}
 },[]);
 useLayoutEffect(()=>{if(!embedded)return;const frame=requestAnimationFrame(()=>open('butter'));return()=>cancelAnimationFrame(frame)},[]);
 useEffect(()=>{if(embedded)onDepthChange?.(expanded);return()=>{if(embedded)onDepthChange?.(false)}},[embedded,expanded,onDepthChange]);
 const Root=embedded?'div':'main';
 return <Root className={embedded?'butter-demo butter-home':'butter-demo'} data-butter-phase={phase} data-butter-version="canvas" data-knife-held={held} data-reveal={revealed} data-coverage={Math.round(coverage*100)}>
  {!embedded&&<h1 className="sr-only">黄油整体放大与返回交互验证</h1>}
  {!embedded&&<motion.div className="butter-scenery" {...({ inert: "" } as any)} animate={{scale:expanded&&!reduced?.98:1}} transition={transition}><div className="scene-window" ref={windowRef}><div className="scene-frame" style={{width:1600*scale,height:900*scale}}><div className="breakfast-stage" style={{width:1600,height:900,transform:`scale(${scale})`,background:layout.background}}>
   {(layout.objects as any[]).filter(o=>!['butter','knife','toaster'].includes(o.id)).map(o=><div className="scene-object-boundary" style={{zIndex:o.z}} key={o.id}><SceneObject object={o} onOpen={()=>{}}/></div>)}<HomeToaster object={toaster} leverRef={leverRef} allowHover={false}/>
  </div></div></div></motion.div>}
  {active&&<motion.div className="butter-depth" aria-hidden="true" data-testid="butter-depth" initial={{ backdropFilter:'blur(0px)',WebkitBackdropFilter:'blur(0px)',backgroundColor:'rgba(255,250,245,0)' } as any} animate={{backdropFilter:`blur(${expanded?8:0}px)`,WebkitBackdropFilter:`blur(${expanded?8:0}px)`,backgroundColor:`rgba(255,250,245,${expanded?.25:0})`} as any} transition={transition}/>}
  <motion.div ref={groupRef} className="butter-carrier" data-testid="butter-carrier" role={active?'dialog':undefined} aria-modal={active?true:undefined} aria-label={active?'黄油与黄油刀':undefined} initial={false} animate={pose} transition={transition} onAnimationComplete={completed} style={{width:bounds.w,height:bounds.h}}>
   <motion.button ref={plateRef} type="button" className="butter-object butter-plate" data-object="butter" aria-label="放大黄油与碟" disabled={active} onClick={()=>open('butter')} initial={false} animate={{left:expanded?spread.x:butter.x-bounds.x,top:expanded?spread.y:butter.y-bounds.y,width:expanded?spread.w:butter.w,height:expanded?spread.h:butter.h}} transition={transition}><motion.img src={butter.src} alt="黄油与碟" draggable={false} style={shadowStyle(butter)} initial={false} animate={{opacity:expanded?0:1}} transition={transition}/><motion.img className="butter-spread-photo" style={shadowStyle(knife)} src={spread.src} alt="展开后的涂抹黄油" draggable={false} initial={false} animate={{opacity:expanded?1:0}} transition={transition}/></motion.button>
   <div className="butter-surface-position" style={{left:spread.x,top:spread.y,width:spread.w,height:spread.h}}><ButterCanvasSurface ref={surfaceRef} active={expanded} reduced={reduced} onProgress={setCoverage} onComplete={()=>{setRevealed(true);putKnife();setKnifePose({x:38,y:28,rotate:7})}}/></div>
   <motion.div ref={knifeMotion} className={`butter-knife-motion ${held?'held':''}`} initial={false} animate={knifePose} transition={{duration:held?0:reduced?.05:.32,ease: [.22, .68, .23, 1] as const}} style={{position:'absolute',left:knife.x-bounds.x,top:knife.y-bounds.y,width:knife.w,height:knife.h,transformOrigin:'75% 63%',zIndex:held?4:2}}>
   <button ref={knifeRef} type="button" className="butter-object butter-knife" data-object="knife" aria-label={phase==='open'?'拿起黄油刀':'放大黄油刀'} aria-pressed={held} disabled={active&&phase!=='open'} onPointerDown={pickKnife} onClick={e=>{if(phase==='closed')open('knife');else if(e.detail===0){if(tool.current.held)putKnife();else{tool.current={held:true,pressing:false,pickup:null};setHeld(true);setKnifePose({x:-20,y:-24,rotate:-9})}}}} onKeyDown={e=>{if(!tool.current.held)return;const moves={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,-8],ArrowDown:[0,8]};if(moves[e.key]){e.preventDefault();const [x,y]=moves[e.key];setKnifePose(p=>({...p,x:p.x+x,y:p.y+y}))}}} style={{left:0,top:0,width:knife.w,height:knife.h,transform:`rotate(${knife.rotation}deg)`}}><svg viewBox="0 0 306 184" aria-hidden="true" style={shadowStyle(knife)}><defs><clipPath id={id+'knife'}><path d={knifeShape}/></clipPath></defs><image href={knife.src} width="306" height="184" style={{pointerEvents:active&&phase!=='open'?'none':'visiblePainted'}} clipPath={svgPaint(`${id}knife`)}/></svg></button>
   </motion.div>
  </motion.div>
  {active&&<motion.button className="butter-close" type="button" ref={closeRef} aria-label="关闭黄油并返回餐桌" onClick={close} disabled={phase==='closing'} initial={{opacity:0,scale:.9}} animate={{opacity:phase==='open'?1:0,scale:phase==='open'?1:.9}} transition={{duration:reduced?.05:.25}} whileTap={reduced?undefined:{scale:.88}}><BreadIcon type="close"/></motion.button>}
  {!embedded&&<p className="butter-demo-label">BUTTER · 凹刻图片揭示验证</p>}<p hidden={embedded} className="butter-hint" role="status">{phase==='closed'?'点击黄油或黄油刀':phase==='open'?(revealed?'发现了！账号与链接待填写。':held?'按住鼠标，用刀面抹开黄油。松手放下。':'拿起黄油刀，抹开看看。'):phase==='closing'?'正在返回餐桌……':'黄油正在靠近……'}</p>
 </Root>;
}
