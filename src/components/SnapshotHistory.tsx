import React from 'react';
import { Save, History, Trash2, RotateCcw } from 'lucide-react';
import type { HeadShape } from '../utils/physics';
import { HEAD_SHAPE_LABELS } from '../utils/physics';

export interface Snapshot {
  id: number;
  waterFlow: number;
  headWeight: number;
  headShape: HeadShape;
  poundingForce: number;
  poundingPressure: number;
  impactEnergy: number;
  efficiency: number;
  wheelSpeed: number;
  totalPounds: number;
  timestamp: string;
}

interface SnapshotHistoryProps {
  snapshots: Snapshot[];
  onSaveSnapshot: () => void;
  onRestoreSnapshot: (snapshot: Snapshot) => void;
  onDeleteSnapshot: (id: number) => void;
  isSaving: boolean;
}

const SnapshotHistory: React.FC<SnapshotHistoryProps> = ({
  snapshots,
  onSaveSnapshot,
  onRestoreSnapshot,
  onDeleteSnapshot,
  isSaving,
}) => {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-xl p-5 shadow-2xl border-4 border-amber-700">
      <div className="flex items-center justify-between mb-5 border-b border-amber-700 pb-3">
        <h2 className="text-xl font-bold text-amber-100 flex items-center gap-2">
          <History className="w-6 h-6" />
          历史记录
        </h2>
        <button
          onClick={onSaveSnapshot}
          disabled={isSaving}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-all duration-300 shadow-lg"
        >
          <Save className="w-4 h-4" />
          保存快照
        </button>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {snapshots.length === 0 ? (
          <div className="text-center py-8 text-amber-400">
            <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>暂无历史记录</p>
            <p className="text-sm mt-1">点击"保存快照"记录当前配置</p>
          </div>
        ) : (
          snapshots.map((snapshot) => (
            <div
              key={snapshot.id}
              className="bg-gradient-to-r from-amber-800/80 to-amber-900/80 rounded-lg p-3 border border-amber-600 hover:border-amber-500 transition-all duration-200"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-amber-200 text-sm font-medium">
                  {formatTime(snapshot.timestamp)}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2 py-0.5 bg-orange-700/50 text-orange-200 rounded">
                    {HEAD_SHAPE_LABELS[snapshot.headShape] || '圆头'}
                  </span>
                  <button
                    onClick={() => onRestoreSnapshot(snapshot)}
                    className="p-1.5 hover:bg-amber-700 rounded transition-colors text-amber-300 hover:text-amber-100"
                    title="恢复配置"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteSnapshot(snapshot.id)}
                    className="p-1.5 hover:bg-red-700/50 rounded transition-colors text-amber-400 hover:text-red-300"
                    title="删除记录"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-amber-400">
                  <span className="text-blue-400">💧</span> {snapshot.waterFlow} L/s
                </div>
                <div className="text-amber-400">
                  <span className="text-gray-400">⚖️</span> {snapshot.headWeight} kg
                </div>
                <div className="text-amber-400">
                  <span className="text-yellow-400">⚡</span> {snapshot.poundingForce.toFixed(0)} N
                </div>
                <div className="text-amber-400">
                  <span className="text-cyan-400">💎</span> {snapshot.impactEnergy.toFixed(1)} J
                </div>
                <div className="text-amber-400">
                  <span className="text-green-400">📈</span> {snapshot.efficiency.toFixed(1)}%
                </div>
                <div className="text-amber-400">
                  <span className="text-purple-400">🔨</span> {snapshot.totalPounds} 次
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(146, 64, 14, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(180, 83, 9, 0.6);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(217, 119, 6, 0.8);
        }
      `}</style>
    </div>
  );
};

export default SnapshotHistory;
