import {
  IMachineModule,
  MachineConfig,
  MachineState,
  SimulationStepResult,
} from './types';

export abstract class MachineModuleBase implements IMachineModule {
  name: string;
  protected config: MachineConfig | null = null;
  protected initialized = false;

  constructor(name: string) {
    this.name = name;
  }

  initialize(config: MachineConfig): void {
    this.config = config;
    this.initialized = true;
  }

  abstract update(
    state: MachineState,
    deltaTime: number,
    config: MachineConfig
  ): Partial<SimulationStepResult>;

  reset(): void {
    this.initialized = false;
    this.config = null;
  }

  protected ensureInitialized(): void {
    if (!this.initialized || !this.config) {
      throw new Error(`Module ${this.name} not initialized`);
    }
  }
}

export abstract class AncientAgriculturalMachine {
  protected modules: IMachineModule[] = [];
  protected config: MachineConfig;
  protected currentState: MachineState;
  protected currentResult: SimulationStepResult | null = null;

  constructor(config: MachineConfig) {
    this.config = config;
    this.currentState = {
      position: 0,
      velocity: 0,
      acceleration: 0,
      time: 0,
    };
  }

  protected abstract initializeModules(): void;

  protected addModule(module: IMachineModule): void {
    module.initialize(this.config);
    this.modules.push(module);
  }

  step(deltaTime: number): SimulationStepResult {
    let mergedResult: Partial<SimulationStepResult> = {};

    for (const module of this.modules) {
      const moduleResult = module.update(this.currentState, deltaTime, this.config);
      mergedResult = this.mergeResults(mergedResult, moduleResult);
    }

    this.currentState.time += deltaTime;

    const result: SimulationStepResult = {
      state: { ...this.currentState },
      energy: mergedResult.energy || { potential: 0, kinetic: 0, impact: 0, dissipated: 0 },
      stress: mergedResult.stress || { maxStress: 0, meanStress: 0, stressAmplitude: 0, stressConcentration: 1 },
      fatigue: mergedResult.fatigue || {
        totalCycles: 0,
        damageAccumulation: 0,
        crackProbability: 0,
        safetyFactor: 1,
        remainingLife: 100000,
        remainingLifeCycles: 100000,
      },
      efficiency: mergedResult.efficiency || 0,
      outputForce: mergedResult.outputForce || 0,
      outputPower: mergedResult.outputPower || 0,
    };

    this.currentResult = result;
    return result;
  }

  protected mergeResults(
    base: Partial<SimulationStepResult>,
    addition: Partial<SimulationStepResult>
  ): Partial<SimulationStepResult> {
    const merged: Partial<SimulationStepResult> = { ...base };

    if (addition.state) {
      merged.state = { ...base.state, ...addition.state };
    }
    if (addition.energy) {
      merged.energy = {
        potential: (base.energy?.potential || 0) + addition.energy.potential,
        kinetic: (base.energy?.kinetic || 0) + addition.energy.kinetic,
        impact: (base.energy?.impact || 0) + addition.energy.impact,
        dissipated: (base.energy?.dissipated || 0) + addition.energy.dissipated,
      };
    }
    if (addition.stress) {
      merged.stress = { ...base.stress, ...addition.stress };
    }
    if (addition.fatigue) {
      merged.fatigue = { ...base.fatigue, ...addition.fatigue };
    }
    if (addition.efficiency !== undefined) {
      merged.efficiency = (base.efficiency || 0) + addition.efficiency;
    }
    if (addition.outputForce !== undefined) {
      merged.outputForce = (base.outputForce || 0) + addition.outputForce;
    }
    if (addition.outputPower !== undefined) {
      merged.outputPower = (base.outputPower || 0) + addition.outputPower;
    }

    return merged;
  }

  reset(): void {
    this.currentState = {
      position: 0,
      velocity: 0,
      acceleration: 0,
      time: 0,
    };
    this.currentResult = null;
    for (const module of this.modules) {
      module.reset();
      module.initialize(this.config);
    }
  }

  getState(): MachineState {
    return { ...this.currentState };
  }

  getLastResult(): SimulationStepResult | null {
    return this.currentResult ? { ...this.currentResult } : null;
  }

  getConfig(): MachineConfig {
    return { ...this.config };
  }

  updateConfig(updates: Partial<MachineConfig>): void {
    this.config = { ...this.config, ...updates };
    for (const module of this.modules) {
      module.initialize(this.config);
    }
  }
}
