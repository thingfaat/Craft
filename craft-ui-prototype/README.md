# Craft UI 原型

独立的 UI 设计探索工程。使用 Vue 3、TypeScript、Vite 与 shadcn-vue，展示本地模拟的研发工作台、可折叠侧栏、菜单搜索和模块导航。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
```

目录继承 Craft 的前端分层：`app` 负责启动，`layouts` 负责工作空间与导航，`features` 负责原型页面及其模拟数据，`components/ui` 保存 shadcn-vue 基础控件，`components/craft` 保存 Craft 公共展示组件，`composables` 保存本地交互状态，`shared` 与 `styles` 保存共用目录和样式。

侧栏来源为 shadcn-vue 官方开源 [sidebar-07](https://www.shadcn-vue.com/blocks/sidebar)。组合块从兼容 Tailwind CSS 4 的官方 `new-york-v4` registry 安装，基础控件使用 `reka-nova` 样式。菜单对应 Craft 的候选菜单，模块页面只供 UI 探索，所有数据均为模拟数据。
