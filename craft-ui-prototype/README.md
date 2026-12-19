# Craft UI 原型

独立的 UI 设计探索工程。使用 Vue 3、TypeScript、Vite 与 shadcn-vue，展示本地模拟的研发工作台、可折叠侧栏、菜单搜索和模块导航。

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
```

目录继承 Craft 的前端分层：`app` 负责启动，`layouts` 负责工作空间与导航，`features` 负责原型页面及其模拟数据，`components/ui` 保存 shadcn-vue 基础控件，`components/craft` 保存 Craft 公共展示组件，`composables` 保存本地交互状态，`shared` 与 `styles` 保存共用目录和样式。

侧栏来源为 shadcn-vue 官方开源 [sidebar-07](https://www.shadcn-vue.com/blocks/sidebar)。组合块从兼容 Tailwind CSS 4 的官方 `new-york-v4` registry 安装，基础控件使用 `reka-nova` 样式。菜单对应 Craft 的候选菜单，模块页面只供 UI 探索，所有数据均为模拟数据。

## 第一批页面设计

依据 PD-02、PD-04、DD-08.5-B 和 DD-08.5-D，将系统设置入口固定于侧栏底部并使用独立导航空间。工作台按四种示例空间和职责匹配模板，承接 32 项候选组件的本地展示，包含今日重点、风险中心、管理关注事项及可配置组件。原型仍使用此前确认的「概览」显示名称与单页面导航。

设置菜单及尚未单独设计的业务入口继续沿用通用模块原型。模拟投影与正式审批、授权、统计和业务执行无关联。

## 需求管理原型

M02-01 已包含 PG-R01 需求列表、PG-R02 登记及草稿、PG-R03 需求详情的首版。列表支持筛选、分页、排序、保存本地视图和返回上下文；详情展示 11 个生命周期阶段、12 个业务页签及独立执行、质量、审批、交付状态。登记仅保存本地模拟草稿，正式接收、转交、拒绝及专项办理仍待逐项设计。M02-02～M02-05 继续作为通用模块原型入口。
