import React from 'react';
import { Play, Pause, RotateCcw, Droplets, Weight, Hammer, RefreshCw } from 'lucide-react';
import type { HeadShape } from '../utils/physics';
import { HEAD_SHAPE_LABELS, HEAD_SHAPE_DESCRIPTIONS } from '../utils/physics';

interface ControlPanelProps {
  waterFlow: number;
  headWeight: number;
  headShape: HeadShape;
  isRunning: boolean;
  onWaterFlowChange: (value: number) => void;
  onHeadWeightChange: (value: number) => void;
  onHeadShapeChange: (shape: HeadShape) => void;
  onToggleRunning: () => void;
  onReset: () => void;
  onResetFatigue: () => void;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  waterFlow,
  headWeight,
  headShape,
  isRunning,
  onWaterFlowChange,
  onHeadWeightChange,
  onHeadShapeChange,
  onToggleRunning,
  onReset,
  onResetFatigue,
}) => {
  const shapes: HeadShape[] = ['flat', 'round', 'sharp'];

  return (
    <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-xl p-5 shadow-2xl border-4 border-amber-700">
      <h2 className="text-xl font-bold text-amber-100 mb-5 flex items-center gap-2 border-b border-amber-700 pb-3">
        <span className="text-2xl">⚙️</span>
        参数控制
      </h2>

      <div className="space-y-6">
        <div className="space-y-2">
          <label className="flex items-center justify-between text-amber-200 font-medium">
            <span className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-blue-400" />
              水流量
            </span>
            <span className="text-blue-300 font-bold text-lg">
              {waterFlow} <span className="text-sm font-normal">L/s</span>
            </span>
          </label>
          <input
            type="range"
            min="10"
            max="100"
            value={waterFlow}
            onChange={(e) => onWaterFlowChange(Number(e.target.value))}
            className="w-full h-3 bg-amber-800 rounded-full appearance-none cursor-pointer accent-blue-500"
            style={{
              background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${((waterFlow - 10) / 90) * 100}%, #92400E ${((waterFlow - 10) / 90) * 100}%, #92400E 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>10 L/s</span>
            <span>55 L/s</span>
            <span>100 L/s</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center justify-between text-amber-200 font-medium">
            <span className="flex items-center gap-2">
              <Weight className="w-5 h-5 text-gray-400" />
              碓头重量
            </span>
            <span className="text-gray-300 font-bold text-lg">
              {headWeight} <span className="text-sm font-normal">kg</span>
            </span>
          </label>
          <input
            type="range"
            min="10"
            max="50"
            value={headWeight}
            onChange={(e) => onHeadWeightChange(Number(e.target.value))}
            className="w-full h-3 bg-amber-800 rounded-full appearance-none cursor-pointer accent-gray-500"
            style={{
              background: `linear-gradient(to right, #6B7280 0%, #6B7280 ${((headWeight - 10) / 40) * 100}%, #92400E ${((headWeight - 10) / 40) * 100}%, #92400E 100%)`,
            }}
          />
          <div className="flex justify-between text-xs text-amber-400">
            <span>10 kg</span>
            <span>30 kg</span>
            <span>50 kg</span>
          </div>
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-amber-200 font-medium mb-3">
            <Hammer className="w-5 h-5 text-orange-400" />
            碓头形状
          </label>
          <div className="grid grid-cols-3 gap-2">
            {shapes.map((shape) => (
              <button
                key={shape}
                onClick={() => onHeadShapeChange(shape)}
                className={`py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                  headShape === shape
                    ? 'bg-orange-600 text-white shadow-lg scale-105'
                    : 'bg-amber-800 text-amber-200 hover:bg-amber-700'
                }`}
              >
                {HEAD_SHAPE_LABELS[shape]}
              </button>
            ))}
          </div>
          <p className="text-xs text-amber-400 mt-2 p-2 bg-amber-950/50 rounded">
            💡 {HEAD_SHAPE_DESCRIPTIONS[headShape]}
          </p>
        </div>

        <div className="pt-4 border-t border-amber-700 space-y-3">
          <button
            onClick={onToggleRunning}
            className={`w-full py-3 px-6 rounded-lg font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
              isRunning
                ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white'
                : 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-6 h-6" />
                暂停模拟
              </>
            ) : (
              <>
                <Play className="w-6 h-6" />
                开始模拟
              </>
            )}
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onReset}
              className="py-2 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-600 text-amber-100 text-sm"
            >
              <RotateCcw className="w-4 h-4" />
              重置参数
            </button>
            <button
              onClick={onResetFatigue}
              className="py-2 px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2 bg-purple-700 hover:bg-purple-600 text-purple-100 text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              重置疲劳
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 p-3 bg-amber-950/50 rounded-lg">
        <p className="text-amber-300 text-sm">
          💡 <span className="font-medium">提示：</span>尖头效率最高但接触面积小，平头压力均匀适合粗加工
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;
