import { AncientAgriculturalMachine } from '../base';
import { LeversModule } from '../modules/LeversModule';
import { ImpactModule } from '../modules/ImpactModule';
import { FatigueModule } from '../modules/FatigueModule';
import {
  MachineConfig,
  MachineState,
  SimulationStepResult,
  HeadShape,
  MATERIALS,
  HEAD_SHAPE_PROPERTIES,
} from '../types';

const GRAVITY = 9.81;
const WATER_DENSITY = 1000;
const FRICTION_COEFFICIENT = 0.85;

export interface WatermillConfig {
  waterFlow: number;
  headWeight: number;
  headShape: HeadShape;
  wheelRadius: number;
  leverLength: number;
}

export interface WatermillResult {
  wheelSpeed: number;
  poundingForce: number;
  poundingPressure: number;
  impactEnergy: number;
  efficiency: number;
  poundingFrequency: number;
  totalPounds: number;
}

export class WatermillPounder extends AncientAgriculturalMachine {
  private leversModule: LeversModule;
  private impactModule: ImpactModule;
  private fatigueModule: FatigueModule;

  private wheelAngle: number = 0;
  private wheelSpeed: number = 0;
  private totalPounds: number = 0;
  private watermillConfig: WatermillConfig;
  private lastPoundState: boolean = false;

  constructor(config: WatermillConfig) {
    const machineConfig = WatermillPounder.createMachineConfig(config);
    super(machineConfig);
    this.watermillConfig = config;
    this.leversModule = new LeversModule();
    this.impactModule = new ImpactModule();
    this.fatigueModule = new FatigueModule();
    this.initializeModules();
  }

  private static createMachineConfig(config: WatermillConfig): MachineConfig {
    return {
      material: MATERIALS.wood,
      geometry: {
        length: config.leverLength,
        width: 0.2,
        height: 0.15,
        radius: config.wheelRadius,
        contactArea: HEAD_SHAPE_PROPERTIES[config.headShape].contactArea,
      },
      operatingParams: {
        waterFlow: config.waterFlow,
        headMass: config.headWeight,
        headShape: config.headShape,
        wheelRadius: config.wheelRadius,
        fulcrumPosition: 0.3,
      },
    };
  }

  protected initializeModules(): void {
    this.addModule(this.leversModule);
    this.addModule(this.impactModule);
    this.addModule(this.fatigueModule);
  }

  updateWatermillConfig(newConfig: Partial<WatermillConfig>): void {
    this.watermillConfig = { ...this.watermillConfig, ...newConfig };
    const machineConfig = WatermillPounder.createMachineConfig(this.watermillConfig);
    super.updateConfig(machineConfig);
  }

  step(deltaTime: number): SimulationStepResult {
    this.calculateWheelSpeed(deltaTime);
    this.updateHeadPosition(deltaTime);

    const result = super.step(deltaTime);

    const headPosition = this.currentState.position;
    const isPounding = headPosition < 0.05 && this.currentState.velocity > 0;

    if (isPounding && !this.lastPoundState) {
      this.totalPounds++;
    }
    this.lastPoundState = isPounding;

    return result;
  }

  private calculateWheelSpeed(deltaTime: number): void {
    const { waterFlow, wheelRadius } = this.watermillConfig;

    const flowRate = waterFlow / 1000;
    const flowVelocity = Math.sqrt(2 * GRAVITY * wheelRadius);

    const waterForce = WATER_DENSITY * flowRate * flowVelocity;
    const torque = waterForce * wheelRadius;

    const momentOfInertia = 0.5 * 50 * wheelRadius * wheelRadius;
    const angularAcceleration = torque / momentOfInertia;

    const maxAngularVelocity = Math.sqrt(2 * angularAcceleration * Math.PI);
    const rpm = (maxAngularVelocity * 60) / (2 * Math.PI) * FRICTION_COEFFICIENT;

    this.wheelSpeed = Math.min(rpm, 60);

    const angularVelocity = (this.wheelSpeed * 2 * Math.PI) / 60;
    this.wheelAngle = (this.wheelAngle + angularVelocity * deltaTime) % (2 * Math.PI);
  }

  private updateHeadPosition(deltaTime: number): void {
    const cycleProgress = (this.wheelAngle % (2 * Math.PI)) / (2 * Math.PI);
    let newHeadPosition: number;

    if (cycleProgress < 0.6) {
      newHeadPosition = Math.sin(cycleProgress * Math.PI / 0.6);
    } else {
      const fallProgress = (cycleProgress - 0.6) / 0.4;
      newHeadPosition = Math.cos(fallProgress * Math.PI / 2);
    }

    const oldPosition = this.currentState.position;
    this.currentState.position = newHeadPosition;
    this.currentState.velocity = (newHeadPosition - oldPosition) / deltaTime;
    this.currentState.acceleration =
      (this.currentState.velocity - (oldPosition - this.currentState.position) / deltaTime) / deltaTime;
  }

  getWatermillResult(): WatermillResult {
    const shapeProps = HEAD_SHAPE_PROPERTIES[this.watermillConfig.headShape];
    const impactEnergy = this.impactModule.getCurrentImpactEnergy();
    const poundingForce = this.impactModule.getCurrentImpactForce();
    const poundingPressure = this.impactModule.getCurrentImpactPressure();

    const staticForce = this.calculateStaticPoundingForce();
    const staticEnergy = this.calculateStaticImpactEnergy();
    const displayForce = poundingForce || staticForce;
    const displayEnergy = impactEnergy || staticEnergy;

    const baseEfficiency = 0.7;
    const efficiency = baseEfficiency * shapeProps.efficiencyFactor * 100;

    return {
      wheelSpeed: this.wheelSpeed,
      poundingForce: displayForce,
      poundingPressure: poundingPressure || this.calculateStaticPoundingPressure(),
      impactEnergy: displayEnergy,
      efficiency: Math.min(efficiency, 100),
      poundingFrequency: this.wheelSpeed / 60,
      totalPounds: this.totalPounds,
    };
  }

  private calculateStaticPoundingForce(): number {
    const { headWeight, leverLength, headShape } = this.watermillConfig;
    const shapeProps = HEAD_SHAPE_PROPERTIES[headShape];
    const liftHeight = leverLength * 0.2;
    const potentialEnergy = headWeight * GRAVITY * liftHeight;
    const impactForce = potentialEnergy / 0.02;
    return impactForce * 0.7 * shapeProps.efficiencyFactor;
  }

  private calculateStaticPoundingPressure(): number {
    const force = this.calculateStaticPoundingForce();
    const contactArea = HEAD_SHAPE_PROPERTIES[this.watermillConfig.headShape].contactArea;
    return force / contactArea;
  }

  private calculateStaticImpactEnergy(): number {
    const { headWeight, leverLength } = this.watermillConfig;
    const liftHeight = leverLength * 0.2;
    return headWeight * GRAVITY * liftHeight;
  }

  getWheelAngle(): number {
    return this.wheelAngle;
  }

  getHeadPosition(): number {
    return this.currentState.position;
  }

  getTotalPounds(): number {
    return this.totalPounds;
  }

  getFatigueState() {
    return this.fatigueModule.getFatigueState();
  }

  reset(): void {
    super.reset();
    this.wheelAngle = 0;
    this.wheelSpeed = 0;
    this.totalPounds = 0;
    this.lastPoundState = false;
  }

  resetFatigue(): void {
    this.fatigueModule.reset();
    this.fatigueModule.initialize(this.watermillConfig as any);
  }

  getHeadShape(): HeadShape {
    return this.watermillConfig.headShape;
  }

  getHeadShapeProperties() {
    return HEAD_SHAPE_PROPERTIES[this.watermillConfig.headShape];
  }

  getWatermillConfig(): WatermillConfig {
    return this.watermillConfig;
  }
}
