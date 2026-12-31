import React,{useEffect,useRef,useState} from 'react';
import {motion} from 'framer-motion';
import {useReducedMotion} from './useReducedMotion';

export function PhotoDetail({photo,sourceRect,getReturnRect,config,onClosed,containerRef}){
 const getSize=()=>({w:containerRef?.current?.clientWidth||innerWidth,h:containerRef?.current?.clientHeight||innerHeight});
 const [closing,setClosing]=useState(false),[targetRect,setTargetRect]=useState(sourceRect),[size,setSize]=useState(getSize);
 const overlay=useRef<any>(null),close=useRef<any>(null),reduced=useReducedMotion();
 const ratio=photo.aspectRatio||.75;
 const width=Math.max(1,Math.min(size.w-48,Math.max(40,size.h-104)*ratio)),height=width/ratio;
 const full={left:(size.w-width)/2,top:(size.h-height)/2,width,height};
 function dismiss(){if(closing)return;setTargetRect(getReturnRect()||sourceRect);setClosing(true)}
 useEffect(()=>{
  const previous=(document.activeElement as HTMLElement | null);close.current?.focus({preventScroll:true});
  const resize=()=>setSize(getSize());
  const observer=new ResizeObserver(resize);if(containerRef?.current)observer.observe(containerRef.current);
  const key=event=>{
   if(event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();dismiss()}
   if(event.key==='Tab'){
    event.preventDefault();event.stopImmediatePropagation();close.current?.focus({preventScroll:true});
   }
  };
  window.addEventListener('resize',resize);document.addEventListener('keydown',key,true);
  return()=>{observer.disconnect();window.removeEventListener('resize',resize);document.removeEventListener('keydown',key,true);previous?.focus({preventScroll:true})};
 },[]);
 return <div ref={overlay} className="sg-detail" role="dialog" aria-modal="true" aria-label={photo.title||photo.alt} onClick={event=>{if(config.closeOnBackdrop&&event.target===event.currentTarget)dismiss()}}>
  <motion.div className="sg-detail-shade" aria-hidden="true" initial={{opacity:0}} animate={{opacity:closing?0:1}} transition={{duration:reduced?.08:.32}}/>
  <motion.div className="sg-detail-photo" initial={{...sourceRect,borderRadius:config.cornerRadius}} animate={{...(closing?targetRect:full),borderRadius:closing?config.cornerRadius:Math.min(config.cornerRadius,8)}} transition={reduced?{duration:.08}:{type:'spring',bounce:0,duration:.48}} onAnimationComplete={()=>{if(closing)onClosed()}}>
   <img src={photo.originalSrc||photo.src} alt={photo.alt} draggable={false}/>
  </motion.div>
  <button ref={close} className="sg-detail-close" onClick={dismiss} aria-label="关闭摄影原图">×</button>
  {(photo.title||photo.year||photo.description)&&<div className="sg-detail-caption"><p>{photo.title} {photo.year}</p>{photo.description&&<p>{photo.description}</p>}</div>}
 </div>;
}
