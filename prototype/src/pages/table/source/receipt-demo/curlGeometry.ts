export function makeCurlGeometry(progress: number, length = 64, width = 300, steps = 48) {
  const p = Math.max(0, Math.min(1, progress));
  const span = length * (1 - p);
  const angle = 2.72 * (1 - p);
  if (span < 0.06) return { span: 0, width, rows: [], tip: 0, bottom: 0 };
  const ds = span / steps;
  const rows: any[] = [];
  let y = 0;
  let z = 0;
  let bottom = 0;
  Array.from({ length: steps }, (_, i) => i).forEach((i) => {
    const u = (i + 0.5) / steps;
    const theta = angle * Math.pow(u, 1.35);
    const y0 = y;
    y += Math.cos(theta) * ds;
    z += Math.sin(theta) * ds;
    const py0 = y0;
    const py1 = y;
    bottom = Math.max(bottom, py1);
    const back = Math.cos(theta) < 0;
    const illumination = back
      ? Math.max(0, -Math.cos(theta) * 0.8 - Math.sin(theta) * 0.2)
      : Math.max(0, Math.cos(theta) * 0.82 + Math.sin(theta) * 0.45);
    rows.push({
      s: i * ds,
      ds,
      y0: py0,
      y1: py1,
      z,
      theta,
      back,
      shade: Math.max(0, Math.min(0.13, (1 - illumination) * 0.12)),
      highlight: back ? 0 : Math.max(0, (illumination - 0.9) * 0.15),
    });
  });
  return { span, width, rows, tip: y, bottom };
}
