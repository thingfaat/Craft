# 后端工程约束

继承根目录协作规范。使用 Java 21、Maven Wrapper 和单个 Boot 工程。领域只通过已批准的 api 命名接口协作，依赖矩阵与方法白名单均需核对。不要自行添加业务接口、迁移或流程。只用本地 middleware，验证命令见[工程说明](../docs/09-development/README.md)。

按 [工程检查流程](../skills/craft-engineering-check/SKILL.md) 核对模块清单、层次、负例及实际结果。架构样例置于测试 fixtures 下，禁止混入生产包。格式修复后复查差异，禁止为通过测试改写设计矩阵。
