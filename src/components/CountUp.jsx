import { useEffect, useState } from "react";

const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function CountUp({ to, suffix = "" }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let raf, start;
    const step = (t) => {
      start ??= t;
      const p = Math.min((t - start) / 900, 1);
      setV(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{reduce ? to : v}{suffix}</>;
}