import {EDITORS_ENABLED} from '../editorAccess';
import {sceneViewport,watchScene} from '../lib/sceneViewport';
import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {motion,useScroll,useMotionValue,useTransform,useMotionValueEvent,animate} from 'framer-motion';
import layout from '../data/layout.json';
import {SceneObject} from '../components/SceneObject';
import {HomeToaster} from '../components/HomeToaster';
import {useReducedMotion} from '../hooks/useToasting';
import {ReceiptStylePanel,useReceiptTypography} from './ReceiptStylePanel';
import {ReceiptContent} from './ReceiptContent';
import {curlEdge,sheetEdge} from './paperEdges';
import {PaperTexture} from './PaperTexture';
import {receiptScrollPose} from './scrollGeometry';
import {receiptConfig as c,clamp} from './config';
const receipt: any=(layout.objects as any[]).find((o:any)=>o.id==='receipt'),toaster: any=(layout.objects as any[]).find((o:any)=>o.id==='toaster');
const easing = [0.4, 0, 0.2, 1] as const;
export function ReceiptDemo({embedded=false,homeStageRef,onDismiss,onDepthChange}: any){
 const stage=useRef<any>(null),windowRef=useRef<any>(null),paper=useRef<any>(null),scrollRef=useRef<any>(null),lever=useRef<any>(null),closeRef=useRef<any>(null),jobs=useRef<any>([]),stateRef=useRef<any>('closed'),measurement=useRef<any>(null),metricsRef=useRef<any>(null),epoch=useRef<any>(0);
 const [state,setState]=useState('closed'),[scale,setScale]=useState(1),[metrics,setMetrics]=useState(()=>sceneViewport(embedded?homeStageRef:null)),[pose,setPose]=useState(()=>embedded?original():{x:0,y:0,scaleX:0,scaleY:0,rotate:receipt.rotation}),[percent,setPercent]=useState(0),reduced=useReducedMotion();
 const typography=useReceiptTypography(),[editing,setEditing]=useState(false),[fullHeight,setFullHeight]=useState(c.full);
 const progress=useMotionValue(0),camera=useMotionValue(0),height=useTransform(progress,v=>c.collapsed+(fullHeight-c.collapsed)*v),curlHeight=useTransform(progress,[0,1],[c.curl,0]),curlAngle=useTransform(progress,[0,1],[48,0]),curlShadow=useTransform(progress,[0,1],['0 10px 13px rgba(61,48,36,.22)','0 0px 0px rgba(61,48,36,0)']);
 const curlVisible=useTransform(progress,v=>v>=.999?'hidden':'visible');
 const {scrollY}=useScroll({container:scrollRef});
 const displayWidth=Math.min(340,metrics.w*.78,embedded?metrics.h*.68*c.width/c.collapsed:Infinity),displayScale=displayWidth/c.width,openTop=Math.max(embedded?16:60,(metrics.h-c.collapsed*displayScale)/2),unfoldDistance=Math.min(800,metrics.h*.9),visibleBottom=metrics.h-(embedded?20:metrics.w<600?110:65);
 metricsRef.current={sceneWidth:metrics.w,displayScale,openTop,unfoldDistance,fullHeight,visibleBottom};
 const active=state!=='closed',depth=active&&state!=='returning';
 const mode=value=>{stateRef.current=value;setState(value)};
 function original(){if(embedded&&homeStageRef?.current){const r=homeStageRef.current.getBoundingClientRect(),s=r.width/1600,a=receipt.rotation*Math.PI/180,w=receipt.w*s,h=receipt.h*s,cx=(receipt.x+receipt.w/2)*s,cy=(receipt.y+receipt.h/2)*s;return {x:cx-Math.cos(a)*w/2+Math.sin(a)*h/2,y:cy-Math.sin(a)*w/2-Math.cos(a)*h/2,scaleX:w/c.width,scaleY:h/c.collapsed,rotate:receipt.rotation}}const s=Math.min(innerWidth/1600,innerHeight/900,1),a=receipt.rotation*Math.PI/180,w=receipt.w*s,h=receipt.h*s,cx=(innerWidth-1600*s)/2+(receipt.x+receipt.w/2)*s,cy=(innerHeight-900*s)/2+(receipt.y+receipt.h/2)*s;return {x:cx-Math.cos(a)*w/2+Math.sin(a)*h/2,y:cy-Math.sin(a)*w/2-Math.cos(a)*h/2,scaleX:w/c.width,scaleY:h/c.collapsed,rotate:receipt.rotation}}

 function enlarged(){const m=metricsRef.current;return {x:(m.sceneWidth-c.width*m.displayScale)/2,y:m.openTop,scaleX:m.displayScale,scaleY:m.displayScale,rotate:0}}
 function cancelJobs(){jobs.current.forEach(job=>job.stop());jobs.current=[]}
 function open(){if(stateRef.current!=='closed')return;epoch.current++;cancelJobs();scrollRef.current.scrollTop=0;progress.set(0);camera.set(0);mode('opening');setPose(enlarged())}
 async function close(){if(['closed','rolling','returning'].includes(stateRef.current))return;const token=++epoch.current;cancelJobs();mode('rolling');const opts={duration:reduced?.08:c.rewind,ease:easing as any};const a=animate(progress as any,0,opts as any),b=animate(camera as any,0,opts as any);jobs.current=[a,b];await Promise.all([a,b]);if(token!==epoch.current)return;scrollRef.current.scrollTop=0;setEditing(false);mode('returning');setPose(original())}
 function completed(){if(stateRef.current==='opening'){mode('open');requestAnimationFrame(()=>(closeRef.current as HTMLElement | null)?.focus({preventScroll:true}))}else if(stateRef.current==='returning'){mode('closed');if(embedded)onDismiss?.();else requestAnimationFrame(()=>(paper.current as HTMLElement | null)?.focus({preventScroll:true}))}}
 useMotionValueEvent(scrollY,'change',value=>{if(stateRef.current!=='open')return;const pose=receiptScrollPose(value,metricsRef.current);progress.set(pose.progress);camera.set(pose.camera)});
 useMotionValueEvent(progress,'change',value=>setPercent(Math.round(value*100)));
 function unfold(){if(stateRef.current==='open')scrollRef.current.scrollTo({top:metricsRef.current.unfoldDistance,behavior:reduced?'instant':'smooth'})}
 function rewind(){if(stateRef.current==='open')scrollRef.current.scrollTo({top:0,behavior:reduced?'instant':'smooth'})}
 useLayoutEffect(()=>{const observer=new ResizeObserver(([entry])=>{if(entry.contentRect.width<=0||entry.contentRect.height<=0)return;setScale(Math.min(entry.contentRect.width/1600,entry.contentRect.height/900,1))});if(windowRef.current)observer.observe(windowRef.current);return()=>observer.disconnect()},[]);
 useLayoutEffect(()=>{if(stateRef.current==='closed')setPose(original())},[scale]);
 useEffect(()=>{const resize=()=>{setMetrics(sceneViewport(embedded?homeStageRef:null));measurement.current=requestAnimationFrame(()=>{if(['open','opening'].includes(stateRef.current)){setPose(enlarged());const pose=receiptScrollPose(scrollRef.current.scrollTop,metricsRef.current);progress.set(pose.progress);camera.set(pose.camera)}else if(stateRef.current==='closed')setPose(original())})};window.addEventListener('resize',resize);const stop=watchScene(embedded?homeStageRef:null,resize);return()=>{stop();window.removeEventListener('resize',resize);cancelAnimationFrame(measurement.current)}},[]);
 useEffect(()=>{if(!active)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';const key=e=>{if(e.key==='Escape'){e.preventDefault();if(document.querySelector('.receipt-style-panel'))setEditing(false);else close();return}if(e.key==='Tab'){const buttons=[...document.querySelectorAll('.receipt-controls button:not(:disabled),.receipt-close:not(:disabled),.receipt-style-launcher:not(:disabled),.receipt-style-panel button,.receipt-style-panel input,.receipt-style-panel select')].filter(node=>node.getClientRects().length);e.preventDefault();if(buttons.length){const index=buttons.indexOf(document.activeElement as HTMLElement);(buttons[(index+(e.shiftKey?-1:1)+buttons.length)%buttons.length] as HTMLElement | undefined)?.focus({preventScroll:true})}return}if((e.target as HTMLElement | null)?.closest?.('.receipt-style-panel')||stateRef.current!=='open')return;const actions={ArrowDown:80,ArrowUp:-80,PageDown:innerHeight*.7,PageUp:-innerHeight*.7,' ':innerHeight*.7};if(e.key in actions){e.preventDefault();scrollRef.current.scrollBy({top:actions[e.key],behavior:reduced?'instant':'smooth'})}else if(e.key==='Home'||e.key==='End'){e.preventDefault();scrollRef.current.scrollTo({top:e.key==='Home'?0:scrollRef.current.scrollHeight,behavior:reduced?'instant':'smooth'})}};window.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;window.removeEventListener('keydown',key)}},[active,reduced]);
 useLayoutEffect(()=>{if(stateRef.current==='open'){const pose=receiptScrollPose(scrollRef.current.scrollTop,metricsRef.current);progress.set(pose.progress);camera.set(pose.camera)}},[fullHeight,metrics.h,metrics.w]);
 useEffect(()=>{const node=document.querySelector('.receipt-print');if(!node)return;const observer=new ResizeObserver(()=>{if(node.scrollHeight<=0)return;setFullHeight(Math.max(c.collapsed,Math.ceil(node.scrollHeight)));});observer.observe(node);return()=>observer.disconnect()},[]);
 useEffect(()=>()=>{epoch.current++;cancelJobs()},[]);
 useLayoutEffect(()=>{if(!embedded)return;setPose(original());const frame=requestAnimationFrame(open);return()=>cancelAnimationFrame(frame)},[]);
 useEffect(()=>{if(embedded)onDepthChange?.(depth);return()=>{if(embedded)onDepthChange?.(false)}},[depth,embedded,onDepthChange]);
 const Root=embedded?'div':'main';
 const duration=reduced?.12:c.flight;
 return <Root className={embedded?"receipt-home":"receipt-demo"} data-receipt-state={state} data-unroll={percent} style={typography.variables}>
  {!embedded&&<h1 className="sr-only">个人简介小票卷曲与滚动交互验证</h1>}
  {!embedded&&<motion.div className="receipt-scenery" {...({ inert: "" } as any)} animate={{scale:depth&&!reduced?c.depth:1}} transition={{duration,ease:easing}}>
   <div className="scene-window" ref={windowRef}><div className="scene-frame" style={{width:1600*scale,height:900*scale}}><div className="breakfast-stage" ref={stage} style={{width:1600,height:900,transform:`scale(${scale})`,background:layout.background}}>
    {(layout.objects as any[]).filter(o=>!['receipt','toaster'].includes(o.id)).map(o=><div className="scene-object-boundary" style={{zIndex:o.z}} key={o.id}><SceneObject object={o} onOpen={()=>{}}/></div>)}
    <HomeToaster object={toaster} allowHover={false} leverRef={lever}/>
   </div></div></div>
  </motion.div>}
  {active&&<motion.div className="receipt-depth" aria-hidden="true" initial={{ backdropFilter:'blur(0px)',WebkitBackdropFilter:'blur(0px)',backgroundColor:'rgba(255,250,245,0)' } as any} animate={{backdropFilter:`blur(${depth?c.blur:0}px)`,WebkitBackdropFilter:`blur(${depth?c.blur:0}px)`,backgroundColor:`rgba(255,250,245,${depth?c.cream:0})`} as any} transition={{duration,ease:easing}}/>}
  <div className={`receipt-scroll ${active?'active':''}`} ref={scrollRef} data-testid="receipt-scroll" role="region" aria-label="滚动以舒展个人简介小票" aria-hidden={!active} tabIndex={state==='open'?0:-1} style={{pointerEvents:state==='open'?'auto':'none'}}><div className="receipt-scroll-space" style={{height:metrics.h+unfoldDistance}}/></div>
  <motion.div className="receipt-object" transformTemplate={v=>`translate3d(${parseFloat(String(v.x||0))||0}px,${parseFloat(String(v.y||0))||0}px,0) rotate(${parseFloat(String(v.rotate||0))||0}deg) scale(${v.scaleX??1},${v.scaleY??1})`} ref={paper} data-testid="receipt-paper" role={active?'dialog':'button'} aria-modal={active?true:undefined} aria-label={active?'个人简介小票展开验证':'打开桌面上的个人简介小票'} tabIndex={!active?0:-1} onClick={!active?open:undefined} onKeyDown={!active?e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();open()}}:undefined} initial={false} animate={pose} transition={{duration,ease:easing}} onAnimationComplete={completed} style={{width:c.width,pointerEvents:active?'none':'auto'}}>
   <motion.div className="receipt-camera" style={{y:useTransform(camera,value=>-value/displayScale)}}>
    <motion.div className="receipt-paper" style={{height}}>
     <motion.div className="receipt-blank-surface" initial={false} animate={{opacity:['closed','returning'].includes(state)?0:1}} transition={{duration:reduced?.05:.25}}><div className="receipt-white-sheet" style={{clipPath:sheetEdge}}><PaperTexture full={fullHeight}/><ReceiptContent/></div></motion.div>
     <motion.svg className="receipt-rest-skin" viewBox={`0 0 ${receipt.w} ${receipt.h}`} preserveAspectRatio="none" aria-hidden="true" initial={false} animate={{opacity:['closed','returning'].includes(state)?1:0}} transition={{duration:reduced?.05:.25}}><image href={receipt.src} width={receipt.w} height={receipt.h} preserveAspectRatio="xMidYMid meet"/></motion.svg>
     <motion.div className="receipt-curl" data-testid="receipt-curl" style={{height:curlHeight,rotateX:curlAngle,boxShadow:curlShadow,opacity:1,visibility:['closed','returning'].includes(state)?'hidden':curlVisible}}><div className="receipt-curl-face" style={{clipPath:curlEdge}}><PaperTexture curl/><div className="receipt-curl-back"/></div></motion.div>
    </motion.div>
   </motion.div>
  </motion.div>
  {EDITORS_ENABLED&&(!embedded||active)&&<button type="button" className="receipt-style-launcher" aria-expanded={editing} disabled={!['closed','open'].includes(state)} onClick={()=>{if(state==='closed')open();setEditing(v=>!v)}}>排版调整</button>}
  {EDITORS_ENABLED&&editing&&<ReceiptStylePanel values={typography.values} setValues={typography.setValues} onClose={()=>setEditing(false)}/>}
  {!embedded&&<p className="receipt-demo-note">个人简介小票 · 内容排版验证</p>}
  {!embedded&&!active&&<p className="receipt-start-note">点击桌面上的个人简介小票</p>}
  {active&&<>
   <motion.button ref={closeRef} type="button" className="receipt-close" aria-label="收卷并返回桌面" onClick={close} disabled={['rolling','returning'].includes(state)} initial={{opacity:0}} animate={{opacity:['open','rolling'].includes(state)?1:0}} transition={{duration:.2}}>×</motion.button>
   <aside hidden={embedded} className="receipt-controls" aria-label="小票验证操作"><p role="status" aria-live="polite">{state==='open'?(percent<100?`向下滚动舒展纸张 · ${percent}%`:'已完全舒展，可向上滚动回看'):state==='rolling'?'正在收卷……':state==='returning'?'返回餐桌……':'小票正在靠近……'}</p><div><button type="button" onClick={unfold} disabled={state!=='open'||percent===100}>展开全部</button><button type="button" onClick={rewind} disabled={state!=='open'||percent===0}>重新卷起</button></div><p className="receipt-controls-detail">边展开边向下浏览，纸张底部接近屏幕边缘时自动跟随。<br/>支持触控板、触屏和键盘；Esc 关闭。</p></aside>
  </>}
 </Root>;
}
