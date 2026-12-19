# DD09-ENG-07 工程交付与恢复

依据 [AD-09](../07-architecture/09-部署及工程架构.md)、[DD-09-D](../08-detailed-design/15-研发交接及工作包/DD-09-D-工程初始化及项目结构规划.md) 和 2026-12-19 用户授权开展个人环境验证。范围为工程设施与模拟数据。参见[实测记录](../10-testing/README.md)及[包内操作说明](../../deploy/README.md)。

## 环境隔离

从[模板](../../deploy/environments)中只选一份作为 Spring 附加配置。个人开发仍按[启动说明](README.md)运行。[环境检查](../../backend/src/main/java/io/craft/bootstrap/EnvironmentGuard.java)在数据源启动前核对单一环境和关键配置。配置校验不能替代网络、凭据和数据库实例隔离。

| Profile | 数据与秘密 | 验证范围 |
|---|---|---|
| local | 仅本机回环 craft，个人 .env，不入库 | 使用模拟数据和随机测试 schema |
| integration | 独立 PG，CRAFT_INTEGRATION_DB_* | 模板测试，实际模拟适配器和身份隔离待验证 |
| intranet | 内网独立实例，CRAFT_INTRANET_DB_* | 模板测试，身份、网络、容量及模型待验证 |
| production | 批准实例，CRAFT_PRODUCTION_DB_* | 模板测试，无部署或参数变更 |

后三类变量分别以 URL、USER、PASSWORD 结尾，禁止携带个人 .env。默认仅公开健康摘要，禁止自动迁移和 SQL 初始化。业务规则不由环境文件指定。

## 构建节点与复跑

在可信本机节点从仓库根运行。除[基础工具](README.md)外需 Python 3.9+、Git、Google Chrome。恢复演练另需本地 Docker Unix socket 和已缓存的 postgres:18。独立账户预置 Maven Wrapper 3.9.10、默认 ~/.m2/repository 及 pnpm store，按平台准备原生依赖。缓存缺失先核对来源与摘要，不在隔离检查中切换公网。用受控外部路径传入 CRAFT_MIDDLEWARE_ENV，文件格式同本机配置。不得使用真实银行资料或在不可信分支上注入凭据。

```sh
# 前后端离线构建、架构与环境测试、组件清单
scripts/delivery/build.sh
# 本机完整回归及隔离恢复
CRAFT_OFFLINE=1 CRAFT_RECOVERY=1 scripts/check.sh
# 专用节点在干净检出时运行，须事先配置外部凭据路径
scripts/ci.sh
```

[CI 入口](../../scripts/ci.sh)核对检出状态与 Node、pnpm 版本，调用同一检查流程，结束时复查工作区。未绑定外部平台或自动上传。默认 scripts/check.sh 允许依赖解析且不启动 Docker 恢复。离线模式使用 Maven -o、pnpm --offline 和预装 Wrapper，完整禁网仍需节点出口策略及独立观测。

## 证据与晋级

- [预检](../../scripts/delivery/preflight.py)扫描 Git 跟踪及未忽略的新增文件，拒绝疑似秘密和异常锁文件完整性条目。只打印路径与规则。覆盖当前工作树，未扫描旧提交、暂存版本差异或全部编码变体。
- [组件清单](../../scripts/delivery/inventory.py)按 JAR 内库的 SHA-256 对照本机 Maven 缓存，提取 POM 及父级许可声明。Boot 内置 jarmode 工具核对包内许可。前端按实际 pnpm 树去重，检查本机镜像地址并引用锁文件 SHA-512。覆盖开发工具和本平台已安装可选依赖。平台缺件、Maven 构建插件、运行系统及传递许可仍需独立审查。
- [制品脚本](../../scripts/delivery/bundle.py)在 output/delivery 生成 sbom.json、craft-verification.zip、SHA256SUMS。留存同一次成功运行的日志和独立摘要，失败时不得复用目录中的旧证据。manifest.json 记录 Git HEAD、工作树内容指纹及逐文件摘要。验证包仅含应用、正式前端、依赖文件、配置模板、清单与操作说明等指定内容。禁止晋级 SNAPSHOT。发布前另核准稳定版本、来源、漏洞、许可、签名和回退版本。
- [恢复脚本](../../scripts/delivery/restore.sh)只使用无网络临时容器，禁止拉取镜像，无宿主目录挂载。对静止模拟数据执行 pg_dump，配套文件独立校验，升级后恢复至另一数据库。校验旧结构、记录、序列、文件和 UNKNOWN 状态。脚本退出后自动移除容器，不能用作实际数据备份。
