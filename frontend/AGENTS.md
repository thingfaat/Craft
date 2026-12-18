# 前端工程约束

继承根目录协作规范。遵循 CR-UI-001 和 R05。使用锁定的 Node 与 pnpm、Element Plus 及 Tailwind CSS。业务功能按需建立 features，服务端事实归 Vue Query，Pinia 仅管理客户端状态。不得用前端状态代替服务端授权。按授权运行 `pnpm check`，覆盖 ESLint、格式、测试、类型及构建。禁止通过禁用规则或放宽类型掩盖问题。
