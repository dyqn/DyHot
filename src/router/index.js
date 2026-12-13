import { createRouter, createWebHistory } from "vue-router";
import routes from "@/router/routes";

const router = createRouter({
  // 使用 history 模式，URL 不带 #/；base 取自 VITE_DIR（根路径部署为 "/"）
  history: createWebHistory(import.meta.env.VITE_DIR || "/"),
  routes,
});

// 路由守卫
router.beforeEach(() => {
  $loadingBar.start();
});

router.afterEach(() => {
  $loadingBar.finish();
});

export default router;