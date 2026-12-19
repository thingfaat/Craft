# SYS-AUD-003 首切片正式设计 · 物理模型与约束

2026-12-19 · 版本 1 · 适用[入口合同](../10-API及公共契约/SYS-AUD-003-入口与方法合同.md)。以[候选表处置矩阵](DD-08.1-B-546张候选表处置矩阵.csv)和[字段约束](DD-08.1-E-字段索引及约束候选.md)为原始依据。表号沿用 DD081-TBL 后缀。新增两张切片关系按限定表名识别，单独计数，不修改历史 546 项或 541 个物理候选统计。以下为设计约束，未生成迁移或执行 DDL。

## 字段与所有权

身份均为正 BIGINT，版本、代次为非负 BIGINT，时间为 TIMESTAMPTZ，动作、用途和类型为受控 VARCHAR(128)。下列字段除注明外均非空。跨域引用由事务内事实和提供方接口验证，不建跨域级联，不授予跨域 SQL 读写资格。

| 归属与关系 | 字段组 | 键与写入约束 |
|---|---|---|
| access.authorization_evidence（新增） | id、claim_id、purpose、actor_person_id、account_id、system_id、action、target_type、target_id、target_version、evaluated_at、policy_version、decision、basis。代理时 principal_id、delegation_id、delegation_version 成组必填 | 主键 id，唯一 (claim_id,purpose)。purpose 限办理和源生效两种，decision 只接受允许。basis 为非空 JSONB 对象，含命中授权与范围版本、有效期、独立性依据、策略集合、任务代次或 R/P。禁止令牌、口令、完整意见或任意业务快照 |
| requirement.change_effect（新增） | id、system_id、requirement_id、change_id、action、spec_set_id、decision_id、change_version、old_scope_id、new_scope_id、baseline_change_id、occurred_at | 主键 id，唯一 (system_id,requirement_id,change_id,action,spec_set_id)，唯一 decision_id，唯一 new_scope_id。原新范围不同且同属 R。仅收录实际合法生效，不合并真实异常尝试 |
| execution 081 | id、主体、委托作用域、稳定操作、系统、目标类型和 A、用途、command_id、摘要及规范版本、状态、根决定引用 | 完整作用域加 command_id 唯一，键 VARCHAR(128)。无委托用独立受控标记，禁止可空列绕过唯一性。根引用仅申领中可空，完成状态必须指向唯一 D。以 081.id 作为内部 claim_id |
| workflow 105、106、107 | 105 绑定 A、代次、审批实例、组及活动，107 固定材料含 C、R、源预期版本及 P。106 追加 actual_assignment_id、assignment_generation、branch、activity_id 与决定身份 | 105 按 A 与代次唯一定位历史绑定，保留旧代次。106 对同一 A 和代次只允许一次有效同意。branch 为个人或最终，在决定入库前按锁内已有组与本次有效票计算，写后重验。不得覆盖早先决定 |
| audit 083、084、088 | 083 的 authorization_ref 按本路径使用最多 26 字符的 access 引用。084 增加 source_module、effect_type、effect_id、action、source_version。088 记录用途、带类型证据和版本 | 083 主键独立，084 以事件为主键。仅本路径成功业务明细按 (source_module,effect_type,effect_id,action) 唯一。088 按事件、用途、类型、身份、版本唯一。不得限制拒绝、尝试、更正或其他路径的独立历史 |

## 固定范围和基线的可达性

1. 变更单 196.original_scope_ref 关联 V1，197 记录逐项差异。审批时固定 P 为 179 的 specification_set 身份及版本，180 按 (set_id,item_id) 唯一记录 178 的确切 revision_id。核对版本确属该成员、同一 R，原成员未改部分必须保留。提交后禁止原地修改，变更须重走批准。
2. 以 135 为稳定基线，136 在该身份内版本唯一。137 的组成指向 P 的固定集合和成员修订，按基线版本、组成类型、成员身份唯一。不得要求未来 V2 的主键。140 按本次基线变更记录 D，141 按变更和受影响身份逐项保留原新版本与代次。139 的当前代次不能充当历史。
3. 176 以 (requirement_id,version_no) 唯一，spec_set_id 指向 P，baseline_version_ref 取 057 实际返回的主基线版本。171.current_scope_version_id 从 V1 条件切换到 V2。196 以绑定审批、原版本和 IN_APPROVAL 为条件切换至 APPLIED，源效果保留更新后的实际版本。两个条件更新各命中一行，否则整笔失败。
4. E 的 baseline_change_id 指向本次 140，D 经 106 与 E 唯一关联。前序 D 不得命中 E。审批决定的业务审计以 workflow、D 和办理授权为准。生效审计以 requirement、E 和源生效授权为准，083 主对象为 C 的实际版本，084 关联 R、V1、V2、差异与基线对，088 绑定办理证据、D 和批准材料。未取得未来回执号也可完成追加。

## 核查样本和生命周期

模拟 R2 的旧集合为 x3、y4，P2 含 x5、y4。137 只能引用这两个实际修订。若误写为 x5、y5，即使数量相同也拒绝。B12 为真实新基线版本，V2 绑定 P2 与 B12，C9 的 D8 唯一定位 E8。更换命令键、D 或审计主键仍不能第二次生效。

快照、效果及对应历史禁止普通应用更新或删除。历史依据至少保留至所有相关审计和对账义务解除，具体年限按机构规则，未核定不清理。展示重新核权限并遮蔽非必要身份。上述逻辑名称须在后续迁移前核对原列、索引、旧数据冲突和已有行的历史可恢复性，禁止以当前状态伪造旧绑定。
