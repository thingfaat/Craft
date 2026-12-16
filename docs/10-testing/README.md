# WP-00 工程验证

2026-12-17，个人 Mac，基于 759e3f9 及本地未提交改动。仅使用技术探针。复跑方法见[工程启动说明](../09-development/README.md)。

| 验证 | 本机结果 |
|---|---|
| JDK 21.0.13、Maven Wrapper 3.9.10、Boot 4.0.6 | verify 打包成功，已缓存环境下离线 verify 复跑成功 |
| Modulith 2.0.5 | 20 个领域包计数与结构校验通过，声明 113 条静态依赖。实际跨域调用及负例未覆盖 |
| PostgreSQL 18.7、MyBatis Starter 4.0.0、Flyway | 唯一约束、MyBatis 查询、Spring 事务提交及回滚、隔离迁移、校验与重复迁移通过 |
| HTTP | 健康检查返回 UP 且无组件明细，环境和未开放路径均返回 403 |
| Node 22.23.1、pnpm 11.11.0、Vite 8.4.4、Element Plus 2.14.9 | 锁文件安装、2 项 Vitest、vue-tsc、生产构建通过 |
| scripts/smoke.sh | JAR 连接真实本地库，Vite 首页及代理检查通过，临时服务已停止 |

后端共 4 项通过。首次手动 MyBatis 会话测试中回滚后仍有额外记录，改用 Spring TransactionTemplate 并在事务外查询验证。探针保留在测试资源中，不发布业务 DDL。

以上不计入 716 项业务及专项候选测试。Flowable 同事务、权限撤销、并发恢复、浏览器交互、全环境 CI、离线新机复现、许可证及制品审查待验证。参阅[测试设计](../08-detailed-design/14-测试设计/README.md)。
