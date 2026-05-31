import { MachineModuleBase } from '../base';
import {
  ILeversModule,
  MachineConfig,
  MachineState,
  SimulationStepResult,
  HEAD_SHAPE_PROPERTIES,
  HeadShape,
} from '../types';

const GRAVITY = 9.81;

export class LeversModule extends MachineModuleBase implements ILeversModule {
  private mechanicalAdvantage: number = 0;
  private currentForce: number = 0;

  constructor() {
    super('LeversModule');
  }

  initialize(config: MachineConfig): void {
    super.initialize(config);
    this.calculateLeverProperties(config);
  }

  private calculateLeverProperties(config: MachineConfig): void {
    const length = config.geometry.length || 2;
    const fulcrumPosition = Number(config.operatingParams.fulcrumPosition || 0.3);
    const effortLength = length * fulcrumPosition;
    const loadLength = length * (1 - fulcrumPosition);
    const mechanicalAdvantage = this.calculateMechanicalAdvantage(
      fulcrumPosition,
      effortLength,
      loadLength
    );
  }

  calculateMechanicalAdvantage(
    fulcrumPosition: number,
    effortLength: number,
    loadLength: number
  ): number {
    if (loadLength === 0) return 0;
    return effortLength / loadLength;
  }

  calculateOutputForce(inputForce: number, mechanicalAdvantage: number): number {
    return inputForce * mechanicalAdvantage;
  }

  calculateDisplacement(inputDisplacement: number, mechanicalAdvantage: number): number {
    if (mechanicalAdvantage === 0) return 0;
    return inputDisplacement / mechanicalAdvantage;
  }

  update(
    state: MachineState,
    deltaTime: number,
    config: MachineConfig
  ): Partial<SimulationStepResult> {
    this.ensureInitialized();

    const headMass = Number(config.operatingParams.headMass || 20);
    const headShape = (config.operatingParams.headShape as HeadShape) || 'round';
    const shapeProps = HEAD_SHAPE_PROPERTIES[headShape];

    const liftHeight = config.geometry.length * 0.2;
    const headPosition = state.position;
    const currentHeight = headPosition * liftHeight;

    const potentialEnergy = headMass * GRAVITY * currentHeight;
    const velocity = state.velocity;
    const kineticEnergy = 0.5 * headMass * velocity * velocity;

    const inputForce = headMass * GRAVITY;
    const outputForce = this.calculateOutputForce(inputForce, this.mechanicalAdvantage);
    this.currentForce = outputForce * shapeProps.efficiencyFactor;

    const outputPower = this.currentForce * Math.abs(velocity);

    return {
      energy: {
        potential: potentialEnergy,
        kinetic: kineticEnergy,
        impact: 0,
        dissipated: 0,
      },
      outputForce: this.currentForce,
      outputPower: outputPower,
    };
  }

  reset(): void {
    super.reset();
    this.mechanicalAdvantage = 0;
    this.currentForce = 0;
  }

  getMechanicalAdvantage(): number {
    return this.mechanicalAdvantage;
  }

  getCurrentForce(): number {
    return this.currentForce;
  }
}
