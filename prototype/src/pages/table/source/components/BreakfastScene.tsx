import React, {useCallback,useRef,useState,useLayoutEffect,useEffect} from 'react';
import {ToastNotebook} from '../toast-notebook/ToastNotebook';
import layout from '../data/layout.json';
import {SceneObject} from './SceneObject';
import {ContentDialog} from './ContentDialog';
import {useBreakfastToaster} from '../hooks/useBreakfastToaster';
import {HomeToaster} from './HomeToaster';
import {BreadPlate} from '../toaster-demo/Layers';
import {motion} from 'framer-motion';
import {ToastCases} from './ToastCases';
import {useToastExpansion} from '../hooks/useToastExpansion';
import {BreadLogo} from '../bread-logo/BreadLogo';
import {ButterDemo} from '../butter-demo/ButterDemo';
import '../butter-demo/style.css';
import {BagelExperience} from '../bagel/BagelExperience';
import {ReceiptDemo} from '../receipt-demo/ReceiptDemo';
import '../receipt-demo/style.css';
const objects: any[]=layout.objects as any[],toast=objects.find(o=>o.id==='toast'),toaster=objects.find(o=>o.id==='toaster'),cat=objects.find(o=>o.id==='cat');
export function BreakfastScene({initialView='table'}: {initialView?: string} = {}){
  const windowRef=useRef<any>(null),stageRef=useRef<any>(null),sourceRef=useRef<any>(null),catRef=useRef<any>(null),lastFocus=useRef<any>(null),restoreSectionFocus=useRef<any>(false),focusAfterDismiss=useRef<any>(false),[scale,setScale]=useState(1),[toasterHovered,setToasterHovered]=useState(false);
  const {state,dispatch,crop,reduced,breadRef,leverRef,handlers,catHandlers,bake,reset}=useBreakfastToaster(toast,toaster,stageRef,cat);
  const [objectDepth,setObjectDepth]=useState(false);
  const receiptOpen=state.dialog==='about',bagelOpen=state.dialog==='creative',butterOpen=state.dialog==='elsewhere';
  const notebook=state.kind==='plain';
  const expansion=useToastExpansion({breadRef,stageRef,rotation:crop.rotation,reduced,notebook,sceneScale:scale,onDismiss:()=>{focusAfterDismiss.current=true;reset(null,{deferPaint:true})}});
  useEffect(()=>{if(expansion.view==='closed'&&state.phase==='idle'&&focusAfterDismiss.current){focusAfterDismiss.current=false;(state.kind==='cat'?catRef:sourceRef).current?.focus({preventScroll:true})}},[expansion.view,state.phase]);
  useLayoutEffect(()=>{const observer=new ResizeObserver(([entry])=>{const w=entry.contentRect.width,h=entry.contentRect.height;if(w<=0||h<=0)return;setScale(Math.min(w/1600,h/900))});observer.observe(windowRef.current);return()=>observer.disconnect()},[]);
  useLayoutEffect(()=>{if(!receiptOpen&&!bagelOpen&&!butterOpen)return;const nodes=([windowRef.current,document.querySelector('.scene-tools'),document.querySelector('.help-note')].filter(Boolean) as HTMLElement[]),old=nodes.map(n=>n.inert);nodes.forEach(n=>n.inert=true);return()=>nodes.forEach((n,i)=>n.inert=old[i])},[receiptOpen,bagelOpen,butterOpen]);
  const open=useCallback((id,element)=>{lastFocus.current=element;dispatch({type:'OPEN_SECTION',id})},[]);
  useEffect(()=>{
    const target={bagels:'basket',receipt:'receipt',butter:'butter'}[initialView];
    if(target){const button=stageRef.current?.querySelector('[data-object="'+target+'"]') as HTMLElement | null;button?.click();}
  },[initialView]);
  function close(){restoreSectionFocus.current=true;dispatch({type:'CLOSE'})}
  useLayoutEffect(()=>{if(state.dialog!==null||!restoreSectionFocus.current)return;restoreSectionFocus.current=false;const frame=requestAnimationFrame(()=>{const target=lastFocus.current?.isConnected?lastFocus.current:sourceRef.current;target?.focus({preventScroll:true})});return()=>cancelAnimationFrame(frame)},[state.dialog]);
  const floatVisible=state.phase!=='idle';
  const removed=state.phase!=='idle';
  const pose={left:0,top:0,width:crop.w,height:crop.h,zIndex:expansion.active?90:['dragging','inserting','returning'].includes(state.phase)?35:31};
  const toasterActive=state.phase==='dragging'&&state.over;
  function openReady(){expansion.open()}
  return <main className="portfolio-shell" data-phase={state.phase} data-toast-view={expansion.view} data-object-view={receiptOpen?"receipt":bagelOpen?"bagel":butterOpen?"butter":"closed"}>
    <h1 className="sr-only">Toastfolio · 交互式作品集</h1>
    <div className="scene-window" ref={windowRef} role={expansion.active?'dialog':undefined} aria-modal={expansion.active?true:undefined} aria-label={expansion.active?(state.kind==='cat'?'猫猫吐司 Vibe Coding 作品集':'吐司营销作品集'):undefined}>
    {expansion.active&&!notebook&&<ToastCases expansion={expansion} reduced={reduced} kind={state.kind}/>}
      <div className="scene-frame" style={{width:1600*scale,height:900*scale}}>
        <div className="breakfast-stage" ref={stageRef} style={{width:1600,height:900,transform:`scale(${scale})`,background:layout.background}}>
          <motion.div className="breakfast-scenery" initial={false} animate={{scale:(expansion.depth||objectDepth)&&!reduced?.98:1}} transition={expansion.transition}>
          <BreadLogo/>
          {objects.filter(o=>o.id!=='toaster').map(o=><div key={o.id} className="scene-object-boundary" style={{zIndex:o.z,visibility:(receiptOpen&&o.id==='receipt')||(butterOpen&&['butter','knife'].includes(o.id))?'hidden':undefined}}><SceneObject object={o} onOpen={open}/></div>)}
          <HomeToaster object={toaster} active={toasterActive} hovered={toasterHovered} onHover={setToasterHovered} leverRef={leverRef} allowHover={state.phase==='idle'} layer="body"/>
          <button ref={sourceRef} type="button" className={`toast-source plain-toast-source ${removed?'source-away':''}`} data-testid="toast-source" aria-label="原味吐司：拖入面包机，或按回车烘烤" aria-disabled={removed} tabIndex={removed?-1:0} style={{left:toast.x,top:toast.y,width:toast.w,height:toast.h,transform:`rotate(${toast.rotation}deg)`}} {...handlers} onClick={e=>{if(e.detail===0)bake('plain')}}></button>
          <button ref={catRef} type="button" className={`toast-source cat-toast-source ${removed?'source-away':''}`} data-testid="cat-source" aria-label="猫猫吐司：拖入面包机，或按回车烘烤" aria-disabled={removed} tabIndex={removed?-1:0} style={{left:cat.x,top:cat.y,width:cat.w,height:cat.h,transform:`rotate(${cat.rotation}deg)`}} {...catHandlers} onClick={e=>{if(e.detail===0)bake('cat')}}></button>
          </motion.div>
          <motion.div className="toaster-occlusion-plane" initial={false} animate={{scale:(expansion.depth||objectDepth)&&!reduced?.98:1}} transition={expansion.transition}><HomeToaster object={toaster} active={toasterActive} hovered={toasterHovered} onHover={setToasterHovered} leverRef={leverRef} allowHover={state.phase==='idle'} layer="front"/></motion.div>
          {expansion.active&&<motion.div className="toast-depth-backdrop" aria-hidden="true" data-testid="depth-backdrop" style={{left:expansion.backdrop.left,top:expansion.backdrop.top,width:expansion.backdrop.width,height:expansion.backdrop.height}} initial={{ backdropFilter:'blur(0px)',WebkitBackdropFilter:'blur(0px)',backgroundColor:'rgba(255,250,245,0)' } as any} animate={{backdropFilter:`blur(${expansion.depth?expansion.backdrop.blur:0}px)`,WebkitBackdropFilter:`blur(${expansion.depth?expansion.backdrop.blur:0}px)`,backgroundColor:expansion.depth?'rgba(255,250,245,0.25)':'rgba(255,250,245,0)'} as any} transition={expansion.transition}/>}
          {floatVisible&&<div role={expansion.active?undefined:'button'} ref={breadRef} data-testid="floating-toast" className={`floating-toast home-floating phase-${state.phase} ${reduced?'reduce-motion':''}`} style={pose} aria-label={state.phase==='ready'?(state.kind==='cat'?'查看 Vibe Coding 作品':'查看营销与策划作品'):'吐司烘烤中'} tabIndex={state.phase==='ready'&&!expansion.active?0:-1} onKeyDown={e=>{if(state.phase==='ready'&&!expansion.active&&['Enter',' '].includes(e.key)){e.preventDefault();openReady()}}} onClick={state.phase==='ready'&&!expansion.active?openReady:undefined}>
            <motion.div className="home-bread-photo" initial={false} animate={expansion.target} transition={expansion.transition} onAnimationComplete={expansion.completed}>{notebook?<ToastNotebook active={expansion.active} view={expansion.view} reduced={reduced} onClose={expansion.close} pageWidth={crop.w} pageHeight={crop.h} sceneScale={scale} expansionSize={expansion.size} closeRef={expansion.closeRef} cover={<BreadPlate kind={state.kind} cooked={['toasting','popping','ready'].includes(state.phase)}/>}/>:<BreadPlate kind={state.kind} expanded={expansion.active} cooked={['toasting','popping','ready'].includes(state.phase)}/>}</motion.div>

          </div>}

        </div>
      </div>
    </div>

    {butterOpen?<ButterDemo embedded homeStageRef={stageRef} onDismiss={close} onDepthChange={setObjectDepth}/>:bagelOpen?<BagelExperience stageRef={stageRef} onDismiss={close} onDepthChange={setObjectDepth} reduced={reduced}/>:receiptOpen?<ReceiptDemo embedded homeStageRef={stageRef} onDismiss={close} onDepthChange={setObjectDepth}/>:<ContentDialog section={state.dialog} onClose={close}/>}
  </main>;
}
