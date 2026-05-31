import React, { useEffect, useRef, useCallback } from 'react';
import type { SimulationParams } from '../utils/physics';
import type { HeadShape } from '../utils/physics';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface WatermillCanvasProps {
  params: SimulationParams;
  isRunning: boolean;
  wheelAngle: number;
  headPosition: number;
  onPound: () => void;
}

const SHAPE_COLORS: Record<HeadShape, { fill: string; stroke: string; highlight: string }> = {
  flat: { fill: '#696969', stroke: '#3A3A3A', highlight: '#9E9E9E' },
  round: { fill: '#787878', stroke: '#444444', highlight: '#AAAAAA' },
  sharp: { fill: '#5A5A5A', stroke: '#2A2A2A', highlight: '#888888' },
};

const WatermillCanvas: React.FC<WatermillCanvasProps> = ({
  params,
  isRunning,
  wheelAngle,
  headPosition,
  onPound,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPoundRef = useRef(false);
  const particlesRef = useRef<Particle[]>([]);
  const waterDropsRef = useRef<Particle[]>([]);
  const timeRef = useRef(0);

  const drawHeadShape = useCallback((
    ctx: CanvasRenderingContext2D,
    shape: HeadShape,
    cx: number,
    cy: number,
    size: number
  ) => {
    const colors = SHAPE_COLORS[shape];
    const gradient = ctx.createRadialGradient(cx - size * 0.2, cy - size * 0.2, size * 0.1, cx, cy, size);
    gradient.addColorStop(0, colors.highlight);
    gradient.addColorStop(0.5, colors.fill);
    gradient.addColorStop(1, colors.stroke);
    ctx.fillStyle = gradient;

    if (shape === 'flat') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.5, cy - size * 0.3);
      ctx.lineTo(cx - size * 0.5, cy + size * 0.35);
      ctx.lineTo(cx + size * 0.5, cy + size * 0.35);
      ctx.lineTo(cx + size * 0.5, cy - size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = colors.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else if (shape === 'round') {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.35, cy - size * 0.3);
      ctx.quadraticCurveTo(cx - size * 0.35, cy + size * 0.45, cx, cy + size * 0.5);
      ctx.quadraticCurveTo(cx + size * 0.35, cy + size * 0.45, cx + size * 0.35, cy - size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = colors.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.4, cy - size * 0.3);
      ctx.lineTo(cx - size * 0.15, cy + size * 0.5);
      ctx.lineTo(cx, cy + size * 0.65);
      ctx.lineTo(cx + size * 0.15, cy + size * 0.5);
      ctx.lineTo(cx + size * 0.4, cy - size * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = colors.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }, []);

  const spawnImpactParticles = useCallback((cx: number, cy: number) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < 15; i++) {
      const angle = (Math.random() * Math.PI) - Math.PI;
      const speed = 2 + Math.random() * 5;
      newParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        life: 1,
        maxLife: 0.4 + Math.random() * 0.4,
        size: 2 + Math.random() * 4,
        color: Math.random() > 0.5 ? '#F5DEB3' : '#DEB887',
      });
    }
    particlesRef.current.push(...newParticles);
  }, []);

  const spawnWaterDrops = useCallback((cx: number, cy: number) => {
    const newDrops: Particle[] = [];
    for (let i = 0; i < 8; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.8;
      const speed = 3 + Math.random() * 4;
      newDrops.push({
        x: cx + (Math.random() - 0.5) * 30,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        maxLife: 0.3 + Math.random() * 0.3,
        size: 1.5 + Math.random() * 3,
        color: 'rgba(100, 180, 255, 0.8)',
      });
    }
    waterDropsRef.current.push(...newDrops);
  }, []);

  const draw = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number, deltaTime: number) => {
    timeRef.current += deltaTime;
    ctx.clearRect(0, 0, width, height);

    const skyGradient = ctx.createLinearGradient(0, 0, 0, height);
    skyGradient.addColorStop(0, '#4A90D9');
    skyGradient.addColorStop(0.3, '#87CEEB');
    skyGradient.addColorStop(0.55, '#B8D4E8');
    skyGradient.addColorStop(0.6, '#8B7355');
    skyGradient.addColorStop(1, '#5B4329');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#2D8B2D';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.52);
    ctx.quadraticCurveTo(width * 0.2, height * 0.42, width * 0.4, height * 0.50);
    ctx.quadraticCurveTo(width * 0.6, height * 0.44, width * 0.8, height * 0.48);
    ctx.quadraticCurveTo(width * 0.9, height * 0.46, width, height * 0.50);
    ctx.lineTo(width, height * 0.60);
    ctx.lineTo(0, height * 0.60);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#1E6B1E';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.56);
    ctx.quadraticCurveTo(width * 0.3, height * 0.50, width * 0.5, height * 0.54);
    ctx.quadraticCurveTo(width * 0.7, height * 0.49, width, height * 0.53);
    ctx.lineTo(width, height * 0.60);
    ctx.lineTo(0, height * 0.60);
    ctx.closePath();
    ctx.fill();

    const waterY = height * 0.75;
    const waterGradient = ctx.createLinearGradient(0, waterY - 30, 0, waterY + 50);
    waterGradient.addColorStop(0, 'rgba(70, 130, 180, 0.8)');
    waterGradient.addColorStop(0.5, 'rgba(30, 144, 255, 0.9)');
    waterGradient.addColorStop(1, 'rgba(0, 80, 130, 0.95)');
    ctx.fillStyle = waterGradient;
    ctx.fillRect(0, waterY - 30, width, 80);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const waveOffset = timeRef.current * 2 + i * 1.5;
      for (let x = 0; x < width; x += 8) {
        const y = waterY - 22 + i * 12 + Math.sin((x / 40) + waveOffset) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    const wheelCenterX = width * 0.22;
    const wheelCenterY = height * 0.42;
    const wheelRadius = Math.min(width, height) * 0.20;

    ctx.save();
    ctx.translate(wheelCenterX, wheelCenterY);
    ctx.rotate(wheelAngle);

    const wheelGradient = ctx.createRadialGradient(0, 0, wheelRadius * 0.15, 0, 0, wheelRadius);
    wheelGradient.addColorStop(0, '#9B6B3D');
    wheelGradient.addColorStop(0.4, '#8B5A2B');
    wheelGradient.addColorStop(0.8, '#6B4226');
    wheelGradient.addColorStop(1, '#4A2F1A');
    ctx.fillStyle = wheelGradient;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3E2415';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#5D3A20';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius * 0.7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#4A2F1A';
    ctx.beginPath();
    ctx.arc(0, 0, wheelRadius * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2E1A0F';
    ctx.lineWidth = 3;
    ctx.stroke();

    const numPaddles = 12;
    for (let i = 0; i < numPaddles; i++) {
      const angle = (i / numPaddles) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);

      const paddleLength = wheelRadius * 0.38;
      const paddleWidth = wheelRadius * 0.09;

      const paddleGradient = ctx.createLinearGradient(0, -paddleWidth / 2, 0, paddleWidth / 2);
      paddleGradient.addColorStop(0, '#A08060');
      paddleGradient.addColorStop(0.5, '#8B7355');
      paddleGradient.addColorStop(1, '#6B5344');
      ctx.fillStyle = paddleGradient;

      ctx.fillRect(wheelRadius * 0.48, -paddleWidth / 2, paddleLength, paddleWidth);
      ctx.strokeStyle = '#4A3728';
      ctx.lineWidth = 1;
      ctx.strokeRect(wheelRadius * 0.48, -paddleWidth / 2, paddleLength, paddleWidth);

      ctx.restore();
    }

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(angle);
      ctx.strokeStyle = '#5D3A20';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wheelRadius * 0.12, 0);
      ctx.lineTo(wheelRadius * 0.48, 0);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    const axleGradient = ctx.createLinearGradient(wheelCenterX - 30, wheelCenterY, wheelCenterX + 30, height * 0.6);
    axleGradient.addColorStop(0, '#8B7355');
    axleGradient.addColorStop(1, '#5B4329');
    ctx.fillStyle = axleGradient;
    ctx.beginPath();
    ctx.moveTo(wheelCenterX - 22, wheelCenterY + 8);
    ctx.lineTo(wheelCenterX - 45, height * 0.6);
    ctx.lineTo(wheelCenterX + 45, height * 0.6);
    ctx.lineTo(wheelCenterX + 22, wheelCenterY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3E2415';
    ctx.lineWidth = 2;
    ctx.stroke();

    if (isRunning) {
      const paddleBottomY = wheelCenterY + wheelRadius + 5;
      if (paddleBottomY > waterY - 35) {
        spawnWaterDrops(wheelCenterX, waterY - 25);
      }
    }

    const leverPivotX = width * 0.52;
    const leverPivotY = height * 0.38;
    const leverLength = Math.min(width, height) * 0.38;
    const leverAngle = (headPosition - 0.5) * 0.35;

    ctx.save();
    ctx.translate(leverPivotX, leverPivotY);
    ctx.rotate(leverAngle);

    const leverGradient = ctx.createLinearGradient(-leverLength / 2, -14, leverLength / 2, 14);
    leverGradient.addColorStop(0, '#9B7B55');
    leverGradient.addColorStop(0.3, '#B09070');
    leverGradient.addColorStop(0.7, '#A08060');
    leverGradient.addColorStop(1, '#7B5B3B');
    ctx.fillStyle = leverGradient;
    ctx.beginPath();
    ctx.roundRect(-leverLength / 2, -10, leverLength, 20, 5);
    ctx.fill();
    ctx.strokeStyle = '#4A3728';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (let i = 0; i < 5; i++) {
      const grainX = -leverLength / 2 + (i + 0.5) * (leverLength / 5);
      ctx.strokeStyle = 'rgba(74, 55, 40, 0.3)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(grainX, -8);
      ctx.lineTo(grainX + 5, 8);
      ctx.stroke();
    }

    ctx.fillStyle = '#5D4037';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#795548';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    const headX = leverLength / 2 - 15;
    const headY = 22;
    const headSize = 42;

    drawHeadShape(ctx, params.headShape, headX, headY, headSize);

    ctx.restore();

    const mortarX = width * 0.70;
    const mortarY = height * 0.64;
    const mortarWidth = 85;
    const mortarHeight = 65;

    const mortarGradient = ctx.createRadialGradient(mortarX, mortarY - 10, 8, mortarX, mortarY, mortarWidth);
    mortarGradient.addColorStop(0, '#A09080');
    mortarGradient.addColorStop(0.5, '#7B6B5B');
    mortarGradient.addColorStop(1, '#4B3B2B');
    ctx.fillStyle = mortarGradient;
    ctx.beginPath();
    ctx.moveTo(mortarX - mortarWidth / 2, mortarY - mortarHeight / 2);
    ctx.quadraticCurveTo(mortarX - mortarWidth / 2 - 12, mortarY + mortarHeight / 2, mortarX - mortarWidth / 3, mortarY + mortarHeight / 2);
    ctx.lineTo(mortarX + mortarWidth / 3, mortarY + mortarHeight / 2);
    ctx.quadraticCurveTo(mortarX + mortarWidth / 2 + 12, mortarY + mortarHeight / 2, mortarX + mortarWidth / 2, mortarY - mortarHeight / 2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3A2A1A';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#F0D8A8';
    ctx.beginPath();
    ctx.ellipse(mortarX, mortarY - mortarHeight / 4, mortarWidth / 2 - 8, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    for (let i = 0; i < 6; i++) {
      const rx = mortarX + (Math.sin(i * 1.7 + timeRef.current) * 0.5) * (mortarWidth / 2 - 15);
      const ry = mortarY - mortarHeight / 4 + (Math.cos(i * 2.3) * 0.5) * 12;
      ctx.beginPath();
      ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    const headWorldX = leverPivotX + (leverLength / 2 - 15) * Math.cos(leverAngle) + 22 * Math.sin(leverAngle);
    const headWorldY = leverPivotY + (leverLength / 2 - 15) * Math.sin(leverAngle) + 22 * Math.cos(leverAngle);

    const isPounding = headPosition < 0.08 && isRunning;
    if (isPounding && !lastPoundRef.current) {
      spawnImpactParticles(mortarX, mortarY - mortarHeight / 4);
    }
    lastPoundRef.current = isPounding;

    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life -= deltaTime / p.maxLife;
      const radius = Math.max(0.1, p.size * p.life);
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    waterDropsRef.current = waterDropsRef.current.filter(p => p.life > 0);
    for (const p of waterDropsRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life -= deltaTime / p.maxLife;
      const radius = Math.max(0.1, p.size * p.life);
      ctx.globalAlpha = Math.max(0, p.life) * 0.8;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const frameThickness = 18;
    ctx.strokeStyle = '#6B4226';
    ctx.lineWidth = frameThickness;
    ctx.strokeRect(frameThickness / 2, frameThickness / 2, width - frameThickness, height - frameThickness);
    ctx.strokeStyle = '#4A2F1A';
    ctx.lineWidth = 3;
    ctx.strokeRect(frameThickness - 1, frameThickness - 1, width - frameThickness * 2 + 2, height - frameThickness * 2 + 2);

    ctx.fillStyle = '#5D3A20';
    const cornerSize = 35;
    [[12, 12], [width - cornerSize - 12, 12], [12, height - cornerSize - 12], [width - cornerSize - 12, height - cornerSize - 12]].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx + cornerSize / 2, cy + cornerSize / 2, cornerSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3E2415';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'left';
    const shapeLabel = params.headShape === 'flat' ? '平头' : params.headShape === 'round' ? '圆头' : '尖头';
    ctx.fillText(`碓头: ${shapeLabel}`, frameThickness + 8, frameThickness + 18);

    if (isPounding) {
      ctx.fillStyle = 'rgba(255, 100, 50, 0.3)';
      ctx.beginPath();
      ctx.arc(mortarX, mortarY - mortarHeight / 4, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [wheelAngle, headPosition, params.headShape, isRunning, drawHeadShape, spawnImpactParticles, spawnWaterDrops]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let lastTime = performance.now();

    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const animate = () => {
      const now = performance.now();
      const deltaTime = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const rect = canvas.getBoundingClientRect();
      draw(ctx, rect.width, rect.height, deltaTime);
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [draw]);

  useEffect(() => {
    if (headPosition < 0.1 && !lastPoundRef.current && isRunning) {
      onPound();
    }
  }, [headPosition, isRunning, onPound]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-lg shadow-2xl"
      style={{ aspectRatio: '16/9' }}
    />
  );
};

export default WatermillCanvas;
