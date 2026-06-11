# 北京动物园二级保护动物互动图谱 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层 (React 18 + Vite)"
        A["App.tsx 主入口"]
        B["ForceGraph 力导向图组件"]
        C["SearchBar 搜索组件"]
        D["SpeciesCard 科普卡片组件"]
        E["Legend 图例组件"]
        F["zustand 状态管理"]
    end
    
    subgraph "数据层"
        G["species.ts 物种数据"]
        H["taxonomy.ts 分类层级数据"]
    end
    
    subgraph "可视化引擎"
        I["D3.js forceSimulation"]
        J["D3.js zoom/drag"]
        K["D3.js 布局计算"]
    end
    
    subgraph "部署层 (Docker)"
        L["Nginx 静态文件服务"]
        M["docker-compose 编排"]
    end
    
    A --> B & C & D & E
    B --> F & I & J & K
    C --> F
    D --> F
    F --> G & H
    L --> M
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript + Vite
- **可视化库**：D3.js v7（force-simulation、zoom、drag 模块）
- **状态管理**：zustand
- **样式方案**：Tailwind CSS 3
- **图标库**：lucide-react
- **部署方案**：Docker + Nginx 静态文件服务
- **初始数据**：内置 12 种二级保护动物 Mock 数据

## 3. 组件结构

```
src/
├── components/
│   ├── ForceGraph/
│   │   ├── index.tsx          # 力导向图主容器
│   │   ├── GraphNode.tsx      # 节点渲染组件
│   │   ├── GraphLink.tsx      # 连线渲染组件
│   │   └── GraphCanvas.tsx    # SVG 画布封装
│   ├── SearchBar/
│   │   └── index.tsx          # 搜索框组件
│   ├── SpeciesCard/
│   │   └── index.tsx          # 科普卡片弹窗
│   └── Legend/
│       └── index.tsx          # 图例说明组件
├── hooks/
│   ├── useForceSimulation.ts  # D3 力导向模拟 hook
│   ├── useSearch.ts           # 搜索高亮 hook
│   └── useDebounce.ts         # 防抖 hook
├── store/
│   └── graphStore.ts          # zustand 全局状态
├── data/
│   ├── species.ts             # 12种动物数据
│   └── taxonomy.ts            # 分类层级关系
├── types/
│   └── index.ts               # TypeScript 类型定义
├── utils/
│   └── graphUtils.ts          # 图计算工具函数
├── App.tsx
└── main.tsx
```

## 4. 数据模型

### 4.1 类型定义

```typescript
// 分类层级
type TaxonomyRank = 'class' | 'order' | 'family' | 'species';

// 物种节点
interface SpeciesNode {
  id: string;
  name: string;           // 中文名
  latinName: string;      // 拉丁学名
  rank: TaxonomyRank;
  parentId?: string;      // 父分类节点ID
  urgencyWeight: number;  // 保护紧迫度 1-10
  classType: string;      // 纲：哺乳纲/爬行纲/鸟纲/两栖纲/鱼纲
  description: string;    // 200字科普简介
  distribution: string;   // 分布区域描述
  distributionMapUrl: string; // 分布地图缩略图
  conservationLevel: string;  // 保护级别
  collapsed?: boolean;    // 分类节点是否折叠
}

// 关系边
interface GraphLink {
  id: string;
  source: string;
  target: string;
  type: 'taxonomy' | 'symbiosis'; // 分类学关系/共生关系
  label?: string;
}

// 全局图谱状态
interface GraphState {
  nodes: SpeciesNode[];
  links: GraphLink[];
  selectedNodeId: string | null;
  highlightedNodeIds: string[];
  collapsedNodeIds: Set<string>;
  zoomLevel: number;
  centerPosition: { x: number; y: number };
}
```

### 4.2 初始 12 种二级保护动物名录

| 中文名 | 拉丁学名 | 纲 | 目 | 保护紧迫度 |
|--------|----------|-----|-----|------------|
| 金丝猴 | Rhinopithecus roxellana | 哺乳纲 | 灵长目 | 9 |
| 雪豹 | Panthera uncia | 哺乳纲 | 食肉目 | 10 |
| 扬子鳄 | Alligator sinensis | 爬行纲 | 鳄目 | 10 |
| 大熊猫 | Ailuropoda melanoleuca | 哺乳纲 | 食肉目 | 10 |
| 朱鹮 | Nipponia nippon | 鸟纲 | 鹈形目 | 9 |
| 东北虎 | Panthera tigris altaica | 哺乳纲 | 食肉目 | 9 |
| 藏羚羊 | Pantholops hodgsonii | 哺乳纲 | 偶蹄目 | 8 |
| 金雕 | Aquila chrysaetos | 鸟纲 | 鹰形目 | 7 |
| 中华鲟 | Acipenser sinensis | 硬骨鱼纲 | 鲟形目 | 9 |
| 大鲵 | Andrias davidianus | 两栖纲 | 有尾目 | 8 |
| 梅花鹿 | Cervus nippon | 哺乳纲 | 偶蹄目 | 7 |
| 穿山甲 | Manis pentadactyla | 哺乳纲 | 鳞甲目 | 10 |

## 5. 核心交互实现方案

### 5.1 力导向布局
- 使用 D3 `forceSimulation`：`forceLink`(关系连线) + `forceManyBody`(节点斥力) + `forceCenter`(中心引力) + `forceCollide`(节点碰撞避免)
- 节点半径根据 `urgencyWeight` 线性映射到 12-32px
- 拖拽使用 D3 `drag()` 行为，拖拽时临时解除该节点的力约束

### 5.2 搜索与高亮
- 输入框实时匹配（中文/拉丁学名大小写不敏感）
- 匹配节点设置高亮状态（stroke 琥珀金 + 阴影发光）
- 非匹配节点降低透明度至 0.3
- 使用 D3 zoom 的 `scaleTo` + `translateTo` 平滑动画居中视口

### 5.3 分类折叠/展开
- 点击目/科节点切换 `collapsed` 状态
- 折叠时隐藏该分类下所有子物种节点及关联边
- 折叠态节点显示子物种数量徽标

### 5.4 Resize 防抖
- `useDebounce` hook 封装 `setTimeout` 实现 300ms 防抖
- resize 事件触发时记录新容器尺寸
- 防抖结束后调用 `simulation.force('center').x(width/2).y(height/2)` + `simulation.alpha(0.3).restart()`

## 6. 部署配置

### 6.1 Dockerfile（前端构建 + Nginx 服务）
- 多阶段构建：Node 18 Alpine 构建产物 → Nginx Alpine 托管静态文件
- Nginx 配置 gzip 压缩、缓存策略

### 6.2 docker-compose.yml
- 单服务编排：前端 Nginx 容器映射 8080:80
- 支持 `docker-compose up -d` 一键启动

## 7. API 定义（无后端，纯前端 Mock）
本项目为纯前端应用，数据内置为 TypeScript 常量，无需后端 API。
