import { Router, Request, Response } from 'express';
import {
  getHydraulicParams,
  saveHydraulicParams,
  getSnapshots,
  createSnapshot,
  deleteSnapshot,
  addEfficiencyRecord,
  getEfficiencyByShape,
  getEfficiencyHistory,
} from '../database';

const router = Router();

router.get('/params', async (req: Request, res: Response) => {
  try {
    const params = await getHydraulicParams();
    res.json({
      success: true,
      data: params ? {
        id: params.id,
        waterFlow: params.water_flow,
        headWeight: params.head_weight,
        wheelRadius: params.wheel_radius,
        leverLength: params.lever_length,
        createdAt: params.created_at,
      } : null,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.post('/params', async (req: Request, res: Response) => {
  try {
    const { waterFlow, headWeight, wheelRadius = 1.5, leverLength = 3.0 } = req.body;
    if (waterFlow === undefined || headWeight === undefined) {
      return res.status(400).json({
        success: false,
        error: 'waterFlow and headWeight are required',
      });
    }
    const id = await saveHydraulicParams({
      water_flow: waterFlow,
      head_weight: headWeight,
      wheel_radius: wheelRadius,
      lever_length: leverLength,
    });
    res.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.get('/snapshots', async (req: Request, res: Response) => {
  try {
    const snapshots = await getSnapshots();
    res.json({
      success: true,
      data: snapshots.map((s) => ({
        id: s.id,
        waterFlow: s.water_flow,
        headWeight: s.head_weight,
        headShape: s.head_shape,
        poundingForce: s.pounding_force,
        poundingPressure: s.pounding_pressure,
        impactEnergy: s.impact_energy,
        efficiency: s.efficiency,
        wheelSpeed: s.wheel_speed,
        totalPounds: s.total_pounds,
        timestamp: s.timestamp,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.post('/snapshots', async (req: Request, res: Response) => {
  try {
    const { waterFlow, headWeight, headShape = 'round', poundingForce, poundingPressure = 0, impactEnergy = 0, efficiency, wheelSpeed, totalPounds } = req.body;
    if (
      waterFlow === undefined ||
      headWeight === undefined ||
      poundingForce === undefined ||
      efficiency === undefined ||
      wheelSpeed === undefined ||
      totalPounds === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required',
      });
    }
    const id = await createSnapshot({
      water_flow: waterFlow,
      head_weight: headWeight,
      head_shape: headShape,
      pounding_force: poundingForce,
      pounding_pressure: poundingPressure,
      impact_energy: impactEnergy,
      efficiency: efficiency,
      wheel_speed: wheelSpeed,
      total_pounds: totalPounds,
    });
    res.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.delete('/snapshots/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid id',
      });
    }
    await deleteSnapshot(id);
    res.json({
      success: true,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.post('/efficiency', async (req: Request, res: Response) => {
  try {
    const { headShape, headWeight, waterFlow, efficiency, poundingPressure, impactEnergy, contactArea } = req.body;
    if (
      headShape === undefined ||
      headWeight === undefined ||
      waterFlow === undefined ||
      efficiency === undefined ||
      poundingPressure === undefined ||
      impactEnergy === undefined ||
      contactArea === undefined
    ) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required',
      });
    }
    const id = await addEfficiencyRecord({
      head_shape: headShape,
      head_weight: headWeight,
      water_flow: waterFlow,
      efficiency,
      pounding_pressure: poundingPressure,
      impact_energy: impactEnergy,
      contact_area: contactArea,
    });
    res.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.get('/efficiency/by-shape', async (req: Request, res: Response) => {
  try {
    const byShape = await getEfficiencyByShape();
    res.json({
      success: true,
      data: byShape.map((row) => ({
        shape: row.head_shape,
        avgEfficiency: row.avg_efficiency,
        avgPressure: row.avg_pressure,
        avgImpactEnergy: row.avg_impact_energy,
        count: row.count,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

router.get('/efficiency/history', async (req: Request, res: Response) => {
  try {
    const history = await getEfficiencyHistory();
    res.json({
      success: true,
      data: history.map((row) => ({
        id: row.id,
        headShape: row.head_shape,
        headWeight: row.head_weight,
        waterFlow: row.water_flow,
        efficiency: row.efficiency,
        poundingPressure: row.pounding_pressure,
        impactEnergy: row.impact_energy,
        contactArea: row.contact_area,
        timestamp: row.timestamp,
      })),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: (error as Error).message,
    });
  }
});

export default router;
