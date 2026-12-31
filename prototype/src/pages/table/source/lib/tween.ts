type EasingName = 'linear' | 'power2.inOut' | 'power3.out' | 'back.out(1.15)' | string;

const EASINGS: Record<string, (t: number) => number> = {
  linear: (t) => t,
  'power2.inOut': (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  'power3.out': (t) => 1 - Math.pow(1 - t, 4),
  'back.out(1.15)': (t) => {
    const c1 = 1.15;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

function getEase(name?: EasingName): (t: number) => number {
  if (!name) return EASINGS.linear;
  return EASINGS[name] || EASINGS['power3.out'];
}

const transformCache = new WeakMap<HTMLElement, { x: number; y: number }>();

export function tweenSet(el: HTMLElement | null, props: { x?: number; y?: number }) {
  if (!el) return;
  const prev = transformCache.get(el) || { x: 0, y: 0 };
  const next = {
    x: props.x !== undefined ? props.x : prev.x,
    y: props.y !== undefined ? props.y : prev.y,
  };
  transformCache.set(el, next);
  el.style.transform = `translate3d(${next.x}px, ${next.y}px, 0)`;
}

type Step =
  | { kind: 'to'; target: Record<string, number>; vars: Record<string, any>; duration: number; ease: string }
  | { kind: 'call'; fn: () => void };

export function createTimeline({ onUpdate }: { onUpdate?: () => void } = {}) {
  const steps: Step[] = [];
  let index = 0;
  let stepStart: number | null = null;
  let initialSnapshot: Record<string, number> | null = null;
  let elapsedBeforePause = 0;
  let paused = false;
  let killed = false;
  let raf = 0;
  let started = false;

  const scheduleNext = () => {
    if (killed || paused || raf) return;
    raf = requestAnimationFrame(tick);
  };

  const tick = (now: number) => {
    raf = 0;
    if (killed || paused || index >= steps.length) return;

    const step = steps[index];
    if (step.kind === 'call') {
      index++;
      stepStart = null;
      initialSnapshot = null;
      elapsedBeforePause = 0;
      step.fn();
      if (!killed && !paused && index < steps.length) {
        tick(now);
      }
      return;
    }

    if (stepStart === null) {
      stepStart = now - elapsedBeforePause * 1000;
      elapsedBeforePause = 0;
      initialSnapshot = {};
      Object.keys(step.vars).forEach((k) => {
        if (typeof step.vars[k] === 'number' && !['duration'].includes(k)) {
          initialSnapshot![k] = typeof step.target[k] === 'number' ? step.target[k] : 0;
        }
      });
    }

    const durMs = Math.max(0, step.duration * 1000);
    const raw = durMs <= 0 ? 1 : Math.min(1, (now - stepStart) / durMs);
    const eased = getEase(step.ease)(raw);

    if (initialSnapshot) {
      Object.keys(initialSnapshot).forEach((k) => {
        const from = initialSnapshot![k];
        const to = step.vars[k] as number;
        step.target[k] = from + (to - from) * eased;
      });
    }

    onUpdate?.();

    if (raw >= 1) {
      index++;
      stepStart = null;
      initialSnapshot = null;
      elapsedBeforePause = 0;
      if (!killed && !paused && index < steps.length) {
        tick(now);
      }
      return;
    }

    scheduleNext();
  };

  const api = {
    to(target: Record<string, any>, vars: Record<string, any>) {
      const { duration = 0, ease = 'power3.out', ...rest } = vars;
      steps.push({ kind: 'to', target, vars: rest, duration, ease });
      if (!started) {
        started = true;
        scheduleNext();
      } else if (!paused && !raf) {
        scheduleNext();
      }
      return api;
    },
    call(fn: () => void) {
      steps.push({ kind: 'call', fn });
      if (!started) {
        started = true;
        scheduleNext();
      } else if (!paused && !raf) {
        scheduleNext();
      }
      return api;
    },
    pause() {
      if (killed || paused) return api;
      paused = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (stepStart !== null) {
        elapsedBeforePause = Math.max(0, (performance.now() - stepStart) / 1000);
        stepStart = null;
      }
      return api;
    },
    resume() {
      if (killed || !paused) return api;
      paused = false;
      scheduleNext();
      return api;
    },
    kill() {
      killed = true;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      steps.splice(0, steps.length);
    },
  };

  return api;
}
