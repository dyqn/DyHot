// 本地热榜缓存：刷新/再打开时先显示缓存数据，实现秒开
const PREFIX = "hot_cache_v1_";
// 缓存有效期（毫秒）：与后端默认 TTL 对齐，10 分钟内二次访问不再请求
export const HOT_CACHE_TTL = 10 * 60 * 1000;

export const getCachedHot = (name) => {
  try {
    const raw = localStorage.getItem(PREFIX + name);
    if (!raw) return null;
    const cached = JSON.parse(raw);
    if (!cached || !cached.data || cached.data.code !== 200) return null;
    // 空列表（上游失败降级）不缓存
    if (!Array.isArray(cached.data.data) || cached.data.data.length === 0) return null;
    return {
      data: cached.data,
      timestamp: cached.timestamp || 0,
      age: Date.now() - (cached.timestamp || 0),
    };
  } catch (e) {
    return null;
  }
};

export const setCachedHot = (name, data) => {
  try {
    if (!data || data.code !== 200 || !Array.isArray(data.data) || data.data.length === 0) {
      return;
    }
    localStorage.setItem(
      PREFIX + name,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch (e) {
    // localStorage 满了或不可用，静默忽略
  }
};

export const isFresh = (name) => {
  const cached = getCachedHot(name);
  return !!cached && cached.age < HOT_CACHE_TTL;
};
