---
name: craft-java-development
description: Craft 后端开发，用于实施已授权的 Craft Java 切片及事务测试。
---

# Craft 后端开发

按[项目规范](../../AGENTS.md)核对本轮授权与目标工作包，读取[对应依据](../../backend/AGENTS.md)。

1. 从 DD-08.2-D/E 查源域与调用方向，再查 DD-08.3/4 的方法级白名单。组合层仅协调公开接口，不跨域操作 Mapper。
2. 用真实 PG 检验并发、拒绝及回滚，复跑 ModulesTest 和 ArchitectureTest。记录共同保护对象、合法调用与审计原子性。
