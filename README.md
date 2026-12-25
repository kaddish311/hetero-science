# 异构超级科学智算团队

[访问网站](https://kaddish311.github.io/hetero-science/) · [发布记录](https://github.com/kaddish311/hetero-science/actions)

中文科研团队主页。使用 Astro、TypeScript、CSS 和浏览器原生 Canvas 构建。搜索在浏览器本地完成。曲面由数学函数生成，不代表团队实验数据。

## 更新内容

| 文件 | 用途 |
| --- | --- |
| `src/content.ts` | 团队名称、简介、研究方向、资源和曲面说明 |
| `src/pages/about.astro` | 团队介绍正文 |
| `src/collections.ts` | 成员、成果、软件、新闻、招生、联系信息 |
| `src/Layout.astro` | 全站导航、搜索、页脚 |
| `src/style.css` | 色彩、排版和移动端布局 |
| `public/field.js` | 可交互的三维曲面采样与绘制 |

在 `src/collections.ts` 中为对应的 `items` 添加条目，格式为 `{title:'标题', text:'正文', link:'https://…'}`，可省略 link。构建时自动生成列表页、导航和搜索条目。空栏目不展示。首版以学科问题为线索，未收录个人履历或论文信息。仓库公开，仅提交可公开资料。

## 本地检查与发布

使用 Node.js 24。第一次运行 `npm ci` 安装依赖，`npm run dev` 本地开发，`npm run build` 生成 dist 并检查内部链接，`npm run preview` 预览成品。默认访问路径为 `/hetero-science/`。

主分支推送触发 GitHub Actions。Pages 来源选择 GitHub Actions，发布目录仅为 `dist`。如需回退，可在新提交中撤销有问题的改动并重新部署。

以后改用自定义域名时，在 GitHub 验证域名所有权并为 Pages 绑定域名，核对对应 DNS 记录。在仓库 Actions variables 中设置 `SITE_ORIGIN` 为含 https 的正式站点地址、`SITE_BASE` 为 `/`，重新运行发布工作流。先验证源站证书和链接，再测试 CDN 代理。不要把 DNS 令牌、注册账号或密码写入仓库。

## 视觉设计

当前仅使用中文文字标识。后续图形概念为「异构立方体」：用不同尺寸的几何模块表示不同处理器，模块间留出可识别的数据通道，以负空间构成共享的计算核心。深蓝承担立体结构，青绿标示连接关系。图形与中英文名称分离，缩小时保留轮廓及主要通道。暂未制作 Logo 图片。
