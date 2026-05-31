import { MachineModuleBase } from '../base';
import {
  IFatigueModule,
  MachineConfig,
  MachineState,
  SimulationStepResult,
  StressState,
  FatigueState,
  HeadShape,
  HEAD_SHAPE_PROPERTIES,
} from '../types';

const CRACK_INITIATION_CYCLES = 50000;
const FAILURE_CYCLES = 100000;
const DAMAGE_SCALE_FACTOR = 1e-9;

export class FatigueModule extends MachineModuleBase implements IFatigueModule {
  private fatigueState: FatigueState;

  constructor() {
    super('FatigueModule');
    this.fatigueState = this.getInitialFatigueState();
  }

  private getInitialFatigueState(): FatigueState {
    return {
      totalCycles: 0,
      damageAccumulation: 0,
      crackProbability: 0,
      safetyFactor: 1,
      remainingLife: FAILURE_CYCLES,
      remainingLifeCycles: FAILURE_CYCLES,
    };
  }

  updateFatigue(
    stress: StressState,
    deltaCycles: number,
    config: MachineConfig
  ): FatigueState {
    if (deltaCycles <= 0) return { ...this.fatigueState };

    const headShape = (config.operatingParams.headShape as HeadShape) || 'round';
    const shapeProps = HEAD_SHAPE_PROPERTIES[headShape];

    const damagePerCycle = this.calculateDamagePerCycle(stress, config) * shapeProps.stressConcentration;
    const newDamageAccumulation = this.fatigueState.damageAccumulation + damagePerCycle * deltaCycles;
    const newTotalCycles = this.fatigueState.totalCycles + deltaCycles;

    const newCrackProbability = this.calculateCrackProbability(
      newTotalCycles,
      newDamageAccumulation
    );
    const newSafetyFactor = this.calculateSafetyFactor(newDamageAccumulation);
    const newRemainingLifeCycles = this.estimateRemainingLife(
      newTotalCycles,
      newDamageAccumulation
    );
    const newRemainingLife = Math.max(0, newRemainingLifeCycles);

    this.fatigueState = {
      totalCycles: newTotalCycles,
      damageAccumulation: newDamageAccumulation,
      crackProbability: newCrackProbability,
      safetyFactor: newSafetyFactor,
      remainingLife: newRemainingLife,
      remainingLifeCycles: newRemainingLifeCycles,
    };

    return { ...this.fatigueState };
  }

  calculateDamagePerCycle(stress: StressState, config: MachineConfig): number {
    const fatigueLimit = config.material.fatigueLimit;
    const maxStress = stress.maxStress * stress.stressConcentration;

    if (maxStress <= fatigueLimit) {
      return 0;
    }

    const stressRatio = maxStress / config.material.yieldStrength;
    const damage = Math.pow(stressRatio, 3) * DAMAGE_SCALE_FACTOR;

    return damage;
  }

  calculateCrackProbability(totalCycles: number, damageAccumulation: number): number {
    const cycleFactor = Math.max(
      0,
      (totalCycles - CRACK_INITIATION_CYCLES) /
      (FAILURE_CYCLES - CRACK_INITIATION_CYCLES)
    );
    const damageFactor = Math.min(1, damageAccumulation * 100);

    return Math.min(1, Math.max(0, (cycleFactor + damageFactor) / 2));
  }

  calculateSafetyFactor(damageAccumulation: number): number {
    return Math.max(0, 1 - damageAccumulation * 100);
  }

  estimateRemainingLife(totalCycles: number, damageAccumulation: number): number {
    if (damageAccumulation <= 0) {
      return Math.max(0, FAILURE_CYCLES - totalCycles);
    }

    const damageRate = damageAccumulation / Math.max(1, totalCycles);
    const remainingDamage = 0.01 - damageAccumulation;

    if (remainingDamage <= 0) return 0;

    const estimatedCycles = remainingDamage / damageRate;
    return Math.max(0, Math.min(estimatedCycles, FAILURE_CYCLES - totalCycles));
  }

  update(
    state: MachineState,
    deltaTime: number,
    config: MachineConfig
  ): Partial<SimulationStepResult> {
    this.ensureInitialized();

    const headPosition = state.position;
    const isImpact = headPosition < 0.05 && state.velocity > 0;

    if (isImpact) {
      const headMass = Number(config.operatingParams.headMass || 20);
      const stress: StressState = {
        maxStress: headMass * 9.81 * 10,
        meanStress: headMass * 9.81 * 5,
        stressAmplitude: headMass * 9.81 * 5,
        stressConcentration: 1,
      };

      this.updateFatigue(stress, 1, config);
    }

    return {
      fatigue: { ...this.fatigueState },
    };
  }

  reset(): void {
    super.reset();
    this.fatigueState = this.getInitialFatigueState();
  }

  getFatigueState(): FatigueState {
    return { ...this.fatigueState };
  }

  getTotalCycles(): number {
    return this.fatigueState.totalCycles;
  }

  getCrackProbability(): number {
    return this.fatigueState.crackProbability;
  }

  getSafetyFactor(): number {
    return this.fatigueState.safetyFactor;
  }

  getRemainingLife(): number {
    return this.fatigueState.remainingLife;
  }
}
