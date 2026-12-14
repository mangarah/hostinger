"use client";

import { useEffect, useRef } from "react";

// Globe titik 3D sederhana: Fibonacci sphere + rotasi orthografis.
export function GlobeCanvas({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rgb = tone === "dark" ? "51,42,92" : "199,199,209";
    const points: { x: number; y: number; z: number }[] = [];
    const count = 900;

    for (let index = 0; index < count; index += 1) {
      const y = 1 - (index / (count - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = index * Math.PI * (3 - Math.sqrt(5));
      points.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
      });
    }

    let angle = 0;
    let frame = 0;
    let lastFrame = 0;

    function resize() {
      const ratio = window.devicePixelRatio || 1;
      const rect = canvas!.getBoundingClientRect();
      canvas!.width = rect.width * ratio;
      canvas!.height = rect.height * ratio;
      context!.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw(timestamp = 0) {
      if (!reduce) frame = requestAnimationFrame(draw);
      if (timestamp - lastFrame < 33) return;
      lastFrame = timestamp;
      const rect = canvas!.getBoundingClientRect();
      context!.clearRect(0, 0, rect.width, rect.height);
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const radius = Math.min(rect.width, rect.height) * 0.62;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      for (const point of points) {
        const x = point.x * cos - point.z * sin;
        const z = point.x * sin + point.z * cos;
        if (z < -0.2) continue;
        const perspective = 0.75 + z * 0.25;
        const alpha = 0.2 + Math.max(0, z) * 0.6;
        context!.fillStyle = `rgba(${rgb},${alpha})`;
        context!.beginPath();
        context!.arc(
          centerX + x * radius * perspective,
          centerY + point.y * radius * perspective * 0.92,
          1.4 * perspective,
          0,
          Math.PI * 2,
        );
        context!.fill();
      }

      if (!reduce) {
        angle += 0.0022;
      }
    }

    resize();
    draw(performance.now());

    function onResize() {
      resize();
      if (reduce) draw();
    }

    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [tone]);

  return <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />;
}
