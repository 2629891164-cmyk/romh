import {svgPaint} from '../svgPaint';
import React,{useRef,useState,useId} from 'react';
import {letters} from './letters';
import './style.css';
export function BreadLogo(){
 const arrangement=[[-8,-5],[10,4],[1,-3],[-13,2],[7,-4],[-4,3],[-11,-2],[8,5],[-3,-2]];
 const clipId=useId().replace(/:/g,'');
 const [cooked,setCooked]=useState(()=>letters.map(()=>false)),pointer=useRef<any>('mouse');
 const toggle=i=>setCooked(previous=>previous.map((value,index)=>index===i?!value:value));
 return <div className="bread-letter-logo" role="group" aria-label="Portfolio 面包字母" data-testid="bread-letter-logo">
  {letters.map((letter,i)=><button key={letter.id} className="bread-letter" data-letter={i} data-cooked={cooked[i]} type="button" aria-label={`${letter.char}，${cooked[i]?'烤过':'未烤'}，切换烘烤状态`} aria-pressed={cooked[i]} style={{flexBasis:letter.raw[2],transform:`translateY(${arrangement[i][0]}px) rotate(${arrangement[i][1]}deg)`}} onPointerEnter={e=>{if(e.pointerType!=='touch')toggle(i)}} onPointerDown={e=>{pointer.current=e.pointerType}} onClick={e=>{if(e.detail===0||pointer.current==='touch')toggle(i)}}>
   <svg viewBox={letter.raw.join(' ')} className={`bread-letter-image ${cooked[i]?'hidden':'visible'}`} aria-hidden="true"><defs><clipPath id={`${clipId}-${i}-raw`}><rect x={letter.raw[0]} y={letter.raw[1]} width={letter.raw[2]} height={letter.raw[3]}/></clipPath></defs><image href={letter.rawSrc||"https://toastfolio.pages.dev/assets/bread-letters/states-atlas.webp"} width={letter.assetSize?.[0]||2172} height={letter.assetSize?.[1]||724} clipPath={svgPaint(`${clipId}-${i}-raw`)}/></svg>
   <svg viewBox={letter.cooked.join(' ')} className={`bread-letter-image toasted ${cooked[i]?'visible':'hidden'}`} aria-hidden="true"><defs><clipPath id={`${clipId}-${i}-cooked`}><rect x={letter.cooked[0]} y={letter.cooked[1]} width={letter.cooked[2]} height={letter.cooked[3]}/></clipPath></defs><image href={letter.cookedSrc||"https://toastfolio.pages.dev/assets/bread-letters/states-atlas.webp"} width={letter.assetSize?.[0]||2172} height={letter.assetSize?.[1]||724} clipPath={svgPaint(`${clipId}-${i}-cooked`)}/></svg>
  </button>)}
 </div>;
}
