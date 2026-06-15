# Vue 学习笔记

## 记录每次提问中不理解的知识点，并给出学习建议

## 2026-05-26

### 1. defineProps vs defineOptions

**问题：** 编译报错 `defineOptions() has no returning value`

**原因：** 用错了 API，把 `defineOptions` 当成了 `defineProps` 使用。

| API               | 用途                                    | 返回值              |
| ----------------- | --------------------------------------- | ------------------- |
| `defineProps()`   | 声明组件接收的 props                    | 有，返回 props 对象 |
| `defineOptions()` | 设置组件元选项（name、inheritAttrs 等） | 无                  |

**示例：**

```js
// 声明 props — 有返回值
const props = defineProps({ modelValue: Boolean });

// 设置组件选项 — 无返回值
defineOptions({ name: "MyComponent" });
```

---

### 2. props 是只读的（单向数据流）

**问题：** 警告 `Set operation on key "modelValue" failed: target is readonly`

**原因：** 子组件直接把 `props.modelValue` 绑定给了 el-dialog 的 `v-model`，el-dialog 关闭时尝试写入 `false`，但 props 是只读的。

**Vue 的单向数据流原则：**

- 数据只能从父组件 → 子组件（通过 props）
- 子组件不能直接修改 props
- 子组件要通知父组件改数据，必须通过 `emit` 发事件

**错误写法：**

```html
<!-- props 是只读的，v-model 会尝试写入，报错 -->
<el-dialog v-model="props.modelValue"></el-dialog>
```

**正确写法（方案一：模板拆分）：**

```html
<el-dialog
  :modelValue="modelValue"
  @update:modelValue="emit('update:modelValue', $event)"
></el-dialog>
```

**正确写法（方案二：computed get/set）：**

```js
const emit = defineEmits(["update:modelValue"]);
const dialogVisible = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit("update:modelValue", val);
  },
});
```

---

### 3. v-model 的本质

**问题：** `v-model:modelValue="dialogVisible"` 是什么意思？

**本质：** `v-model` 是语法糖，Vue 会自动拆成两部分：

```html
<!-- 你写的 -->
<ArticleDialog v-model:modelValue="dialogVisible" />

<!-- Vue 实际执行的 -->
<ArticleDialog
  :modelValue="dialogVisible"
  @update:modelValue="dialogVisible = $event"
/>
```

**规则：**
| 父组件写法 | 子组件必须发出的事件名 |
|-----------|-------------------|
| `v-model="xxx"` | `update:modelValue`（默认） |
| `v-model:modelValue="xxx"` | `update:modelValue` |
| `v-model:show="xxx"` | `update:show` |

**带参数的用途：** 支持多个 v-model

```html
<EditForm v-model:title="articleTitle" v-model:content="articleContent" />
```

---

### 4. defineEmits 的作用

**问题：** 报错 `emit is not defined`

**原因：** 在 `<script setup>` 中使用了 `emit()` 但没有用 `defineEmits()` 声明。

**规则：** `emit` 不是全局变量，必须先声明才能用：

```js
const emit = defineEmits(["update:modelValue"]);
emit("update:modelValue", false); // 现在能用了
```

**为什么用数组：** 一个组件可以发出多个事件

```js
const emit = defineEmits(["update:modelValue", "close", "confirm"]);
```

**为什么叫 `update:modelValue`：** Vue 的命名约定 — `v-model:xxx` 对应事件名 `update:xxx`，父子组件都遵守这个协议才能实现双向绑定。

---

### 5. 数据流完整图示

```
✅ 正确的双向绑定流程：

父组件 dialogVisible = true
  ↓ props（向下传值）
子组件 props.modelValue = true
  ↓ el-dialog 显示
用户点击关闭
  ↓ el-dialog 发出 update:modelValue 事件
子组件 emit("update:modelValue", false)
  ↓ 事件（向上传值）
父组件 dialogVisible = false
  ↓ el-dialog 隐藏

❌ 错误的做法：

子组件直接 v-model="props.modelValue"
  → el-dialog 尝试 props.modelValue = false
  → 💥 props 只读，报错
```

---

## 2026-06-02 — 实战踩坑合集

### 1. Vue 模板编译：slot 必须放在组件的直接子级

**问题：** `npm run build` 报错 `TypeError: Cannot read properties of undefined (reading 'type')`，浏览器白屏。

**原因：** `<template #footer>` 放在了 `<div v-if>` 内部，而非 `<el-dialog>` 的直接子级。

```html
<!-- ❌ 编译崩溃 -->
<el-dialog>
  <!-- 拥有 #footer slot 的组件 -->
  <div v-if="currentDetail">
    <!-- 阻隔层！ -->
    <template #footer> ... </template>
    <!-- 编译器找不到 slot 目标 -->
  </div>
</el-dialog>

<!-- ✅ 正确 -->
<el-dialog>
  <div v-if="currentDetail">...内容...</div>
  <template #footer> ... </template>
  <!-- 直接子级 -->
</el-dialog>
```

**原理：** Vue 的 slot 机制要求 `#slotName` 必须是**接收 slot 的组件的直接子元素**。`<div>` 不暴露任何 slot，编译器向上查找时找不到归属，AST 出现 `undefined` 节点，编译崩溃。

**调试方法：** 遇到「页面白屏 / 渲染不出」先跑 `npm run build`，编译错误比运行时错误更精确，能直接定位文件和行号。

---

### 2. 无效闭合标签导致编译崩溃

**问题：** 多打了 `><//el-tag>`，整个对话框内容无法渲染。

**原因：** Vue SFC 编译器是「整体失败」模式，一个语法错误会导致整个组件的模板编译失败。

```html
<!-- ❌ 编译崩溃 — 多余的 <//el-tag> -->
<el-tag :type="xxx">{{ text }}</el-tag
><//el-tag>

<!-- ✅ -->
<el-tag :type="xxx">{{ text }}</el-tag>
```

**教训：** 如果一个区域完全没渲染，不要只看那个区域——往上看几步，可能有个语法错误拖垮了整个模板。

---

### 3. Element Plus 组件名：单复数陷阱

**问题：** 详情弹窗一片空白。

**原因：** Element Plus 组件名是 `el-descriptions`（复数），写成了 `el-description`（单数），还写错了 prop 名 `:columns` → `:column`。

| 错误写法              | 正确写法               |
| --------------------- | ---------------------- |
| `el-description`      | `el-descriptions`      |
| `el-description-item` | `el-descriptions-item` |
| `:columns="2"`        | `:column="2"`          |

**原理：** Vue 3 遇到不认识的组件名，不会报错，而是降级渲染为原生 HTML 自定义元素。样式、布局、功能全部丢失，但控制台**只有 warning**，很容易被忽略。

---

### 4. 响应式陷阱：`const x = ref.value.xxx` 失去了响应式

**问题：** ECharts 图表的 `TrendData` 永远为空。

```js
// ❌ setup 阶段 AI 数据还没返回，capture 了 undefined
const TrendData = aiData.value.emotionTrend;  // undefined

// 后来 API 返回了数据，TrendData 仍然是 undefined
const initChart = () => {
  data: TrendData.map(...)  // 💥 undefined.map → TypeError
};
```

**原理：** `ref.value` 只在被访问的那一刻求值。赋值给普通变量后，变量和 ref 之间**没有响应式连接**。API 返回后 ref 更新了，但普通变量不会跟着变。

| 场景                  | 做法                                            |
| --------------------- | ----------------------------------------------- |
| 需要实时跟随 ref 变化 | `computed(() => ref.value.xxx)`                 |
| 在函数内部一次性读取  | 直接从 `ref.value.xxx` 读（不要缓存到外部变量） |

---

### 5. 同名 ref 绑定到最后一个元素

**问题：** 情绪折线图跑到了右边「咨询会话」卡片里，左边是空的。

**原因：** 左右两个 `<div>` 用了同一个 `ref="emotionChartRef"`。

```html
<!-- ❌ 两个 div 同名 ref -->
<el-col :span="12">
  <div ref="emotionChartRef"></div>
  <!-- 被覆盖 -->
</el-col>
<el-col :span="12">
  <div ref="emotionChartRef"></div>
  <!-- Vue 绑定到这里 -->
</el-col>
```

**Vue 3 规则：** 同名的 template ref，`ref.value` 指向模板中**最后一个**出现的元素。

**规范：** 每个图表/实例用独立的 ref 名——`emotionChartRef`、`consultationChartRef`、`userActivityChartRef`。

---

### 6. API 数据结构不匹配：列表 vs 详情

**问题：** `row.aiEmotionAnalysis` 永远是 `undefined`，AI 分析数据不渲染。

**诊断过程：**

```js
// 打印 API 实际返回的字段
console.log("行数据所有字段:", Object.keys(row));
// 输出: ['id', 'userId', ..., 'hasAiEmotionAnalysis', 'aiAnalysisStatus']
//       ↑ 有布尔标记位        ↑ 有状态文本
//       ❌ 但没有 aiEmotionAnalysis 字段！
```

**根因：** 列表接口 `/page` 只返回轻量数据（含 `hasAiEmotionAnalysis` 布尔标记），不返回 AI 分析的详细内容。这是后端的分层设计——列表轻量化，详情按需加载。

**教训：**

- 先 `console.log(Object.keys(res))` 看实际字段名，不要猜
- 有 `hasXxx` 标记位 ≠ 数据在同一接口里
- 检查 API 文档中是否有单独的详情接口

---

### 7. 深层属性访问导致组件崩溃

**问题：** dashboard 页面白屏，打不开。

**原因：** `aiData` 初始化为空对象 `{}`，模板直接访问深层属性：

```js
const aiData = ref({}); // 空对象！

// 模板中：
{
  {
    aiData.systemOverview.totalUsers;
  }
}
//   ↑ systemOverview 是 undefined
//          ↑ undefined.totalUsers → 💥 TypeError → 组件崩溃
```

**修复：** 预设完整的默认结构，让深层属性在 API 返回前就有值。

```js
const aiData = ref({
  systemOverview: {
    totalUsers: 0,
    activeUsers: 0,
    // ...
  },
});
```

**教训：** 如果 ref 在模板中被深层访问，初始化时必须提供完整的嵌套默认值。

---

### 8. ECharts 集成 checklist

每次新增图表，必须同步做三件事，漏掉任意一步图表就不显示：

| 步骤             | 代码                                 | 漏掉的后果     |
| ---------------- | ------------------------------------ | -------------- |
| ① 定义初始化函数 | `const initXxxChart = () => { ... }` | 图表不初始化   |
| ② API 返回后调用 | `initXxxChart()`                     | 图表不显示     |
| ③ resize 监听    | `xxxChart?.resize()`                 | 窗口缩放时变形 |

---

### 9. 数据嵌套层级假设错误

**问题：** `userActivity.dailyTrend` 是 `undefined`，但 `userActivity` 本身是含有 30 条数据的数组。

**根因：** 多包了一层不存在的 `.dailyTrend`：

```js
// ❌ 假设 userActivity 是 { dailyTrend: [...] }
const stats = aiData.value.userActivity;
const data = stats.dailyTrend; // undefined，数组没有 .dailyTrend

// ✅ userActivity 本身就是数组
const data = aiData.value.userActivity;
```

**诊断方法：** `console.warn("xxx 为空", stats)` 打印出实际对象，发现它是 `Proxy(Array[30])` 而非 `{ dailyTrend: [...] }`。

---

### 10. 调试流程总结

```
页面不显示 / 数据不渲染
  │
  ├─ 1. npm run build → 看编译是否通过
  │     └─ 编译报错 → 精准定位文件+行号，修复语法/模板错误
  │
  ├─ 2. F12 Console → 看运行时错误
  │     └─ TypeError / ReferenceError → 检查数据初始化和深层访问
  │
  ├─ 3. console.log(Object.keys(res)) → 查看 API 实际返回的字段名
  │     └─ 字段名不匹配 → 对着文档改
  │
  └─ 4. 逐段加诊断日志 → 定位哪个守卫 return 导致不渲染
```

### 11. 搜索参数与后端不一致

**问题：** 搜索不生效。

| 你的代码                 | 后端期望                        |
| ------------------------ | ------------------------------- |
| `pagination.currentPage` | `current`                       |
| `moodScreRange: "1-3"`   | `minMoodScore` + `maxMoodScore` |

**教训：** 前后端参数名必须严格一致，不能自己起名。看 API 文档的 Query 参数定义。

### 12. localStorage 存取：必须 JSON.stringify / JSON.parse 配对

**问题：** 登录返回 200，但界面卡住打不开，没有任何报错。

**根因：** 路由守卫里 `localStorage.getItem("userInfo")` 返回的是**字符串**，直接用 `.userType` 访问：

```js
// ❌ getItem 返回字符串，不是对象
const userInfo = localStorage.getItem("userInfo");  // '{"userType":2,...}'
if (userInfo.userType === 2) { ... }  // "string".userType → undefined
// undefined === 2 → false → 两个分支都不进 → 没有 next() → 导航挂起
```

**原理：** JavaScript 中 `"xxx".userType` 返回 `undefined`（不报错），`undefined === 2` 为 `false`。守卫既不放行也不拒绝，导航永久挂起。

```js
// ✅ 存的时候 stringify，取的时候 parse
localStorage.setItem("userInfo", JSON.stringify(obj));   // 存
const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");  // 取
```

---

### 13. Vue Router 路径冲突：同名路径"先到先得"

**问题：** FrontendLayout 配置了 `path: "/"` 但永远不匹配。

**根因：** `BackendRoutes` 也定义了 `path: "/"`，而且排在前面：

```js
// ❌ 两个 "/" 冲突，第一个生效
routes: [...BackendRoutes, ...FrontendRoutes]
//        { path: "/", redirect: "/auth/login" }  ← 先注册，永远匹配这个
//        { path: "/", component: FrontendLayout } ← 被覆盖，永不匹配
```

**原理：** Vue Router 按注册顺序匹配，找到第一个匹配的路由就停，不会报冲突警告。

**规范：** 不同功能模块用不同前缀——`/back`、`/auth`、`/`（前端首页），各占各的路径空间。

---

### 14. 路由守卫逻辑设计

**核心思路：** 守卫的职责是「保护需要登录的页面」，不是「把所有人赶去登录」。

```js
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  if (token) {
    // 已登录 → 登录页和首页跳到对应工作台
  } else {
    // 未登录 → 只拦截后台，首页和登录页放行
    if (to.path.startsWith("/back")) {
      next("/auth/login");    // 拦截
    } else {
      next();                  // 放行 ✅
    }
  }
});
```

**关键原则：** 未登录用户能访问 `/`（首页）和 `/auth/*`（认证页），只拦截 `/back/*`（后台）。不要把所有未登录请求都踢到登录页。

---

## 2026-06-03 — 前端布局与路由进阶

### 15. Vite alias 路径陷阱：`@assets` vs `@/assets`

**问题：** 机器人图标不显示，图片加载失败。

**根因：** Vite 的 `@` alias 映射到 `src` 目录本身，所以：

```js
// ❌ 解析为 srcassets/images/机器人.png（少了 /）
new URL("@assets/images/机器人.png", import.meta.url)

// ✅ 解析为 src/assets/images/机器人.png
new URL("@/assets/images/机器人.png", import.meta.url)
```

**原理：** `@` 代表的是 `src` 这个目录名，不是 `src/`。所以 `@assets` → `srcassets`，`@/assets` → `src/assets`。Vite 不会对此报错，只是静默地解析到错误路径。

---

### 16. 路由守卫过严：管理员看不到前端首页

**问题：** 管理员登录后访问 `/` 就被重定向到 `/back/dashboard`，永远看不到前端的首页。

**原守卫逻辑：**
```js
// ❌ 管理员访问任何非 /back 路径都强制跳转后台
if (userInfo.userType === 2) {
  if (to.path.startsWith("/back")) {
    next();
  } else {
    next("/back/dashboard");  // "/" 也被拦截了！
  }
}
```

**修复后：**
```js
// ✅ 只拦截 /auth（管理员不需要重复登录），其他全放行
if (userInfo.userType === 2) {
  if (to.path.startsWith("/auth")) {
    next("/back/dashboard");  // 已登录，不需要再进登录页
  } else {
    next();  // /、/back/*、/consultation 等全放行
  }
}
```

**原则：** 守卫应该是「按需拦截」，不是「全面封锁」。只拦截明确不该访问的路径（如已登录用户访问 `/auth/login`），其余放行。

---

### 17. `onMounted` 只跑一次导致登录状态过期

**问题：** 用户登录后回到首页，导航栏仍显示「登录/注册」，AI咨询等链接隐藏。

**根因：** `isLogin` 在 `onMounted` 里只检查了一次，页面切换时不会更新：

```js
// ❌ 只在组件首次挂载时检查一次
const isLogin = ref(false);
onMounted(() => {
  isLogin.value = localStorage.getItem("token") !== null;
});
```

**场景：** 用户在未登录状态下访问首页 → `onMounted` 检查 `isLogin = false` → 去登录 → 登录成功跳回首页 → FrontendLayout **没有重新挂载**（它一直在路由树里）→ `isLogin` 仍为 `false`。

**更好做法：** 抽取 `checkLogin()` 函数，`onMounted` 时调用，同时在路由变化时也调用。

---

### 18. 开发调试：localStorage 残留 token 的干扰

**问题：** 修改了路由守卫、改完了代码，刷新页面还是旧行为。

**原因：** 之前登录的 token 还留在 `localStorage` 里，守卫读到了旧 token，判断为「已登录状态」，不管代码怎么改，走的是同一个分支。

**排查方法：**
```
F12 → Application → Local Storage → 删掉 token 和 userInfo → 刷新
```

**习惯：** 调试路由/登录相关功能时，每轮测试前先清一次 localStorage，避免残留状态误导判断。

---

## 2026-06-04 — 注册功能调试与前后端数据清洗

### 1. 空字符串 vs 缺失字段：后端校验的隐性差异

**问题：** 注册功能一直失败，后端返回 `code: -1, msg: "注册失败，请稍后重试"`，但后端接口文档测试正常。

**现象：**
```js
// 前端发送的数据（formData 包含所有字段默认值）
{
  "username": "testuser999",
  "email": "test999@example.com",
  "nickname": "",       // 空字符串
  "phone": "",          // 空字符串
  "password": "Test123456",
  "confirmPassword": "Test123456",
  "gender": 1,
  "userType": 1
}
// → 后端返回 {"code":"-1","msg":"注册失败，请稍后重试"}
```

**诊断过程：** 使用 curl 逐字段排除，发现规律：

| 请求体 | 结果 |
|--------|------|
| 不含 `nickname` 和 `phone` | ✅ 成功 |
| `phone: ""`（空字符串） | ❌ 失败 |
| `nickname: ""`（空字符串） | ✅ 成功（nickname 允许空） |
| `phone: "13800138001"` | ✅ 成功 |

**根因：** `JSON.stringify` 会序列化空字符串 `""` 但不序列化 `undefined` 或被 delete 的 key。前端 `formData` 初始值把所有字段设为 `""`，导致 `phone: ""` 被发送到后端。后端的 phone 字段校验规则是"如果传了 phone，必须是非空合法手机号"，空字符串触发了校验失败。

**修复（前端侧）：**
```js
// ✅ 发送前删除空的非必填字段
const cleanPayload = (data) => {
  const payload = { ...data };
  if (!payload.nickname) delete payload.nickname;
  if (!payload.phone) delete payload.phone;
  return payload;
};
```

**原理：** 后端对"字段不存在"和"字段为空字符串"的处理不同：
- 字段不存在 → 使用默认值 `NULL`，跳过 phone 校验
- 字段为 `""` → 校验器触发，格式不匹配 → 返回 -1

**教训：** 调试 API 调用失败时，不要只在前端 console 看错误信息，要用 curl/Postman 直接调后端接口，逐字段排除。前端 console 只能看到后端返回的泛化错误信息，看不到具体是哪个字段导致的。

---

### 2. 响应拦截器 `data.code` 类型兼容

**问题（防御性修复）：** `data.code === "200"` 使用严格字符串比较，如果后端返回 `code: 200`（number），会被误判为错误。

```js
// ❌ 严格字符串比较 — 不兼容 number 类型
if (data.code === "200") {
  return data.data;
}

// ✅ 兼容 string 和 number
const code = String(data.code);
if (code === "200") {
  return data.data;
}
```

**原理：** JSON 标准中 `200` 和 `"200"` 是不同的类型：
- `{"code": 200}` — 数字，JSON 数字字面量
- `{"code": "200"}` — 字符串，JSON 字符串字面量

不同后端框架的序列化行为不同：Spring Boot 默认序列化为数字（`@JsonProperty` 可控制），某些框架默认序列化为字符串。使用 `String()` 做归一化是最安全的做法。

**同样需要修复的位置：**
```js
// ❌ if (data.code === "-1")
// ✅ if (code === "-1")   // 使用归一化后的 code
```

---

### 3. 网络异常的用户友好提示

**问题：** axios 错误拦截器只 `console.log` 但不给用户任何反馈。

```js
// ❌ 用户看不到任何提示
(error) => {
  console.log("err" + error);
  return Promise.reject(error);
}

// ✅ 给用户友好的错误提示
(error) => {
  console.log("err" + error);
  if (error.message?.includes("Network Error") || error.message?.includes("timeout")) {
    ElMessage.error("网络连接失败，请检查网络后重试");
  }
  return Promise.reject(error);
}
```

**常见的 axios 网络错误类型：**
| 错误信息 | 含义 |
|---------|------|
| `Network Error` | 请求无法发送（断网、DNS 失败、服务端挂了） |
| `timeout of xxxms exceeded` | 请求超时 |
| `Request failed with status code 500` | 进入了 `onFulfilled` 而非 `onRejected` |

---

### 4. 系统性调试法（Systematic Debugging）实战

本次调试遵循的标准流程：

```
阶段 1 — 根因调查：
  1. 阅读错误信息和日志
  2. 重现问题（浏览器 + curl）
  3. 逐字段排除，定位最小复现条件
  4. 确定精确的触发条件（phone: ""）

阶段 2 — 模式分析：
  1. 对比工作的接口（登录 API）和不工作的接口（注册 API）
  2. 发现数据差异：登录不发 phone/nickname，注册发空字符串

阶段 3 — 假设验证：
  1. 假设：空 phone 导致失败 → curl 测试 → 确认
  2. 假设：空 nickname 也导致失败 → curl 测试 → 否定（只有 phone 有问题）

阶段 4 — 实施修复：
  1. 前端清洗数据（去除空的非必填字段）
  2. 防御性加固（拦截器类型兼容、网络错误提示）
  3. 浏览器端验证修复效果
```

**关键原则：** 永远不要凭猜测修 bug。用 curl 逐字段隔离，找到精确的触发条件后再写修复代码。

---

### 5. 局部函数与导入函数命名冲突导致无限递归

**问题：** 点击发送消息后浏览器卡死，控制台报错：
```
Uncaught RangeError: Maximum call stack size exceeded
    at startNewSession (consultation.vue:106:28)
    at startNewSession (consultation.vue:112:3)
    at startNewSession (consultation.vue:112:3)  ← 无限重复
```

**根因：** 局部函数名与应调用的 API 函数名冲突，形成了无终止条件的自递归：

```js
// ❌ 局部函数 startNewSession
const startNewSession = (message) => {
  const SessionParams = {
    initialMessage: message,
    sessionTitle: currentSession.value.sessionTitle,
  };
  // 💥 本应调用导入的 startSession API，却写成了 startNewSession（自己调自己）
  startNewSession(SessionParams).then((session) => {
    console.log(session);
  });
};
```

**正确代码：**
```js
import { startSession } from "@/api/frontend";  // ← 先导入 API 函数

// 局部函数负责组装参数，内部调用导入的 API 函数
const startNewSession = (message) => {
  const SessionParams = {
    initialMessage: message,
    sessionTitle: currentSession.value.sessionTitle,
  };
  // ✅ 调用导入的 API 函数（名字不同，不会递归）
  startSession(SessionParams).then((session) => {
    console.log(session);
  });
};
```

**原理：** JavaScript 的作用域查找规则是「从内到外」——先在当前函数作用域找，找不到再往上一层找。当局部函数 `startNewSession` 和导入函数 `startSession` 名字相似但不同时，如果代码里写错了名字，JS 引擎会在当前作用域找到 `startNewSession` 自己，于是进入无限递归。

**识别方法：** 堆栈里同一个函数名重复出现几十上百次 → 一定是递归没有终止条件。

| 信号 | 含义 |
|------|------|
| `Maximum call stack size exceeded` | 调用栈溢出，几乎都是无限递归 |
| 堆栈中同一函数名重复 N 次 | 该函数在自调用且没有终止条件 |
| 突然卡死 + 无网络请求发出 | 浏览器线程被同步递归阻塞，来不及发请求 |

**另一处连带修复：** 该文件同时缺少 `ElMessage` 的导入（`sendMessage` 中使用了 `ElMessage.warning`），一并补上：
```js
import { ElMessage } from "element-plus";
```

---

### 6. 列表不渲染：`onMounted` 忘加载数据

**问题：** 会话列表侧边栏始终为空，没有任何数据显示，但后端接口正常。

**根因：** `onMounted` 只调了 `createNewFrontendSession()`（创建本地临时会话对象），**没有调用 `getSessionPage()`** 去请求后端数据。`sessionList` 初始化为 `ref([])`，页面上 `v-for` 遍历空数组 → 什么都不渲染。

```js
// ❌ 只创建本地临时会话，忘了拉列表数据
onMounted(() => {
  createNewFrontendSession();
  // 少了 getSessionPage()！
});

// ✅ 页面加载时同步拉取会话列表
onMounted(() => {
  createNewFrontendSession();
  getSessionPage();
});
```

**连带修复清单（同一文件）：**

| 问题 | 修复前 | 修复后 |
|------|--------|--------|
| 列表 key 用错字段 | `:key="session.id"` | `:key="session.sessionId"` |
| 点击事件不传参 | `@click="handleSessionClick"` | `@click="handleSessionClick(session)"` |
| 详情接口未导入 | 缺少 `getSessionDetail` | `import { ..., getSessionDetail } from "@/api/frontend"` |
| API 未定义 | `frontend.js` 缺少 | 新增 `getSessionDetail(sessionId)` 函数 |

**调试此类问题的标准检查流程：**

```
数据不渲染
  ├─ 1. console.log(数据变量) → 是不是 [] 或 null？
  ├─ 2. 谁负责给这个变量赋值？→ 找赋值语句
  ├─ 3. 赋值函数被谁调用？→ 往上追调用链
  └─ 4. 调用链的起点在哪里？→ 通常 onMounted 或用户事件
       └─ onMounted 漏了调用 → 补上
```

---

### 7. 后端空列表不返回 `records` 字段导致前端赋值 `undefined`

**问题：** API 请求返回 200，但列表仍不渲染。

**现象：** `console.log(res)` 显示 `{total: 0, size: 10, current: 1, pages: 0}` — 没有 `records` 字段。

**根因：** 后端在有数据时返回 `{records: [...], total: N}`，但 0 条数据时省略了 `records` 字段。前端 `sessionList.value = res.records` 赋值了 `undefined`。

```js
// ❌ 0 条数据时 res.records 是 undefined
sessionList.value = res.records;

// ✅ 兼容后端省略字段的情况
sessionList.value = res.records || [];
```

**原理：** 很多后端框架（MyBatis-Plus、Spring Data 等）的分页结果在有数据时序列化 `records`，但空页时可能省略该字段（取决于序列化配置：`JsonInclude.Include.NON_NULL` 或 `NON_EMPTY`）。前端必须兼容这种不一致。

**模板层面的防守：** 同时加上空状态提示，避免用户看到一片空白误以为 bug：
```html
<div v-if="sessionList.length === 0" class="no-sessions-text">
  暂无会话记录
</div>
```

---

### 8. Vue 模板中 HTML 标签名必须小写

**问题：** 控制台警告 `Failed to resolve component: P`。

**原因：** Vue 模板编译时，大写标签 `<P>` 会被当作**组件名**去解析，找不到对应组件就降级为原生自定义元素。

```html
<!-- ❌ Vue 把它当组件 -->
<P>您的贴心AI心理健康AI助手</P>
<sapn>{{ session.sessionTitle }}</sapn>

<!-- ✅ 小写才是原生 HTML 标签 -->
<p>您的贴心AI心理健康AI助手</p>
<span>{{ session.sessionTitle }}</span>
```

**规范：** 模板中的 HTML 标签一律小写，组件名才用 PascalCase（如 `<ElButton>`、`<MyComponent>`）。

---

### 9. 情绪卡片图片不显示 + 点击不高亮：5 个 bug 联动分析

**问题：** 情绪日志页面的"主要情绪"区域，7 个情绪卡片都没有图片展示，且点击卡片没有任何高亮效果。

**根本原因：** 不是单个 bug，而是 5 个独立问题叠加在一起：

| # | 问题 | 位置 | 影响 |
|---|------|------|------|
| 1 | `<el-ima>` 不存在 | 模板 line 35 | 图片完全不渲染 |
| 2 | `@click="selectEmotion(item)"` 引用了未定义的变量 `item` | 模板 line 33 | 点击事件报错 |
| 3 | `selectEmotion` 函数未定义 | script | 即使变量对了也无法执行 |
| 4 | 所有 `url` 硬编码为 `开心.png` | emotionOptions | 7 个卡片显示同一张图 |
| 5 | `import { dayjs } from "element-plus"` 无效导入 | script line 48 | 控制台潜在报错 |

**代码对比：**

```html
<!-- ❌ Bug 1+2: 组件名不存在 + 变量名错误 + 关闭标签损坏 -->
<el-ima :src="emotion.url" style="width: 50px;height: 50px;"></el-ima ge>
<!--    ^^^^^^^^                                     ^^^^^^^^^^^^^^ -->
<!--    应该是 el-image                              关闭标签残留 "ge>" -->

<!-- ✅ 修复后 -->
<el-image :src="emotion.url" style="width: 50px;height: 50px;"></el-image>
```

```html
<!-- ❌ Bug 2: v-for 变量是 emotion，但 click 里写的是 item -->
<div v-for="emotion in emotionOptions" @click="selectEmotion(item)">

<!-- ✅ 修复后 -->
<div v-for="emotion in emotionOptions" @click="selectEmotion(emotion)">
```

```js
// ❌ Bug 3: 函数完全缺失

// ✅ 修复后：新增 selectEmotion 函数
const selectEmotion = (emotion) => {
  diaryForm.dominantEmotion = emotion.name;
};
```

```js
// ❌ Bug 4: 所有图片 URL 都指向同一文件
{ name: "悲伤", url: new URL("@/assets/images/开心.png", import.meta.url).href }

// ✅ 修复后：各自指向对应的图片文件
{ name: "悲伤", url: new URL("@/assets/images/悲伤.png", import.meta.url).href }
```

```js
// ❌ Bug 5: Element Plus 不导出 dayjs
import { dayjs } from "element-plus";

// ✅ 修复后：直接从 dayjs 包导入
import dayjs from "dayjs";
```

**调试方法：** 这类"多个症状同时出现"的情况，要逐个症状独立排查：
- 图片不显示 → 检查组件名是否正确、检查网络面板图片请求
- 点击不高亮 → 检查控制台是否有 JS 报错（`item is not defined`）、检查事件处理函数是否存在

**教训：** 不要假设多个症状来自同一个原因。这个案例中，图片不显示（Bug 1）和点击无高亮（Bug 2+3）是两组独立问题，用不同手段排查。

---

### 10. 函数嵌套在另一个函数内部 → 模板找不到它（作用域不可见）

**问题：** 点击"提交记录"按钮没有任何反应，不调用 API，控制台也无报错。

**根因：** `submit` 函数被错误地定义在了 `resetForm` 函数内部，Vue 的 `<script setup>` 只暴露顶层变量给模板。

```js
// ❌ submit 被嵌套在 resetForm 的花括号里面
const resetForm = () => {
  Object.assign(diaryForm, { ... });
  const submit = () => {        // ← 这是 resetForm 的局部变量，模板看不见！
    addEmotionDiary(diaryForm).then(() => { ... });
  };
};  // ← resetForm 结束，submit 随作用域一起被销毁

// ✅ submitForm 和 resetForm 是平级兄弟函数，都在顶层
const resetForm = () => {
  Object.assign(diaryForm, { ... });
};

const submitForm = async () => {
  await addEmotionDiary(diaryForm);
  ElMessage.success("提交成功");
  resetForm();
};
```

**原理：** JavaScript 的函数作用域：
```
<script setup>           ← 顶层作用域（模板可见）
  const resetForm = () => {  ← 顶层
    const submit = () => {}  ← resetForm 的局部作用域（模板不可见！）
  }
```
`<script setup>` 编译时会把顶层 `const`/`let`/`function` 暴露给模板编译器。定义在 `resetForm` 花括号内的 `submit` 不是顶层的，模板编译后 `@click="submit"` 拿到的是 `undefined`，点击静默失效。

**为什么没有控制台报错？** Vue 的事件处理器如果是 `undefined`，Vue 不会报错，只会静默地不绑定任何事件。这是 Vue 的容错设计——如果绑定了不存在的方法，框架选择"什么都不做"而不是抛出异常。

**连带修复：** `ElMessage` 也忘记从 `element-plus` 导入，一并补上：
```js
import { ElMessage } from "element-plus";
```

**调试此类"点击无反应"问题的检查清单：**
```
点击按钮无反应
  ├─ 1. console.log(函数名) → 是 undefined 吗？
  ├─ 2. 搜索函数定义 → 它在哪个花括号里面？
  ├─ 3. 检查花括号的闭合位置 → 函数是否被意外嵌套？
  └─ 4. 检查 import → 函数内部用到的库都导入了吗？
```

---

## 2026-06-05 — 情绪日志管理页面：JSON.parse 深坑 + 弹窗双栏重构

### 1. `JSON.parse` 对已解析对象报错导致右侧 AI 数据不渲染

**问题：** 情绪日志管理页面（`emotional.vue`），点击"详情"弹窗后，右侧 AI 分析面板所有字段为空，`aiData` 不渲染。开发者留了注释 `"bug还没有解决！！！"`。

**根因：** Axios 自动解析 JSON 响应体，后端返回的 `aiEmotionAnalysis` 字段（数据库中存储为 JSON 字符串）在到达前端时**已经是 JavaScript 对象了**。代码里的 `JSON.parse(row.aiEmotionAnalysis)` 试图对一个对象再次 parse，抛出 `TypeError`，`AiData.value` 停留在 `null`。

```js
// ❌ 假设 aiEmotionAnalysis 一定是字符串
if (row.aiEmotionAnalysis) {
  AiData.value = JSON.parse(row.aiEmotionAnalysis);
  // 如果 row.aiEmotionAnalysis 已经是 { primaryEmotion: "焦虑", ... }
  // → JSON.parse(object) → TypeError: Unexpected token 'o'...
  // AiData.value 保持为 null → 模板中 AiData.primaryEmotion 访问 null 的属性
}
```

**修复：** 先判断类型，字符串才 parse，对象直接使用：

```js
// ✅ 兼容字符串和已解析对象两种格式
if (row.aiEmotionAnalysis) {
  try {
    aiData.value =
      typeof row.aiEmotionAnalysis === "string"
        ? JSON.parse(row.aiEmotionAnalysis)
        : row.aiEmotionAnalysis;
  } catch (e) {
    console.error("解析 AI 分析数据失败:", e);
    aiData.value = null;
  }
} else {
  aiData.value = null;
}
```

**原理：** 后端 ORM 框架（MyBatis-Plus / Spring Data）序列化实体时，`String` 类型的字段会保持为字符串。但如果后端做了手动 JSON 序列化，或者使用了自定义序列化器，可能返回已解析的对象。不同后端框架甚至同一框架的不同版本行为可能不同。用 `typeof` 做防御性检查是最安全的做法。

**诊断此类问题的方法：**
```js
console.log("类型:", typeof row.aiEmotionAnalysis);  // "object" → 已解析 / "string" → 需 parse
console.log("内容:", row.aiEmotionAnalysis);           // 直接看值
```

---

### 2. 弹窗（Dialog）双栏布局设计

**问题：** 详情弹窗内容全部纵向堆叠，用户信息、情绪状态、日记内容、AI 分析混在一起，阅读体验差。

**设计思路：** 把基础信息（用户、情绪、日记、时间）放左侧（60%），AI 分析结果放右侧（40%），形成信息层次。

```html
<div class="detail-wrapper">
  <!-- 左侧：基础信息 -->
  <div class="detail-left">
    <div class="detail-section">👤 用户信息</div>
    <div class="detail-section">💭 情绪状态</div>
    <div class="detail-section">📝 日记内容</div>
    <div class="detail-section">🕐 时间信息</div>
  </div>

  <!-- 右侧：AI 分析（独立面板，sticky 定位） -->
  <div class="detail-right">
    <div class="detail-section ai-panel">🤖 AI 情绪分析</div>
  </div>
</div>
```

**CSS 关键点：**

```scss
.detail-wrapper {
  display: flex;
  gap: 24px;
  max-height: 65vh;       // 限制弹窗高度，避免超出屏幕
  overflow-y: auto;        // 内容过长时滚动
}

.detail-left {
  flex: 0 0 56%;           // 固定占比，不随内容伸缩
  min-width: 0;            // 防止 flex 子元素撑破容器
}

.detail-right {
  flex: 1;                 // 自动填满剩余空间
  min-width: 0;
}

.ai-panel {
  position: sticky;        // 滚动左侧时右侧 AI 面板保持可见
  top: 0;
  background: linear-gradient(135deg, #f8faff, #f0f4ff);
  border-radius: 8px;
  padding: 16px;
}
```

**设计原则：**
- `flex: 0 0 X%` 用于固定宽度列（left），`flex: 1` 用于弹性列（right）
- `min-width: 0` 是 flex 子元素的常见修复——没有它，内容可能撑破容器
- `sticky` 定位让右侧面板在用户滚动左侧时保持可见，类似 macOS Finder 的侧边栏

---

### 3. 模板中的 null 安全：v-if 守卫 + Array.isArray 检查

**问题：** 当 `aiData` 为 `null` 或空对象时，模板直接访问嵌套属性会报错或渲染出 `undefined`。

**三类守卫策略：**

| 场景 | 策略 | 示例 |
|------|------|------|
| 整个区块依赖非空对象 | `v-if="aiData && Object.keys(aiData).length"` | AI 分析面板 |
| 列表需要数组 | `v-if="Array.isArray(list) && list.length"` | 改进建议 `<ul>` |
| 单个字段可能为空 | `|| '-'` 或 `|| '无'` | `{{ aiData.suggestion \|\| '无' }}` |

```html
<!-- ✅ 三层防护 -->
<template v-if="aiData && Object.keys(aiData).length > 0">
  <!-- 有数据：正常渲染 -->
  <ul v-if="Array.isArray(aiData.improvementSuggestions) && aiData.improvementSuggestions.length">
    <li v-for="(item, idx) in aiData.improvementSuggestions" :key="idx">{{ item }}</li>
  </ul>
  <p v-else>暂无建议</p>
</template>

<!-- 无数据：空状态 -->
<div v-else class="ai-empty">
  <el-empty description="暂无 AI 分析数据" :image-size="80" />
</div>
```

**原则：** 永远不要假设后端数据一定存在、一定是数组、一定有内容。用 `v-if` 做存在性守卫，用 `Array.isArray()` 做类型守卫，用 `||` 做 fallback。

---

### 4. 表格列的语义正确性

**问题：** 原代码中 `<el-table-column label="会话ID">` 显示的是用户昵称 avatar，列标题与内容语义不匹配。

**修复：** 把列标签改为"用户"，内容用 `el-avatar` + nickname 文字的组合，并添加 `show-overflow-tooltip` 属性处理长文本：

```html
<!-- ❌ 标题说"会话ID"，内容却显示昵称 -->
<el-table-column label="会话ID">
  <template #default="scope">
    <el-avatar>{{ scope.row.nickname }}</el-avatar>
  </template>
</el-table-column>

<!-- ✅ 标题与内容一致，布局更清晰 -->
<el-table-column label="用户" width="120">
  <template #default="scope">
    <div class="user-cell">
      <el-avatar :size="32">{{ scope.row.nickname?.charAt(0) || '?' }}</el-avatar>
      <span class="user-nickname">{{ scope.row.nickname || '-' }}</span>
    </div>
  </template>
</el-table-column>
```

**两个实用属性：**
- `show-overflow-tooltip` — 内容超出列宽时自动省略并悬浮显示完整文本（替代手写 ellipsis）
- `min-width`（替代 `width`）— 弹性列宽，空间充足时自动扩展

**连带优化：** 添加 `v-loading="loading"` 指令到表格，请求数据时显示加载动画（之前在 catch 块静默处理，用户看到空表不知道是加载中还是没数据）。

---

### 5. 富文本编辑器完全无法输入：`@wangeditor/editor-for-vue` 与 Vue 3.5 不兼容

**问题：** 知识文章管理页面，点击"新增"后，富文本编辑器完全无法输入。控制台报错：
```
Missing ref owner context. ref cannot be used on hoisted vnodes.
A vnode with ref must be created inside the render function.
```

**诊断过程（两轮排查）：**

**第一轮（`computed → ref`）：** 怀疑是 `initialContent` 的 `computed` 响应式链导致 `defaultHtml` 反复变化触发 `setHtml()` 重置光标。将 `computed` 改为 `ref` 后问题依旧。说明真正的问题不在响应式数据流。

**第二轮（真正的根因）：** 控制台错误 `Missing ref owner context` 指向 `@wangeditor/editor-for-vue` 的 Vue 包装组件（`<WangEditor>` / `<WangToolbar>`）。这些组件是 2022 年为 Vue 3.0-3.4 编译的，其 vnode 在 Vue 3.5+ 中被"提升"（hoisting），导致内部 `ref` 失去 owner context，组件根本无法正常初始化。

```js
// ❌ Vue wrapper 组件在 Vue 3.5+ 下内部 ref 报错，编辑器无法创建
import { Editor as WangEditor, Toolbar as WangToolbar } from '@wangeditor/editor-for-vue'
```

**最终修复：** 完全弃用 `@wangeditor/editor-for-vue` 的 Vue 包装组件，改用 `@wangeditor/editor` 核心 API 手动管理编辑器生命周期：

```js
// ✅ 用核心 API 直接创建编辑器，完全绕过 Vue wrapper
import { createEditor, createToolbar } from '@wangeditor/editor'

onMounted(() => {
  const editor = createEditor({
    selector: editorContainerRef.value,   // 普通 <div ref>
    html: initialHtml,
    config: editorConfig,
    mode: 'default'
  })

  createToolbar({
    editor,
    selector: toolbarContainerRef.value,  // 普通 <div ref>
    config: { toolbarKeys: props.toolbarKeys },
    mode: 'default'
  })

  editor.on('created', () => {
    editorInstance.value = editor
    emit('created', editor)     // 父组件通过此事件在编辑模式下 setHtml
  })

  editor.on('change', () => {
    updateCharCount()
    const html = editor.getHtml()
    emit('update:modelValue', html)  // v-model 输出
    emit('change', { html, text: editor.getText() })
  })

  editor.on('destroyed', () => {
    editorInstance.value = null
  })
})

onBeforeUnmount(() => {
  if (editorInstance.value) {
    editorInstance.value.destroy()
  }
})
```

**模板变化：**
```html
<!-- ❌ 旧版：Vue 包装组件 -->
<WangToolbar :editor="editorRef" :defaultConfig="toolbarConfig" mode="default" />
<WangEditor :defaultHtml="initialContent" :defaultConfig="editorConfig" mode="default"
  @onCreated="..." @onChange="..." @onDestroyed="..." />

<!-- ✅ 新版：普通 div + 核心 API 手动挂载 -->
<div ref="toolbarContainerRef" class="editor-toolbar"></div>
<div ref="editorContainerRef" class="wang-editor"></div>
```

**原理：**
1. **Vue 3.5 的 vnode hoisting 优化** 会将不变更的静态 vnode 提升到 render 函数外部，减少每次渲染的开销。但这导致 vnode 离开 render context，`ref` 无法建立 owner 关系。
2. `@wangeditor/editor-for-vue@5.1.12`（2022 年发布）编译时的 Vue 版本不支持这种优化，其内部使用了需要 render context 的 `ref` 机制。
3. **解决方案的本质**是放弃让 Vue 管理编辑器生命周期，改用原生 DOM + 核心 API，在 `onMounted` / `onBeforeUnmount` 中手动创建/销毁 —— 这正是 Vue 包装组件内部做的事情。

**何时绕过第三方 Vue 包装组件：**
- 包装组件版本太老，与当前 Vue 版本不兼容
- 包装组件报出 "ref owner context"、"hoisted vnode" 等 Vue 内部错误
- 核心库提供了稳定的原生 JS API（如 wangEditor 的 `createEditor`/`createToolbar`）
- 包装组件只是做了简单的 `onMounted` 创建 + `onBeforeUnmount` 销毁，没有复杂逻辑

---

### 6. 防御性改进：新增弹窗表单数据重置

**问题：** `ArticleDialog` 中 watch 只处理编辑场景，新增时不做重置，存在残留风险。

**修复：** 提取 `resetFormData()` 函数，在 dialog 打开且为非编辑模式时主动重置：

```js
// 监听弹窗打开 → 新增时主动重置
watch(dialogVisible, (val) => {
  if (val && !isEdit.value) {
    nextTick(() => {
      resetFormData();
    });
  }
});
```

这是"拉"式清理（打开时确保干净），比依赖关闭时的"推"式清理更可靠。

---

### 7. 登录页国际化（i18n）重构：硬编码中文替换为 `$t()` 调用

**问题：** 登录页所有文本硬编码为中文，无法支持多语言切换。

**重构内容：**

| 位置 | 重构前 | 重构后 |
|------|--------|--------|
| 返回首页链接 | `<span>返回首页</span>` | `<span>{{ $t("auth.backHome") }}</span>` |
| 标题 | `<h2>登录您的账户</h2>` | `<h2>{{ $t("auth.loginTitle") }}</h2>` |
| 副标题 | `<p>请输入您的登录信息</p>` | `<p>{{ $t("auth.loginSubtitle") }}</p>` |
| 表单 label | `label="用户名或邮箱"` | `:label="$t('auth.usernameOrEmail')"` |
| 输入框 placeholder | `placeholder="请输入用户名"` | `:placeholder="$t('auth.usernamePlaceholder')"` |
| 密码 label | `label="密码"` | `:label="$t('auth.password')"` |
| 密码 placeholder | `placeholder="请输入密码"` | `:placeholder="$t('auth.passwordPlaceholder')"` |
| 按钮文本 | `登录` | `{{ $t("auth.loginBtn") }}` |
| 底部提示 | `还没有账户? ...去注册` | `{{ $t("auth.noAccount") }} ... {{ $t("auth.goRegister") }}` |
| 表单校验消息 | `message: "请输入用户名"` | `message: () => t("auth.usernamePlaceholder")` |
| 错误提示 | `ElMessage.error("登录失败")` | `ElMessage.error(t("auth.loginFailed"))` |

**同时引入 CSS 变量替换硬编码颜色/字号：**

```scss
/* ❌ 硬编码颜色和字号 */
p { color: #6b7280; font-size: 18px; }

/* ✅ CSS 变量，支持主题切换 */
p { color: var(--text-secondary); font-size: var(--font-size-lg); }
```

新增的 CSS 变量使用：
- `var(--text-primary)` — 标题主色
- `var(--text-secondary)` — 副文本、底部链接色
- `var(--font-size-sm)` — 小号文字（返回链接、底部）
- `var(--font-size-lg)` — 副标题字号
- `var(--color-primary)` — hover 高亮色
- `var(--transition-fast)` — hover 过渡动画

**script 侧新增导入：**
```js
import { useI18n } from "vue-i18n";  // ← 新增
const { t } = useI18n();              // ← 新增，用于 JS 上下文（规则 message、ElMessage）
```

**原理：** Vue I18n 的 `$t()` 在模板中直接可用（通过全局 mixin 注入），但在 `<script setup>` 的 JS 逻辑中需要用 `useI18n()` 解构出 `t` 函数。表单校验规则的 `message` 使用箭头函数 `() => t(...)` 实现响应式（规则初始化时 locale 可能还没切换）。

---

### 8. 后端管理页面的 CSS 变量迁移与 i18n 标签替换

**问题：** 四个后台管理视图（knowledge、consultations、emotional、dashboard）的模板和样式中存在硬编码颜色值和硬编码中文文本，不满足主题切换和多语言需求。

**批量替换规则：**

| 硬编码颜色 | CSS 变量 |
|-----------|----------|
| `#fff`, `#ffffff` | `var(--bg-card)` |
| `#f5f7fa`, `#f5f5f5` | `var(--bg-page)` |
| `#333`, `#1f2937` | `var(--text-primary)` |
| `#666`, `#6b7280` | `var(--text-secondary)` |
| `#e5e7eb` | `var(--border-color)` |
| `0 1px 4px rgba(0,21,41,0.08)` | `var(--shadow-sm)` |

**模板 i18n 替换模式（dashboard.vue）：**

```html
<!-- ❌ 硬编码中文 -->
<p class="title">总用户数</p>
<p class="subtitle-title">活跃用户：{{ count }}</p>
<div class="card-header">情绪趋势分析</div>

<!-- ✅ $t() 调用 -->
<p class="title">{{ $t('backend.totalUsers') }}</p>
<p class="subtitle-title">{{ $t('backend.activeUsers') }}: {{ count }}</p>
<div class="card-header">{{ $t('backend.emotionTrend') }}</div>
```

**关键点：**
- 中文冒号 `：` 需替换为英文 `: `（i18n 规范），标签文本通过 `$t()` 提供，标点符号留在模板中
- `knowledge.vue` 中无 `<style>` 段，只需处理模板文本和移除无用的"编辑"按钮
- `consultations.vue` 中 `#333` 出现 5 次（`.session-title`、`.detail-value`、`h4`、`.sender`、`.message-content`），`#666` 出现 1 次（`.session-preview`），`#fff` 出现 1 次（`.messages-list` background），需逐个定位替换
- `emotional.vue` 中仅 1 处 `#fff`（`.ai-text-block` 的 `background`）
- `dashboard.vue` 样式中的颜色（`#7f8c8d`、`#2c3e50`、`#667eea` 等）不在替换规则内，仅处理模板中文标签

**编辑原则：**
- 每次 Edit 使用精确的上下文字符串确保唯一匹配
- 只修改 `<style>` 段和 `<template>` 中指定的文本
- 绝不触碰 `<script setup>` 中的业务逻辑

---

### 9. 前端视图层 CSS 变量迁移：硬编码颜色替换

**问题：** 多个前端视图文件中存在大量硬编码颜色值（如 `#333`、`#666`、`#999`、`white`、`#fff` 等），维护成本高，无法支持暗色模式/主题切换。

**涉及文件：**
- `src/views/consultation.vue` — 替换了 `white`（background+color）、`#333`、`#999`、`#666`、`#fff`、`#6b7280`
- `src/views/emotionDiary.vue` — 替换了 `white`、`#6b7280`、`#e5e7eb`
- `src/views/frontendKnowledge.vue` — 替换了 `white`、`#fff`

**替换映射表：**

| 硬编码颜色 | CSS 变量 | 用途 |
|-----------|----------|------|
| `#fff`, `#ffffff`, `white` | `var(--bg-card)` | 卡片背景 |
| `#333`, `#1f2937` | `var(--text-primary)` | 主文本色 |
| `#666`, `#6b7280` | `var(--text-secondary)` | 次要文本色 |
| `#999`, `#9ca3af` | `var(--text-muted)` | 弱化文本色 |
| `#e5e7eb`, `#e8e8e8` | `var(--border-color)` | 边框色 |

**操作注意事项：**

1. **渐变中部分替换需谨慎** — 梯度 `linear-gradient(#6b7280, #4b5563)` 中只替换 `#6b7280` 为 `var(--text-secondary)` 而保留 `#4b5563`，因为后者不在映射表内。这会导致渐变一端使用变量、另一端硬编码，在主题切换时渐变色系可能不连贯。

2. **`color: white` 在渐变背景 header 中也替换** — 使用 `var(--bg-card)` 虽然语义上是背景变量，但在浅色主题下其值通常为白色，视觉上等价。更优雅的做法是定义 `--text-on-primary` 语义变量，但属于后续优化。

3. **精确匹配原则** — 映射表中没有的颜色不替换。如 `#374151`、`#f8f9ff`、`#e6f0ff`、`#4096ff`、`#e0e0e0`、`#ccc`、`#fef2f2`、`#f87171`、`#991b1b`、`#78716c`、`#4b5563` 等均保持原样。

4. **rgba 值不参与替换** — `rgba(255, 255, 255, 0.9)` 等带 alpha 的值不替换，因为 CSS 变量目前不能直接用于 rgba 的单个通道。

**原理：** CSS 变量（Custom Properties）是 CSS 原生支持的动态变量机制，定义在 `:root` 下的变量全局可用，配合 `var()` 函数引用。优势是一处修改全局生效，支持暗色模式（`prefers-color-scheme` 媒体查询）和运行时主题切换。

---

### 10. 页面标题国际化（i18n）

**问题：** `emotionDiary.vue` 和 `frontendKnowledge.vue` 的页面标题硬编码中文，无法多语言切换。`consultation.vue` 中没有 `<h1>` 页面标题元素（其标题在 `.chat-info` 的 `<h2>` 中），因此不处理。

**修复：**
```html
<!-- ❌ 硬编码中文标题 -->
<h1>情绪日志</h1>
<h1>知识文章</h1>

<!-- ✅ 使用 i18n 键 -->
<h1>{{ $t('nav.emotionDiary') }}</h1>
<h1>{{ $t('nav.knowledge') }}</h1>
```

**原理：** Vue I18n 的 `$t()` 在模板中通过全局注入直接可用，返回当前 locale 下对应 key 的翻译文本。`nav.emotionDiary` 是嵌套 key 的写法（`.` 分隔），对应 JSON 翻译文件中的 `{ "nav": { "emotionDiary": "情绪日志" } }`。

**确认 checklist：** 替换前先确认 `<h1>` 元素是否存在，不在的表不做替换。

---

### 11. CSS 变量设计令牌体系：三层架构

**架构设计：**

```
Layer 1 — :root / html.dark（设计令牌层）
  ├── 品牌色、中性灰、语义色、间距、圆角、阴影、排版
  └── 通过 html.dark 切换 light/dark 色值

Layer 2 — element-overrides.scss（组件库覆盖层）
  ├── 统一的圆角、阴影、间距覆盖 ElElement Plus 默认硬编码
  └── 引用 Layer 1 的 var(--xxx)

Layer 3 — 组件 scoped 样式（消费层）
  └── 各 .vue 文件的 <style> 引用 var(--xxx)
```

**关键设计决策：**
- CSS 变量（非 SCSS 变量）— 运行时动态，支持主题切换
- `element-plus/dist/index.css` 在 variables.css 之后、overrides 之前引入 — 保证变量先定义，EP 默认样式在中间，覆盖在最上层
- `color-scheme: dark` 通知浏览器使用暗色原生控件

**面试考点：** CSS 变量级联继承、`var()` 的 fallback 语法（`var(--xxx, #fallback)`）、CSS 变量 vs CSS 预处理变量的本质区别

---

### 12. 暗黑模式防白屏闪烁（FOUC）

**问题：** 用户上次选了暗黑模式，刷新页面时首屏短暂白色闪烁

**根因：** Vue 的 `watchEffect` 是异步副作用，在 `app.mount()` 之后才执行，此时 DOM 已渲染为浅色

**修复：** 在 `main.js` 中 `app.mount()` 之前同步执行 `initTheme()`：

```js
// main.js
import { initTheme } from "@/composables/useTheme";

// ✅ 在 Vue 挂载前同步设置 html.dark，防止白屏闪烁
initTheme();

// ... 创建 app，然后挂在
```

```js
// useTheme.js
export function initTheme() {
  // 同步读取 localStorage 并设置 class
  document.documentElement.classList.toggle(
    "dark",
    (localStorage.getItem("theme") || "light") === "dark"
  );
}
```

**原理：** `initTheme()` 是纯同步操作（读 localStorage + DOM classList 操作），在 Vue 实例创建之前执行。浏览器在解析 HTML 构建 DOM 树时，`<html>` 已经有 `.dark` class，CSS 变量对应的暗色值立即生效 — 用户看到的首屏就是暗色的。

---

### 13. vue-i18n + Element Plus 国际化联动

**架构：**
```
vue-i18n (i18n.global.locale)
  ├── 自定义文案：模板中 $t('nav.home')、JS 中 t('auth.loginSuccess')
  └── EP 组件文案：el-config-provider :locale="elLocale"
       └── watch(locale) → 同步更新 elLocale
```

**Element Plus locale 文件的作用：** EP 组件内部有硬编码的默认文案（如 el-pagination 的"前往第 X 页"、el-table 的空数据"暂无数据"），通过 `el-config-provider` 注入 locale 文件可替换为对应语言版本。

**懒加载策略：** `elLocales` 使用动态 `import()` 按需加载 `element-plus/dist/locale/zh-cn.mjs` 和 `en.mjs`，避免全量打包。

**关键代码：**
```js
// locales/index.js
async function loadElLocales() {
  const [zhCnLocale, enLocale] = await Promise.all([
    import("element-plus/dist/locale/zh-cn.mjs"),
    import("element-plus/dist/locale/en.mjs"),
  ]);
  elLocales = {
    "zh-CN": zhCnLocale.default,
    "en-US": enLocale.default,
  };
}
```

**注意：** `el-config-provider` 需包裹 `<router-view>`（在 App.vue 中），确保所有 EP 组件都能接收到 locale 配置。

---

### 14. Element Plus 内置暗黑模式原理

**工作机制：** EP 2.x 的 CSS 变量命名遵循 `--el-xxx` 规范。当 `html.dark` 存在时，EP 的选择器 `.dark .el-button { ... }` 等覆盖默认变量值。这套机制与我们的自定义 `var(--bg-xxx)` 变量并行运作，互不冲突：

- **EP 变量**（`--el-bg-color` 等）→ EP 组件专属，由 EP 的 dark CSS 规则管理
- **我们的变量**（`--bg-card` 等）→ 自定义组件使用，由我们的 `html.dark` 规则管理

**补丁需求：** EP 的 dark 模式对某些组件（el-dialog、el-card、el-table）的 CSS 变量覆盖不完整（如 `--el-dialog-bg-color` 等），需在 `element-overrides.scss` 中手动补上：
```scss
html.dark .el-dialog { --el-dialog-bg-color: var(--bg-card); }
html.dark .el-card   { --el-card-bg-color: var(--bg-card); }
html.dark .el-table  { --el-table-bg-color: var(--bg-card); }
```

---

## 2026-06-10 — 项目全盘梳理与面试备战

### 1. 完整项目串通方法论：从入口到页面的全链路

**问题：** 需要向面试官清晰讲述整个项目的架构，而不是零散地罗列技术栈。

**方法论——按请求生命周期串讲：**

```
1. 用户打开浏览器 → index.html 加载
   │
2. Vite 启动 → main.js 按顺序：
   ├─ ① CSS 变量定义（variables.css）
   ├─ ② Element Plus 默认样式（element-plus/dist/index.css）
   ├─ ③ EP 样式全局覆盖（element-overrides.scss）
   ├─ ④ 全局 Reset（style.css）
   ├─ ⑤ initTheme() 同步设置 html.dark（防白屏闪烁）
   │
3. createApp(App) → 注册插件链：
   ├─ Element Plus（全局注册所有图标组件）
   ├─ vue-router（路由注入）
   ├─ Pinia（状态管理注入）
   └─ vue-i18n（国际化注入，含 EP locale 预加载）
   │
4. app.mount("#app") → App.vue 渲染
   └─ <el-config-provider :locale="elLocale">  ← EP 组件国际化上下文
      └─ <router-view>  ← 路由出口
         │
5. 路由匹配 → 进入三个 Layout 之一：
   ├─ FrontendLayout（导航栏 + 主题/语言切换）
   ├─ BackendLayout（侧边栏 + 顶栏 + 内容区）
   └─ AuthLayout（左右分栏品牌展示 + 表单）
   │
6. beforeEach 守卫 → 检查 token/userType → 放行/拦截/重定向
   │
7. 页面组件 onMounted → 调用 API 获取数据 → 渲染
```

**这样串讲的面试优势：** 展现了从"加载 → 配置 → 路由 → 鉴权 → 渲染"的完整理解，不是在背书，而是在讲一个系统的协作过程。

---

### 2. 面试讲述项目的黄金结构

**问题：** 如何在 3-5 分钟内把项目讲清楚、讲出亮点？

**结构模板（STAR 变体）：**

| 段落 | 时长 | 内容 |
|------|------|------|
| 一句话介绍 | 10s | "心桥是一个面向心理健康的 Vue 3 全栈 SPA，包含 AI 咨询前台和管理后台" |
| 技术栈 | 30s | "基于 Vue 3.5 + Vite 8 + Element Plus + Pinia，支持中英文和暗黑模式" |
| 架构设计 | 1min | "前端 6 层架构：基础设施层→工具层→接口层→组件层→视图层" |
| 核心功能 | 1min | 选 2-3 个最有技术含量的：SSE 流式对话、暗黑模式零白屏、wangEditor 核心 API 集成 |
| 难点/踩坑 | 1min | 选 1 个最能体现排查能力的：注册空字符串问题 或 Vue 3.5 兼容问题 |
| 收获/改进 | 30s | "学会了系统性调试方法、理解了工程化分层的重要性" |

**关键原则：** 不要平铺"我做了 A、B、C、D..."——面试官会走神。要讲"我遇到了 X 问题 → 分析原因 → 用了 Y 方案 → 学到了 Z"。

---

### 3. 面试前自查清单的设计逻辑

**问题：** 如何高效做面试前的最后准备？

**分层检查法：**

| 层次 | 检查什么 | 要求 |
|------|---------|------|
| 能说清楚 | 架构/流程/设计决策 | 脱稿讲出来，不是照着文档念 |
| 能写出来 | ref/reactive、拦截器、路由守卫 | 白板写伪代码，语法正确 |
| 能讲故事 | 最难的 bug、技术决策、收获 | 有起因-经过-结果，不是流水账 |

**为什么这样分层：**
- "说清楚"考察的是**系统理解**——面试官通过追问验证你是否真的理解
- "写出来"考察的是**基本功**——Vue 3 基础语法必须肌肉记忆
- "讲故事"考察的是**工程素养**——debug 能力、决策能力、反思能力

这三层递进对应面试的三类问题：八股文、手写代码、项目深挖。

---

### 4. CSS 变量设计令牌 vs 硬编码：可维护性的分水岭

**核心认识：** 设计令牌不只是"把颜色存成变量"，而是在架构层面实现**关注点分离**——设计决策和业务逻辑解耦。

**对比：**

```
❌ 硬编码时代：
  设计师："品牌色改成 #3A8B7A"
  开发者：在 40+ 个文件中搜索 #4A9C8C → 逐个替换 → 漏了 3 个 → 线上出 bug

✅ 设计令牌时代：
  设计师："品牌色改成 #3A8B7A"
  开发者：改一行 CSS 变量 → 全站自动生效 → 0 风险
```

**扩展到暗黑模式：** 如果全站硬编码颜色，实现暗黑模式需要给每个组件写两套样式。用 CSS 变量只需一套样式代码，切换 `<html>` 的 class 即可——本质上是用**数据驱动**的思想替代**代码分支**。

---

### 5. 第三方库兼容性问题的排查框架

## 2026-06-15 — Vue 3 + Vite SPA 生产部署实战

### 1. 完整部署流程：本地构建 → 文件上传 → Nginx 配置三步走

**部署目标：** 将 HeartHelp（Vue 3 + Vite SPA）部署到 Linux 云服务器（101.245.110.92），Nginx 作 Web 服务器，后端 API 在 1235 端口。

**完整流程：**

```
npm run build          →  生成 dist/ 静态文件
scp / SFTP 上传        →  传输到服务器 /var/www/hearthelp/
Nginx 配置              →  静态文件服务 + SPA 路由 + API 反向代理
nginx -t && reload     →  验证并生效
```

**步骤细节：**

| 步骤 | 命令/操作 | 说明 |
|------|-----------|------|
| 构建 | `npm run build` | Vite 将 .vue/.js/.css 打包为带 hash 的静态文件 |
| 上传 | SFTP → `/var/www/hearthelp/` | 所有文件扁平化到 assets/ 目录 |
| Nginx | `cat > /etc/nginx/conf.d/hearthelp.conf` | 新建 server 块 |
| 测试 | `nginx -t` | 语法检查，防止错误配置导致服务中断 |
| 重载 | `systemctl reload nginx` | 不中断服务的平滑重载 |
| 验证 | `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1/` | 从服务器本地验证 200 |

### 2. Nginx 配置核心：SPA try_files + API 反向代理

**问题：** SPA 应用使用前端路由（如 `/knowledge`），这些路径在服务器上不存在对应的文件，直接访问会 404。

**根本原因：** SPA 只有一个入口文件 `index.html`，所有路由都由前端 JavaScript 处理。但浏览器刷新时，请求会直接发到 Nginx，Nginx 找不到 `/knowledge` 这个文件就返回 404。

**正确配置：**

```nginx
server {
    listen       80;
    server_name  101.245.110.92;
    root         /var/www/hearthelp;
    index        index.html;

    # 关键：SPA 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API 反向代理（替代 Vite dev proxy）
    location /api/ {
        proxy_pass http://127.0.0.1:1235;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**try_files 工作原理：**
- `$uri` — 先尝试请求的 URI 对应的文件（如 `/assets/logo.png`）
- `$uri/` — 再尝试目录
- `/index.html` — 都不存在时回退到 index.html，让 Vue Router 处理

**对比开发环境：**

| 环境 | 静态文件 | API 代理 |
|------|----------|----------|
| 开发 (`vite.config.js`) | Vite dev server 内存中 | `server.proxy: { '/api': 'http://...' }` |
| 生产 (Nginx) | `/var/www/hearthelp/` 磁盘文件 | `location /api/ { proxy_pass }` |

**关键原理：** Vite `vite.config.js` 中的 `server.proxy` 只在 `npm run dev` 时生效，生产环境必须由 Nginx 接管这个职责。

### 3. Paramiko 自动化部署：Python SSH/SFTP 编程

**问题：** 手动 scp + ssh 上传文件和配置服务器容易出错且不可重复。

**解决方案：** 使用 Python `paramiko` 库编写自动化部署脚本。

**关键代码模式：**

```python
import paramiko

ssh = paramiko.SSHClient()
ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
ssh.connect(host, port, user, password, timeout=10)

# 上传文件
sftp = ssh.open_sftp()
sftp.put(local_path, remote_path)

# 执行远程命令
stdin, stdout, stderr = ssh.exec_command("nginx -t")
exit_code = stdout.channel.recv_exit_status()
```

**踩坑记录 — paramiko 长命令超时问题：**

`exec_command` 执行后，必须调用 `stdout.channel.recv_exit_status()` 等待命令完成，否则后续命令可能在之前命令未完成时就执行，导致乱序。

```python
# 错误：不等待退出，命令可能未执行完
ssh.exec_command("systemctl reload nginx")

# 正确：读取退出码以同步等待
exit_code, out, err = run("systemctl reload nginx", "Reloading Nginx")
```

**安全注意事项：**
- 密码硬编码在脚本中很危险，部署后应删除脚本
- 生产环境建议使用 SSH 密钥认证而非密码
- 可使用环境变量 `os.getenv("DEPLOY_PASSWORD")` 替代硬编码

### 4. Windows GBK 编码：Python 输出 emoji 报错

**问题：** Python 脚本中用到了 emoji（🔗✅📤），在 Windows 终端运行时抛出 `UnicodeEncodeError: 'gbk' codec can't encode character`。

**根本原因：** Windows 中文版的默认终端编码是 GBK，而 emoji 字符超出了 GBK 的编码范围。

**解决方案：**
- **方案 A（简单）：** 移除所有 emoji，使用 ASCII 纯文本标记（如 `[1/4]`、`->`）
- **方案 B（治本）：** 在脚本开头设置 `sys.stdout` 编码为 UTF-8

```python
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
```

- **方案 C（环境）：** 运行前设置环境变量 `PYTHONIOENCODING=utf-8`

**本次选择方案 A**，因为部署脚本是一次性的，不需要复杂设置。


**问题：** wangEditor Vue wrapper 在 Vue 3.5 下不工作——这类问题的通用排查思路。

**两阶段排查法：**

**第一阶段 — 排除自己的错误：**
- 是不是响应式数据问题？（computed → ref 尝试）
- 是不是生命周期问题？（onMounted 时机）
- 是不是数据格式问题？（API 返回 vs 编辑器期望）

**第二阶段 — 隔离第三方：**
- 搜索控制台报错信息 → 发现 "vnode hoisting" / "ref owner context"
- 查阅 wangEditor 仓库的 Vue 版本兼容性
- 对比核心库 JS API vs Vue wrapper 的行为差异
- 结论：问题不在我们的代码，在第三方包装层的兼容性

**决策矩阵：**

| 情况 | 策略 |
|------|------|
| 第三方包装组件不兼容 | 改用核心 JS API + 手动生命周期管理 |
| 第三方库版本太旧 | 升级或寻找替代品 |
| 第三方库有 bug | 提 issue + 临时 workaround |
| 自己的代码问题 | 修复 |

**核心教训：** 遇到第三方组件的问题时，不要在上层代码里绕（"调调参数试试"），而是要追问"这个组件内部做了什么？能不能绕过它直接用核心 API？"——这是区分初级和高级工程师的关键思维。

