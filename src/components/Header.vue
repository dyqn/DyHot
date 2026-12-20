<template>
  <n-card :bordered="false" class="header" content-style="padding: 0">
    <section>
      <div class="logo" @click="router.push('/')">
        <img src="/ico/favicon.png" alt="logo" />
        <div class="name">
          <n-text>今日热榜</n-text>
        </div>
      </div>
      <nav class="category-nav">
        <div class="nav-inner">
          <router-link
            v-for="cat in categories"
            :key="cat.id"
            :to="cat.path"
            class="nav-item"
            :class="{ active: isActive(cat) }"
          >
            {{ cat.label }}
          </router-link>
        </div>
      </nav>
      <div class="current-time" v-if="store.timeData">
        <n-text class="time">{{ store.timeData.time.text }}</n-text>
        <n-text class="date" :depth="3">
          {{
            store.timeData.lunar.GanZhiYear +
            "年 " +
            store.timeData.lunar.text +
            " " +
            store.timeData.time.weekday
          }}
        </n-text>
      </div>
      <div class="current-time" v-else>
        <n-text class="time">时间获取中</n-text>
      </div>
      <div class="controls">
        <n-space justify="end">
          <n-popover v-if="showRefresh">
            <template #trigger>
              <n-button secondary strong round @click="router.go(0)">
                <template #icon>
                  <n-icon :component="Refresh" />
                </template>
              </n-button>
            </template>
            刷新页面
          </n-popover>
          <n-popover>
            <template #trigger>
              <n-button
                secondary
                strong
                round
                @click="
                  store.setSiteTheme(
                    store.siteTheme === 'light' ? 'dark' : 'light'
                  )
                "
              >
                <template #icon>
                  <n-icon
                    :component="store.siteTheme === 'light' ? Moon : SunOne"
                  />
                </template>
              </n-button>
            </template>
            {{ store.siteTheme === "light" ? "深色模式" : "浅色模式" }}
          </n-popover>
          <n-popover>
            <template #trigger>
              <n-button secondary strong round @click="router.push('/setting')">
                <template #icon>
                  <n-icon :component="SettingTwo" />
                </template>
              </n-button>
            </template>
            全局设置
          </n-popover>
        </n-space>
      </div>
      <div class="mobile">
        <n-dropdown
          :options="menuOptions"
          size="large"
          trigger="click"
          placement="bottom-end"
          @select="menuOptionsSelect"
        >
          <n-button secondary strong round>
            <template #icon>
              <n-icon :component="HamburgerButton" />
            </template>
          </n-button>
        </n-dropdown>
      </div>
    </section>
  </n-card>
</template>

<script setup>
import {
  SunOne,
  Moon,
  Refresh,
  SettingTwo,
  HamburgerButton,
} from "@icon-park/vue-next";
import { getCurrentTime } from "@/utils/getTime.js";
import { mainStore } from "@/store";
import { NText, NIcon } from "naive-ui";
import { useRouter } from "vue-router";

const router = useRouter();
const store = mainStore();
const timeInterval = ref(null);
const showRefresh = ref(false);

// 分类导航（移植自 newsnow 的 columns）
const categories = [
  { id: "home", label: "首页", path: "/" },
  { id: "china", label: "国内", path: "/c/china" },
  { id: "world", label: "国际", path: "/c/world" },
  { id: "tech", label: "科技", path: "/c/tech" },
  { id: "finance", label: "财经", path: "/c/finance" },
  { id: "sports", label: "体育", path: "/c/sports" },
];
const currentPath = computed(() => router.currentRoute.value?.path || "/");
const isActive = (cat) =>
  cat.id === "home"
    ? currentPath.value === "/"
    : currentPath.value === cat.path;

// 移动端时间模块
const timeRender = () => {
  return h(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "6px 18px",
      },
    },
    [
      h(NText, null, {
        default: () =>
          store.timeData ? store.timeData.time.text : "时间获取失败",
      }),
      h(
        NText,
        { depth: 3, style: "font-size: 12px" },
        {
          default: () =>
            store.timeData
              ? store.timeData.lunar.GanZhiYear +
                "年 " +
                store.timeData.lunar.text +
                " " +
                store.timeData.time.weekday
              : "日期获取失败",
        }
      ),
    ]
  );
};

// 移动端菜单
const menuOptions = [
  {
    key: "header",
    type: "render",
    render: timeRender,
  },
  {
    key: "header-divider",
    type: "divider",
  },
  {
    label: "刷新页面",
    key: "refresh",
    icon: () => {
      return h(NIcon, null, {
        default: () => h(Refresh),
      });
    },
  },
  {
    label: () => {
      return h(NText, null, {
        default: () => (store.siteTheme === "light" ? "深色模式" : "浅色模式"),
      });
    },
    key: "changeTheme",
    icon: () => {
      return h(NIcon, null, {
        default: () => h(store.siteTheme === "light" ? Moon : SunOne),
      });
    },
  },
  {
    label: "全局设置",
    key: "setting",
    icon: () => {
      return h(NIcon, null, {
        default: () => h(SettingTwo),
      });
    },
  },
];

// 移动端下拉菜单点击事件
const menuOptionsSelect = (val) => {
  if (val === "refresh") {
    router.go(0);
  } else if (val === "changeTheme") {
    store.setSiteTheme(store.siteTheme === "light" ? "dark" : "light");
  } else if (val === "setting") {
    router.push("/setting");
  }
};

// 监听路由参数变化
watch(
  () => router.currentRoute.value,
  (val) => {
    const isHome = val.path === "/";
    showRefresh.value = isHome ? true : false;
  }
);

onMounted(() => {
  window.$timeInterval = timeInterval.value = setInterval(() => {
    store.timeData = getCurrentTime();
  }, 1000);
  showRefresh.value = router.currentRoute.value?.path === "/" ? true : false;
});

onBeforeUnmount(() => {
  clearInterval(timeInterval.value);
});
</script>

<style lang="scss" scoped>
.header {
  height: 118px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  padding: 24px 5vw;
  z-index: 2;
  top: 0;
  background-color: transparent;
  transition: all 0.3s;
  section {
    width: 100%;
    max-width: 1800px;
    margin: 0 auto;
    display: flex;
    align-items: center;
    gap: 28px;
    .logo {
      display: flex;
      flex-direction: row;
      align-items: center;
      cursor: pointer;
      flex-shrink: 0;
      img {
        width: 50px;
        height: 50px;
        margin-right: 16px;
        transition: all 0.3s;
      }
      .name {
        display: flex;
        flex-direction: column;
        white-space: nowrap;
        span {
          font-size: 20px;
          font-weight: bold;
          transition: all 0.3s;
        }
      }
    }
    .category-nav {
      flex: 1;
      min-width: 0;
      margin-left: 20px;
      .nav-inner {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        gap: 6px;
        flex-wrap: nowrap;
        .nav-item {
          padding: 6px 14px;
          border-radius: 20px;
          font-size: 14px;
          white-space: nowrap;
          text-decoration: none;
          color: var(--n-text-color-2);
          transition: background-color 0.2s, color 0.2s;
          &:hover {
            color: #1199ff;
          }
          &.active {
            color: var(--n-text-color-1);
            font-weight: bold;
          }
        }
      }
    }
    .current-time {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
      .date {
        font-size: 12px;
      }
    }
    .controls {
      flex-shrink: 0;
    }
    .mobile {
      display: none;
    }
  }
  @media (max-width: 768px) {
    height: 128px;
    padding: 12px 5vw 10px;
    align-items: flex-start;
    section {
      flex-wrap: wrap;
      align-content: center;
      gap: 28px 12px;
      .category-nav {
        order: 1;
        flex: 0 0 100%;
        margin-left: 0;
        .nav-inner {
          justify-content: flex-start;
          overflow-x: auto;
          gap: 4px;
          .nav-item {
            padding: 5px 10px;
            font-size: 13px;
          }
        }
      }
      .logo {
        flex: 1;
        img {
          width: 40px;
          height: 40px;
          margin-right: 8px;
        }
        .name {
          span {
            font-size: 18px;
          }
        }
      }
      .current-time,
      .controls {
        display: none;
      }
      .mobile {
        display: block;
        flex-shrink: 0;
      }
    }
  }
}
</style>
