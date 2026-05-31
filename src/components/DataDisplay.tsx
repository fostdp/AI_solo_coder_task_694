import React from 'react';
import { Zap, TrendingUp, Gauge, Hash, Target, Battery, AlertTriangle, Shield } from 'lucide-react';
import { FatigueState } from '../utils/physics';

interface DataDisplayProps {
  poundingForce: number;
  poundingPressure: number;
  impactEnergy: number;
  efficiency: number;
  wheelSpeed: number;
  totalPounds: number;
  fatigue: FatigueState;
}

const DataDisplay: React.FC<DataDisplayProps> = ({
  poundingForce,
  poundingPressure,
  impactEnergy,
  efficiency,
  wheelSpeed,
  totalPounds,
  fatigue,
}) => {
  const formatNumber = (num: number, decimals: number = 1) => {
    return num.toFixed(decimals);
  };

  const getEfficiencyColor = (eff: number) => {
    if (eff >= 70) return 'text-green-400';
    if (eff >= 40) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getEfficiencyBg = (eff: number) => {
    if (eff >= 70) return 'from-green-600 to-green-500';
    if (eff >= 40) return 'from-yellow-600 to-yellow-500';
    return 'from-red-600 to-red-500';
  };

  const getFatigueColor = (safetyFactor: number) => {
    if (safetyFactor > 0.7) return 'text-green-400';
    if (safetyFactor > 0.3) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getFatigueBg = (safetyFactor: number) => {
    if (safetyFactor > 0.7) return 'from-green-600 to-green-500';
    if (safetyFactor > 0.3) return 'from-yellow-600 to-yellow-500';
    return 'from-red-600 to-red-500';
  };

  return (
    <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-xl p-5 shadow-2xl border-4 border-amber-700">
      <h2 className="text-xl font-bold text-amber-100 mb-5 flex items-center gap-2 border-b border-amber-700 pb-3">
        <span className="text-2xl">📊</span>
        实时数据
      </h2>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <Zap className="w-4 h-4" />
            <span>舂捣力</span>
          </div>
          <div className="text-2xl font-bold text-yellow-300">
            {formatNumber(poundingForce, 0)}
            <span className="text-sm font-normal text-amber-400 ml-1">N</span>
          </div>
          <div className="mt-2 h-2 bg-amber-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 to-yellow-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.min((poundingForce / 5000) * 100, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <Target className="w-4 h-4" />
            <span>冲击压力</span>
          </div>
          <div className="text-2xl font-bold text-orange-300">
            {formatNumber(poundingPressure / 1000000, 2)}
            <span className="text-sm font-normal text-amber-400 ml-1">MPa</span>
          </div>
          <div className="mt-2 h-2 bg-amber-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-300"
              style={{ width: `${Math.min((poundingPressure / 5000000) * 100, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <Battery className="w-4 h-4" />
            <span>冲击能量</span>
          </div>
          <div className="text-2xl font-bold text-cyan-300">
            {formatNumber(impactEnergy, 2)}
            <span className="text-sm font-normal text-amber-400 ml-1">J</span>
          </div>
          <div className="mt-2 text-xs text-amber-400">
            单次冲击做功
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <TrendingUp className="w-4 h-4" />
            <span>效率</span>
          </div>
          <div className={`text-2xl font-bold ${getEfficiencyColor(efficiency)}`}>
            {formatNumber(efficiency)}
            <span className="text-sm font-normal text-amber-400 ml-1">%</span>
          </div>
          <div className="mt-2 h-2 bg-amber-950 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getEfficiencyBg(efficiency)} rounded-full transition-all duration-300`}
              style={{ width: `${Math.min(efficiency, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <Gauge className="w-4 h-4" />
            <span>水轮转速</span>
          </div>
          <div className="text-2xl font-bold text-blue-300">
            {formatNumber(wheelSpeed)}
            <span className="text-sm font-normal text-amber-400 ml-1">rpm</span>
          </div>
          <div className="mt-2 h-2 bg-amber-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-300"
              style={{ width: `${(wheelSpeed / 60) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-lg p-4 shadow-lg border border-amber-600">
          <div className="flex items-center gap-2 text-amber-300 text-sm mb-1">
            <Hash className="w-4 h-4" />
            <span>舂捣次数</span>
          </div>
          <div className="text-2xl font-bold text-purple-300">
            {totalPounds}
            <span className="text-sm font-normal text-amber-400 ml-1">次</span>
          </div>
          <div className="mt-2 text-xs text-amber-400">
            累计工作计数
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-amber-700">
        <h3 className="text-sm font-bold text-amber-200 mb-3 flex items-center gap-2">
          <Shield className="w-4 h-4" />
          安全评估 - 碓杆疲劳状态
        </h3>
        <div className="bg-amber-950/50 rounded-lg p-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-amber-300 text-sm">安全系数</span>
            <span className={`font-bold ${getFatigueColor(fatigue.safetyFactor)}`}>
              {formatNumber(fatigue.safetyFactor * 100, 1)}%
            </span>
          </div>
          <div className="h-2 bg-amber-950 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${getFatigueBg(fatigue.safetyFactor)} rounded-full transition-all duration-300`}
              style={{ width: `${Math.max(fatigue.safetyFactor * 100, 0)}%` }}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-1">
              <AlertTriangle className={`w-3 h-3 ${fatigue.crackProbability > 0.3 ? 'text-red-400' : 'text-amber-400'}`} />
              <span className="text-amber-300">
                开裂风险: <span className={fatigue.crackProbability > 0.3 ? 'text-red-400 font-bold' : 'text-amber-200'}>
                  {formatNumber(fatigue.crackProbability * 100, 1)}%
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="text-amber-300">
                剩余寿命: <span className="text-cyan-300 font-bold">
                  {Math.round(fatigue.remainingLife / 1000)}K
                </span> 次
              </span>
            </div>
          </div>

          {fatigue.crackProbability > 0.5 && (
            <div className="bg-red-900/50 border border-red-600 rounded p-2 text-red-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" />
              ⚠️ 警告：碓杆已接近疲劳极限，建议更换！
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataDisplay;
