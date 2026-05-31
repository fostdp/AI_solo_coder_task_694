import { create } from 'zustand';
import {
  SimulationParams,
  SimulationResult,
  FatigueState,
  runSimulation,
  getInitialFatigueState,
  updateFatigueState,
  HeadShape,
} from '../utils/physics';
import type { Snapshot } from '../components/SnapshotHistory';

interface SimulationState {
  params: SimulationParams;
  result: SimulationResult;
  fatigue: FatigueState;
  isRunning: boolean;
  wheelAngle: number;
  headPosition: number;
  totalPounds: number;
  snapshots: Snapshot[];
  isSaving: boolean;
  isLoading: boolean;

  setWaterFlow: (value: number) => void;
  setHeadWeight: (value: number) => void;
  setHeadShape: (shape: HeadShape) => void;
  toggleRunning: () => void;
  resetParams: () => void;
  updateAnimation: (deltaTime: number) => void;
  incrementPounds: () => void;
  updateFatigue: (isPounding: boolean) => void;
  resetFatigue: () => void;
  setSnapshots: (snapshots: Snapshot[]) => void;
  setIsSaving: (value: boolean) => void;
  setIsLoading: (value: boolean) => void;
}

const DEFAULT_PARAMS: SimulationParams = {
  waterFlow: 50,
  headWeight: 20,
  wheelRadius: 1.5,
  leverLength: 3.0,
  headShape: 'round',
};

const DEFAULT_RESULT: SimulationResult = {
  wheelSpeed: 0,
  poundingForce: 0,
  poundingPressure: 0,
  impactEnergy: 0,
  efficiency: 0,
  poundingFrequency: 0,
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  params: DEFAULT_PARAMS,
  result: DEFAULT_RESULT,
  fatigue: getInitialFatigueState(),
  isRunning: false,
  wheelAngle: 0,
  headPosition: 0,
  totalPounds: 0,
  snapshots: [],
  isSaving: false,
  isLoading: false,

  setWaterFlow: (value: number) =>
    set((state) => {
      const newParams = { ...state.params, waterFlow: value };
      return {
        params: newParams,
        result: state.isRunning ? runSimulation(newParams) : state.result,
      };
    }),

  setHeadWeight: (value: number) =>
    set((state) => {
      const newParams = { ...state.params, headWeight: value };
      return {
        params: newParams,
        result: state.isRunning ? runSimulation(newParams) : state.result,
      };
    }),

  setHeadShape: (shape: HeadShape) =>
    set((state) => {
      const newParams = { ...state.params, headShape: shape };
      return {
        params: newParams,
        result: state.isRunning ? runSimulation(newParams) : state.result,
      };
    }),

  toggleRunning: () =>
    set((state) => {
      const newIsRunning = !state.isRunning;
      return {
        isRunning: newIsRunning,
        result: newIsRunning ? runSimulation(state.params) : DEFAULT_RESULT,
      };
    }),

  resetParams: () =>
    set(() => ({
      params: DEFAULT_PARAMS,
      result: DEFAULT_RESULT,
      isRunning: false,
      wheelAngle: 0,
      headPosition: 0,
      totalPounds: 0,
    })),

  updateAnimation: (deltaTime: number) =>
    set((state) => {
      if (!state.isRunning) return state;

      const result = runSimulation(state.params);

      const angularVelocity = (result.wheelSpeed * 2 * Math.PI) / 60;
      const newWheelAngle = (state.wheelAngle + angularVelocity * deltaTime) % (2 * Math.PI);

      const cycleProgress = (newWheelAngle % (2 * Math.PI)) / (2 * Math.PI);
      let newHeadPosition: number;

      if (cycleProgress < 0.6) {
        newHeadPosition = Math.sin(cycleProgress * Math.PI / 0.6);
      } else {
        const fallProgress = (cycleProgress - 0.6) / 0.4;
        newHeadPosition = Math.cos(fallProgress * Math.PI / 2);
      }

      return {
        wheelAngle: newWheelAngle,
        headPosition: newHeadPosition,
        result,
      };
    }),

  incrementPounds: () =>
    set((state) => ({
      totalPounds: state.totalPounds + 1,
    })),

  updateFatigue: (isPounding: boolean) =>
    set((state) => {
      if (!isPounding) return state;
      return {
        fatigue: updateFatigueState(state.fatigue, state.params, true),
      };
    }),

  resetFatigue: () =>
    set(() => ({
      fatigue: getInitialFatigueState(),
    })),

  setSnapshots: (snapshots: Snapshot[]) =>
    set(() => ({
      snapshots,
    })),

  setIsSaving: (value: boolean) =>
    set(() => ({
      isSaving: value,
    })),

  setIsLoading: (value: boolean) =>
    set(() => ({
      isLoading: value,
    })),
}));
