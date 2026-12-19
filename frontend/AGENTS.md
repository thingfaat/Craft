# 前端工程约束

继承根目录协作规范。遵循 CR-UI-001 和 R05。使用锁定的 Node 与 pnpm、Element Plus 及 Tailwind CSS。业务功能按需建立 features，服务端事实归 Vue Query，Pinia 仅管理客户端状态。不得用前端状态代替服务端授权。按授权运行 `pnpm check`，覆盖 ESLint、格式、测试、类型及构建。禁止通过禁用规则或放宽类型掩盖问题。

按 DD-08.5-E 分层。路由和启动放 app，外壳放 layouts，页面与数据适配归 features。components/ui 适配 Element Plus，components/craft 只展示投影并发出意图。菜单与 PD-02、DD-08.5-B 同步，业务对象只在原标签内导航。模拟内容只从开发或专用验证入口加载，禁止向正式接口发送验证请求。
