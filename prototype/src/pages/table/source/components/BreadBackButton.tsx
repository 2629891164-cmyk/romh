import React from 'react';
import './breadBackButton.css';
export function BreadBackButton({onClick,className=''}){
 return <button type="button" className={`bread-back-button ${className}`} aria-label="返回悬浮贝果" onClick={onClick}><svg viewBox="130 305 1270 930" aria-hidden="true"><image href="https://toastfolio.pages.dev/assets/toast-ui/bread-back.webp" width="1536" height="1536"/></svg></button>;
}
