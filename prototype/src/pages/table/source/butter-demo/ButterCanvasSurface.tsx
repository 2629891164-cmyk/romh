import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { revealConfig as c } from './revealConfig';

export const ButterCanvasSurface = forwardRef<any, any>(function ButterCanvasSurface(
  { active, reduced, onProgress, onComplete },
  ref,
) {
  const canvas = useRef<any>(null);
  const data = useRef<any>(null);
  const last = useRef<any>(null);
  const done = useRef<any>(false);
  const epoch = useRef<any>(0);
  const callbacks = useRef<any>({ onProgress, onComplete });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);
  const [complete, setComplete] = useState(false);
  callbacks.current = { onProgress, onComplete };

  function paint() {
    const d = data.current;
    if (!d || !canvas.current) return;
    const ctx = canvas.current.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(d.original, 0, 0);
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(d.mask, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  }

  function reset() {
    epoch.current++;
    last.current = null;
    done.current = false;
    setComplete(false);
    const d = data.current;
    if (d) {
      const ctx = d.mask.getContext('2d');
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, c.width, c.height);
      paint();
    }
    callbacks.current.onProgress?.(0);
  }

  useEffect(() => {
    let cancelled = false;
    const load = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
      });
    Promise.all([load(c.original)])
      .then(([original]) => {
        if (cancelled) return;
        if (
          original.naturalWidth !== c.width ||
          original.naturalHeight !== c.height
        ) {
          throw Error('Butter images must share the configured dimensions');
        }
        const mask = document.createElement('canvas');
        mask.width = c.width;
        mask.height = c.height;
        const source = document.createElement('canvas');
        source.width = c.width;
        source.height = c.height;
        const ctx = source.getContext('2d', { willReadFrequently: true })!;
        ctx.drawImage(original, 0, 0);
        const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
        const meter = document.createElement('canvas');
        meter.width = 96;
        meter.height = 64;
        data.current = { original, mask, pixels, meter };
        reset();
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
      epoch.current++;
      data.current = null;
    };
  }, []);

  function stroke(x: number, y: number) {
    const d = data.current;
    if (!d || done.current) return;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || iy < 0 || ix >= c.width || iy >= c.height || d.pixels[(iy * c.width + ix) * 4 + 3] < 128) {
      last.current = null;
      return;
    }
    const previous = last.current || { x, y };
    if (last.current && Math.hypot(x - previous.x, y - previous.y) < 2) return;
    const ctx = d.mask.getContext('2d');
    const distance = Math.hypot(x - previous.x, y - previous.y);
    const steps = Math.max(1, Math.ceil(distance / 6));
    ctx.globalCompositeOperation = 'destination-out';
    Array.from({ length: steps + 1 }, (_, i) => i).forEach((i) => {
      const px = previous.x + ((x - previous.x) * i) / steps;
      const py = previous.y + ((y - previous.y) * i) / steps;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.32);
      ctx.scale(1, 0.48);
      const radius = (c.brushWidth / 2) * (1 + 0.035 * Math.sin(px * 0.17 + py * 0.11));
      const g = ctx.createRadialGradient(0, 0, radius * 0.65, 0, 0, radius);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.75, 'rgba(0,0,0,.9)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.restore();
    });
    last.current = { x, y };
    paint();
    const meter = d.meter.getContext('2d', { willReadFrequently: true });
    meter.clearRect(0, 0, 96, 64);
    meter.drawImage(d.mask, 0, 0, 96, 64);
    const alpha = meter.getImageData(0, 0, 96, 64).data;
    let count = 0;
    let removed = 0;
    Array.from({ length: 64 }, (_, yy) => yy).forEach((yy) => {
      Array.from({ length: 96 }, (_, xx) => xx).forEach((xx) => {
        const originalIndex = ((yy * 16 + 8) * c.width + xx * 16 + 8) * 4 + 3;
        const k = (yy * 96 + xx) * 4 + 3;
        if (d.pixels[originalIndex] > 128) {
          count++;
          removed += 1 - alpha[k] / 255;
        }
      });
    });
    const progress = count ? removed / count : 0;
    callbacks.current.onProgress?.(progress);
    if (progress >= c.threshold) {
      done.current = true;
      last.current = null;
      setComplete(true);
      callbacks.current.onComplete?.();
    }
  }

  useImperativeHandle(ref, () => ({ stroke, reset, end: () => { last.current = null; } }));
  useEffect(() => {
    if (!active) reset();
  }, [active]);

  return (
    <motion.div
      className="butter-canvas-surface"
      data-ready={ready}
      data-complete={complete}
      initial={false}
      animate={{ opacity: active && ready ? 1 : 0 }}
      transition={{ duration: reduced ? 0.05 : 0.25 }}
    >
      <div className="butter-text-photo" role="img" aria-label="黄油上的 EMAIL 凹刻文字">
        <svg viewBox="0 0 1536 1024" width="100%" height="100%" aria-hidden="true"><rect width="1536" height="1024" fill="#e8c97a"/><text x="768" y="512" textAnchor="middle" dominantBaseline="middle" fill="#674626" fontFamily="Georgia, 'Noto Serif SC', serif" fontSize="72" letterSpacing="6">Email 2629891164@qq.com</text></svg>
      </div>
      <motion.canvas
        ref={canvas}
        width={c.width}
        height={c.height}
        data-testid="butter-mask-canvas"
        aria-hidden="true"
        initial={false}
        animate={{ opacity: complete ? 0 : 1 }}
        transition={{ duration: reduced ? 0.05 : 0.85 }}
      />
      {c.links.map((link) => {
        const configured = /^https?:\/\//.test(link.url);
        const boxStyle: React.CSSProperties = {
          left: `${(link.x / c.width) * 100}%`,
          top: `${(link.y / c.height) * 100}%`,
          width: `${(link.w / c.width) * 100}%`,
          height: `${(link.h / c.height) * 100}%`,
          pointerEvents: active && complete ? 'auto' : 'none',
        };
        if (configured && complete) {
          return (
            <a
              key={link.id}
              className="butter-image-link"
              data-link={link.id}
              aria-label={link.label}
              tabIndex={0}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              onPointerDown={(e) => e.stopPropagation()}
              style={boxStyle}
            />
          );
        }
        return (
          <button
            key={link.id}
            type="button"
            className="butter-image-link"
            data-link={link.id}
            aria-label={configured ? link.label : `${link.label}（链接待配置）`}
            aria-disabled={!complete || !configured}
            disabled={!complete}
            tabIndex={complete ? 0 : -1}
            onPointerDown={(e) => e.stopPropagation()}
            style={boxStyle}
          />
        );
      })}
      {error && (
        <span role="alert" className="sr-only">
          黄油图片加载失败，请刷新重试。
        </span>
      )}
    </motion.div>
  );
});
