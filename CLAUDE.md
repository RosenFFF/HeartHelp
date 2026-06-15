# CLAUDE.md

## 学习笔记规则

每次帮用户解决问题后，必须把问题和知识点总结追加到 `docs/learning-notes.md` 中：

- 先读文件确认当天是否已有日期标题（如 `## 2026-06-03`），没有则新建
- 按序号递增追加（### 1. xxx、### 2. xxx...）
- 每个条目包含：问题现象、根本原因、代码对比（正确/错误）、关键原理
- 不要覆盖已有内容，只追加
- 风格参考文件中已有的 `2026-05-26` 和 `2026-06-02` 条目

## UI设计规范

### 品牌标识
- 名称：心桥（XinBridge）- 品牌标识用于 UI 文案和简历描述

### 品牌配色（心理健康绿）
```css
--color-primary:       #4A9C8C
--color-primary-light: #5DB5A4
--color-primary-dark:  #3A7D6F
--color-primary-bg:    rgba(74,156,140,0.08)
```

### 设计令牌
- 间距：xs:4px sm:8px md:16px lg:24px xl:32px
- 圆角：sm:6px md:8px lg:12px full:9999px
- 阴影：sm/md/lg 三级
- 字体：标题 Inter/系统默认，正文系统默认
