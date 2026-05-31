export type HeadShape = 'round' | 'sharp' | 'flat';

export interface MaterialProperties {
  name: string;
  density: number;
  youngModulus: number;
  yieldStrength: number;
  fatigueLimit: number;
  hardness: number;
}

export interface GeometryProperties {
  length: number;
  width: number;
  height: number;
  radius: number;
  contactArea: number;
}

export interface MachineState {
  position: number;
  velocity: number;
  acceleration: number;
  time: number;
}

export interface EnergyState {
  potential: number;
  kinetic: number;
  impact: number;
  dissipated: number;
}

export interface StressState {
  maxStress: number;
  meanStress: number;
  stressAmplitude: number;
  stressConcentration: number;
}

export interface FatigueState {
  totalCycles: number;
  damageAccumulation: number;
  crackProbability: number;
  safetyFactor: number;
  remainingLife: number;
  remainingLifeCycles: number;
}

export interface MachineConfig {
  material: MaterialProperties;
  geometry: GeometryProperties;
  operatingParams: Record<string, number | string>;
}

export interface SimulationStepResult {
  state: MachineState;
  energy: EnergyState;
  stress: StressState;
  fatigue: FatigueState;
  efficiency: number;
  outputForce: number;
  outputPower: number;
}

export interface IMachineModule {
  name: string;
  initialize(config: MachineConfig): void;
  update(state: MachineState, deltaTime: number, config: MachineConfig): Partial<SimulationStepResult>;
  reset(): void;
}

export interface ILeversModule extends IMachineModule {
  calculateMechanicalAdvantage(fulcrumPosition: number, effortLength: number, loadLength: number): number;
  calculateOutputForce(inputForce: number, mechanicalAdvantage: number): number;
  calculateDisplacement(inputDisplacement: number, mechanicalAdvantage: number): number;
}

export interface IImpactModule extends IMachineModule {
  calculateImpactEnergy(mass: number, velocity: number, height: number): number;
  calculateImpactForce(impactEnergy: number, impactDistance: number, contactArea: number): number;
  calculateImpactPressure(impactForce: number, contactArea: number): number;
  getShapeFactor(shape: HeadShape): number;
}

export interface IFatigueModule extends IMachineModule {
  updateFatigue(stress: StressState, deltaCycles: number, config: MachineConfig): FatigueState;
  calculateDamagePerCycle(stress: StressState, config: MachineConfig): number;
  calculateCrackProbability(totalCycles: number, damageAccumulation: number): number;
  calculateSafetyFactor(damageAccumulation: number): number;
  estimateRemainingLife(totalCycles: number, damageAccumulation: number): number;
}

export const MATERIALS: Record<string, MaterialProperties> = {
  wood: {
    name: '硬木',
    density: 700,
    youngModulus: 10e9,
    yieldStrength: 50e6,
    fatigueLimit: 20e6,
    hardness: 3000,
  },
  stone: {
    name: '花岗岩',
    density: 2700,
    youngModulus: 50e9,
    yieldStrength: 200e6,
    fatigueLimit: 80e6,
    hardness: 15000,
  },
  iron: {
    name: '铸铁',
    density: 7200,
    youngModulus: 120e9,
    yieldStrength: 150e6,
    fatigueLimit: 60e6,
    hardness: 20000,
  },
};

export const HEAD_SHAPE_PROPERTIES: Record<HeadShape, {
  label: string;
  contactArea: number;
  efficiencyFactor: number;
  stressConcentration: number;
  description: string;
}> = {
  flat: {
    label: '平头',
    contactArea: 0.015,
    efficiencyFactor: 0.85,
    stressConcentration: 1.0,
    description: '接触面积大，压力小，适合粗加工',
  },
  round: {
    label: '圆头',
    contactArea: 0.008,
    efficiencyFactor: 0.95,
    stressConcentration: 1.3,
    description: '平衡设计，综合效率高',
  },
  sharp: {
    label: '尖头',
    contactArea: 0.002,
    efficiencyFactor: 1.15,
    stressConcentration: 1.8,
    description: '接触面积小，压力大，效率高',
  },
};
