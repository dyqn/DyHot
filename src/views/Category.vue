<template>
  <div class="category">
    <div class="category-title" v-if="columnInfo">
      <n-text class="title">{{ columnInfo.label }}</n-text>
      <n-text :depth="3" class="subtitle">共 {{ filteredNews.length }} 个榜单</n-text>
    </div>
    <n-grid
      v-if="filteredNews.length"
      cols="1 520:2 768:3"
      :x-gap="24"
      :y-gap="24"
    >
      <n-grid-item
        class="news-card"
        v-for="(item, index) in filteredNews"
        :key="item.name"
        :style="{ animationDelay: index / 10 + 0.2 + 's' }"
      >
        <HotList :hotData="item" />
      </n-grid-item>
    </n-grid>
    <div class="error" v-else>
      <n-divider dashed class="tip"> 此分类暂无内容 </n-divider>
      <n-space justify="center">
        <n-button size="large" secondary strong @click="router.push('/')">
          返回首页
        </n-button>
      </n-space>
    </div>
  </div>
</template>

<script setup>
import { mainStore } from "@/store";
import HotList from "@/components/HotList.vue";
import { useRoute, useRouter } from "vue-router";

const store = mainStore();
const route = useRoute();
const router = useRouter();

// 分类定义（与 newsnow 一致）
const columns = [
  { id: "china", label: "国内" },
  { id: "world", label: "国际" },
  { id: "tech", label: "科技" },
  { id: "finance", label: "财经" },
  { id: "sports", label: "体育" },
];

const columnInfo = computed(() =>
  columns.find((c) => c.id === route.params.column)
);
const filteredNews = computed(() =>
  store.newsArr.filter(
    (item) => item.show && item.column === route.params.column
  )
);
</script>

<style lang="scss" scoped>
.category {
  .category-title {
    display: flex;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 24px;
    .title {
      font-size: 24px;
      font-weight: bold;
    }
    .subtitle {
      font-size: 13px;
    }
  }
  .news-card {
    opacity: 0;
    transform: translateY(20px);
    animation-timing-function: cubic-bezier(0.42, 0, 0.58, 1);
    animation: cardShow 0.3s forwards ease-in-out;
  }
  .tip {
    font-size: 22px;
  }
}
@keyframes cardShow {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
