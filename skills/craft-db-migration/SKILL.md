---
name: craft-db-migration
description: Craft 数据库迁移，用于审查 Flyway 变更和受权的本机迁移演练。
---

# Craft 数据库迁移

按[项目规范](../../AGENTS.md)核对本轮授权与目标工作包，读取[对应依据](../../docs/09-development/delivery.md)。

1. 核对目标实例、schema、迁移历史和备份。检查历史版本不可改、DDL 归属和应用兼容窗口。无执行授权仅输出评审。
2. 仅在授权隔离目标验证升级保留数据、校验漂移、失败回滚及恢复。区分应用回退与数据恢复，禁止清理共享库。
