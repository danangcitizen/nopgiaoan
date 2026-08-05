import { useEffect, useRef, useState } from "react";

interface AnimatedNumberProps {
  value: number;
  duration?: number;
}

export default function AnimatedNumber({
  value,
  duration = 1000,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(0);

  const frame = useRef<number | null>(null);
  const previous = useRef(0);

  useEffect(() => {
    const from = previous.current;
    const to = value;

    if (from === to) return;

    let start: number | null = null;

    // EaseOutCubic (mượt hơn Expo cho dashboard)
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);

    const update = (time: number) => {
      if (start === null) start = time;

      const progress = Math.min((time - start) / duration, 1);

      const current = Math.round(
        from + (to - from) * ease(progress)
      );

      setDisplay((prev) => (prev === current ? prev : current));

      if (progress < 1) {
        frame.current = requestAnimationFrame(update);
      } else {
        previous.current = to;
        setDisplay(to);
      }
    };

    if (frame.current) {
      cancelAnimationFrame(frame.current);
    }

    frame.current = requestAnimationFrame(update);

    return () => {
      if (frame.current) {
        cancelAnimationFrame(frame.current);
      }
    };
  }, [value, duration]);

  return <span>{display.toLocaleString()}</span>;
}