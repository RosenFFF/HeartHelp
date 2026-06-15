import axios from "axios";
import { ElMessage } from "element-plus";
import router from "@/router";
// 创建axios实例
const service = axios.create({
  baseURL: "/api", // api 的 base_url
  timeout: 5000, // 请求超时时间
  headers: {
    "Content-Type": "application/json",
  },
});
//请求拦截器
service.interceptors.request.use(
  (config) => {
    // 公开接口不需要带 token（注册、登录）
    const publicUrls = ["/user/add", "/user/login"];
    const isPublic = publicUrls.some((url) => config.url?.includes(url));
    if (!isPublic) {
      const token = localStorage.getItem("token");
      if (token) {
        config.headers["token"] = token;
      }
    }
    console.log("📤 [请求]", config.method?.toUpperCase(), config.url);
    console.log("   Headers:", JSON.stringify(config.headers));
    console.log("   Body:", JSON.stringify(config.data));
    return config;
  },
  (error) => {
    // Do something with request error
    console.log(error); // for debug
    return Promise.reject(error);
  },
);
//响应拦截器
service.interceptors.response.use(
  (response) => {
    const { data, config } = response;
    console.log("📥 [拦截器]", config.url, "| code:", data.code, "| msg:", data.msg);
    // 兼容 string 和 number 类型的 code（后端可能返回 "200" 或 200）
    const code = String(data.code);
    if (code === "200") {
      return data.data;
    } else {
      console.log("🔴 [拦截器] 非200 | url:", config.url, "| code:", code);
      if (code === "-1") {
        console.log("🔴 [拦截器] 进入 -1 分支 | url:", config.url);
        // 公开接口（登录/注册）的 -1 是业务错误（如密码错误），只提示不跳转
        const isPublicApi =
          config.url?.includes("/user/login") ||
          config.url?.includes("/user/add");
        if (isPublicApi) {
          ElMessage.error(data.msg || "请求失败");
          return Promise.reject(data);
        }
        // 其余所有接口的 -1 视为认证失效：清 token 并跳转登录
        ElMessage.error(data.msg || "登录已过期，请重新登录");
        localStorage.removeItem("token");
        localStorage.removeItem("userInfo");
        window.location.href = "/auth/login";
        return Promise.reject(data);
      }
      // 其他错误（如 500），弹出提示并 reject
      ElMessage.error(data.msg || data.message || "请求失败");
      return Promise.reject(data);
    }
  },
  (error) => {
    console.log("err" + error); // for debug
    // 网络异常时给出用户友好提示
    if (error.message?.includes("Network Error") || error.message?.includes("timeout")) {
      ElMessage.error("网络连接失败，请检查网络后重试");
    }
    return Promise.reject(error);
  },
);
export default service;
