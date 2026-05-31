import {
  HEAD_SHAPE_PROPERTIES,
  MATERIALS,
  WatermillPounder,
  WatermillConfig,
  WatermillResult,
} from './framework';
import type { HeadShape, FatigueState as FrameworkFatigueState } from './framework';

export type { HeadShape };

export const HEAD_SHAPE_LABELS: Record<HeadShape, string> = {
  flat: '平头',
  round: '圆头',
  sharp: '尖头',
};

export const HEAD_SHAPE_DESCRIPTIONS: Record<HeadShape, string> = {
  flat: '接触面积大，压力小，适合粗加工',
  round: '平衡设计，综合效率高',
  sharp: '接触面积小，压力大，效率高',
};

export interface SimulationParams {
  waterFlow: number;
  headWeight: number;
  wheelRadius: number;
  leverLength: number;
  headShape: HeadShape;
}

export interface SimulationResult {
  wheelSpeed: number;
  poundingForce: number;
  poundingPressure: number;
  impactEnergy: number;
  efficiency: number;
  poundingFrequency: number;
}

export interface FatigueState {
  totalCycles: number;
  damageAccumulation: number;
  crackProbability: number;
  safetyFactor: number;
  remainingLife: number;
}

export interface AnimationState {
  wheelAngle: number;
  headPosition: number;
  isPounding: boolean;
  totalPounds: number;
}

let watermillInstance: WatermillPounder | null = null;

function getWatermill(params: SimulationParams): WatermillPounder {
  const config: WatermillConfig = {
    waterFlow: params.waterFlow,
    headWeight: params.headWeight,
    headShape: params.headShape,
    wheelRadius: params.wheelRadius,
    leverLength: params.leverLength,
  };

  if (!watermillInstance) {
    watermillInstance = new WatermillPounder(config);
  } else {
    watermillInstance.updateWatermillConfig(config);
  }

  return watermillInstance;
}

export function calculateWheelSpeed(params: SimulationParams): number {
  const watermill = getWatermill(params);
  const result = watermill.getWatermillResult();
  return result.wheelSpeed;
}

export function calculatePoundingForce(params: SimulationParams, wheelSpeed: number): number {
  const watermill = getWatermill(params);
  const result = watermill.getWatermillResult();
  return result.poundingForce;
}

export function calculatePoundingPressure(force: number, headShape: HeadShape): number {
  const contactArea = HEAD_SHAPE_PROPERTIES[headShape].contactArea;
  return force / contactArea;
}

export function calculateImpactEnergy(params: SimulationParams): number {
  const watermill = getWatermill(params);
  const result = watermill.getWatermillResult();
  return result.impactEnergy;
}

export function calculateEfficiency(params: SimulationParams, wheelSpeed: number): number {
  const watermill = getWatermill(params);
  const result = watermill.getWatermillResult();
  return result.efficiency;
}

export function calculatePoundingFrequency(wheelSpeed: number): number {
  return wheelSpeed / 60;
}

export function updateFatigueState(
  fatigue: FatigueState,
  params: SimulationParams,
  isPounding: boolean
): FatigueState {
  if (!isPounding) return fatigue;

  const watermill = getWatermill(params);
  return watermill.getFatigueState();
}

export function getInitialFatigueState(): FatigueState {
  return {
    totalCycles: 0,
    damageAccumulation: 0,
    crackProbability: 0,
    safetyFactor: 1,
    remainingLife: 100000,
  };
}

export function runSimulation(params: SimulationParams): SimulationResult {
  const watermill = getWatermill(params);
  watermill.step(0.016);
  const result = watermill.getWatermillResult();
  return {
    wheelSpeed: result.wheelSpeed,
    poundingForce: result.poundingForce,
    poundingPressure: result.poundingPressure,
    impactEnergy: result.impactEnergy,
    efficiency: result.efficiency,
    poundingFrequency: result.poundingFrequency,
  };
}

export function updateAnimationState(
  state: AnimationState,
  params: SimulationParams,
  deltaTime: number,
  isRunning: boolean
): AnimationState {
  if (!isRunning) {
    return state;
  }

  const watermill = getWatermill(params);
  watermill.step(deltaTime);

  const wheelAngle = watermill.getWheelAngle();
  const headPosition = watermill.getHeadPosition();
  const totalPounds = watermill.getTotalPounds();

  const cycleProgress = (wheelAngle % (Math.PI * 2)) / (Math.PI * 2);
  const fallProgress = cycleProgress > 0.6 ? (cycleProgress - 0.6) / 0.4 : 0;
  const isPounding = fallProgress > 0.9;

  return {
    wheelAngle,
    headPosition,
    isPounding,
    totalPounds,
  };
}

export function resetWatermill(): void {
  if (watermillInstance) {
    watermillInstance.reset();
  }
}

export function resetWatermillFatigue(): void {
  if (watermillInstance) {
    watermillInstance.resetFatigue();
  }
}

export { MATERIALS, HEAD_SHAPE_PROPERTIES };
