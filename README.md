<div align="center">
<img alt="logo" height="120" src="./public/favicon.png" width="120"/>
<h2>今日热榜</h2>
<p>汇聚全网热点，热门尽览无余</p>
<br />
<img src="./screenshots/main.jpg" style="border-radius: 16px" />
</div>


## 示例

> 这里是示例站点

- [今日热榜 - https://hot.dyqn.com/](https://hot.dyqn.com/)


## 部署

```bash
// 安装依赖
pnpm install

// 开发
pnpm dev

// 打包
pnpm build
```

## EdgeOne 部署

现已支持腾讯云 EdgeOne Pages 部署，无需服务器

> 部署前请确认环境变量中的 API 地址已指向自建服务（api-hot.dyqn.com）

- 构建命令：`pnpm install && pnpm run build`，输出目录 `dist`
- 本项目使用 Vue Router **history 模式**（URL 不带 `#/`）。项目根目录的 `edgeone.json` 已配置 SPA 回退规则，直接访问 `/setting` 等子路径不会 404；静态资源与接口不受影响。
- 若部署到子目录，需同步修改 `.env` 的 `VITE_DIR`（如 `/hot/`）后重新构建。
