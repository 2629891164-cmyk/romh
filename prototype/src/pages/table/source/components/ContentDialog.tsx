import React, {useEffect,useRef} from 'react';
import {sections} from '../data/content';
import {BreadIcon} from './ToastCases';
export function ContentDialog({section,onClose}){
  const ref=useRef<any>(null),data=sections[section];
  useEffect(()=>{if(!data)return;const dialog=ref.current;dialog.showModal();return()=>{if(dialog.open)dialog.close()}},[section]);
  return <dialog className="content-dialog" ref={ref} aria-labelledby="section-title" onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    {data&&<div className="dialog-inner"><button type="button" className={`dialog-close${section==='elsewhere'?' bread-dialog-close':''}`} aria-label="关闭并返回早餐桌" onClick={onClose}>{section==='elsewhere'?<BreadIcon type="close"/>:'×'}</button><p className="eyebrow">{data.eyebrow}</p><h2 id="section-title">{data.title}</h2><p className="dialog-intro">{data.intro}</p><p>{data.body}</p>{data.demo&&<p className="demo-label">示例内容 · 尚未接入正式项目</p>}<button type="button" className="text-button" onClick={onClose}>← 返回早餐桌</button></div>}
  </dialog>;
}
