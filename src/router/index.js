import { createRouter, createWebHistory } from "vue-router";
import BackendLayout from "@/components/BackendLayout.vue";
import AuthLayout from "@/components/authLayout.vue";
import FrontendLayout from "@/components/FrontendLayout.vue";

//配置路由
const BackendRoutes = [
  {
    path: "/back",
    redirect: "/back/dashboard",
    component: BackendLayout,
    children: [
      {
        path: "dashboard",
        component: () => import("@/views/dashboard.vue"),
        meta: {
          title: "数据分析",
          icon: "PieChart",
        },
      },
      {
        path: "knowledge",
        component: () => import("@/views/knowledge.vue"),
        meta: {
          title: "知识文章",
          icon: "ChatLineSquare",
        },
      },
      {
        path: "consultations",
        component: () => import("@/views/consultations.vue"),
        meta: {
          title: "咨询记录",
          icon: "Message",
        },
      },
      {
        path: "emotional",
        component: () => import("@/views/emotional.vue"),
        meta: {
          title: "情绪日志",
          icon: "User",
        },
      },
    ],
  },
  {
    path: "/auth",
    component: AuthLayout,
    children: [
      {
        path: "login",
        component: () => import("@/views/login.vue"),
        meta: {
          title: "登录",
        },
      },
      {
        path: "register",
        component: () => import("@/views/register.vue"),
        meta: {
          title: "注册",
        },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/",
  },
];

const FrontendRoutes = [
  {
    path: "/",
    component: FrontendLayout,
    children: [
      {
        path: "",
        component: () => import("@/views/home.vue"),
      },
      {
        path: "consultation",
        component: () => import("@/views/consultation.vue"),
      },
      {
        path: "emotion-diary",
        component: () => import("@/views/emotionDiary.vue"),
      },
      {
        path: "Knowledge",
        component: () => import("@/views/frontendKnowledge.vue"),
      },
      {
        path: "knowledge/:id",
        name: "knowledge-detail",
        component: () => import("@/views/ArticleDetail.vue"),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes: [...FrontendRoutes, ...BackendRoutes],
});

//路由的前置守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  if (token) {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    if (userInfo.userType === 2) {
      // 管理员：已登录时阻止重复进入 /auth
      if (to.path.startsWith("/auth")) {
        next("/back/dashboard");
      } else {
        next();
      }
    } else if (userInfo.userType === 1) {
      // 普通用户：已登录时阻止进入后台和认证页
      if (to.path.startsWith("/back") || to.path.startsWith("/auth")) {
        next("/");
      } else {
        next();
      }
    } else {
      // token 有但 userInfo 异常，清掉重新登录
      localStorage.removeItem("token");
      localStorage.removeItem("userInfo");
      next("/auth/login");
    }
  } else {
    // 未登录：公开页面放行，其余跳转登录
    const publicPaths = ["/", "/auth/login", "/auth/register"];
    const isPublic = publicPaths.includes(to.path) || to.path.startsWith("/auth/");
    if (isPublic) {
      next();
    } else {
      // 记住目标路径，登录后跳回
      next({ path: "/auth/login", query: { redirect: to.fullPath } });
    }
  }
});

export default router;
