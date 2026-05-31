import React, { useEffect, useRef } from 'react';

export interface ByShapeData {
  shape: string;
  avgEfficiency: number;
  avgPressure: number;
  avgImpactEnergy: number;
  count: number;
}

interface EfficiencyHistoryItem {
  id: number;
  efficiency: number;
  headShape: string;
  timestamp: string;
}

interface EfficiencyChartProps {
  byShape: ByShapeData[];
  snapshots: EfficiencyHistoryItem[];
}

const SHAPE_LABELS: Record<string, string> = {
  flat: '平头',
  round: '圆头',
  sharp: '尖头',
};

const SHAPE_COLORS: Record<string, string> = {
  flat: '#A08060',
  round: '#D4A04A',
  sharp: '#8B5A2B',
};

const EfficiencyChart: React.FC<EfficiencyChartProps> = ({ byShape, snapshots }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;

    ctx.clearRect(0, 0, w, h);

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#78350f');
    bgGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1;
    ctx.strokeRect(6, 6, w - 12, h - 12);

    const halfW = w / 2 - 30;
    const chartH = h * 0.45;
    const chartTop = 35;
    const chartBottom = chartTop + chartH;
    const leftChartX = 25;
    const rightChartX = w / 2 + 5;

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('效率对比', leftChartX + halfW / 2, chartTop - 12);
    ctx.fillText('冲击压力对比', rightChartX + halfW / 2, chartTop - 12);

    const drawBarChart = (
      x: number,
      chartWidth: number,
      top: number,
      bottom: number,
      items: { label: string; value: number; color: string }[],
      unit: string
    ) => {
      const maxVal = Math.max(...items.map((i) => i.value), 1);
      const barCount = items.length;
      const gap = 12;
      const barWidth = (chartWidth - gap * (barCount + 1)) / barCount;

      ctx.strokeStyle = 'rgba(254, 243, 199, 0.15)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= 4; i++) {
        const y = top + (chartH / 4) * i;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + chartWidth, y);
        ctx.stroke();
      }

      items.forEach((item, idx) => {
        const bx = x + gap + idx * (barWidth + gap);
        const barH = (item.value / maxVal) * (chartH - 20);
        const by = bottom - barH;

        const grad = ctx.createLinearGradient(bx, by, bx, bottom);
        grad.addColorStop(0, item.color);
        grad.addColorStop(1, '#451a03');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(bx, by, barWidth, barH, [4, 4, 0, 0]);
        ctx.fill();

        ctx.strokeStyle = 'rgba(180, 83, 9, 0.6)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, barWidth, barH, [4, 4, 0, 0]);
        ctx.stroke();

        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 11px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.value.toFixed(1)}${unit}`, bx + barWidth / 2, by - 6);

        ctx.fillStyle = '#d97706';
        ctx.font = '10px "Microsoft YaHei", sans-serif';
        ctx.fillText(item.label, bx + barWidth / 2, bottom + 14);
      });
    };

    const efficiencyItems = byShape.map((d) => ({
      label: SHAPE_LABELS[d.shape] || d.shape,
      value: d.avgEfficiency,
      color: SHAPE_COLORS[d.shape] || '#D4A04A',
    }));

    const pressureItems = byShape.map((d) => ({
      label: SHAPE_LABELS[d.shape] || d.shape,
      value: d.avgPressure / 1000000,
      color: SHAPE_COLORS[d.shape] || '#D4A04A',
    }));

    if (efficiencyItems.length > 0) {
      drawBarChart(leftChartX, halfW, chartTop, chartBottom, efficiencyItems, '%');
    } else {
      ctx.fillStyle = '#92400e';
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('暂无数据', leftChartX + halfW / 2, chartTop + chartH / 2);
    }

    if (pressureItems.length > 0) {
      drawBarChart(rightChartX, halfW, chartTop, chartBottom, pressureItems, 'MPa');
    } else {
      ctx.fillStyle = '#92400e';
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('暂无数据', rightChartX + halfW / 2, chartTop + chartH / 2);
    }

    const timeChartTop = chartBottom + 40;
    const timeChartBottom = h - 30;
    const timeChartH = timeChartBottom - timeChartTop;
    const timeChartLeft = 40;
    const timeChartRight = w - 20;

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('效率变化趋势', w / 2, timeChartTop - 10);

    ctx.strokeStyle = 'rgba(254, 243, 199, 0.15)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= 4; i++) {
      const y = timeChartTop + (timeChartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(timeChartLeft, y);
      ctx.lineTo(timeChartRight, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#92400e';
    ctx.font = '9px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('100%', timeChartLeft - 4, timeChartTop + 4);
    ctx.fillText('0%', timeChartLeft - 4, timeChartBottom + 4);

    const reversed = [...snapshots].reverse();
    if (reversed.length > 0) {
      const timeChartW = timeChartRight - timeChartLeft;
      const step = timeChartW / Math.max(reversed.length - 1, 1);

      ctx.strokeStyle = 'rgba(217, 119, 6, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(timeChartLeft, timeChartBottom);
      for (let i = 0; i < reversed.length; i++) {
        const x = timeChartLeft + i * step;
        ctx.lineTo(x, timeChartBottom);
      }
      ctx.stroke();

      const lineGrad = ctx.createLinearGradient(timeChartLeft, timeChartTop, timeChartLeft, timeChartBottom);
      lineGrad.addColorStop(0, '#fbbf24');
      lineGrad.addColorStop(1, '#d97706');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let i = 0; i < reversed.length; i++) {
        const x = timeChartLeft + i * step;
        const y = timeChartBottom - (reversed[i].efficiency / 100) * timeChartH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      const areaGrad = ctx.createLinearGradient(timeChartLeft, timeChartTop, timeChartLeft, timeChartBottom);
      areaGrad.addColorStop(0, 'rgba(251, 191, 36, 0.25)');
      areaGrad.addColorStop(1, 'rgba(217, 119, 6, 0.02)');
      ctx.fillStyle = areaGrad;
      ctx.beginPath();
      ctx.moveTo(timeChartLeft, timeChartBottom);
      for (let i = 0; i < reversed.length; i++) {
        const x = timeChartLeft + i * step;
        const y = timeChartBottom - (reversed[i].efficiency / 100) * timeChartH;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(timeChartLeft + (reversed.length - 1) * step, timeChartBottom);
      ctx.closePath();
      ctx.fill();

      reversed.forEach((snap, i) => {
        const x = timeChartLeft + i * step;
        const y = timeChartBottom - (snap.efficiency / 100) * timeChartH;
        const color = SHAPE_COLORS[snap.headShape] || '#D4A04A';

        ctx.fillStyle = '#451a03';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    } else {
      ctx.fillStyle = '#92400e';
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('暂无历史数据', w / 2, timeChartTop + timeChartH / 2);
    }
  }, [byShape, snapshots]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full rounded-lg"
      style={{ height: '420px' }}
    />
  );
};

export default EfficiencyChart;
