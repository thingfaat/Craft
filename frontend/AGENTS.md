# 前端工程约束

继承根目录协作规范。遵循 2026-12-20 [原型整合确认](../docs/99-management/UI-原型整合.md)、当前产品规格及 R05。使用锁定的 Node 与 pnpm、shadcn-vue（Reka UI）及 Tailwind CSS。Element Plus 仅用于既有工程验证。业务功能按需建立 features，服务端事实归 Vue Query，Pinia 仅管理客户端状态。不得用前端状态代替服务端授权。按授权运行 `pnpm check`，覆盖 ESLint、格式、测试、类型及构建。禁止通过禁用规则或放宽类型掩盖问题。

按 DD-08.5-E 分层。路由放 router，启动由 main.ts 与 app 负责，外壳放 layouts，页面与数据适配归 features。components/ui 适配通用 UI，components/shared 只展示投影并发出意图。菜单与 PD-02、DD-08.5-B 同步，业务对象只在原标签内导航。模拟内容只从开发或专用验证入口加载，禁止向正式接口发送验证请求。

对照 PD-02、DD-08.5-B/F 核查菜单及请求候选，落实主体、空间、用途和代次隔离。授权变更后验证缓存清理和迟到响应丢弃。涉及界面时分别检查开发、验证和普通构建，保留无敏感数据的浏览器证据。禁止用模拟成功代替真实授权或验收。
