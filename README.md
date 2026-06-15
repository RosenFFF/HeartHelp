# 心桥 XinBridge — AI 心理健康支持平台

基于 Vue 3 构建的心理健康陪伴应用，提供 AI 情感对话、心理知识库、情绪日记等功能。

> 一次温暖的对话，化孤独为慰藉。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Vue 3 (Composition API + `<script setup>`) |
| 构建 | Vite 8 |
| UI 库 | Element Plus 2.x |
| 状态管理 | Pinia 3.x |
| 路由 | Vue Router 4.x |
| 国际化 | vue-i18n 10.x |
| HTTP | Axios + Fetch (SSE 流式对话) |
| CSS | CSS Variables 设计令牌体系 |
| 图表 | ECharts 6.x |
| 富文本 | wangEditor 5.x |

## 功能模块

- **AI 情感对话** — SSE 流式聊天，支持多轮会话管理
- **心理知识库** — 文章浏览、分类检索、富文本阅读
- **情绪日记** — 每日情绪记录与可视化分析
- **暗黑模式** — CSS 变量驱动的主题切换
- **中英双语** — vue-i18n 完整国际化
- **响应式布局** — 适配桌面端与移动端

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 项目结构

```
src/
├── api/              # API 请求封装
├── assets/           # 静态资源
├── components/       # 公共组件
│   ├── BackendLayout.vue     # 后台布局
│   ├── FrontendLayout.vue    # 前台布局
│   ├── MarkdownRenderer.vue  # Markdown 渲染
│   └── RichTextEditor.vue    # 富文本编辑器
├── composables/      # 组合式函数
├── config/           # 应用配置
├── locales/          # 国际化文件 (zh-CN / en-US)
├── router/           # 路由配置
├── stores/           # Pinia 状态管理
├── styles/           # CSS 变量 & 主题
├── utils/            # 工具函数
└── views/            # 页面视图
    ├── home.vue              # 首页
    ├── login.vue             # 登录
    ├── register.vue          # 注册
    ├── consultation.vue      # AI 对话
    ├── consultations.vue     # 会话列表
    ├── knowledge.vue         # 知识库（后台管理）
    ├── frontendKnowledge.vue # 知识库（前台浏览）
    ├── ArticleDetail.vue     # 文章详情
    ├── emotional.vue         # 情绪评估
    ├── emotionDiary.vue      # 情绪日记
    └── dashboard.vue         # 数据看板
```

## 部署

项目部署在 Nginx + 云服务器，详见 `docs/project-doc.md`。

## 许可

Private — 个人学习项目
