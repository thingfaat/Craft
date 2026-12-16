# 工程底座 · DD09-WP-00

2026-12-17 获准在本地初始化和验证工程。当前只有技术骨架和连接检查页，业务实施需另行授权。参阅[项目状态](../99-management/PROJECT-STATUS.md)与[验证记录](../10-testing/README.md)。

## 环境与配置

使用 JDK 21、Maven Wrapper 3.9.10、Node 22.23.1、pnpm 11.11.0。首次构建需访问依赖仓库。本地复用 middleware 的 PostgreSQL 18 服务，地址为 `127.0.0.1:5432/craft`，本地用户为 `root`。数据目录由 middleware 管理。

如数据库未启动，在 middleware 目录运行 `docker compose --profile craft up -d --wait postgres`。后端脚本默认从 `backend/.env` 读取单行未加引号的 POSTGRES_PASSWORD。路径不同时设置 CRAFT_MIDDLEWARE_ENV 指向该文件。请勿将密码写入仓库。应用默认不自动迁移。

## 在 IDEA 中直接运行

首次配置时，在没有 `backend/.env` 的情况下复制 `backend/.env.example` 为 `backend/.env`，填入本机数据库密码并保留 `spring.profiles.default=local`。已有文件请勿覆盖。按 Java properties 格式保存，密码不加引号。

以 Maven 工程导入 `backend/pom.xml`，选用 JDK 21。工作目录设为 Craft 根目录或 backend 目录，运行 `io.craft.CraftApplication`。未指定活动环境时，本地文件提供默认环境 local。显式指定的活动环境优先。启动后访问 [健康检查](http://127.0.0.1:8080/actuator/health)，应返回 UP。

## 首次构建

在 Craft 根目录运行以下命令。后端测试会在本机 craft 库创建随机隔离的验证 schema 及临时表，结束时清理。不要指向其他数据库。

```sh
scripts/backend.sh verify
(cd frontend && pnpm install --frozen-lockfile && pnpm test && pnpm build)
scripts/smoke.sh
```

最后一步临时占用 8080 和 5173，验证打包后的服务、前端首页及代理，结束后关闭两端。

## 本地开发

在两个终端分别运行以下命令，打开 [Craft 本机连接检查](http://127.0.0.1:5173/)。

```sh
scripts/backend.sh run-jar
```

```sh
cd frontend
pnpm dev
```

后端源码有修改时重新构建或改用 `scripts/backend.sh spring-boot:run`。后端仅开放健康检查，其他请求默认拒绝。前端采用 Vue 3、Pinia、TanStack Vue Query、Element Plus 和 Tailwind CSS，专业组件按需启用。

[工程规划](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) · [文档目录](../README.md)
