import {useLayoutEffect,useEffect,useRef,useState} from 'react';
import { createTimeline, tweenSet } from '../lib/tween';
import {config as c,contains} from '../toaster-demo/config';
import {breads} from '../toaster-demo/breads';
import {useReducedMotion} from './useToasting';
const warmedBreads=new Map();
function warmBread(kind){
 if(!warmedBreads.has(kind))warmedBreads.set(kind,Promise.all([breads[kind].raw,breads[kind].cooked].map(src=>new Promise<void>(resolve=>{const image=new Image();image.onload=()=>{if(image.decode)image.decode().catch(()=>{}).then(resolve);else resolve()};image.onerror=()=>resolve();image.src=src}))));
 return warmedBreads.get(kind);
}
export function useBreakfastToaster(toast,toaster,stageRef,cat){
 const [state,setState]=useState({phase:'idle',over:false,dialog:null,kind:'plain'}),phase=useRef<any>('idle'),active=useRef<any>('plain'),model=useRef<any>({x:0,y:0,progress:0}),gesture=useRef<any>(null),timeline=useRef<any>(null);
 const breadRef=useRef<any>(null),leverRef=useRef<any>(null),reduced=useReducedMotion();
 const sx=toaster.w/560,sy=toaster.h/541,angle=(toaster.rotation||0)*Math.PI/180;
 const world=(x,y)=>{const dx=(x-280)*sx,dy=(y-270.5)*sy;return {x:toaster.x+toaster.w/2+dx*Math.cos(angle)-dy*Math.sin(angle),y:toaster.y+toaster.h/2+dx*Math.sin(angle)+dy*Math.cos(angle)}};
 const loaded=world(c.bread.loaded.x-c.body.x,c.bread.loaded.y-c.body.y),crop={w:c.bread.w*sx,h:c.bread.h*sy,rotation:c.bread.rotation+(toaster.rotation||0)};
 const originFor=kind=>{const source=kind==='cat'?cat:toast;return {x:source.x+source.w/2-crop.w/2,y:source.y+source.h/2-crop.h/2}};
 function paint(){const m=model.current;if(breadRef.current)tweenSet(breadRef.current,{x:m.x-m.progress*c.bread.down*sy*Math.sin(angle),y:m.y+m.progress*c.bread.down*sy*Math.cos(angle)});if(leverRef.current)tweenSet(leverRef.current,{y:m.progress*c.leverMotion.travel*sy})}
 const mode=p=>{phase.current=p;setState(s=>({...s,phase:p}))};
 const stop=()=>{timeline.current?.kill();timeline.current=null};
 function reset(dialog=null,{deferPaint=false}={}){stop();gesture.current=null;Object.assign(model.current,originFor(active.current),{progress:0});phase.current='idle';setState({phase:'idle',over:false,dialog,kind:active.current});if(!deferPaint)paint()}
 const duration=t=>reduced?Math.min(t,.09):t;
 function animate(){stop();return timeline.current=createTimeline({onUpdate:paint})}
 function bake(kind=active.current){if(!['idle','dragging'].includes(phase.current))return;active.current=breads[kind]?kind:'plain';warmBread(active.current);setState(s=>({...s,kind:active.current}));gesture.current=null;setState(s=>({...s,over:false}));if(phase.current==='idle')Object.assign(model.current,originFor(active.current),{progress:0});mode('inserting');animate().to(model.current,{...loaded,progress:0,duration:duration(c.timing.snap),ease:c.ease.snap}).call(()=>mode('lowering')).to(model.current,{progress:1,duration:duration(c.timing.lower),ease:c.ease.lower}).call(()=>{mode('toasting');const baking=timeline.current;baking.pause();warmBread(active.current).then(()=>{if(timeline.current===baking&&phase.current==='toasting')baking.resume()})}).to({},{duration:duration(c.timing.heat)}).call(()=>mode('popping')).to(model.current,{progress:0,y:loaded.y-(reduced?0:c.bread.popOvershoot*sy),duration:duration(c.timing.pop),ease:c.ease.pop}).to(model.current,{y:loaded.y,duration:duration(c.timing.settle),ease:c.ease.settle}).call(()=>mode('ready'))}
 const point=e=>{const r=stageRef.current.getBoundingClientRect();return {x:(e.clientX-r.left)*1600/r.width,y:(e.clientY-r.top)*900/r.height}};
 function hit(p){const dx=p.x-toaster.x-toaster.w/2,dy=p.y-toaster.y-toaster.h/2;return contains({x:(dx*Math.cos(angle)+dy*Math.sin(angle))/sx+280,y:(-dx*Math.sin(angle)+dy*Math.cos(angle))/sy+270.5},c.pickup.polygon)}
 const accepted=p=>hit(p)||hit({x:model.current.x+crop.w/2,y:model.current.y+crop.h/2});
 function start(e,kind){warmBread(kind);if(e.button!==0||phase.current!=='idle')return;e.preventDefault();e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);const p=point(e);active.current=kind;setState(s=>({...s,kind}));gesture.current={id:e.pointerId};Object.assign(model.current,{x:p.x-crop.w/2,y:p.y-crop.h/2,progress:0});mode('dragging')}
 function move(e){if(gesture.current?.id!==e.pointerId)return;const p=point(e);Object.assign(model.current,{x:p.x-crop.w/2,y:p.y-crop.h/2});setState(s=>({...s,over:accepted(p)}));paint()}
 function end(e){if(gesture.current?.id!==e.pointerId)return;move(e);gesture.current=null;if(accepted(point(e)))bake();else{mode('returning');setState(s=>({...s,over:false}));animate().to(model.current,{...originFor(active.current),duration:duration(c.timing.return),ease:c.ease.snap}).call(()=>reset())}}
 // Warm the selected bread on intent, instead of blocking the first scene with all four images.
 useLayoutEffect(()=>{paint()});
 useEffect(()=>{const cancel=()=>{if(gesture.current)reset()},escape=e=>{if(e.key==='Escape'&&!document.querySelector('.receipt-home,.bagel-experience,.butter-home')&&!document.querySelector('dialog[open]')&&!document.querySelector('[data-toast-view="opening"],[data-toast-view="open"],[data-toast-view="closing"]'))reset()};window.addEventListener('blur',cancel);window.addEventListener('resize',cancel);window.addEventListener('keydown',escape);return()=>{stop();window.removeEventListener('blur',cancel);window.removeEventListener('resize',cancel);window.removeEventListener('keydown',escape)}},[]);
 function dispatch(event){if(event.type==='OPEN_SECTION')reset(event.id);else if(event.type==='OPEN_WORK'&&phase.current==='ready')setState(s=>({...s,dialog:breads[active.current].section}));else if(['CLOSE','CANCEL'].includes(event.type))reset()}
 const handlersFor=kind=>({onPointerEnter:()=>warmBread(kind),onFocus:()=>warmBread(kind),onPointerDown:e=>start(e,kind),onPointerMove:move,onPointerUp:end,onPointerCancel:()=>reset()});
 return {state,dispatch,crop,reduced,breadRef,leverRef,bake,reset,handlers:handlersFor('plain'),catHandlers:handlersFor('cat')};
}
