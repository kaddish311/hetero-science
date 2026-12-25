# 异构超级科学智算团队

[中文站](https://kaddish311.github.io/hetero-science/) · [English](https://kaddish311.github.io/hetero-science/en/) · [部署记录](https://github.com/kaddish311/hetero-science/actions)

当前版本只发布双语导航、栏目框架和可视化控件。中英文页面成对生成。正式英文名称尚待确定。

## 栏目层级

| 主导航 | 子栏目 |
| --- | --- |
| 首页 | 三组研究方向和五项科研成果快捷入口 |
| 团队概况 | 团队简介、团队成员、科研平台、发展历程 |
| 研究方向 | 系统与架构、并行与软件、算法与模型，每组两个方向 |
| 科研成果 | 学术论文、科研项目、科研软件、发明专利、荣誉奖项 |
| 新闻动态 | 团队新闻、学术活动、成果发布 |
| 学术资源 | 编程与软件文档、数据集、科学可视化 |
| 加入与联系 | 招生信息、人才招聘、合作交流、联系我们 |

## 首页与导航

- 首页的 `#research` 和 `#outputs` 分别展示研究方向和科研成果。中文与英文共 52 个正式页面，另有两个兼容旧地址的跳转页。`/research/` 和 `/en/research/` 会返回对应语言的首页研究区，并保留分组定位。
- 页脚只提供团队概况、新闻动态、学术资源、加入与联系四个文字栏目。支持点击、悬停、左右键和 Home / End 切换。
- 在 `src/content.ts` 的 `registration` 中填写真实备案号的双语显示值及查询链接。任一必要值为空时仅保留底部空间。请勿填写示例号码。
- 未加载交互脚本时，页脚会直接显示全部四组文字链接。

## 文件

- `src/content.ts` 管理名称、双语栏目标签、路径、研究分组和图标标识。
- `src/pages/[...path].astro` 为每条路径生成中文版和英文版。路径相同，仅英文版带有 `en/` 前缀。
- `src/Layout.astro` 及 `src/navigation.ts` 管理站内搜索、菜单、语言切换和页脚。
- `src/views/` 管理页面模板。正文由 `src/collections.ts` 按语种和路径独立维护，初始为空，不跨语言回填。
- `src/Drawing.astro` 包含研究方向和科研成果图标。团队标识暂用文字，异构立方体仅作为未来的独立图形设计方向。
- `check.mjs` 校验站内链接、页面配对、语言切换、旧链接、页脚、图标和详情页的对应关系。

## 构建和发布

Node.js 24 下执行 `npm ci`，然后用 `npm run dev` 开发，`npm run build` 构建并检查，`npm run preview` 预览。推送到 main 触发 GitHub Actions，发布 dist 到 Pages。公开仓库仅提交可公开资料。

使用自定义域名时，验证域名并设置 Pages 与 DNS 后，将仓库 Actions 变量 SITE_ORIGIN 设为完整 HTTPS 源地址，SITE_BASE 设为 /，重新部署并核验 HTTPS 证书、链接和缓存。
