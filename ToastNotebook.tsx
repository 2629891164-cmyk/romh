import {svgPaint} from '../svgPaint';
import {EDITORS_ENABLED} from '../editorAccess';
import React,{useEffect,useLayoutEffect,useMemo,useRef,useState,useId} from 'react';
import {createPortal} from 'react-dom';
import {motion} from 'framer-motion';
import {useAeroEditor,AeroEditorPanel,ElementSlot} from '../aero-editor/AeroEditor';
import {marketingEditorConfig} from '../marketing-editor/layout';
import {marketingCases} from '../data/marketingCases';
import {BreadIcon} from '../components/ToastCases';
import {NotebookProject} from './NotebookProjects';
import {notebookProjectConfig} from './projectLayout';
import './style.css';

const asset='https://toastfolio.pages.dev/assets/toast-notebook/';
const exposed=(spread,index,last)=>spread===0?index===0:spread===last+1?index===last:index===spread-1||index===spread;
export function ToastNotebook({cover,active,view,reduced,onClose,pageWidth,pageHeight,expansionSize,closeRef}: any){
 const bookRef=useRef<any>(null),[closePosition,setClosePosition]=useState<any>(null),[pageRects,setPageRects]=useState<any>(null);
 const [spread,setSpread]=useState(0),[settled,setSettled]=useState(0),[returning,setReturning]=useState(false);
 const state=useRef<any>({spread:0,busy:false,returning:false}),timer=useRef<any>(null),autoTimer=useRef<any>(null),finishRef=useRef<any>(null);
 const source=useAeroEditor(marketingEditorConfig),config=useMemo(()=>notebookProjectConfig(source.layout),[source.layout]),editor=useAeroEditor(config);
 const id=useId().replace(/:/g,''),last=marketingCases.length,duration=reduced?90:780,leafHeight=pageWidth*1.25,unit=pageWidth/600;
 const readSize=expansionSize||pageWidth,total=last+1;
 useEffect(()=>{for(const name of ['ojo-cover.webp','ojo-inner-spread.webp']){const image=new Image();image.src=asset+name;image.decode?.().catch(()=>{})}},[]);
 function finish(){
  clearTimeout(timer.current);const s=state.current;setSettled(s.spread);s.busy=false;
  if(s.returning){s.returning=false;onClose()}
 }
 finishRef.current=finish;
 function go(target,closeAfter=false){
  const s=state.current;if(s.busy||target<0||target>total)return;
  if(target===s.spread){if(closeAfter)onClose();return}
  s.busy=true;s.returning=closeAfter;s.spread=target;setReturning(closeAfter);setSpread(target);
  timer.current=setTimeout(()=>finishRef.current(),duration+50);
 }
 function close(){editor.setEditing(false);clearTimeout(autoTimer.current);const s=state.current;if(s.busy){clearTimeout(timer.current);s.busy=false}go(s.spread>=2?total:0,true)}
 function flip(direction){
  if(editor.editing||view!=='open'||returning)return;
  const target=state.current.spread+direction;
  // Landing on either outer cover finishes the book. Complete the cover turn
  // first, then reuse the existing flight back to the toaster and reset.
  go(target,target===0||target===total);
 }
 useEffect(()=>{
  if(view==='open')autoTimer.current=setTimeout(()=>{if(state.current.spread===0&&!state.current.busy)go(1)},reduced?0:180);
  return()=>clearTimeout(autoTimer.current);
 },[view,reduced]);
 useEffect(()=>{if(view!=='closed')return;clearTimeout(timer.current);state.current={spread:0,busy:false,returning:false};setSpread(0);setSettled(0);setReturning(false)},[view]);
 useEffect(()=>()=>{clearTimeout(timer.current);clearTimeout(autoTimer.current)},[]);
 useEffect(()=>{
  if(!active)return;
  const key=e=>{if((e.target as HTMLElement | null)?.closest?.('input,textarea,select,.aero-editor-panel'))return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();flip(e.key==='ArrowRight'?1:-1)}};
  window.addEventListener('keydown',key,true);return()=>window.removeEventListener('keydown',key,true);
 },[active,view,spread,returning,editor.editing]);
 const shell=document.querySelector('.scene-window'),interactive=active&&view==='open'&&!returning;
 const nativeText=interactive&&spread===settled&&!editor.editing&&pageRects?.spread===spread;
 const headingWidth=Math.min(330,readSize*.7,(shell?.clientWidth||1600)*.36);
 useLayoutEffect(()=>{
  if(!active||!shell||!bookRef.current)return;
  const position=()=>{const book=bookRef.current?.getBoundingClientRect();if(!book)return;const area=shell.getBoundingClientRect(),scale=area.width/shell.clientWidth||1;const right=(book.left-area.left+book.width*1.5)/scale,above=right+64>shell.clientWidth-12;
   setClosePosition({left:above?shell.clientWidth-56:right+20,top:above?Math.max(12,(book.top-area.top)/scale-60):(book.top-area.top+book.height*.04)/scale});
   if(view==='open'&&spread===settled&&!returning){const faces=([['left',spread-1,'.back'],['right',spread,'.front']] as [string,number,string][]).filter(([,index])=>index>=0&&index<total);const rects: any[]=faces.map(([side,index,face])=>{const node=bookRef.current.querySelector(`[data-leaf="${index}"] ${face} .notebook-page-content`);if(!node)return null;const r=node.getBoundingClientRect();return {side,index:side==='left'?index:index-1,left:(r.left-area.left)/scale,top:(r.top-area.top)/scale,width:r.width/scale,height:r.height/scale}}).filter(Boolean);setPageRects({spread,rects});
    const rightPage=rects.find((r: any)=>r&&r.side==='right');if(rightPage){const edge=rightPage.left+rightPage.width,above=edge+68>shell.clientWidth-12;setClosePosition({left:above?shell.clientWidth-(rightPage.top>=76?56:44):edge+24,top:above?Math.max(8,rightPage.top-64):rightPage.top+rightPage.height*.04})}
}
};
  position();const frame=requestAnimationFrame(position),observer=new ResizeObserver(position);observer.observe(shell);window.addEventListener('resize',position);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('resize',position)};
 },[active,view,shell,pageWidth,pageHeight,readSize,spread,settled,returning]);
 const onPageClick=(e,side)=>{if((e.target as HTMLElement | null)?.closest('button,a,input,textarea,select')||window.getSelection()?.toString())return;e.stopPropagation();flip(side==='left'?-1:1)};
 function face(type,index,side){
  return type==='cover'?<img className="notebook-cover" src={asset+'ojo-cover.webp'} alt={index===0?'烤吐司笔记本封面':'烤吐司笔记本封底'} draggable="false"/>:<>
   <img className={`notebook-page-image ${side}`} src={asset+'ojo-inner-spread.webp'} alt="" draggable="false"/>
   <div className="notebook-page-content" style={{visibility:nativeText?'hidden':undefined,transform:`scale(${unit})`}}><NotebookProject item={marketingCases[index]} index={index} side={side} editor={{...editor,editing:editor.editing&&index===0}} size={readSize}/></div>
  </>;
 }
 return <>
  <div className={`toast-notebook ${active?'active':''}`} data-notebook-page={spread} data-notebook-settled={settled} data-notebook-closing={returning} style={{'--book-duration':`${duration}ms`,'--book-unit':unit,'--book-control':`${44*pageWidth/readSize}px`,perspective:2500*unit}}>
   <div className="notebook-source-photo" style={{opacity:active?0:1}}>{cover}</div>
   {active&&<div ref={bookRef} className="notebook-book" style={{height:leafHeight,top:(pageHeight-leafHeight)/2}}>
    <div className="notebook-spread" style={{transform:`translateX(${spread===0?0:spread===total?100:50}%)`}}>
     {/* Each leaf is the same two-sided CSS 3D structure as the accepted OJO
         build. Page content is inside the turning face, never a fixed overlay. */}
     {Array.from({length:total},(_,index)=>{
      const flipped=spread>index,z=flipped?index:10-index;
      const visible=exposed(settled,index,last)||exposed(spread,index,last);
      return <div key={index} className="notebook-leaf" data-leaf={index} onTransitionEnd={e=>{if(e.target===e.currentTarget&&e.propertyName==='transform'&&state.current.busy)finish()}} style={{transform:`translateZ(${z*.5*unit}px) rotateY(${flipped?-180:0}deg)`,zIndex:z,visibility:visible?'visible':'hidden'}}>
       <div className={`notebook-face front ${index===0?'cover-face':'inner-face'}`} onClick={e=>onPageClick(e,'right')} style={{pointerEvents:interactive?'auto':'none'}}>{index===0?face('cover',0,'right'):face('inner',index-1,'right')}</div>
       <div className={`notebook-face back ${index===last?'cover-face':'inner-face'}`} onClick={e=>onPageClick(e,'left')} style={{pointerEvents:interactive?'auto':'none'}}>{index===last?face('cover',last,'left'):face('inner',index,'left')}</div>
      </div>;
     })}
     <svg className="notebook-rings" viewBox="0 0 1280 714" preserveAspectRatio="none" aria-hidden="true" style={{opacity:spread>0&&spread<total&&settled===spread?1:0}}>
      <defs><mask id={id} maskUnits="userSpaceOnUse" width="1280" height="714"><path d="M597 141 Q640 143 684 140 M597 156 Q640 158 684 155 M597 350 Q640 352 685 350 M597 365 Q640 367 685 365 M597 565 Q640 574 685 565 M597 579 Q640 588 685 579" fill="none" stroke="white" strokeWidth="6" strokeLinecap="round"/></mask></defs><image href={asset+'ojo-inner-spread.webp'} width="1280" height="714" mask={svgPaint(`${id}`)}/>
     </svg>
     {interactive&&<><button type="button" className="notebook-hit left" aria-label="上一组作品或打开封底" disabled={spread===0||spread!==settled||editor.editing} onClick={e=>{e.stopPropagation();flip(-1)}}/><button type="button" className="notebook-hit right" aria-label="下一组作品或打开封面" disabled={spread===total||spread!==settled||editor.editing} onClick={e=>{e.stopPropagation();flip(1)}}/></>}
    </div>

   </div>}
  </div>
  {active&&shell&&createPortal(<div className="notebook-editor-tools">{nativeText&&pageRects.rects.map(rect=><div key={rect.side} className="notebook-native-text" data-side={rect.side} onClick={event=>onPageClick(event,rect.side)} style={{left:rect.left,top:rect.top,width:rect.width,height:rect.height}}><NotebookProject item={marketingCases[rect.index]} index={rect.index} side={rect.side} editor={editor} size={readSize} renderScale={rect.width/600}/></div>)}<button ref={closeRef} type="button" className="notebook-close toast-ui-button" style={closePosition||{visibility:'hidden'}} aria-label="合上笔记本并返回餐桌" onClick={e=>{e.stopPropagation();close()}} disabled={!interactive}><motion.span className="notebook-close-bread" whileTap={reduced?undefined:{scale:.82,transition:{duration:.08}}}><BreadIcon type="close"/></motion.span></button>{EDITORS_ENABLED&&<button type="button" className="aero-editor-launcher toast-ui-button" onClick={()=>{if(state.current.busy)return;editor.setEditing(v=>!v)}} disabled={!interactive||spread!==1||spread!==settled} aria-expanded={editor.editing}>调整布局</button>}{editor.editing&&<AeroEditorPanel editor={editor}/>}<p className="sr-only" role="status" aria-live="polite">{settled>0&&settled<total?`第 ${settled} 组作品，共 ${marketingCases.length} 组：${marketingCases[settled-1].title}`:settled===total?'烤吐司笔记本封底':'烤吐司笔记本封面'}</p></div>,shell)}
 </>;
}
