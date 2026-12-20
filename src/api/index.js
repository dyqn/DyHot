import axios from "@/api/request";
import { getCachedHot, setCachedHot, isFresh } from "@/utils/hotCache";

// 全局并发队列：首屏同时只发 N 个请求，其余排队，降低上游限流与冷启动压力
const MAX_CONCURRENT = 4;
const queue = [];
let running = 0;

const pump = () => {
  while (running < MAX_CONCURRENT && queue.length > 0) {
    const task = queue.shift();
    running++;
    task()
      .catch(() => {
        // 错误交给下游处理，这里只保证队列继续
      })
      .finally(() => {
        running--;
        pump();
      });
  }
};

const enqueue = (task) =>
  new Promise((resolve, reject) => {
    queue.push(async () => {
      try {
        resolve(await task());
      } catch (e) {
        reject(e);
      }
    });
    pump();
  });

// 单请求：带 1 次失败重试（网络错误 / 5xx），错开 400ms
const requestOnce = async (config) => {
  try {
    return await axios(config);
  } catch (error) {
    const status = error?.response?.status;
    const retryable = !status || status >= 500;
    if (!retryable) throw error;
    await new Promise((r) => setTimeout(r, 400));
    return await axios(config);
  }
};

/**
 * 获取热榜分类数据（本地缓存 + 并发控制 + 失败重试）
 * @param {string} type 热榜分类名称
 * @param {boolean} isNew 是否拉取最新数据（跳过本地缓存）
 * @param {object} params 请求参数
 * @returns
 */
export const getHotLists = (type, isNew = false, params) => {
  // 非强制刷新时，本地缓存新鲜则直接返回，实现秒开
  if (!isNew) {
    const cached = getCachedHot(type);
    if (cached && isFresh(type)) {
      return Promise.resolve(cached.data);
    }
  }

  const task = () =>
    requestOnce({
      method: "GET",
      url: `/${type}`,
      params: {
        cache: !isNew,
        ...params,
      },
    });

  return enqueue(task).then((data) => {
    if (data && data.code === 200) setCachedHot(type, data);
    return data;
  });
};
