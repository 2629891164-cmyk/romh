import {useEffect,useReducer,useRef,useState} from 'react';
import {initialState,toastingReducer,uprightGeometry,slotGeometry,dropIsValid} from '../lib/toasting';
export function useReducedMotion(){
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)'),update=()=>setReduced(media.matches);media.addEventListener('change',update);return()=>media.removeEventListener('change',update)},[]);
  return reduced;
}
export function useToasting(toast,toaster,stageRef){
  const [state,dispatch]=useReducer(toastingReducer,undefined,initialState),reduced=useReducedMotion(),gesture=useRef<any>(null),frame=useRef<any>(null),pending=useRef<any>(null);
  const crop=uprightGeometry(toaster),slot=slotGeometry(toaster);
  const origin={x:toast.x+toast.w/2-crop.w/2,y:toast.y+toast.h/2-crop.anchorY,rotation:crop.rotation};
  const inserted={x:slot.center.x-crop.w/2,y:slot.center.y-crop.edgeY/2+14,rotation:crop.rotation};
  const popped={x:slot.center.x-crop.w/2,y:slot.center.y-crop.anchorY+5,rotation:crop.rotation};
  useEffect(()=>{
    let timer,raf;
    const delay=n=>reduced?Math.min(n,120):n;
    if(state.phase==='inserting'){
      raf=requestAnimationFrame(()=>dispatch({type:'POSE',position:inserted}));
      timer=setTimeout(()=>dispatch({type:'INSERTED'}),delay(650));
    }else if(state.phase==='toasting')timer=setTimeout(()=>dispatch({type:'HEATED',position:inserted}),delay(1500));
    else if(state.phase==='popping'){
      raf=requestAnimationFrame(()=>dispatch({type:'POSE',position:popped}));
      timer=setTimeout(()=>dispatch({type:'READY'}),delay(700));
    }else if(state.phase==='returning'){
      raf=requestAnimationFrame(()=>dispatch({type:'POSE',position:origin}));
      timer=setTimeout(()=>dispatch({type:'RETURNED'}),delay(400));
    }
    return()=>{clearTimeout(timer);cancelAnimationFrame(raf)};
  },[state.phase,reduced]);
  useEffect(()=>{
    const cancel=()=>{gesture.current=null;cancelAnimationFrame(frame.current);frame.current=null;dispatch({type:'CANCEL'})};
    const blur=()=>{if(gesture.current)cancel()};
    const escape=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))cancel()};
    window.addEventListener('blur',blur);window.addEventListener('resize',blur);window.addEventListener('keydown',escape);
    return()=>{cancelAnimationFrame(frame.current);window.removeEventListener('blur',blur);window.removeEventListener('resize',blur);window.removeEventListener('keydown',escape)};
  },[]);
  const scenePoint=e=>{const rect=stageRef.current.getBoundingClientRect();return {x:(e.clientX-rect.left)*1600/rect.width,y:(e.clientY-rect.top)*900/rect.height}};
  function start(e){
    if(state.phase!=='idle'||e.button!==0)return;
    e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
    const point=scenePoint(e);gesture.current={pointerId:e.pointerId,grabX:crop.w/2,grabY:crop.anchorY};
    dispatch({type:'START',position:{x:point.x-crop.w/2,y:point.y-crop.anchorY,rotation:crop.rotation}});
  }
  function move(e){
    const g=gesture.current;if(!g||e.pointerId!==g.pointerId)return;
    const point=scenePoint(e),position={x:point.x-g.grabX,y:point.y-g.grabY,rotation:origin.rotation};
    pending.current={type:'MOVE',position,over:dropIsValid(position,crop,slot,point)};
    if(!frame.current)frame.current=requestAnimationFrame(()=>{dispatch(pending.current);frame.current=null});
  }
  function end(e){
    const g=gesture.current;if(!g||e.pointerId!==g.pointerId)return;
    cancelAnimationFrame(frame.current);frame.current=null;
    const point=scenePoint(e),position={x:point.x-g.grabX,y:point.y-g.grabY,rotation:origin.rotation};
    dispatch({type:'MOVE',position,over:false});dispatch({type:'DROP',valid:dropIsValid(position,crop,slot,point)});
    gesture.current=null;
  }
  function cancelPointer(){cancelAnimationFrame(frame.current);frame.current=null;gesture.current=null;dispatch({type:'DROP',valid:false})}
  function bake(){if(state.phase==='idle')dispatch({type:'BAKE',position:origin})}
  function reset(){gesture.current=null;cancelAnimationFrame(frame.current);frame.current=null;dispatch({type:'CANCEL'})}
  return {state,dispatch,crop,slot,reduced,handlers:{onPointerDown:start,onPointerMove:move,onPointerUp:end,onPointerCancel:cancelPointer},bake,reset};
}
