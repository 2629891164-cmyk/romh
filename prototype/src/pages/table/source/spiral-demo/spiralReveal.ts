import {clamp} from './trackMotion';
const smooth=value=>{const t=clamp(value,0,1);return t*t*(3-2*t)};
export const REVEAL_KEYS=['revealDuration','revealStagger','revealSpeed','revealEasing','revealDirection','revealOvershoot'];
export const revealSignature=config=>REVEAL_KEYS.map(key=>config[key]).join('|');
export function revealEase(value,curve){
 const t=clamp(value,0,1);
 if(curve==='linear')return t;
 if(curve==='easeOutCubic')return 1-(1-t)**3;
 return Math.sin(t*Math.PI/2);
}
// One elapsed clock, one path offset and one visible interval. No photo timers.
export class SpiralReveal{
 enabled: boolean; reduced: boolean; sceneDelay: number; elapsed = 0; active = false;
 constructor(enabled: boolean, reduced = false, sceneDelay = 0.3) {this.enabled=enabled;this.reduced=reduced;this.sceneDelay=sceneDelay;this.restart()}
 restart(){this.elapsed=0;this.active=this.enabled}
 advance(dt,config,ready){
  if(!this.active)return;
  const duration=this.reduced?.18:config.revealDuration;
  this.elapsed+=Math.max(0,dt);
  if(!ready)this.elapsed=Math.min(this.elapsed,this.reduced?0:this.sceneDelay);
  if(this.elapsed>=duration){this.elapsed=duration;this.active=false}
 }
 sample(config,count){
  const duration=this.reduced?.18:config.revealDuration;
  const scene=this.reduced?0:this.sceneDelay;
  const progress=this.active?clamp((this.elapsed-scene)/(duration-scene),0,1):1;
  const direction=(config.revealDirection==='up'?-1:1)*config.trackDirection;
  const travel=Math.min(Math.PI*2,config.spacing*Math.min(4,Math.max(2,count*.18))*config.revealSpeed);
  const tail=clamp((progress-.7)/.3,0,1);
  // A tiny settling lobe; position AND velocity both meet zero at the handoff.
  const overshoot=config.revealOvershoot*16*tail*tail*(1-tail)*(1-tail);
  const offset=this.active&&!this.reduced?direction*(-travel*(1-revealEase(progress,config.revealEasing))+overshoot):0;
  return {active:this.active, visibleSpan: 0 as number,progress,offset,duration,scene,elapsed:this.elapsed,reduced:this.reduced,
   phase:!this.active?'complete':this.elapsed<scene?'scene':progress<.79?'revealing':'settling'};
 }
}
export function revealOpacity(point,count,config,state){
 if(!state.active)return 1;
 if(state.reduced)return smooth(state.progress);
 if(state.elapsed<=state.scene)return 0;
 const span=state.duration-state.scene;
 const gap=Math.min(config.revealStagger,Math.max(0,(span-.35)/Math.max(1,count-1)));
 const fadeDuration=span-gap*Math.max(0,count-1);
 const down=clamp(point.t/(state.visibleSpan||count*config.spacing)*config.trackDirection+.5,0,1);
 const order=config.revealDirection==='up'?1-down:down;
 return smooth((state.elapsed-state.scene-order*Math.max(0,count-1)*gap)/fadeDuration);
}
