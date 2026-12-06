import { useEffect, useState } from "react";

// A renderer-style debug overlay measuring the page's own frame rate.
export function Hud() {
  const [stats, setStats] = useState({ fps: 0, ms: 0, frame: 0 });

  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let total = 0;
    let last = performance.now();

    const tick = (now: number) => {
      frames++;
      total++;
      if (now - last >= 500) {
        const ms = (now - last) / frames;
        setStats({ fps: Math.round(1000 / ms), ms, frame: total });
        frames = 0;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="hud" aria-hidden="true">
      <span className="live" />
      {stats.fps} fps · {stats.ms.toFixed(1)} ms · frame {String(stats.frame).padStart(6, "0")}
    </div>
  );
}
