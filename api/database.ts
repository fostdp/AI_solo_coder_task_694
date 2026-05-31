import initSqlJs, { Database } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '..', 'data', 'watermill.db');
const DB_DIR = path.dirname(DB_PATH);

let db: Database | null = null;

export async function initDatabase(): Promise<Database> {
  if (db) return db;

  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    createTables(db);
    saveDatabase(db);
  } else {
    db = new SQL.Database();
    createTables(db);
    insertDefaultData(db);
    saveDatabase(db);
  }

  return db;
}

function createTables(database: Database) {
  database.run(`
    CREATE TABLE IF NOT EXISTS hydraulic_params (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      water_flow REAL NOT NULL,
      head_weight REAL NOT NULL,
      wheel_radius REAL NOT NULL DEFAULT 1.5,
      lever_length REAL NOT NULL DEFAULT 3.0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS pounding_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      water_flow REAL NOT NULL,
      head_weight REAL NOT NULL,
      head_shape TEXT NOT NULL DEFAULT 'round',
      pounding_force REAL NOT NULL,
      pounding_pressure REAL NOT NULL DEFAULT 0,
      impact_energy REAL NOT NULL DEFAULT 0,
      efficiency REAL NOT NULL,
      wheel_speed REAL NOT NULL,
      total_pounds INTEGER NOT NULL DEFAULT 0,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  database.run(`
    CREATE TABLE IF NOT EXISTS efficiency_analysis (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      head_shape TEXT NOT NULL,
      head_weight REAL NOT NULL,
      water_flow REAL NOT NULL,
      efficiency REAL NOT NULL,
      pounding_pressure REAL NOT NULL,
      impact_energy REAL NOT NULL,
      contact_area REAL NOT NULL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

function insertDefaultData(database: Database) {
  database.run(
    `INSERT INTO hydraulic_params (water_flow, head_weight, wheel_radius, lever_length) VALUES (?, ?, ?, ?)`,
    [50, 20, 1.5, 3.0]
  );
}

export function saveDatabase(database: Database) {
  const data = database.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export interface HydraulicParamsRow {
  id: number;
  water_flow: number;
  head_weight: number;
  wheel_radius: number;
  lever_length: number;
  created_at: string;
}

export interface PoundingSnapshotRow {
  id: number;
  water_flow: number;
  head_weight: number;
  head_shape: string;
  pounding_force: number;
  pounding_pressure: number;
  impact_energy: number;
  efficiency: number;
  wheel_speed: number;
  total_pounds: number;
  timestamp: string;
}

export interface EfficiencyAnalysisRow {
  id: number;
  head_shape: string;
  head_weight: number;
  water_flow: number;
  efficiency: number;
  pounding_pressure: number;
  impact_energy: number;
  contact_area: number;
  timestamp: string;
}

export interface EfficiencyByShapeRow {
  head_shape: string;
  avg_efficiency: number;
  avg_pressure: number;
  avg_impact_energy: number;
  count: number;
}

export async function getHydraulicParams(): Promise<HydraulicParamsRow | null> {
  const database = await initDatabase();
  const results = database.exec('SELECT * FROM hydraulic_params ORDER BY id DESC LIMIT 1');
  if (results.length === 0 || results[0].values.length === 0) return null;
  const row = results[0].values[0];
  return {
    id: row[0] as number,
    water_flow: row[1] as number,
    head_weight: row[2] as number,
    wheel_radius: row[3] as number,
    lever_length: row[4] as number,
    created_at: row[5] as string,
  };
}

export async function saveHydraulicParams(params: Omit<HydraulicParamsRow, 'id' | 'created_at'>): Promise<number> {
  const database = await initDatabase();
  database.run(
    `INSERT INTO hydraulic_params (water_flow, head_weight, wheel_radius, lever_length) VALUES (?, ?, ?, ?)`,
    [params.water_flow, params.head_weight, params.wheel_radius, params.lever_length]
  );
  saveDatabase(database);
  return database.exec('SELECT last_insert_rowid() as id')[0].values[0][0] as number;
}

export async function getSnapshots(): Promise<PoundingSnapshotRow[]> {
  const database = await initDatabase();
  const results = database.exec('SELECT * FROM pounding_snapshots ORDER BY timestamp DESC LIMIT 20');
  if (results.length === 0) return [];
  return results[0].values.map((row) => ({
    id: row[0] as number,
    water_flow: row[1] as number,
    head_weight: row[2] as number,
    head_shape: (row[3] as string) || 'round',
    pounding_force: row[4] as number,
    pounding_pressure: (row[5] as number) || 0,
    impact_energy: (row[6] as number) || 0,
    efficiency: row[7] as number,
    wheel_speed: row[8] as number,
    total_pounds: row[9] as number,
    timestamp: row[10] as string,
  }));
}

export async function createSnapshot(snapshot: Omit<PoundingSnapshotRow, 'id' | 'timestamp'>): Promise<number> {
  const database = await initDatabase();
  database.run(
    `INSERT INTO pounding_snapshots (water_flow, head_weight, head_shape, pounding_force, pounding_pressure, impact_energy, efficiency, wheel_speed, total_pounds) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      snapshot.water_flow,
      snapshot.head_weight,
      snapshot.head_shape || 'round',
      snapshot.pounding_force,
      snapshot.pounding_pressure || 0,
      snapshot.impact_energy || 0,
      snapshot.efficiency,
      snapshot.wheel_speed,
      snapshot.total_pounds
    ]
  );
  saveDatabase(database);
  return database.exec('SELECT last_insert_rowid() as id')[0].values[0][0] as number;
}

export async function deleteSnapshot(id: number): Promise<boolean> {
  const database = await initDatabase();
  database.run('DELETE FROM pounding_snapshots WHERE id = ?', [id]);
  saveDatabase(database);
  return true;
}

export async function addEfficiencyRecord(record: Omit<EfficiencyAnalysisRow, 'id' | 'timestamp'>): Promise<number> {
  const database = await initDatabase();
  database.run(
    `INSERT INTO efficiency_analysis (head_shape, head_weight, water_flow, efficiency, pounding_pressure, impact_energy, contact_area) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [record.head_shape, record.head_weight, record.water_flow, record.efficiency, record.pounding_pressure, record.impact_energy, record.contact_area]
  );
  saveDatabase(database);
  return database.exec('SELECT last_insert_rowid() as id')[0].values[0][0] as number;
}

export async function getEfficiencyByShape(): Promise<EfficiencyByShapeRow[]> {
  const database = await initDatabase();
  const results = database.exec(
    `SELECT head_shape, AVG(efficiency) as avg_efficiency, AVG(pounding_pressure) as avg_pressure, AVG(impact_energy) as avg_impact_energy, COUNT(*) as count FROM efficiency_analysis GROUP BY head_shape`
  );
  if (results.length === 0) return [];
  return results[0].values.map((row) => ({
    head_shape: row[0] as string,
    avg_efficiency: row[1] as number,
    avg_pressure: row[2] as number,
    avg_impact_energy: row[3] as number,
    count: row[4] as number,
  }));
}

export async function getEfficiencyHistory(): Promise<EfficiencyAnalysisRow[]> {
  const database = await initDatabase();
  const results = database.exec('SELECT * FROM efficiency_analysis ORDER BY timestamp DESC LIMIT 20');
  if (results.length === 0) return [];
  return results[0].values.map((row) => ({
    id: row[0] as number,
    head_shape: row[1] as string,
    head_weight: row[2] as number,
    water_flow: row[3] as number,
    efficiency: row[4] as number,
    pounding_pressure: row[5] as number,
    impact_energy: row[6] as number,
    contact_area: row[7] as number,
    timestamp: row[8] as string,
  }));
}
