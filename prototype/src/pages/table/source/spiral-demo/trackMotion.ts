export const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
// Radians and radians/second, independent of frame rate or card spacing.
export class TrackMotion{
 config: any; reduced: boolean; progress: number; velocity: number; drag: any; paused: boolean;
 constructor(config: any, reduced = false) {this.config=config;this.reduced=reduced;this.progress=0;this.velocity=0;this.drag=null;this.paused=false}
 configure(config,reduced=this.reduced){this.config=config;this.reduced=reduced;this.velocity=reduced?0:clamp(this.velocity,-config.maxVelocity,config.maxVelocity)}
 stop(){this.velocity=0;this.drag=null}
 freeze(){this.stop();this.paused=true}
 resume(){this.paused=false;this.velocity=0}
 begin(time){if(this.paused)return;this.velocity=0;this.drag={start:this.progress,samples:[{time,position:this.progress}]}}
 move(distance,time){
  if(!this.drag||this.paused)return;
  const direction=this.config.reverse?-1:1;
  this.progress=this.drag.start+distance*this.config.dragSensitivity*direction;
  const samples = this.drag.samples;
  samples.push({time,position:this.progress});
  this.drag.samples = samples.filter((s: any, idx: number) => idx >= samples.length - 2 || s.time >= time - 85).slice(-24);
 }
 release(time,cancelled=false){
  if(!this.drag)return;
  const samples=this.drag.samples;
  this.drag=null;this.velocity=0;
  if(cancelled||this.reduced||time-samples.at(-1).time>90||samples.length<2)return;
  // Least-squares slope over a short window suppresses event timing spikes.
  const recent=samples.filter(sample=>sample.time>=time-100);
  if(recent.length<2||recent.at(-1).time-recent[0].time<12)return;
  const meanTime=recent.reduce((sum,sample)=>sum+sample.time,0)/recent.length;
  const meanPosition=recent.reduce((sum,sample)=>sum+sample.position,0)/recent.length;
  let covariance=0,variance=0;
  for(const sample of recent){covariance+=(sample.time-meanTime)*(sample.position-meanPosition);variance+=(sample.time-meanTime)**2}
  this.velocity=clamp(covariance/Math.max(1,variance)*1000*this.config.momentum,-this.config.maxVelocity,this.config.maxVelocity);
 }
 wheel(delta){
  if(this.paused||this.drag)return;
  const signed=clamp(delta,-300,300)*(this.config.reverse?-1:1)*this.config.wheelSensitivity;
  this.progress+=signed*.04;
  if(this.reduced){this.progress+=signed*.12;this.velocity=0;return}
  this.velocity=clamp(this.velocity+signed*this.config.momentum,-this.config.maxVelocity,this.config.maxVelocity);
 }
 advance(dt){
  if(this.paused||this.drag||!this.velocity)return false;
  const friction=this.config.friction;
  const decay=Math.exp(-friction*dt);
  this.progress+=this.velocity*(1-decay)/friction;
  this.velocity*=decay;
  if(Math.abs(this.velocity)<this.config.stopThreshold)this.velocity=0;
  return !!this.velocity;
 }
}
export function normalizeWheel(event,height){return (Math.abs(event.deltaX)>Math.abs(event.deltaY)?event.deltaX:event.deltaY)*(event.deltaMode===1?16:event.deltaMode===2?height:1)}
