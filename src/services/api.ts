import type { Snapshot } from '../components/SnapshotHistory';
import type { ByShapeData } from '../components/EfficiencyChart';

const API_BASE = '/api';

export async function getSnapshots(): Promise<Snapshot[]> {
  const response = await fetch(`${API_BASE}/snapshots`);
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch snapshots');
  }
  return data.data || [];
}

export async function createSnapshot(snapshot: Omit<Snapshot, 'id' | 'timestamp'>): Promise<number> {
  const response = await fetch(`${API_BASE}/snapshots`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(snapshot),
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to create snapshot');
  }
  return data.data.id;
}

export async function deleteSnapshot(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/snapshots/${id}`, {
    method: 'DELETE',
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to delete snapshot');
  }
}

export async function getParams() {
  const response = await fetch(`${API_BASE}/params`);
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch params');
  }
  return data.data;
}

export async function saveParams(params: {
  waterFlow: number;
  headWeight: number;
  wheelRadius: number;
  leverLength: number;
}): Promise<number> {
  const response = await fetch(`${API_BASE}/params`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to save params');
  }
  return data.data.id;
}

export async function saveEfficiencyRecord(record: {
  headShape: string;
  headWeight: number;
  waterFlow: number;
  efficiency: number;
  poundingPressure: number;
  impactEnergy: number;
  contactArea: number;
}): Promise<number> {
  const response = await fetch(`${API_BASE}/efficiency`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(record),
  });
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to save efficiency record');
  }
  return data.data.id;
}

export async function getEfficiencyByShape(): Promise<ByShapeData[]> {
  const response = await fetch(`${API_BASE}/efficiency/by-shape`);
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch efficiency by shape');
  }
  return data.data || [];
}

export async function getEfficiencyHistory() {
  const response = await fetch(`${API_BASE}/efficiency/history`);
  const data = await response.json();
  if (!data.success) {
    throw new Error(data.error || 'Failed to fetch efficiency history');
  }
  return data.data || [];
}
