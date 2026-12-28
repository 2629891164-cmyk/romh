import React,{useState} from 'react';
import {MachinePlate} from '../toaster-demo/Layers';
import {config as c} from '../toaster-demo/config';
import {shadowStyle} from '../lib/shadow';
export function HomeToaster({object:o,active,leverRef,allowHover=true,layer='all',hovered:sharedHovered,onHover}: any){
 const [localHovered,setHovered]=useState(false),hovered=sharedHovered??localHovered;
 const style: React.CSSProperties = {position:'absolute',left:o.x,top:o.y-Math.max(active?c.pickup.lift*o.h/541:0,hovered&&allowHover?4:0),width:o.w,height:o.h,opacity:o.opacity,transform:`rotate(${o.rotation||0}deg)`,pointerEvents:'none',transition:'top 180ms ease-out'};
 return <>
  {layer!=='front'&&<svg className="home-toaster-hover" viewBox="0 0 560 541" aria-hidden="true" style={{...style,zIndex:29}}><path onPointerEnter={()=>{setHovered(true);onHover?.(true)}} onPointerLeave={()=>{setHovered(false);onHover?.(false)}} d="M 12 318 Q 0 278 20 169 Q 40 125 205 12 Q 226 -2 248 4 L 478 100 Q 559 133 558 211 L 553 401 Q 552 435 393 531 Q 366 548 343 531 L 40 397 Q 9 380 12 318 Z" fill="transparent" style={{pointerEvents:'all'}}/></svg>}
  {layer!=='front'&&<div data-object="toaster" className={`home-toaster-body ${active?'toaster-receiving':''}`} style={{...style,zIndex:o.z}}><div style={{width:'100%',height:'100%',...shadowStyle(o)}}><MachinePlate/></div></div>}
  {layer!=='body'&&<><div className="home-toaster-front" style={{...style,zIndex:32}}><MachinePlate part="front"/></div>
  <div className="home-toaster-lever" style={{...style,zIndex:33}}><div ref={leverRef} style={{width:'100%',height:'100%'}}><MachinePlate part="lever"/></div></div></>}
 </>;
}
