# HeartHelp — 心理健康支持平台

Vue 3 心理健康陪伴应用，提供 AI 情感对话、心理知识库、情绪日记等功能。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API) |
| 构建 | Vite |
| UI 库 | Element Plus |
| 状态管理 | Pinia |
| 路由 | Vue Router |
| 国际化 | vue-i18n (zh-CN / en-US) |
| HTTP | Axios |
| 图表 | ECharts |
| 富文本 | wangEditor |
| CSS | CSS Variables 设计令牌体系 |

## 功能

- **AI 情感对话** — SSE 流式聊天，多轮会话管理
- **心理知识库** — 文章浏览、分类检索、富文本阅读
- **情绪日记** — 每日情绪记录与可视化
- **暗黑模式** — CSS 变量驱动的主题切换
- **中英双语** — 完整国际化支持

## 快速开始

```bash
npm install      # 安装依赖
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
```

## 项目结构

```
src/
├── api/              # API 请求
├── assets/           # 静态资源
├── components/       # 组件
├── composables/      # 组合式函数
├── config/           # 配置
├── locales/          # 国际化
├── router/           # 路由
├── stores/           # 状态管理
├── styles/           # 样式系统
├── utils/            # 工具函数
└── views/            # 页面
```

## License

Private
