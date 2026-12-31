import React from 'react';
import {receiptConfig as c} from './config';
export const texture={src:'https://toastfolio.pages.dev/assets/receipt/paper-texture.webp',w:793,h:1983,crop:[64,76,656,1820]};
export function PaperTexture({curl=false,full=c.full}){
 if(curl)return <svg className="receipt-curl-texture" viewBox="64 1660 656 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><image href={texture.src} width={texture.w} height={texture.h}/></svg>;
 const [, ,w,h]=texture.crop,tileHeight=c.width*h/w;
 return <div className="receipt-texture" aria-hidden="true">{Array.from({length:Math.ceil(full/tileHeight)},(_,i)=><svg className="receipt-texture-strip" key={i} viewBox={texture.crop.join(' ')} preserveAspectRatio="none" style={{top:i*tileHeight,height:tileHeight+.5,transform:i%2?'scaleY(-1)':undefined}}><image href={texture.src} width={texture.w} height={texture.h}/></svg>)}</div>;
}
