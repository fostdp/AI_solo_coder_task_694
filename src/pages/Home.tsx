import React, { useEffect, useRef, useCallback, useState } from 'react';
import WatermillCanvas from '../components/WatermillCanvas';
import ControlPanel from '../components/ControlPanel';
import DataDisplay from '../components/DataDisplay';
import SnapshotHistory, { Snapshot } from '../components/SnapshotHistory';
import EfficiencyChart, { ByShapeData } from '../components/EfficiencyChart';
import { useSimulationStore } from '../store/useSimulationStore';
import { getSnapshots, createSnapshot, deleteSnapshot, saveEfficiencyRecord, getEfficiencyByShape } from '../services/api';
import { runSimulation } from '../utils/physics';
import { HEAD_SHAPE_PROPERTIES } from '../utils/physics';
import type { HeadShape } from '../utils/physics';

const Home: React.FC = () => {
  const {
    params,
    result,
    fatigue,
    isRunning,
    wheelAngle,
    headPosition,
    totalPounds,
    snapshots,
    isSaving,
    setWaterFlow,
    setHeadWeight,
    setHeadShape,
    toggleRunning,
    resetParams,
    updateAnimation,
    incrementPounds,
    updateFatigue,
    resetFatigue,
    setSnapshots,
    setIsSaving,
    setIsLoading,
  } = useSimulationStore();

  const lastTimeRef = useRef<number>(performance.now());
  const animationFrameRef = useRef<number | null>(null);
  const lastPoundRef = useRef<boolean>(false);
  const [byShapeData, setByShapeData] = useState<ByShapeData[]>([]);

  const loadEfficiencyData = useCallback(async () => {
    try {
      const data = await getEfficiencyByShape();
      setByShapeData(data);
    } catch (error) {
      console.error('Failed to load efficiency data:', error);
    }
  }, []);

  useEffect(() => {
    loadEfficiencyData();
  }, [loadEfficiencyData]);

  useEffect(() => {
    const interval = setInterval(loadEfficiencyData, 10000);
    return () => clearInterval(interval);
  }, [loadEfficiencyData]);

  useEffect(() => {
    const loadSnapshots = async () => {
      setIsLoading(true);
      try {
        const data = await getSnapshots();
        setSnapshots(data);
      } catch (error) {
        console.error('Failed to load snapshots:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadSnapshots();
  }, [setSnapshots, setIsLoading]);

  const animate = useCallback(() => {
    const now = performance.now();
    const deltaTime = (now - lastTimeRef.current) / 1000;
    lastTimeRef.current = now;

    updateAnimation(deltaTime);

    animationFrameRef.current = requestAnimationFrame(animate);
  }, [updateAnimation]);

  useEffect(() => {
    if (isRunning) {
      lastTimeRef.current = performance.now();
      animationFrameRef.current = requestAnimationFrame(animate);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning, animate]);

  useEffect(() => {
    if (headPosition < 0.05 && !lastPoundRef.current && isRunning) {
      incrementPounds();
      updateFatigue(true);
    }
    lastPoundRef.current = headPosition < 0.05;
  }, [headPosition, isRunning, incrementPounds, updateFatigue]);

  const handleSaveSnapshot = async () => {
    const simResult = runSimulation(params);
    setIsSaving(true);
    try {
      const id = await createSnapshot({
        waterFlow: params.waterFlow,
        headWeight: params.headWeight,
        headShape: params.headShape,
        poundingForce: simResult.poundingForce,
        poundingPressure: simResult.poundingPressure,
        impactEnergy: simResult.impactEnergy,
        efficiency: simResult.efficiency,
        wheelSpeed: simResult.wheelSpeed,
        totalPounds,
      });
      const newSnapshot: Snapshot = {
        id,
        waterFlow: params.waterFlow,
        headWeight: params.headWeight,
        headShape: params.headShape,
        poundingForce: simResult.poundingForce,
        poundingPressure: simResult.poundingPressure,
        impactEnergy: simResult.impactEnergy,
        efficiency: simResult.efficiency,
        wheelSpeed: simResult.wheelSpeed,
        totalPounds,
        timestamp: new Date().toISOString(),
      };
      setSnapshots([newSnapshot, ...snapshots]);

      const shapeProps = HEAD_SHAPE_PROPERTIES[params.headShape];
      await saveEfficiencyRecord({
        headShape: params.headShape,
        headWeight: params.headWeight,
        waterFlow: params.waterFlow,
        efficiency: simResult.efficiency,
        poundingPressure: simResult.poundingPressure,
        impactEnergy: simResult.impactEnergy,
        contactArea: shapeProps.contactArea,
      });
      loadEfficiencyData();
    } catch (error) {
      console.error('Failed to save snapshot:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreSnapshot = (snapshot: Snapshot) => {
    setWaterFlow(snapshot.waterFlow);
    setHeadWeight(snapshot.headWeight);
    if (snapshot.headShape) {
      setHeadShape(snapshot.headShape as HeadShape);
    }
  };

  const handleDeleteSnapshot = async (id: number) => {
    try {
      await deleteSnapshot(id);
      setSnapshots(snapshots.filter((s) => s.id !== id));
    } catch (error) {
      console.error('Failed to delete snapshot:', error);
    }
  };

  const handlePound = useCallback(() => {
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-950 via-stone-900 to-amber-950">
      <header className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 py-6 px-4 shadow-wood-lg border-b-4 border-amber-700">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-4xl font-bold text-amber-100 text-center flex items-center justify-center gap-3">
            <span className="text-5xl">🏞️</span>
            <span className="font-chinese">古代水碓舂米模拟</span>
            <span className="text-5xl">🌾</span>
          </h1>
          <p className="text-amber-300 text-center mt-2 text-lg">
            体验古代智慧，探索水力机械的奥秘
          </p>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-3 order-2 lg:order-1">
            <ControlPanel
              waterFlow={params.waterFlow}
              headWeight={params.headWeight}
              headShape={params.headShape}
              isRunning={isRunning}
              onWaterFlowChange={setWaterFlow}
              onHeadWeightChange={setHeadWeight}
              onHeadShapeChange={setHeadShape}
              onToggleRunning={toggleRunning}
              onReset={resetParams}
              onResetFatigue={resetFatigue}
            />
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="bg-gradient-to-br from-amber-900 to-amber-950 rounded-xl p-4 shadow-2xl border-4 border-amber-700">
              <WatermillCanvas
                params={params}
                isRunning={isRunning}
                wheelAngle={wheelAngle}
                headPosition={headPosition}
                onPound={handlePound}
              />
              <div className="mt-4 flex items-center justify-center gap-4 text-amber-300 text-sm">
                <span className="flex items-center gap-1">
                  <span className={`w-3 h-3 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></span>
                  {isRunning ? '运行中' : '已暂停'}
                </span>
                <span>|</span>
                <span>💧 水流冲击水轮 → 杠杆带动碓头 → 石臼中舂米</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 order-3 space-y-6">
            <DataDisplay
              poundingForce={result.poundingForce}
              poundingPressure={result.poundingPressure}
              impactEnergy={result.impactEnergy}
              efficiency={result.efficiency}
              wheelSpeed={result.wheelSpeed}
              totalPounds={totalPounds}
              fatigue={fatigue}
            />
            <SnapshotHistory
              snapshots={snapshots}
              onSaveSnapshot={handleSaveSnapshot}
              onRestoreSnapshot={handleRestoreSnapshot}
              onDeleteSnapshot={handleDeleteSnapshot}
              isSaving={isSaving}
            />
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-amber-900/50 to-amber-950/50 rounded-xl p-6 border-2 border-amber-700/50">
            <h2 className="text-xl font-bold text-amber-100 mb-4 flex items-center gap-2">
              <span>📊</span> 效率分析曲线
            </h2>
            <EfficiencyChart
              byShape={byShapeData}
              snapshots={snapshots.map(s => ({
                id: s.id,
                efficiency: s.efficiency,
                headShape: s.headShape || 'round',
                timestamp: s.timestamp,
              }))}
            />
          </div>

          <div className="bg-gradient-to-br from-amber-900/50 to-amber-950/50 rounded-xl p-6 border-2 border-amber-700/50">
            <h2 className="text-xl font-bold text-amber-100 mb-4 flex items-center gap-2">
              <span>📚</span> 水碓原理说明
            </h2>
            <div className="space-y-4 text-amber-200">
              <div className="bg-amber-950/50 rounded-lg p-4">
                <h3 className="font-bold text-amber-100 mb-2 flex items-center gap-2">
                  <span className="text-2xl">💧</span> 水力驱动
                </h3>
                <p className="text-sm leading-relaxed">
                  水流冲击水轮叶片产生转动力矩。水流量越大，水轮转速越快，单位时间内舂捣次数越多。
                </p>
              </div>
              <div className="bg-amber-950/50 rounded-lg p-4">
                <h3 className="font-bold text-amber-100 mb-2 flex items-center gap-2">
                  <span className="text-2xl">🔶</span> 形状效率
                </h3>
                <p className="text-sm leading-relaxed">
                  尖头碓接触面积小，冲击压力大，舂捣效率最高。平头碓压力均匀，适合粗加工。圆头碓是平衡设计。
                </p>
              </div>
              <div className="bg-amber-950/50 rounded-lg p-4">
                <h3 className="font-bold text-amber-100 mb-2 flex items-center gap-2">
                  <span className="text-2xl">⚖️</span> 疲劳寿命
                </h3>
                <p className="text-sm leading-relaxed">
                  碓杆长期使用会产生疲劳损伤。系统实时计算安全系数和剩余寿命，超过50%开裂风险会发出警告。
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gradient-to-r from-amber-900 via-amber-800 to-amber-900 py-4 mt-8 border-t-4 border-amber-700">
        <div className="max-w-7xl mx-auto text-center text-amber-300 text-sm">
          <p>🏛️ 古代水碓舂米模拟系统 | 传承千年智慧，体验科技魅力</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
