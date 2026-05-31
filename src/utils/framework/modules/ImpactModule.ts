import { MachineModuleBase } from '../base';
import {
  IImpactModule,
  MachineConfig,
  MachineState,
  SimulationStepResult,
  HeadShape,
  HEAD_SHAPE_PROPERTIES,
} from '../types';

const GRAVITY = 9.81;
const IMPACT_DISTANCE = 0.02;
const BASE_EFFICIENCY = 0.7;

export class ImpactModule extends MachineModuleBase implements IImpactModule {
  private lastImpactTime: number = 0;
  private impactCount: number = 0;
  private totalImpactEnergy: number = 0;
  private currentImpactEnergy: number = 0;
  private currentImpactForce: number = 0;
  private currentImpactPressure: number = 0;

  constructor() {
    super('ImpactModule');
  }

  calculateImpactEnergy(mass: number, velocity: number, height: number): number {
    const potentialEnergy = mass * GRAVITY * height;
    const kineticEnergy = 0.5 * mass * velocity * velocity;
    return potentialEnergy + kineticEnergy;
  }

  calculateImpactForce(
    impactEnergy: number,
    impactDistance: number,
    contactArea: number
  ): number {
    if (impactDistance <= 0) return 0;
    const baseForce = impactEnergy / impactDistance;
    const areaFactor = Math.max(0.5, Math.min(2, 0.01 / contactArea));
    return baseForce * BASE_EFFICIENCY * areaFactor;
  }

  calculateImpactPressure(impactForce: number, contactArea: number): number {
    if (contactArea <= 0) return 0;
    return impactForce / contactArea;
  }

  getShapeFactor(shape: HeadShape): number {
    return HEAD_SHAPE_PROPERTIES[shape]?.efficiencyFactor || 1;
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
    const contactArea = shapeProps.contactArea;
    const efficiencyFactor = shapeProps.efficiencyFactor;

    const liftHeight = config.geometry.length * 0.2;
    const headPosition = state.position;
    const currentHeight = headPosition * liftHeight;
    const velocity = state.velocity;

    const impactEnergy = this.calculateImpactEnergy(headMass, velocity, currentHeight);
    this.currentImpactEnergy = impactEnergy;

    const isNearImpact = headPosition < 0.05 && velocity > 0;
    const wasAbove = state.position > 0.1;

    if (isNearImpact && wasAbove && state.time - this.lastImpactTime > 0.1) {
      this.currentImpactForce = this.calculateImpactForce(
        impactEnergy,
        IMPACT_DISTANCE,
        contactArea
      ) * efficiencyFactor;
      
      this.currentImpactPressure = this.calculateImpactPressure(
        this.currentImpactForce,
        contactArea
      );

      this.totalImpactEnergy += this.currentImpactEnergy;
      this.impactCount++;
      this.lastImpactTime = state.time;
    }

    const dissipatedEnergy = isNearImpact ? impactEnergy * 0.3 : 0;

    return {
      energy: {
        potential: 0,
        kinetic: 0,
        impact: this.currentImpactEnergy,
        dissipated: dissipatedEnergy,
      },
      stress: {
        maxStress: this.currentImpactPressure,
        meanStress: this.currentImpactPressure * 0.5,
        stressAmplitude: this.currentImpactPressure * 0.5,
        stressConcentration: shapeProps.stressConcentration,
      },
      outputForce: this.currentImpactForce,
      efficiency: isNearImpact ? efficiencyFactor * BASE_EFFICIENCY * 100 : 0,
    };
  }

  reset(): void {
    super.reset();
    this.lastImpactTime = 0;
    this.impactCount = 0;
    this.totalImpactEnergy = 0;
    this.currentImpactEnergy = 0;
    this.currentImpactForce = 0;
    this.currentImpactPressure = 0;
  }

  getImpactCount(): number {
    return this.impactCount;
  }

  getTotalImpactEnergy(): number {
    return this.totalImpactEnergy;
  }

  getCurrentImpactEnergy(): number {
    return this.currentImpactEnergy;
  }

  getCurrentImpactForce(): number {
    return this.currentImpactForce;
  }

  getCurrentImpactPressure(): number {
    return this.currentImpactPressure;
  }
}
