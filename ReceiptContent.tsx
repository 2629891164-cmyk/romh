import React from 'react';
import {ReceiptBarcode} from './ReceiptBarcode';
export function ReceiptContent(){
 return <article className="receipt-print" aria-label="Jade 的个人简介">
  <header className="receipt-print-header"><h2>PORTFOLIO</h2></header>
  <div className="receipt-print-rule"/>
  <div className="receipt-identity-block">
   <figure className="receipt-portrait"><svg viewBox="92 115 944 1172" role="img" aria-label="猫猫的个人照片"><image href="https://toastfolio.pages.dev/assets/receipt/cat-portrait.webp" width="1122" height="1402"/></svg></figure>
   <dl className="receipt-identity"><div><dt>NAME</dt><dd className="receipt-name">Jade</dd></div><div><dt>EMAIL</dt><dd className="receipt-email">2629891164@qq.com</dd></div></dl>
  </div>
  <div className="receipt-print-rule"/>
  <section className="receipt-section"><h3>EDUCATION</h3><p className="receipt-dates">2026.12</p><p className="receipt-education-line">Media Art Coursework</p></section>
  <div className="receipt-print-rule"/>
  <section className="receipt-section receipt-experience"><h3>EXPERIENCE</h3>
   <p className="receipt-bio">I am interested in how images, sound, code, and interaction can create experiences rather than just pictures. My work includes video, animation, interactive web art, and posters. Media art, to me, is about creating moments of attention — slowing things down and inviting people to look again.</p>
  </section>
  <footer className="receipt-print-footer"><div className="receipt-print-rule"/><ReceiptBarcode/><p>THANK YOU!</p></footer>
 </article>;
}
