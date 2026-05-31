## 1. 架构设计

```mermaid
graph TD
    subgraph 前端 [前端 React 应用]
        A1[Canvas 动画引擎]
        A2[参数控制面板]
        A3[物理计算模块]
        A4[数据展示组件]
        A5[历史记录组件]
    end
    
    subgraph 后端 [Node.js + Express]
        B1[API 路由层]
        B2[业务逻辑层]
        B3[数据访问层]
    end
    
    subgraph 数据库 [SQLite]
        C1[水力参数表]
        C2[舂捣快照表]
    end
    
    A1 --> A3
    A2 --> A3
    A3 --> A4
    A5 --> B1
    B1 --> B2
    B2 --> B3
    B3 --> C1
    B3 --> C2
```

## 2. 技术描述

- **前端**：React@18 + Vite@5 + TailwindCSS@3 + Canvas API
  - 状态管理：React Hooks (useState, useEffect, useRef)
  - 动画：requestAnimationFrame + Canvas 2D
  - 样式：TailwindCSS 自定义主题
- **后端**：Node.js@20 + Express@4 + CORS
- **数据库**：SQLite3 + better-sqlite3
- **初始化工具**：Vite

## 3. 路由定义

### 前端路由
| 路由 | 页面组件 | 功能说明 |
|-------|---------|---------|
| / | Simulator | 主模拟页面 |

### 后端 API 路由
| 方法 | 路由 | 功能说明 |
|------|-------|---------|
| GET | /api/params | 获取所有水力参数 |
| POST | /api/params | 保存水力参数 |
| GET | /api/snapshots | 获取所有舂捣快照 |
| POST | /api/snapshots | 创建新快照 |
| GET | /api/snapshots/:id | 获取单个快照 |
| DELETE | /api/snapshots/:id | 删除快照 |

## 4. API 定义

### 类型定义

```typescript
// 水力参数
interface HydraulicParams {
  id?: number;
  waterFlow: number;      // 水流量 (L/s)
  headWeight: number;     // 碓头重量 (kg)
  wheelRadius: number;    // 水轮半径 (m)
  leverLength: number;    // 杠杆长度 (m)
  createdAt?: string;
}

// 舂捣快照
interface PoundingSnapshot {
  id?: number;
  waterFlow: number;
  headWeight: number;
  poundingForce: number;  // 舂捣力 (N)
  efficiency: number;     // 效率 (%)
  wheelSpeed: number;     // 水轮转速 (rpm)
  totalPounds: number;    // 总舂捣次数
  timestamp: string;
}

// 实时计算数据
interface SimulationData {
  wheelAngle: number;     // 水轮角度
  headPosition: number;   // 碓头位置
  wheelSpeed: number;     // 转速
  poundingForce: number;  // 舂捣力
  efficiency: number;     // 效率
  isPounding: boolean;    // 是否正在舂捣
}
```

### API 响应格式

```typescript
// 通用响应
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// GET /api/snapshots 响应
type SnapshotsResponse = ApiResponse<PoundingSnapshot[]>;

// POST /api/snapshots 请求
type CreateSnapshotRequest = Omit<PoundingSnapshot, 'id'>;
```

## 5. 服务端架构图

```mermaid
graph LR
    A[客户端] --> B[Express 服务器]
    B --> C[CORS 中间件]
    C --> D[路由层 Routes]
    D --> E[控制层 Controllers]
    E --> F[服务层 Services]
    F --> G[数据访问层 DAO]
    G --> H[(SQLite 数据库)]
```

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    HYDRAULIC_PARAMS {
        INTEGER id PK
        REAL water_flow
        REAL head_weight
        REAL wheel_radius
        REAL lever_length
        DATETIME created_at
    }
    
    POUNDING_SNAPSHOTS {
        INTEGER id PK
        REAL water_flow
        REAL head_weight
        REAL pounding_force
        REAL efficiency
        REAL wheel_speed
        INTEGER total_pounds
        DATETIME timestamp
    }
```

### 6.2 数据定义语言

```sql
-- 水力参数表
CREATE TABLE IF NOT EXISTS hydraulic_params (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  water_flow REAL NOT NULL,
  head_weight REAL NOT NULL,
  wheel_radius REAL NOT NULL DEFAULT 1.5,
  lever_length REAL NOT NULL DEFAULT 3.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 舂捣快照表
CREATE TABLE IF NOT EXISTS pounding_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  water_flow REAL NOT NULL,
  head_weight REAL NOT NULL,
  pounding_force REAL NOT NULL,
  efficiency REAL NOT NULL,
  wheel_speed REAL NOT NULL,
  total_pounds INTEGER NOT NULL DEFAULT 0,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 默认参数插入
INSERT INTO hydraulic_params (water_flow, head_weight, wheel_radius, lever_length)
VALUES (50, 20, 1.5, 3.0);
```

### 6.3 物理模型公式

1. **水轮转速计算**：
   - 水流冲击力: F_water = ρ * Q * v (ρ=1000kg/m³, Q=水流量, v=流速)
   - 扭矩: τ = F_water * R (R=水轮半径)
   - 转速: ω = τ / I * 摩擦系数 (I=转动惯量)

2. **舂捣力计算**：
   - 势能: E_p = m * g * h (m=碓头重量, h=下落高度)
   - 冲击力: F_impact = E_p / d (d=冲击距离)
   - 舂捣力: F_pound = F_impact * 效率系数

3. **效率计算**：
   - 输入功率: P_in = ρ * g * Q * H (H=水头高度)
   - 输出功率: P_out = F_pound * 频率
   - 效率: η = P_out / P_in * 100%
