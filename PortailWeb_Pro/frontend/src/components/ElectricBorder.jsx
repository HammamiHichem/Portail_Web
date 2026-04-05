import { useEffect, useRef } from "react";
import "./ElectricBorder.css";

const ElectricBorder = ({
  children,
  color = "#ed1c24",
  speed = 1,
  borderRadius = 16,
  className,
  style,
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const animationRef = useRef(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      // On réduit la marge interne (plus besoin de 120px car plus de zigzag)
      const padding = 20;
      canvas.width = (rect.width + padding) * dpr;
      canvas.height = (rect.height + padding) * dpr;
      canvas.style.width = `${rect.width + padding}px`;
      canvas.style.height = `${rect.height + padding}px`;
      ctx.scale(dpr, dpr);
      return {
        width: rect.width + padding,
        height: rect.height + padding,
        padding: padding / 2,
      };
    };

    let { width, height, padding } = updateSize();

    const draw = (currentTime) => {
      timeRef.current = currentTime / 1000;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = width - padding * 2;
      const h = height - padding * 2;

      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";

      // Animation du "Dash" (le segment qui tourne)
      ctx.setLineDash([150, 300]); // Longueur du trait, Espace vide
      ctx.lineDashOffset = -timeRef.current * 200 * speed; // Vitesse de rotation

      // Dessin d'un rectangle arrondi parfait
      ctx.beginPath();
      ctx.roundRect(padding, padding, w, h, borderRadius);
      ctx.stroke();

      animationRef.current = requestAnimationFrame(draw);
    };

    const ro = new ResizeObserver(() => {
      const size = updateSize();
      width = size.width;
      height = size.height;
      padding = size.padding;
    });

    ro.observe(container);
    animationRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationRef.current);
      ro.disconnect();
    };
  }, [color, speed, borderRadius]);

  return (
    <div
      ref={containerRef}
      className={`electric-border ${className ?? ""}`}
      style={{ "--electric-border-color": color, borderRadius, ...style }}
    >
      <div className="eb-canvas-container">
        <canvas ref={canvasRef} />
      </div>
      <div className="eb-layers">
        <div className="eb-glow-1" />
        <div className="eb-background-glow" />
      </div>
      <div className="eb-content">{children}</div>
    </div>
  );
};

export default ElectricBorder;
