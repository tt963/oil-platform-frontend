# 采油站场一体化管理云平台

一个基于Vue.js 3 + TypeScript + Element Plus + Three.js的现代化工业云平台前端项目，用于采油站场的智能监控、远程控制和数据分析。

## 🚀 技术栈

### 前端框架
- **Vue.js 3** - 渐进式JavaScript框架
- **TypeScript** - 类型安全的JavaScript超集
- **Vite** - 下一代前端构建工具

### UI组件库
- **Element Plus** - 基于Vue 3的桌面端组件库
- **@element-plus/icons-vue** - Element Plus图标库

### 3D可视化
- **Three.js** - 3D图形库
- **@types/three** - Three.js TypeScript类型定义

### 数据可视化
- **ECharts** - 数据可视化图表库
- **vue-echarts** - Vue 3的ECharts组件

### 状态管理
- **Pinia** - Vue 3的状态管理库

### 路由管理
- **Vue Router 4** - Vue.js官方路由管理器

### 网络请求
- **Axios** - 基于Promise的HTTP客户端

### 实时通信
- **WebSocket** - 实时双向通信

### 工具库
- **dayjs** - 轻量级日期处理库

## 📁 项目结构

```
oil-platform-frontend/
├── public/                 # 静态资源
├── src/
│   ├── assets/            # 资源文件
│   │   └── styles/        # 样式文件
│   ├── components/        # 公共组件
│   │   ├── KpiDashboard.vue      # KPI看板组件
│   │   ├── StationNavigation.vue # 站场导航组件
│   │   ├── AlarmList.vue         # 报警列表组件
│   │   ├── ThreeScene.vue        # 3D场景组件
│   │   └── DeviceDetailPanel.vue # 设备详情面板
│   ├── stores/            # 状态管理
│   │   ├── theme.ts       # 主题状态
│   │   ├── user.ts        # 用户状态
│   │   ├── device.ts      # 设备状态
│   │   └── alarm.ts       # 报警状态
│   ├── types/             # 类型定义
│   │   └── index.ts       # 全局类型
│   ├── utils/             # 工具函数
│   │   ├── request.ts     # HTTP请求封装
│   │   └── websocket.ts   # WebSocket服务
│   ├── views/             # 页面组件
│   │   ├── Layout.vue     # 主布局
│   │   ├── Login.vue      # 登录页面
│   │   ├── Dashboard.vue  # 仪表板
│   │   └── ...            # 其他页面
│   ├── router/            # 路由配置
│   │   └── index.ts       # 路由定义
│   ├── App.vue            # 根组件
│   └── main.ts            # 入口文件
├── package.json           # 项目配置
├── vite.config.ts         # Vite配置
├── tsconfig.json          # TypeScript配置
└── README.md              # 项目说明
```

## 🛠️ 安装和运行

### 环境要求
- Node.js >= 16.0.0
- npm >= 8.0.0 或 yarn >= 1.22.0

### 安装依赖
```bash
npm install
# 或
yarn install
```

### 开发环境运行
```bash
npm run dev
# 或
yarn dev
```

### 构建生产版本
```bash
npm run build
# 或
yarn build
```

### 预览生产版本
```bash
npm run preview
# 或
yarn preview
```

## 🎯 主要功能

### 1. 仪表板
- **KPI看板**: 实时显示关键性能指标
- **数据可视化**: 多种图表展示数据趋势
- **实时更新**: 自动刷新数据

### 2. 3D数字孪生
- **3D场景**: 基于Three.js的3D站场模型
- **设备交互**: 点击设备查看详情
- **实时状态**: 设备状态实时更新
- **视角控制**: 支持多种视角模式

### 3. 设备管理
- **设备监控**: 实时监控设备状态
- **远程控制**: 远程控制设备操作
- **数据趋势**: 设备数据历史趋势
- **报警管理**: 设备异常报警

### 4. 站场导航
- **层级结构**: 站场-设备层级导航
- **搜索功能**: 快速搜索站场和设备
- **状态显示**: 实时显示设备状态

### 5. 报警系统
- **实时报警**: WebSocket实时推送报警
- **报警分级**: 不同级别的报警处理
- **声音提醒**: 可配置的报警声音
- **操作记录**: 报警处理历史记录

### 6. 用户管理
- **登录认证**: 用户登录和权限验证
- **主题切换**: 支持明暗主题切换
- **响应式设计**: 适配不同屏幕尺寸

## 🔧 配置说明

### 环境变量
项目支持多环境配置：

- `env.development` - 开发环境配置
- `env.production` - 生产环境配置

主要配置项：
- `VITE_API_BASE_URL` - API基础URL
- `VITE_WS_URL` - WebSocket服务URL
- `VITE_APP_TITLE` - 应用标题

### API接口
项目使用RESTful API设计，主要接口包括：

- `/api/auth/login` - 用户登录
- `/api/dashboard/summary` - 仪表板数据
- `/api/devices` - 设备管理
- `/api/alarms` - 报警管理
- `/api/stations` - 站场管理

### WebSocket消息
支持以下消息类型：
- `alarm` - 报警消息
- `device_update` - 设备更新
- `kpi_update` - KPI更新
- `system_status` - 系统状态

## 🎨 主题定制

项目支持明暗主题切换，主题配置位于 `src/stores/theme.ts`。

### 自定义主题色
在 `src/assets/styles/main.scss` 中修改CSS变量：

```scss
:root {
  --primary-color: #409eff;    // 主色调
  --success-color: #67c23a;    // 成功色
  --warning-color: #e6a23c;    // 警告色
  --danger-color: #f56c6c;     // 危险色
}
```

## 📱 响应式设计

项目采用响应式设计，支持以下断点：

- 桌面端: >= 1200px
- 平板端: 768px - 1199px
- 移动端: < 768px

## 🚀 部署

### 构建
```bash
npm run build
```

### 部署到Nginx
1. 将 `dist` 目录内容复制到Nginx根目录
2. 配置Nginx反向代理API请求
3. 配置WebSocket代理

示例Nginx配置：
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/oil-platform;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend-server:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /ws {
        proxy_pass http://backend-server:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 邮箱: your-email@example.com
- 项目地址: https://github.com/your-username/oil-platform-frontend

## 🙏 致谢

感谢以下开源项目的支持：

- [Vue.js](https://vuejs.org/)
- [Element Plus](https://element-plus.org/)
- [Three.js](https://threejs.org/)
- [ECharts](https://echarts.apache.org/)
- [Vite](https://vitejs.dev/)
