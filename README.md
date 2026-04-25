# 仓序 Demo

一个零依赖的前端进存销演示系统，适合直接部署到 Cloudflare Pages。数据存储在浏览器 `localStorage`，因此适合演示，不适合多人共享真实业务数据。

## 功能

- 首页看板
- 商品管理
- 采购入库
- 销售出库
- 库存查询
- 库存流水
- 一键恢复演示数据
- 导出演示快照

## 本地运行

直接用浏览器打开 [index.html](/Users/kaybee/Documents/github/erp_demo/index.html) 即可。

如果你更想通过本地静态服务运行：

```bash
python3 -m http.server 8080
```

然后访问 `http://localhost:8080`。

## Cloudflare Pages 部署

这个项目是纯静态站点，不需要 Node.js 构建，也不需要安装依赖。

### 目录说明

- [index.html](/Users/kaybee/Documents/github/erp_demo/index.html): 页面入口
- [styles.css](/Users/kaybee/Documents/github/erp_demo/styles.css): 样式文件
- [app.js](/Users/kaybee/Documents/github/erp_demo/app.js): 前端业务逻辑
- [_redirects](/Users/kaybee/Documents/github/erp_demo/_redirects): Cloudflare Pages 路由回退配置

### 部署参数

- Framework preset: `None`
- Build command: 留空
- Build output directory: `/`

### 部署步骤

1. 把当前仓库推送到 GitHub。
2. 登录 Cloudflare Dashboard。
3. 进入 `Workers & Pages`。
4. 点击 `Create application`。
5. 选择 `Pages`。
6. 选择 `Connect to Git`，并授权你的 GitHub 仓库。
7. 选中这个仓库后进入构建配置。
8. `Framework preset` 选 `None`。
9. `Build command` 留空。
10. `Build output directory` 填 `/`。
11. 保存并开始部署。
12. 部署完成后，打开 Cloudflare 分配的域名进行访问。

### 注意事项

- 数据保存在访问者自己的浏览器里，不会同步到其他设备。
- 清理浏览器缓存或切换浏览器后，演示数据会重新初始化。
- 如果你后面给这个站点加了自定义二级路由，`_redirects` 已经支持把路由回退到 `index.html`。
