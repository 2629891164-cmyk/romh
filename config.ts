const root='https://toastfolio.pages.dev/assets/toaster-demo/';
export const config={
 scene:{w:1000,h:750},
 assets:{original:root+'toaster-original.webp',clean:root+'toaster-clean-generated.webp',raw:root+'bread-raw.webp',cooked:root+'bread-cooked.webp'},
 source:{w:1684,h:934,x:1031,y:168,wVisible:560,hVisible:541},
 body:{x:360,y:170,w:560,h:541},
 // Original pixel coordinates, relative to the visible machine's top-left.
 slot:[[137,109],[173,79],[397,173],[361,204]],
 patch:'M 433 248 Q 477 227 516 242 L 561 262 L 561 326 L 492 348 L 431 314 Z',
 lever:'M 474 277 L 487 270 L 508 255 Q 512 253 516 257 L 542 276 Q 548 281 540 289 L 516 306 Q 511 310 504 307 L 482 298 L 480 286 L 472 286 Z',
 front:'M 0 50 L 137 109 L 361 204 L 397 173 L 560 245 L 560 541 L 0 541 Z',
 bread:{crop:[189,414,970,998],w:225,h:231,rotation:7,loose:{x:55,y:300},loaded:{x:515,y:89},down:192,popOvershoot:25},
 leverMotion:{travel:92},
 pickup:{lift:6,polygon:[[-28,95],[40,20],[185,-65],[300,-65],[555,65],[588,170],[588,445],[440,569],[180,569],[-28,425]]},
 timing:{snap:.36,lower:.30,heat:.9,pop:.19,settle:.36,return:.25},
 ease:{snap:'power3.out',lower:'power2.inOut',pop:'power3.out',settle:'back.out(1.15)'}
};
export function contains(point: { x: number; y: number }, polygon: number[][]) {
  let inside = false;
  let j = polygon.length - 1;
  polygon.forEach(([xi, yi], i) => {
    const [xj, yj] = polygon[j];
    if ((yi > point.y) !== (yj > point.y) && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
    j = i;
  });
  return inside;
}
export function slotHit(point){const p={x:point.x-config.body.x,y:point.y-config.body.y};return contains(p,config.slot)}
export const clamp=value=>Math.max(0,Math.min(1,value));

export function machineHit(point){return contains({x:point.x-config.body.x,y:point.y-config.body.y},config.pickup.polygon)}
