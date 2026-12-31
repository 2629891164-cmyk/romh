import {BreadBackButton} from '../components/BreadBackButton';
import React,{useEffect,useState} from 'react';
import {motion} from 'framer-motion';
// Items can contain image, video or text. Empty categories never pretend to be real work.
export function BagelGallery({category,onBack,reduced}: any){
 const [selected,setSelected]=useState<any>(null);
 useEffect(()=>{if(!selected)return;const key=(e:any)=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();setSelected(null)}if(e.key==='Tab'){e.preventDefault();(document.querySelector('.bagel-media-view button') as HTMLElement | null)?.focus()}};document.addEventListener('keydown',key,true);return()=>document.removeEventListener('keydown',key,true)},[selected]);
 return <motion.section className="bagel-gallery" data-category={category.id} initial={{opacity:0,y:reduced?0:18}} animate={{opacity:1,y:0}} transition={{duration:reduced?.08:.45}}>
  <BreadBackButton className="bagel-back" onClick={onBack}/>
  {category.items.length?<div className={`bagel-gallery-items type-${category.id}`}>{category.items.map(item=><article key={item.id}>
   <h2 className="bagel-item-title">{item.title}</h2>
   {item.image&&<button className="bagel-media-open" type="button" aria-label={`查看 ${item.title}`} onClick={()=>setSelected(item)}><img src={item.image} alt={item.alt||item.title} loading="lazy"/></button>}
   {item.video&&<video src={item.video} poster={item.poster} controls preload="metadata"/>}
   {item.description&&<p>{item.description}</p>}{item.text&&<div className="bagel-writing">{item.text}</div>}
  </article>)}</div>:<div className="bagel-gallery-empty"><span aria-hidden="true">—</span><p>{category.name}作品正在整理。</p></div>}
  {selected&&<div className="bagel-media-view" role="dialog" aria-modal="true" aria-label={selected.title} onClick={()=>setSelected(null)}><button autoFocus type="button" onClick={()=>setSelected(null)}>关闭图片</button><img src={selected.image} alt={selected.alt||selected.title}/></div>}
 </motion.section>;
}
