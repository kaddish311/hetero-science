# 异构超级科学智算团队 · 双语学术站

独立 Astro 7.5.3 项目。构建后运行 npm run offline，再双击 offline/index.html 可直接浏览。联网才能访问站外资源。浏览器限制剪贴板时提供手动复制。完整网站托管使用 dist 目录，源码入口为 src/pages/index.astro 和 src/pages/[...path].astro。

## 运行

使用 Node.js 24 与 npm，终端进入本文件所在目录。首次执行 `npm ci`。开发使用 `npm run dev`，以终端地址为准。修改后执行 `npm run build`，再运行 `npm run preview -- --host 127.0.0.1 --port 4368`。本地地址为 http://127.0.0.1:4368/ 。

- `npm run offline` 将根路径构建转换为可双击打开的版本。删除内容后请使用空的导出目录，防止旧离线文件残留。
- 新站点根路径部署直接发布 dist。GitHub Pages 项目路径可在 PowerShell 执行 `$env:SITE_BASE='/hetero-science/'; npm run build` 后发布 dist。使用自定义域名根路径时将 SITE_BASE 设为 / 并重建。
- main 分支由 GitHub Actions 构建，默认发布在 https://kaddish311.github.io/hetero-science/ 。切换自定义域名时将 SITE_BASE 设置为 /。
- 无在线报名、账户、后台和邮件服务。搜索在浏览器内完成。申请只指向经确认的官方页面。若后续收简历，需有机构认可的 HTTPS 接收端、访问控制、文件安全检查、隐私告知和保存期限。网站反馈链接指向原站 GitHub 问题区，禁止提交隐私材料。

## 内容更新

统一编辑 src/data.mjs。在 src/model.mjs 中校验关键字段并生成链接。以下示例均为编辑说明，带占位符的记录必须先替换并核实，不能直接发布。仅在有对应数据时构建成员、联系、新闻和成果区。实际搜索、首页、方向关联、文献详情和复制文本由同一批记录生成。

1. 首页精选仅收录 scope 为 team 且 featured 为 true 的已核实成果。已有两篇文献均为外部资料，不能将其改成团队作品。资源没有出处时，省略 resources 或填空数组。少量记录直接展示，站内搜索支持题名、作者、DOI 和研究方向；无额外筛选器。
2. 新增论文时保持作者原序。期刊或会议的出版版本与预印本按实际引用的版本录入。status 为“预印本”“已接收”或“正式发表”。doi 只写已核实的标识符，不含网址，页面自动补全 URL。团队作品另需可核实归属的 attribution。示例结构如下。

```js
{
  id:'unique-paper', scope:'team', featured:true, lang:'en',
  title:'〈论文原题〉', authors:['〈第一作者原名〉','〈第二作者原名〉'],
  venue:'〈期刊或会议〉', year:年份整数, status:'已接收',
  source:'〈正式记录网址〉', attribution:'〈机构成果页网址〉',
  topics:['heterogeneous'], resources:[], note:'〈可核实的阅读提示〉'
}
```

3. 方向标识见 topics。people 的每条记录提供 id、name、role、active、lead、topics、source，可选 contact。active 为 false 时单列为校友；lead 为 true 表示已核实的在组方向负责人。论文页按研究方向关联成员，不推断作者身份。lab.institution / institutionUrl 和 lab.contact / contactSource 成对填写。联系方式可用 mailto 或机构 HTTPS 页面。姓名、机构与链接在发布前逐一核对。
4. 招生记录示例见下方。截止日按北京时间判断，当天有效，次日隐藏申请渠道并归档。构建时计算一次，页面启用脚本后每分钟及恢复浏览时检查。建议在截止日后重建，以保证关闭脚本的读者也能看到正确状态。按具体时刻关闭的项目须改为时间戳判断后再发布。

```js
{
  title:'〈项目名〉', year:适用年份整数, deadline:'YYYY-MM-DD',
  conditions:'〈官方条件〉', materials:'〈材料清单〉',
  channel:'〈申请页面网址〉', source:'〈通知网址〉'
}
```

5. 新闻在 news 中按新到旧填写 date、title、source。首页展示团队简介、方向索引和近期成果展示，再按资料情况展示代表成果和新闻。lab.registration 和 registrationUrl 仅在取得有效编号和链接后填写。
6. src/style.css 定义统一颜色、留白和列宽。首页占位图为 public/cover.svg，替换为照片时同步修改 src/pages/index.astro 的图片路径、宽高及替代文字。方向说明见 topics 的 summary，图示见 src/Directions.astro，id 同时用于站内搜索与页内链接。public/field.js 沿用现有交互绘图逻辑。资源页说明了对象、参数单位、来源和可观察变化。

## 资料与待补项

- 现有原站版本 [62d6c1f](https://github.com/kaddish311/hetero-science/tree/62d6c1f36784e39f0375a384b6139c4e99f745d7/src) 的 content.ts、collections.ts 提供团队名称、研究范围、方法和资源。首页算例是据此编辑的研究示例，不宣称已有特定项目、设备或实验结论。
- [SuiteSparse 引用说明](https://sparse.tamu.edu/about) 提供 Davis 和 Hu 的题录与 DOI。[arXiv 版本记录](https://arxiv.org/abs/2010.08895) 提供另一篇论文的作者、DOI 和版本信息。引用 2021 年 v3，首稿为 2020 年；此处状态仅描述引用的版本。方法页按内容相关性推荐阅读，不认定成果归属。
- 结构参考 [Horizon Lab](https://horizon-lab.org/)、[上海交大 SAIL](https://www.cs.sjtu.edu.cn/sail/index-cn.html)、[理研 R-CCS](https://www.r-ccs.riken.jp/en/research/labs/hpaisrt/index.html)。未移用其机构身份、团队名单、图片、论文或奖项。
- 待提供或确认：正式组名和隶属单位、各方向负责人及公开联系方式、在组及校友授权名册、团队成果及归属凭证、当期招生年份与条件、材料、截止日期与官方渠道、可发布新闻、备案资料。当前没有可用的团队联系渠道。GitHub Issues 仅用于反馈网站问题。
- 本地根路径预览启动后运行 npm test，检查结果写入 review/checks.json。

团队成员独立页面使用 src/data.mjs 中独立的 sampleMembers 虚构示例。填写正式 people 名单后示例自动隐藏，成员页改为显示完整成员名录。

## 双语维护

中文使用根路径，英文使用 en/。在 src/en.json 中为中文内容添加对应译文，例如 "团队贡献": "Contributions"。修改中文正文时同步修改该文件的键，缺译时回退到原文。英文组名为暂译。src/locale.mjs 生成语言链接，公共图片、脚本请使用 asset，站内页面使用 link。页眉矢量标志在 public/lab-mark.svg。

团队贡献页和首页共用 src/data.mjs 的 contributions 数组。将 recent 设为 false 可只在贡献页保留该项。联系页读取 lab.contact、lab.contactSource 及在组成员的公开联系方式。
