export function sceneViewport(stageRef: any) {
  const r = stageRef?.current?.getBoundingClientRect();
  if (r && r.width > 0 && r.height > 0) {
    return { w: r.width, h: r.height, left: r.left, top: r.top };
  }
  const iw = typeof window !== 'undefined' && window.innerWidth > 0 ? window.innerWidth : 1440;
  const ih = typeof window !== 'undefined' && window.innerHeight > 0 ? window.innerHeight : 1024;
  return { w: iw, h: ih, left: 0, top: 0 };
}

export function watchScene(stageRef: any, update: () => void) {
  const root = stageRef?.current?.closest('.portfolio-shell');
  if (!root) return () => {};
  let frame = 0;
  const observer = new ResizeObserver(([entry]) => {
    const r = entry?.contentRect;
    if (r && (r.width <= 0 || r.height <= 0)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  });
  observer.observe(root);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}
