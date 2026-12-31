import {sceneViewport} from '../lib/sceneViewport';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';

// Motion owns only the photographic inner element. GSAP keeps owning the
// outer bread's toaster coordinates, so expanding never replaces the image.
export function useToastExpansion({breadRef,stageRef,rotation,reduced,sceneScale,onDismiss,notebook=false}: any){
 const [view,setView]=useState('closed'),viewRef=useRef<any>('closed'),closeRef=useRef<any>(null),dismissRef=useRef<any>(onDismiss),timer=useRef<any>(null);
 dismissRef.current=onDismiss;
 const resting={x:0,y:0,scale:1,rotate:rotation,skewX:0,skewY:0};
 const [viewport,setViewport]=useState({w:innerWidth,h:innerHeight}),[target,setTarget]=useState(resting),[size,setSize]=useState(0),[backdrop,setBackdrop]=useState({left:0,top:0,width:0,height:0,blur:8});
 const setMode=value=>{viewRef.current=value;setView(value)};
 function center(){const base=breadRef.current?.getBoundingClientRect(),stage=stageRef.current?.getBoundingClientRect();if(!base||!stage||stage.width<=0||stage.height<=0)return;const area=sceneViewport(stageRef),scale=stage.width/1600,w=notebook?Math.min(550,area.w*.34,area.h*.66):Math.min(650,area.w*.832,area.h*(area.h<350?.68:.78));setViewport(area);setSize(w);setBackdrop({left:0,top:0,width:1600,height:900,blur:8/scale});setTarget({x:(stage.left+area.w/2-base.x-base.width/2)/scale,y:(stage.top+area.h*(notebook?.55:.5)-base.y-base.height/2)/scale,scale:w/base.width,rotate:0,skewX:notebook?0:15,skewY:notebook?0:-14})}
 function open(){if(viewRef.current!=='closed')return;setMode('opening');center()}
 function finish(){if(viewRef.current!=='closing')return;clearTimeout(timer.current);setMode('closed');dismissRef.current?.()}
 function close(){if(['closed','closing'].includes(viewRef.current))return;setMode('closing');setTarget(resting);timer.current=setTimeout(finish,reduced?180:800)}
 function completed(){if(viewRef.current==='opening'){setMode('open');requestAnimationFrame(()=>closeRef.current?.focus({preventScroll:true}))}else if(viewRef.current==='closing')finish()}
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 const active=view!=='closed';
 useLayoutEffect(()=>{if(['open','opening'].includes(viewRef.current))center()},[sceneScale]);
 useEffect(()=>{if(!active)return;const nodes=([...document.querySelectorAll('.layout-object,.toast-source,.scene-tools,.help-note,.bread-letter-logo')] as any[]),old=nodes.map(node=>node.inert);nodes.forEach(node=>{node.inert=true});const previous=document.body.style.overflow;document.body.style.overflow='hidden';const key=e=>{if(e.key==='Escape'&&!notebook){e.preventDefault();e.stopPropagation();close()}if(e.key==='Tab'){const buttons=([...document.querySelectorAll('.toast-ui-button:not(:disabled),.aero-editor-panel button,.aero-editor-panel input,.aero-editor-panel select,.aero-editor-panel textarea,.aero-resize,.toast-ui-scroll,.notebook-hit:not(:disabled),.notebook-close:not(:disabled)')] as HTMLElement[]);if(!buttons.length)return;e.preventDefault();const index=buttons.indexOf((document.activeElement as any));buttons[(index+(e.shiftKey?-1:1)+buttons.length)%buttons.length]?.focus({preventScroll:true})}};const resize=()=>{if(['open','opening'].includes(viewRef.current))center()};window.addEventListener('keydown',key);window.addEventListener('resize',resize);const frame=requestAnimationFrame(()=>closeRef.current?.focus({preventScroll:true}));return()=>{cancelAnimationFrame(frame);nodes.forEach((node,i)=>{node.inert=old[i]});document.body.style.overflow=previous;window.removeEventListener('keydown',key);window.removeEventListener('resize',resize)}},[active]);
 const depth=active&&view!=='closing';
 return {view,active,depth,viewport,backdrop,target,size,closeRef,open,close,completed,transition:{duration:reduced?.12:.65,ease: [.4, 0, .2, 1] as const}};
}
