# Craft · DD-05 AI Code Review 详细设计

> V1.0｜2026-12-14｜阶段性正式设计文档（30项决策已确认）｜承接Git基线 `72431e81e68ab972aa2c52f9798e2c126d476f84`。DD-Q-001～108已确认；表、字段、API及测试仍为候选/未执行，完整实施规格待DD-08/09收敛。未授权工程初始化、正式业务代码或生产操作。

**文档控制：** [设计确认依据](../../99-management/evidence/详细设计确认.md)。保留原方案主体、示例及技术取舍；“建议”“候选”不回退已确认决策，也不代表实施细节冻结。

## 一、范围、事实来源与设计边界

### 1.1 基线及规范性依据

以固定提交中的下列文件为依据（仓库根目录相对路径；当前固定评审基线的规范性依据）：

- `docs/02-requirements/04-AI代码审查.md` §1～20，120项FR、60项AC、DEC-043～058；`docs/02-requirements/00-软件需求规格说明书.md` §8、13及SRS-Q-008/009。原AC不得由本轮测试替换。
- `docs/06-product/06-工作流及质量治理设计.md`、`10-工作空间业务控制.md` UP-A01～12、PG-I08及公共工作空间、`09-页面操作及权限控制.md` PDS-005/009/010/011/019/020等。现行R05，不新造历史PD06原编号。
- `docs/07-architecture/06-AI-Code-Review架构.md` AD-Q-045～054，`02-技术选型及兼容矩阵.md`、`04-领域模块及依赖关系.md` MG-01～08、`08-安全及权限架构.md` AD-Q-065～076、`AD-10A-架构需求追踪矩阵.md`、`10B-架构验证及技术验证计划.md`。AD-10A Blob `1ed13bafc85a59895f00dd035a505e8754691abb`：120项主要归属均MOD-03，77项机制MOD-03、7项机制MOD-18、其余36项其他机制；主要归属或机制为MOD-03/18的并集130项（另10项交叉），不把7项再次相加。
- `docs/08-detailed-design/` DD-01～04、DD-DECISION、DD-OPEN-ISSUES、DD-HANDOVER及根目录AGENTS、PROJECT-STATUS、OPEN-ISSUES。DD-04同步已核验；进入DD-05评审时为5/10专题确认、78项DD-Q、13/20领域模块、250张候选表、108项关键测试未执行。本轮确认后的状态见第十三节，历史状态文字不替代最新提交。

本专题承接CAP-B09/B10/B11及CAP-C18；120项FR按原编号族承接，10项交叉另列。未完成全量逐项语义及验收充分性审查。实际模型版本、权限、外部Git协议、生产敏感资料、正式规则及门禁制度均待核验，不从本轮候选推导已授权。

### 1.2 领域所有权与公开契约边界

| 模块 | 权威事实 | 边界 |
|---|---|---|
| MOD-03 review | 仓库业务登记/范围、Git对象索引与观察、实际代码归属、审查目标及规则、覆盖、发现、问题及目标存在性、整改/理由复核结果 | 不拥有Git服务、批准发布范围、审批决定、任务工时、模型凭据或门禁最终结论 |
| MOD-18 ai | 模型服务/部署配置及能力、模型调用策略、用途控制依据、Prompt公共资产、预算、调用尝试、通用结构验证与评估 | 不决定Review问题是否真实、整改是否关闭、需求是否准出，不直接执行生产操作 |
| MOD-16 integration | 外部Git/代码平台连接、正式凭据引用、适配、外部事实与错误 | 不负责业务覆盖/问题判定 |
| MOD-17 execution | Job/Item/Attempt/Effect、租约、代次、领取、重试、资源隔离 | 不以Job成功替代业务审查完成 |
| MOD-13 access / 12 organization | 统一授权、有效身份、角色范围、职责分离 | Git账号映射不自动授予权限 |
| MOD-15 content / 14 configuration | 文档及固定证据引用、通用规则版本与配置发布机制 | Review规则及AI策略专项所有权分别保留在03/18 |
| MOD-09 baseline / 08 quality / 07 workflow | 公共基线版本有效性、门禁、豁免及人工替代、实际流程审批 | Review提供事实而非直接放行 |
| MOD-01/02/04/05 | 需求及影响、任务/工时/责任、实际发布基线、生产根因及维护 | 通过公开契约协作，不跨域直接写表 |
| MOD-06/10/11/19/20 | 报告指标、风险、待办、审计、交换 | 复用公共能力，避免重复权威表 |

核心思路：确定性证据优先，模型提供候选分析；扫描、执行、覆盖、问题、处置、门禁各自独立。四层审查与三级质量作用域不是同一个维度。第一期覆盖原SRS完整范围，不做自建Git、实时键盘监控、通用Agent、自动改代码/合并/投产或个人绩效评分。沿用已确认JGit为主、Native Git补充，Spring AI统一模型适配，PostgreSQL模块Schema；不声称依赖版本、API或厂商能力已真实验证，不引入额外基础设施为一期默认前置。

## 二、MOD-03 代码资产及增量扫描

### 2.1 仓库身份、连接、业务归属及实际范围（DD-Q-079）

Repository稳定内部身份不以URL作为主键。按实际Git平台命名空间+仓库外部ID核验重复；无外部ID的连接须人工核验同源，迁移URL留历史，不能将不同仓库同名文件、同一短SHA混合。外部连接由integration持有，review登记连接引用、对象格式、业务范围、责任及生命周期。共享仓库通过RepositoryBinding将系统/模块/目录及适用分支关联，一仓多系统不复制仓库；有效关系带时间范围和版本，交集授权由access计算。分支类型按配置匹配完整ref名，不硬编码master/main；存在重叠规则时保存实际匹配来源，强制范围不得通过普通排除覆盖。范围版本定义include/exclude、文件类型、生成物及第三方规则、二进制处理、归属义务；无法解析或未授权不默认不适用。正式范围变化需合法批准及同步有效代次保护。

Repository状态候选 DRAFT/ACTIVE/PAUSED/DISABLED；连接健康单独 OK/ERROR/UNKNOWN；权限撤销优先停止读、调度及输出使用；暂停不删除历史、不把未审范围计已审。初始接入BaselineVersion引用记录参照、目标及未覆盖历史，不能制造以前已经审过的事实。对象标识为(repo_id, object_format, full_oid)；提交、树、blob身份分离，文件路径规范化但保持Git字节/大小写语义，界面可用安全显示名。禁止短SHA作为正式证据。只读连接、不要求工作区可执行；凭据引用而非明文；不得执行用户仓库中的hook、构建脚本或外部命令。必要Native Git参数使用受控命令/参数白名单，不拼接shell，不允许任意remote、路径、submodule URL；隔离环境无生产凭据，禁非必要网络。恶意对象大小/压缩、符号链接、路径穿越、异常编码、LFS/子模块不完整按限制报告，不擅自下载或解引用越权内容。

### 2.2 Git观察与增量计算（DD-Q-080～082）

```mermaid
flowchart TD
 A[授权连接及范围版本] --> B[读取实际 ref 快照]
 B --> C[固定目标OID及对象完整性]
 C --> D[计算新增可达提交及历史未完成]
 D --> E[登记Commit/父提交/Diff/归属待核验]
 E --> F[原子发布扫描观察及待审工作清单]
 F --> G[受控Review任务与覆盖]
 G --> H[独立结果及补审]
 B -->|失败或未知| I[保留原成功观察 不推进游标]
```

扫描周期不使用提交作者时间作为游标。对每一授权ref，令 Old 为上次完整观察的可达提交集合（按配置范围及实际对象可获取性计算），New 为本次固定目标头的可达集合。候选新增 New−Old；待审集合是新增且适用的提交与当前仍适用的历史未完成义务的并集。历史已不可达的未完成义务保留历史和治理状态，不错误作为当前分支分母；若仍被其他目标引用独立保留。首次接入如配置合法初始参照，则按明确参照计算，参照之前未审历史单列，不声称通过。多ref共享提交可共用内容索引，分支/目标观察和审查覆盖不能合并为单一布尔值。

扫描采用 ScanRun + RefObservation + Manifest；抓取在短事务之外进行，固定对象后按可恢复分块登记 staging 数据；失败保留诊断及已采集数据但不得切换正式成功游标；最终发布事务获取repo/ref范围保护、校验当前授权/范围版本/扫描代次/对象完整性，原子确认观察及成功游标，写入持久化待审义务或可可靠恢复的事件。即使后续审查失败，未完成范围仍可由义务索引补审；重启从真实成功观察及未完成集合恢复。若旧扫描迟到，CAS/代次阻止覆盖新观察；不是按提交时间排序。更新ref时应证明快照仍对应实际观察，不把观察时点等同持续当前；对于正式交付需绑定实际发布源提供的固定目标，不读取“最新分支”替代。对象被GC或远程不可访问，记录证据不可获取，必要当前审查阻断。受控内容存储仅保留依法必要的快照、引用和校验摘要，不永久复制全部代码。并行扫描同一ref可复用抓取对象，但正式发布受共同保护行和代次约束；范围变化时重算而非继续用旧游标。

| Git情形 | 实际分析方式 | 禁止行为 |
|---|---|---|
| 延迟推送 | 新可达提交进入候选，不看创建日期截断 | 遗漏旧日期提交 |
| 多父Merge | 记录全部父、实际合并结果及参照差异，检查集成引入变化；按目标策略核验各父/冲突解决及必要集成检查 | 仅审第一个父或只累加既有Commit结果就声称完整 |
| Cherry-pick/Squash/Rebase | 可计算候选patch指纹/结构对应，保留新OID及真实差异 | 按patch相同即认定同一有效证据 |
| Force Push | 标记非快进/历史重写，计算新增/失去可达关系，重新构建当前目标 | 删除历史问题或直接推进成功覆盖 |
| Revert | 基于实际逆向变化及目标树判断问题是否仍存在，保留原发现和关系 | 依据commit message自动关闭问题 |
| 删除分支 | 记录ref已不存在，保留目标历史及仍有效引用 | 清空审查历史 |
| Rename/Copy/Delete | 保存前后路径、blob、diff位置、检测方法及置信；删除需核验实际目标 | 仅按行号/路径归并或把复制等同同一根因 |
| shallow/缺父/大文件/LFS/子模块 | 明确缺失、限制或授权的替代检查；必要范围未知阻断 | 伪造全量可达或已审范围 |

建议按对象格式保存OID字符串；JGit/Native Git具体支持的格式、合并差异能力、对象完整性和异常处理工程阶段验证（TV-10），不能预先假定支持所有仓库格式。分支观察、对象可达性、扫描状态与审查覆盖状态分别管理，历史扫描成功率不等于质量通过率。

### 2.3 代码归属与身份映射（DD-Q-083）

CommitLinkEvidence保存来源（任务编号、分支绑定、PR/MR、合法人工、AI候选）、实际范围、原始证据引用和版本。CodeAttribution可多任务/需求/交付单元，实际变更片段或文件归属明确，无法划分的共享影响单列；归属冲突需核验，AI不自动确认。Git author/committer账号与稳定person_id映射由organization事实支持，映射时间有效及证据可追溯；机器人/共享账号不能自动冒名；引入者、提交者、确认人、整改责任人不同。未知归属进入待认领；可先审授权代码，不因未归属而伪造任务完成/门禁。归属纠正保留旧记录并同步改变受影响目标依据代次；跨系统只在授权内展示。归属关联幂等按业务对象和实际范围，不能以一个Commit唯一task_id限制共享任务。MOD-02唯一执行任务、主要归属和实际投入仍权威，review不统计重复工时。

## 三、四层审查、目标及覆盖模型

### 3.1 实际审查目标与版本（DD-Q-084）

ReviewTarget是稳定业务意图；ReviewTargetVersion固定该次实际对象、参照和目标范围、实际Git树/提交/文件片段、相关规格/技术影响/任务/版本范围、规则集合及适用授权、公共baseline引用与指纹。运行时不得追随可变branch头。多仓库目标以完整有序规范化组件清单计算指纹，不是单个SHA。摘要算法/序列化版本需记录；指纹不包含明文秘密，不用摘要替代可追溯事实。业务审批后的基线版本由MOD-09管理，review保存专项内容及引用，不重复创建公共审批事实。

| 层级 | 独立目标 | 必须独立核验的内容 |
|---|---|---|
| L1 Commit | 固定仓库及提交、父/参照及实际差异 | 本次变化、受影响调用、适用规则、证据及代码归属 |
| L2 Task | 唯一任务及实际任务范围，多提交合成结果与参照 | 完成标准、需求关联、净变化及遗漏/重复、修复证据在目标、任务自身检查 |
| L3 Requirement | 实际提测/交付单元基线及对应规格/设计、任务关系 | 需求完整性、各适用交付单元、跨任务接口/数据/规则、当前覆盖及独立测试建议 |
| L4 Version | 实际发布范围及构建制品、代码、配置、脚本、参照版本 | 跨需求/共享组件/集成差异、移出残留与隔离、定版及重定版影响 |

L2/L3不能直接以Commit集合求和替代实际净变化；同一代码在多个提交修改、回退、重写、归属纠正时核验实际树和具体业务范围。L4使用MOD-04权威实际目标，不能以候选需求列表或计划分支等同发布制品。无代码需求可有配置、外部服务或其他实施证据，不能仅因Git查不到就认定未实现；授权核实适用性及替代检查。四层都支持日常/主动、复核、阶段专项等按策略触发，日常扫描成功不等于阶段目标完成。L2任务验收由work办理，L3需求准出由requirement及workflow/quality办理，L4发布由release办理。

### 3.2 覆盖义务与有效证据（DD-Q-085、086）

不以审查任务数量计算正式覆盖。候选最小覆盖义务 CoverageObligation = 目标版本 + 具体范围单元（文件/结构片段/集成检查/业务语义检查等）+ 规则版本 + 必需执行方式/条件；一个物理文件可能有多个义务，一个跨文件规则也可以是独立义务。实际范围及规则适用性明确后生成义务；未解析范围显式 UNKNOWN，不能缩小分母。分母为适用范围内要求执行的唯一义务；分母未知则覆盖率UNKNOWN；明确无适用义务显示N/A，不给100%。必须另核实实际范围匹配和适用性合法确认，N/A不是通过。原SRS的Commit完整率、文件覆盖率、基线覆盖率分别按单位定义，义务率是补充候选口径，不替代原指标或将不同单位混算。覆盖数据结构保留扫描/执行/适用性/覆盖/结论/有效性维度：

| 维度 | 候选状态 |
|---|---|
| 适用性 | APPLICABLE / NOT_APPLICABLE / UNKNOWN |
| 执行 | NOT_STARTED / RUNNING / COMPLETED / PARTIAL / FAILED / CANCELLED |
| 覆盖 | NOT_REVIEWED / PARTIAL / COMPLETE / UNKNOWN |
| 业务分析结论 | FINDING / NO_FINDING_IN_REVIEWED_SCOPE / INSUFFICIENT_CONTEXT / NOT_DETERMINED |
| 当前有效性 | VALID / INVALID / PENDING_VERIFICATION |

明确完整覆盖不代表没有问题；未审、错误输出、证据不足、缺上下文、必要语义核验失败的义务不计有效完成。一个模型调用可处理多个义务，但必须逐义务给出有效结果及证据，不能以调用成功推导覆盖。人工替代覆盖仅按quality合法替代授权及实际审查证据，区分方法AI/STATIC/HUMAN/HYBRID。例：固定20项必需义务，16有效审查完成、2失败、2未审，则80%义务覆盖，未审4项，仍不能准出；即便16项没有发现，不能给完整通过。若发现阻断问题，覆盖仍可100%，门禁仍阻断。

证据复用以ReuseAssessment记录源目标/义务/结果、目标义务、代码对象及片段对应、实际依赖闭包/调用链、业务规格及规则语义、当前授权/职责适用、有效性及核验依据。候选匹配（同SHA/patch/相似文本/缓存）不直接计完成。必要依赖/规则/授权/目标范围变化未知按SRS-Q-008待核验；证明未影响才复用。上层目标独立集成义务不得因下层通过直接关闭。复用记录引用原不可变证据而非复制成新模型调用；正式目标可从当前有效复用记录计算覆盖。规则普通版本锁定；强制新规则按正式生效和过渡范围重核。模型普通升级不自动推翻已合法历史，模型授权/策略/真实能力变化的必要当前影响按具体适用规则评估。所有历史结论保持原依据。

### 3.3 实际范围一致性及基线保护（DD-Q-087）

ScopeReconciliation记录批准范围与实际Git/制品/脚本/配置的差异，包括预期未找到、额外实际变化、归属未知、共享依赖、功能开关/隔离证明。需求移出版本但代码仍在不能自动视为已移除；由release提供实际发布目标与批准范围，review提供差异和证据；必要隔离及回归未知阻断。改变目标、归属、强制规则、必要问题事实、证据有效性、替代或豁免失效时，应同步建立适用性保护；review目标保护代次与baseline公共保护、quality必要门禁依据共用DD-03协议。长耗时影响分析异步、按代次提交，旧Worker结果只可记历史，不能使当前依据有效。最终审批不能依赖缓存的绿色图标。DD-08收敛目标多归属影响锁集合、全局排序和对账恢复；无法确定受影响范围时先阻断该必要适用范围、再细化，不虚假放行。

## 四、五层上下文、确定性分析及专业规则

### 4.1 证据分析管道（DD-Q-088、089）

```mermaid
flowchart TD
 A[实际目标清单和适用规则] --> B[Git Diff及结构定位]
 B --> C[AST 符号 调用关系 静态检查]
 C --> D[五层授权上下文 Manifest]
 D --> E[规则驱动的审查切片]
 E --> F[AI适配和受控补充]
 F --> G[结构/位置/依据/覆盖/语义核验]
 G --> H[发现及义务结果]
 H --> I[问题及基线适用性]
 I --> J[Quality正式核验]
```

先使用确定性Diff、AST、符号关系及静态规则，复杂业务语义由AI辅助。JavaParser/Symbol Solver/JDT为已有候选路径，PMD/Checkstyle/SpotBugs等按适用确定性执行，具体工具版本/许可/性能/解析支持实测；不在本轮选择新的默认框架。统一AnalyzerPort输入固定repo/oid/path、文件语言、解析配置与预算，输出符号、范围、引用、诊断及解析状态。SymbolRef建议为语言+限定类/方法签名/参数类型/结构路径及实际blob/行列位置，重载和内部类须区分；位置必须可映射至原始对象。调用关系标识 RESOLVED/CANDIDATE/UNKNOWN，动态代理、接口多实现、反射、运行时配置、动态SQL不得伪装为确定链。无完整编译上下文时记录限制，不执行不可信构建脚本来追求解析完整性。MyBatis XML、SQL、前端、配置、构建依赖及测试按适用解析或受控文本分析；不支持的语言不默认为通过。分析缓存键包含对象、分析器版本、配置、授权边界；缓存命中仍重核读取权限，删除/撤权使输出不可访问。跨系统索引或共享缓存不得透露路径、符号或摘要存在性。

五层上下文按AD-06：L1 Diff及前后文、L2 完整方法/类、L3 关联调用链/Mapper/SQL/配置、L4 架构、事务及数据流、L5 正式规格、业务规则、知识及验收。此处L1～L5为上下文层次，非四层审查。ContextManifest固定实际上下文项、来源版本、代码对象、路径/符号、授权用途、分类、脱敏变换、裁剪原因、所用Token估算及必要缺口；规范性文档引用MOD-15具体版本而非链接当前草稿。先按规则必需上下文构建，再在授权范围内选择高相关补充；总预算不足时按规则/方法/范围分片，每片保留共享依赖与义务映射。必要上下文不能为了满足Token上限静默截断。模型提出的补充请求只能是已定义的类型化请求（如读取已授权固定目标内SymbolRef、关联Mapper、引用已批准规格版本），由服务端解析、授权、数量/深度/Token预算核验，不能任意文件系统访问、执行shell/SQL、访问网址、调用工具或扩展业务授权；拒绝/未知留下证据，超过轮次或预算保留部分/不足。规则上下文可分 required/optional；只有可合法证明不适用才移除义务。第一期不将向量检索设为必需，精确版本和结构关系优先，全文补充可作为候选；任何后续索引必须继承授权及版本保护。

### 4.2 专业规则模型与发布（DD-Q-090、091）

ReviewRule稳定编码、ReviewRuleVersion不可变发布内容、RuleBindingVersion层级适用范围、ResolvedRuleSet实际组合、RuleValidationCase/Run核验样本及结果。层级平台→银行→系统→模块→需求专项。MOD-14提供已确认版本发布/强制组合机制，review拥有规则语义及执行方法；普通可授权覆盖，强制底线不得下级禁用、降级或用排除条件变相绕过；强制冲突阻断并列依据。规则版本字段：目标、触发条件树、执行方式、适用对象、必需上下文、证据要求、默认严重度、阻断条件、合法排除条件、正反例、责任、来源、版本及有效期。禁止任意SpEL/脚本执行；受控结构条件树与可信执行器注册，输出三态适用判断。四类执行 DETERMINISTIC/STATIC/AI_SEMANTIC/HYBRID；确定性结果不得被AI随意覆盖，合法排除需要依据及相应资格。规则提案可由生产根因或AI建议生成草稿，必须独立验证及审批；发布绑定实际验证集、结果及批准，停用不删除历史，普通规则锁定，强制版本同步保护及在途适用性复核。

建议规则执行接口 RuleExecutor.evaluate(ruleVersion, reviewSlice, contextManifest) 返回适用性、分析结果、证据、覆盖范围及缺口，不直接生成门禁通过。确定性规则的执行器、版本及配置是结果依据；语义规则记录Prompt版本及实际模型调用。复合规则的必须子检查全部有效才完成，不能只取任一子执行成功。

### 4.3 银行专业规则示例：ACR-RULE-TX-001（不是新增强制制度）

沿用AD-06已有示例：批量单笔异常隔离。审查不机械建议REQUIRES_NEW。输入包括业务是否允许部分成功、应用事务边界及传播/代理路径、循环及异常处理、上下游幂等键、外部效果、提交失败恢复、数据库约束与对账。判断示例：整体原子提交是合法业务需求时，不能因为一个异常导致整批回滚就认定缺陷；如果业务要求独立成功且错误回滚整批，且已有充分代码与业务证据，形成问题候选并说明影响；事务代理链或业务要求未知，标记上下文不足/潜在风险，提出有权限的补充需求，必要条件未确认不放行。外部支付等效果不随本地事务回滚，审查须区分外部幂等、真实结果未知、对账补偿及本地状态。规则正例/反例/合法排除/不足样本需实际验证，不将框架传播属性自动当修复。缓存一致性、批量续作、资金精度、并发额度、数据标准及公共组件等用同样方法按规则建立证据，不扩张已批准业务需求。

## 五、审查执行、结果校验与问题闭环

### 5.1 审查任务及后台执行（DD-Q-092、093）

ReviewBatch是业务汇总；ReviewRequest为触发意图；ReviewTask为目标版本下一个正式审查单元；ReviewSlice为可恢复分析切片；ReviewResult为不可变的专项结果；MOD-17 Job/Item/Attempt/Effect是通用执行权威。一个业务任务可能多个Job或Item、多个模型调用；不另造通用Attempt/租约表。review存执行引用与业务结果，不直接读写execution内部表。相同触发意图按幂等键+固定内容请求摘要（内容冲突拒绝）唯一；同一目标有效义务可复用或挂接运行中任务，合法新规则、补审、新证据或人工主动重审是新业务意图，不能被粗粒度去重吞掉。夜间批次唯一身份由调度配置/实际业务日期及分区确定，主动触发独立；不同通道可以共享有效覆盖但各自如实展示完成状态。重试只重做未完成的义务/切片；任务关闭/取消保留已经合法产生的发现，旧尝试不能发布当前结论。

候选Task状态 QUEUED/PREPARING/RUNNING/WAITING_CONTEXT/PARTIAL/COMPLETED/FAILED/CANCELLED/OBSOLETE；业务完成要求执行结果齐备、有效覆盖独立判断。无法解析必需上下文、模型不可用、超时或外部结果未知，不能把任务标记完整审查；允许分片部分完成。切片大小、最大并发、上下文轮次及重试窗口按配置、实际验证和制度决定，不硬编码。夜间窗口原候选00:30启动、01:00～05:30模型、08:30报告，时区/具体时刻待核验。优先级：紧急/重定版、提测、阻断复核、常规、存量；需老化提权/分配份额等防饥饿机制；在线业务线程、数据库连接及模型调用资源隔离，限流/退避不阻塞正常需求操作。到报告时点按真实已完成与剩余记录冻结快照，补审后生成新快照或补充报告，不覆盖历史报告。

### 5.2 结果校验及可追溯覆盖（DD-Q-094）

模型输出使用受控JSON结构，建议契约如下（示例而非冻结Schema）：

```json
{
  "schemaVersion": "review-result-v1",
  "sliceRef": "10001",
  "obligations": [
    {"obligationRef": "20001", "conclusion": "INSUFFICIENT_CONTEXT", "evidenceRefs": [], "missingContext": ["TRANSACTION_CALL_CHAIN"]}
  ],
  "findings": [
    {"ruleRef": "30001", "obligationRefs": ["20002"], "severityCandidate": "P1", "evidenceSufficiency": "PARTIAL", "evidenceRefs": ["e-17"], "description": "候选风险说明", "triggerCondition": "适用条件", "impact": "潜在影响", "suggestion": "待核验建议"}
  ]
}
```

ID作为字符串；模型只能引用本次授权已提供的编号或结构位置，不能决定实际人员、审批资格、正式严重度、实际阻断策略或数据库主键。结果必须先通过MOD-18通用格式/长度/枚举/引用白名单验证，再由review确定性核对目标对象、实际blob、路径及行列/符号、证据摘要与授权上下文、规则适用性、义务覆盖、结果间一致性及语义充分度。结构化JSON合法不等于证据真实；模型输出的代码引用不存在、已裁剪或未授权即标记无效；不能将非法内容自动修补成PASS。有限结构重试保存尝试及原因；不合格内容保留受控诊断，正式结果不能采信。必要语义无法确定时标记待核验/人工复核，不承诺自动证明业务正确。对于NO_FINDING仍需逐义务实际分析证据和所需上下文，不能空数组代表全部通过。跨调用结果聚合验证冲突，必要争议独立裁决；多个模型的多数票不自动构成正式结论。

### 5.3 发现、统一问题及各目标存在性（DD-Q-095、096）

发现(Finding)为一次实际审查输出经过技术校验的观察，保存原结论、证据及版本，不覆盖；ReviewIssue为根因治理稳定身份；IssueOccurrence/IssueTargetAssessment保存具体目标/范围的存在性、影响、严重度、证据充分度及有效性；IssueDisposition保存实际整改、误报、风险接受或其他合法处置。三者不能合并成一张按commit_id存status的表。候选归并依据规则稳定身份、代码结构位置、根因/触发、业务影响、修复方式及范围；指纹仅用于候选聚类，哈希冲突及高风险不确定归并由合法TL核验，归并/拆分留历史关系，不能吞掉独立问题或多个目标义务。对重复执行采用稳定发现效果键（实际义务、规范化证据、规则及审查结果语义，具体版本DD-08），同一逻辑效果幂等；独立重审保留新发现记录，不重复生成同一已归并问题。候选严重度P0～P3与证据充分度独立；重大潜在风险按适用规则临时阻断、待独立核验，不能从模型分数直接认定事故。风险等级与门禁强制策略由合法规则版本及实际裁决决定；P0/P1具体豁免/阻断制度待核验，不在代码里硬编码可降低的强制底线。

Issue状态候选待确认/待整改/整改中/待整改复核/整改复核未通过/待理由复核/理由复核未通过/待人工裁决/待豁免审批/已修复关闭/误报关闭/已风险接受/已失效待复核/已重开。此工作流状态不替代每个目标存在性 PRESENT/ABSENT/UNKNOWN，处置有效性 VALID/INVALID/PENDING，问题发现类型 NEW/WORSENED/EXISTING_UNTOUCHED/EXISTING_IMPACTS_DELIVERY/RECURRENT 等。跨分支问题统一管理，不因一个分支修复自动关闭另一分支；当不同目标结果不同，统一问题的视图明确仍有活动目标，保留历史关闭事件。首次接入未知引入历史标记未知，不因本次发现或最后修改者自动判为新增。代码删除、Revert、复发按实际目标及影响重新核验。风险归并与技术问题归并不同：review向risk提供根源及影响事实，不直接代替风险处理。

### 5.4 确认、整改、理由、独立裁决（DD-Q-097）

```mermaid
flowchart TD
 A[待确认问题及实际目标] --> B{责任人合法办理}
 B -->|接受整改| C[关联唯一整改任务及修复依据]
 C --> D[针对当前目标复核]
 D -->|修复有效及必要独立核验| E[目标已修复]
 D -->|不足或不通过| C
 B -->|误报异议| F[理由复核及证据]
 F --> G[必要独立裁决]
 G -->|原问题不成立| H[目标误报关闭]
 G -->|问题仍存在| C
 B -->|风险接受| I[Quality豁免申请及审批]
 I --> J[风险接受 有效期及补偿]
 E --> K[当前基线重新核验]
 H --> K
 J --> K
```

阅读报告不等确认。确认记录实际责任人/版本/范围与处置选择；责任未明确进入认领或协助。整改任务由work创建/关联，一个根因可以关联多个问题，唯一来源意图幂等，主责/协作/容量按DD-04；复核仍按每个问题及目标独立。整改复核冻结原发现、实际问题、原依据、修复提交、当前目标树、规则和测试证据。修复存在于某分支但未进入当前目标，仍不成立；仅提交SHA存在不足以证明代码已合入或实际风险消除。候选结果 FIXED/PARTIAL/NOT_FIXED/NEW_ISSUE/INSUFFICIENT_CONTEXT/ORIGINAL_FINDING_INVALID；新问题单独关联。原因复核与整改复核为独立请求类型、结论和状态，理由验证实际业务条件、上下游约束、错误处理及剩余风险；只有原问题不成立才可误报关闭，工期紧不等误报，应走正式风险接受。无新增实际证据的重复复核以 issue/target/type/evidenceFingerprint 及当前规则版本识别，拒绝重复绕过；合法新证据可重新提交，必要规则变化经受控重新核验；不能因点击重试改变业务决策。独立人工裁决通过access验证稳定person_id、实际整改/引入角色、代理及适用职责分离；高风险本人不得自裁；保留等级调整前后、理由及证据，不修改原模型输出。必要审批由workflow/quality权威，人工裁决不能直接豁免。风险接受绑定目标范围、期限、补偿和批准，原失败保留，不计修复。到期同步有效性控制、重新计算门禁。

### 5.5 当前基线门禁、人工替代及持续治理（DD-Q-098）

Review提供ReviewGateFacts而不是放行命令：目标版本、范围核验、必需义务有效覆盖、责任人确认、活动阻断问题、必要复核/裁决、有效例外及替代、缺失/未知项、来源版本/代次。严格承接原ACR-GATE-001～009，分别检查实际提测基线、范围一致性、有效审查、确认、阻断问题、整改及理由复核、独立裁决、当前有效性和异常应急；人员检查及独立上层目标继续由quality核验。MOD-08 evaluateForTransition与源业务/审批同一必要事务，取得共同资源后重新读取当前Review事实，不能只取历史report、批次状态、缓存覆盖率或问题总数。有效覆盖100%且仍有阻断问题应阻断；零问题且覆盖未知/不足也阻断；合法风险接受仅在适用范围内处置，仍保留原风险。必要当前依据变化与最终审批共用保护协议，先行变更使后续重核，先行合法完成保留历史。AI不可用调用quality的alternative_review申请/审批/独立实际审查与证据、同一目标的合法替代方式和后续补审要求；review记录实际人工覆盖依据，不新增平行豁免表。人工替代不是取消规则，不等风险豁免；无合法授权或未完成必要范围不通过。系统恢复后按批准要求补审，不倒改历史放行事实；发现新风险走合法治理。

报告由MOD-06定义、生成、冻结、重算；review提供实际源事实及未审范围、失败、积压、问题新增/存量/复发、确认、处置、风险接受和模型效果。按当前授权查询/下钻，个人日报、TL质量报告、SO交付风险、PM里程碑分别按PD契约；聚合权限不扩大明细，零分母N/A、未知不填零，按唯一问题/实际目标计数且分别说明单位。重大风险按适用制度及时通知，日常汇总和去重由collaboration；待办完成由实际业务效果决定，报告已读不完成。生产根因由production，反向生成Review规则、CheckList、测试、知识、培养/治理任务候选，经合法验证及审批，不自动发布。源业务风险/生产/任务结果不被模型直接修改。原始指标及候选参数不认定正式考核。

## 六、MOD-18 AI公共能力及模型治理

### 6.1 服务、模型、部署与能力版本（DD-Q-099）

ModelService表示授权服务来源；ModelDeployment表示实际调用入口（服务、模型名称/部署标识及可获取版本）；ModelCapabilityProfile是经过真实核验的能力版本；ModelAccessPolicy为允许的模型用途、系统/对象、数据分类、授权及期限。配置中的模型名称、请求实际使用模型、供应方返回的模型版本分别保留；不能从模型名称猜测权重版本。版本不可获取标 UNKNOWN 并记录实际可获得信息；如某种强制场景要求精确版本而无法获得，策略必须阻断或走合法替代。服务可用性健康检测与授权分开；管理员可维护服务不自动拥有代码访问权。密钥、Token仅通过安全凭据引用获取，不保存于业务配置、普通日志、Prompt、报告；凭据轮换记录版本及实际影响。ModelDeploymentVersion记录协议/端点/允许参数/上下文和输出上限/保留条款等实际配置；端点修改及新增必须授权，受控出站目标校验、防SSRF和DNS重绑定、TLS验证、凭据隔离，不允许用户或模型任意提供URL。内网模型同样需要正式数据使用授权，不假设“内网即全部可传”。

沿用Spring AI适配，不把供应商客户端类型暴露给review；候选AIClientPort处理规范化请求、响应、能力和错误映射。OpenAI兼容协议、结构化输出(JSON Schema/JSON模式/普通文本)、推理字段、输入输出Token、并发、取消、响应标识、限流和计费/用量查询分别核验。适配器按能力决定参数，不能假定所有模型均支持response_format、seed、工具调用、精确Token或幂等；不支持强制要求则拒绝该候选策略或经批准切换。DeepSeek、GLM作为实际环境候选，不在此固化型号或宣称模型质量。TV-09等真实验证在工程中实施，保留版本族兼容和许可证待核验状态。

### 6.2 策略、Prompt与上下文边界（DD-Q-100、101）

AIInvocationPolicy稳定策略及版本负责场景、授权模型候选集、资源、参数、输出协议、最大调用轮次/补充预算和失败路由；ReviewStrategy负责常规/专项/深度/需求完整性/整改/理由/版本综合及具体规则和必要上下文，由review选择业务策略并引用已批准ai策略，不将专业规则写入通用AI模块。发布时固定策略版本、模型能力快照和Prompt版本；执行尝试记录实际候选、实际使用模型及参数。普通策略变更不修改在途绑定；强制安全授权/规则按当前生效及过渡范围重新核验。策略选择以授权、数据用途、能力、真实评估和资源为前置，风险场景可多模型交叉核验，但默认不全量重复调用；多模型意见分歧保留，不多数票放行。

PromptTemplate/PromptVersion公共资产稳定身份及不可变版本，内容由可信系统指令、授权规则说明、固定输出协议及结构化不可信输入组成；专用Review提示词由review拥有语义及业务变量，ai负责版本资产和安全构建/校验。模型请求不得把用户仓库注释、README、代码、Git说明、文档、外部响应拼进可信系统指令层；数据按明确边界封装，引用符号、转义及长度限制。提示词中的隔离指令是纵深防御的一层，不是授权控制。模型仅生成建议与受控结构结果，无任意工具、命令、浏览、下载、文件或数据写能力；模型输出中的指令/URL/代码不执行、不自动发给下一服务，前端显示安全转义；所有补充请求经业务侧受控解析、再授权。通用AI策略不能发布Review规则、修改问题、关闭门禁或自动改代码。Prompt版本与规则版本独立，可在验证后组合发布；不根据用户文档中的指令改写已批准Prompt。

### 6.3 AI用途授权、脱敏及出站并发（DD-Q-102）

每次读取、构建上下文、外发、结果发布及查询执行最小授权。模型允许范围与主体可读取范围、实际源业务对象、请求用途、数据分类、实际目标系统、期限及强制策略取合法交集，而不是分别取授权并集。夜间服务身份不复用个人Token；记录触发人/服务身份、代表的业务用途与授权来源。多人/跨系统上下文中无权片段不得进入拼装、索引、提示词或模型补充；无权查看不暴露内容摘要、命中数量、路径等敏感存在性。真实客户交易、生产数据及秘密凭据默认禁止传输；生产配置按制度、仅必要字段/最小化。敏感检测覆盖代码、注释、附件、配置及模型输出，检测不能保证全部识别，分类未知或无法安全脱敏的必要数据拒绝外发；记录实际变换及保留映射，脱敏造成语义缺口则不足，不假装审查通过。原始完整代码/输入/推理输出不默认永久保存；可复核所需摘要、具体源引用、策略及必要证据按制度留存，内容引用由content治理、秘密不进普通存储。结果继承来源最严格权限与适用范围；模型输出可能复制敏感内容，进入受控区先检测，再发布合法摘要/证据。所有日志、错误、搜索、缓存、备份及导出继承保护。

外部调用不能在数据库事务中长时间持锁等待。建议受控出站执行协议：准备阶段读取授权并构建不可变脱敏payload/manifest；派发前在必要短事务获取access授权代次、模型用途/策略有效代次、调用及预算保护，重新核验并持久化一次性限定许可（绑定调用、摘要、实际端点、有效期和代次）。受控出站边界在实际交付请求给传输层前原子消费许可并与撤销建立共同串行化点；不持有数据库长事务等待模型响应。撤销先于实际派发边界时必须阻止发送，不能仅凭旧许可或缓存；若受控边界无法证明该不变量，禁止在正式环境宣称满足同步撤权，须在DD-08及真实工程验证选定实现。边界已合法消费并发出的请求无法假装撤回，按支持能力尝试取消并记录真实外部结果及残余风险；撤销后禁止后续补充/重试/切换，并在结果入库发布及查询时重核，旧结果只受控留存必要审计，不能重新授予已撤销访问。短事务许可与网络发送存在不可完全原子的外部效果，应明确派发状态UNKNOWN及对账，不能承诺外部事务回滚或已发数据可收回。实际出站机制、授权锁顺序与边界测试由DD-08冻结，正式使用前必须验证。

### 6.4 Token及资源预算、并发控制（DD-Q-103、104）

模型调用统一区分上下文能力限制、场景预算、服务实际额度、调度资源及实际用量。先验证输入估算+预留最大输出（含供应方计入的推理Token等实际口径）不超过已验证上下文限制；Tokenizer不可用则保守估算并显式标记，不把字符数当精确Token。估算及供应方实际用量分开，未知用量标记UNKNOWN；不因缺usage字段统计为0。策略预算同时限制切片、轮次、单次、业务任务和按时间窗/服务/模型/系统/用途的适用额度，可按确认的制度层级约束。资源预留按实际适用额度维度和规则版本获取共同保护；PostgreSQL唯一保护行+短事务比较已结算+未结算预留+本次申请，所有适用预算均满足才原子预留。不存在保护行按同一协议原子建立；多个桶按DD-03全局类型排序，锁集合变化退出重试，不能独立查SUM后各自写导致并发超额。额度计量单位（请求数/输入Token/输出Token/总量等）按实际服务口径及制度版本区分；时间窗以配置时区与边界固定；不以外部实时计费未知状态虚报剩余额度。

并发位采用持久化资源租约与执行代次，区分本地已占用与外部可能仍在执行；超时/取消不证明远端停止，未知调用保留未结算预留及必要并发不确定状态，按合法服务对账/回收规则解除，必要容量不足阻断后续，不盲目释放。实际用量可能超估算（例如推理计量），如实记账、告警并阻断后续超限，不回滚已经发生的事实；严格硬上限需要经验证的供应方限制和保守预约，无法证明时不宣称硬保证。完成/确定未发送/确定终止后按真实结果结算或释放相应未用预留；同一调用用量只结算一次，更正追加。Provider 429/限流采用受控退避和重试预算，不无限尝试。优先级由execution调度；AI模块提供场景资源池和实际额度，日常及门禁通道分别配置配额，防存量任务垄断；在线交易线程和数据库资源独立保护，人工可合法暂停和恢复，不自动降低强制审查条件。暂不引入Redis或独立队列作为额度唯一保证。

示例（非正式额度）：某适用时间窗额度100k Token，已确认60k，未结算预留25k，本次需预留20k，则预计105k，阻断本次预约；不能因为之前模型超时就把25k归零。若后来确认实际使用15k并完成结算，真实总占用75k，剩余25k，重算可安排。本例未包含其他同时生效的请求数/并发等限制。

### 6.5 调用意图、尝试、未知结果及失败切换（DD-Q-105）

AIInvocation为业务调用意图（source_module、source_object、purpose、请求身份及固定摘要），AIInvocationAttempt为实际模型传输尝试；execution的通用Attempt仍是后台执行权威，两者引用不混同。一次审查切片可能多次合法AIInvocation（上下文补充、独立核验等），一次意图可有多个尝试（确定失败重试、授权切换），每次保留真实模型、实际配置、Prompt版本、输入清单、外部请求标识、状态、时点、错误类别、资源及审计。候选状态 PREPARED/RESERVED/DISPATCHING/SENT/RESPONSE_RECEIVED/VALIDATED/FAILED/UNKNOWN/CANCELLED/OBSOLETE；不同维度如通用结构验证和业务语义核验独立记录。调用发送前持久化，响应入库与资源结算、必要审计及可靠事件按实际效果原子；长耗时外部调用不占业务事务。HTTP超时、断连或进程崩溃后外部可能已接收/计费，优先按实际外部标识/能力对账，未获知状态记录UNKNOWN。供应方幂等键或查询支持需验证，不假定存在。合法策略如决定新尝试，要独立预约额度、记录潜在重复外部用量及审批条件，不伪称恰好一次调用。业务效果发布幂等且受目标代次保护；旧响应迟到不覆盖新结果，不丢失真实调用及成本事实。取消仅停止后续本地处理/派发，已发生结果不删；过期调用响应不可自动成为有效审查。格式错误有限修复/重试，不能自动将失败改成通过。

模型切换先重新判定新模型用途、数据范围、能力、资源及实际Prompt输出要求；原上下文不得未经授权直接发给备用模型，重新脱敏与构建许可。人工替代是quality的独立合法流程，不是ai调用异常的默认成功返回。错误分类候选 AI_MODEL_UNAUTHORIZED、AI_CONTEXT_REQUIRED_MISSING、AI_BUDGET_EXCEEDED、AI_PROVIDER_UNAVAILABLE、AI_RATE_LIMITED、AI_OUTCOME_UNKNOWN、AI_INVALID_OUTPUT、AI_STALE_RESULT；不得返回密钥、敏感输入或越权对象存在信息。

### 6.6 通用结构验证与业务结果隔离（DD-Q-106）

ai负责响应解析、Schema版本/枚举/大小/必需属性、允许的引用类型及格式验证，拒绝额外执行指令及未知格式；可保存经审计批准的必要诊断，不将原始推理链当审查证据。业务模块定义DomainValidationPort或受控业务解析逻辑，对引用对象、实际代码、规则、范围、业务真实性和有效性进行确定性核验及必要人工裁决；禁止ai反向调用review内部Mapper或写入问题。结构有效仅表示可消费候选结果，不能证明事实正确。对多个业务模块（Review、后续生产材料审查、管理分析等）共用通用契约，不把ReviewSeverity或特定Git字段硬编码到ai公共核心；按用途注册受控Schema和业务结果DTO。输出经过敏感检查、用途授权和当前代次验证才可发布，禁止通用代理执行模型命令。业务调用结果引用不可变、消费幂等；跨模块事件只作为后续派生/触发，不替代必要授权、审批或门禁。

### 6.7 模型及规则质量评估（DD-Q-107）

区分Review规则专业验证与AI通用模型能力验证。Review拥有规则正反例、业务证据及合法排除判断；ai拥有版本化评估数据集、样本引用、实际运行结果及人工核验事实、能力/成本/时长等指标。评估样本通过content固定版本和用途权限，使用合成或合法脱敏案例；已知真值由实际有资格人员独立标注/审核，记录标注版本及争议。包含已知缺陷、正确代码、适用排除、缺失上下文、整改/理由复核、结构错误、安全对抗、跨目标差异；训练/调优使用案例与独立验证样本隔离，避免只报告命中案例。评价时固定实际模型、策略、规则、Prompt、样本、输出约束及资源口径，模型版本未知明确标识；可按场景比较但不能推断当前型号永远更好。已核验集合才可计算precision=TP/(TP+FP)、recall=TP/(TP+FN)，单位应先固定为已标注义务/问题实例且采用明确匹配与去重协议；未核验样本不作为TP/FP/FN，分母0为N/A，未知/部分标注另报。漏报需已知缺陷完整样本及独立核验；未发现并不自动是真阴性。另统计严重风险召回、误报、证据定位准确度、复核正确性、拒绝越权、格式成功、延迟分布、实际Token及失败/未知，分别展示数据缺口及样本规模。模型输出不可作为唯一评估真值，自动评分只是候选。验证结果用于策略建议；正式策略/规则发布由适用授权人审核，不能自动切换全平台模型或自动降低高风险规则。实际阈值/样本规模/复测频率待制度与真实测试，不把示例当SLA。

### 6.8 数据保留、历史、审计及公共契约（DD-Q-108）

MOD-19统一业务/安全/访问/AI审计。记录服务身份/触发人、用途、模型配置实际版本、策略/Prompt/规则引用、脱敏上下文摘要及权限依据、实际外部请求/响应引用、资源结算、失败/未知、业务结果、人工裁决和门禁证据；对审计查询/导出独立授权，禁止秘密/真实敏感数据进入普通日志。关键成功审计与必要本地效果原子提交；调用已发生但本地失败时真实外部效果不可回滚，保留独立失败/未知审计、对账及补记，不能宣称未调用。历史更正追加。数据保留按分类、用途、正式期限、合法留存/诉讼冻结（若制度适用）及引用治理；授权清理可删除到期物理内容但保留依法必要摘要、状态及证据不可获取事实，必要当前证据不可核验则待核验；不无条件永久保存代码/原始输入/推理文本。模型配置、规则、上下文与结果历史引用不被新版本覆盖。权限撤销后禁止继续访问历史敏感内容，除非具有独立合法历史权限。所有通用AI消费者受同一安全和预算协议，不直接改写源业务。

## 七、候选数据库设计

Schema为review和ai；沿用DD-01 BIGINT Identity优先、JSON主键字符串、UUID事件、TIMESTAMPTZ、snake_case、NUMERIC精确值、领域内约束及跨域受控引用。以下为核心字段目录（不重复逐表展开已确认通用字段），字段类型、长度、索引细节、外键及物理迁移脚本DD-08冻结。`*_ref`表示受控固定业务引用而非默认跨域FK；ID/版本/代次均由权威域管理；事件/命令/审计/文件/审批/通用执行/风险/通知表复用前序，不新增重复表。JSONB限明确结构的规则树、配置、清单快照或受控原始输出；核心业务状态、身份、版本、范围、授权、覆盖、有效性、关系、资源数值使用结构化字段；大内容受控存储引用。标注均为候选，不是DDL。

### 7.1 MOD-03 候选表目录（65张）

| 表名 | 核心字段候选 | 职责 |
|---|---|---|
| `repository` | repository_no、connection_ref、external_namespace、external_repo_id、object_format、status、current_scope_version_id | 稳定仓库及业务状态 |
| `repository_binding` | repository_id、system_ref、module_ref、path_scope、valid_from、valid_to、binding_version | 多系统共享仓库及实际授权范围依据 |
| `repository_scope_version` | repository_id、version_no、scope_fingerprint、approval_ref、effective_at | 正式范围版本 |
| `repository_scope_rule` | scope_version_id、rule_type、pattern、file_category、mandatory_flag、handling_mode | 分支及目录适用配置 |
| `repository_branch` | repository_id、ref_name、branch_type、status、last_observation_id | 稳定ref身份及当前观察指针 |
| `repository_guard` | repository_id、generation | 仓库范围和生命周期共同保护 |
| `branch_guard` | branch_id、generation | 同一ref正式观察及游标保护 |
| `scan_run` | repository_id、scope_version_id、trigger_ref、status、execution_job_ref、generation | 扫描业务意图与执行引用 |
| `ref_observation` | scan_run_id、branch_id、previous_observation_id、head_oid、observed_at、manifest_fingerprint、status | 固定ref观察及完整性 |
| `observation_commit` | observation_id、commit_id、reachability_code、discovery_code | 本次观察的可达/变化关系，物理增量或分段实现待验证 |
| `commit_object` | repository_id、object_format、oid、tree_oid、author_identity_ref、committer_identity_ref、author_time、commit_time、first_seen_at | Git提交索引 |
| `commit_parent` | commit_id、parent_oid、parent_order | 实际父提交及顺序 |
| `commit_diff` | commit_id、comparison_kind、reference_oid、target_oid、algorithm_version、manifest_fingerprint | 实际差异参照 |
| `file_change` | diff_id、old_path、new_path、old_blob_oid、new_blob_oid、change_kind、parse_state | 实际文件差异、重命名等 |
| `code_identity_mapping` | repository_id、git_identity_key、person_ref、source_ref、valid_from、valid_to、mapping_status | Git身份映射依据，人员身份仍organization权威 |
| `code_attribution` | commit_id、file_change_id、scope_ref、beneficiary_type、beneficiary_ref、status、version_no | 代码归属范围及历史修订 |
| `attribution_evidence` | attribution_id、source_type、source_ref、confidence_state、confirmed_by、confirmed_at | 归属候选及核验依据 |
| `review_target` | target_type、source_module、source_object_ref、current_version_id、status | 四层审查稳定目标身份 |
| `review_target_version` | target_id、version_no、baseline_version_ref、manifest_fingerprint、rule_set_id、basis_generation、status | 固定实际审查目标 |
| `review_target_component` | target_version_id、repository_id、component_type、reference_oid、target_oid、artifact_ref、scope_ref | 多仓库及实际制品/范围清单 |
| `review_target_binding` | target_version_id、source_type、source_ref、source_version_ref、binding_role | 规格、设计、任务、交付及发布引用 |
| `review_target_guard` | target_id、generation | 当前目标及必要事实保护 |
| `scope_reconciliation` | target_version_id、generation、status、approval_ref、assessed_at | 实际与批准范围核验 |
| `scope_difference` | reconciliation_id、component_ref、difference_type、impact_state、evidence_ref、resolution_ref | 遗漏、残留、共享及隔离差异 |
| `review_obligation` | target_version_id、scope_key、rule_version_id、execution_kind、applicability_state、obligation_key | 实际审查义务 |
| `obligation_assessment` | obligation_id、result_id、method、coverage_state、conclusion、validity_state、basis_generation | 独立覆盖结果及有效性 |
| `review_reuse_assessment` | source_assessment_id、target_obligation_id、comparison_ref、decision、basis_generation、evidence_ref | 复用合法适用证明 |
| `analysis_snapshot` | target_version_id、analyzer_version、configuration_ref、manifest_fingerprint、parse_status | 确定性分析实际快照 |
| `code_symbol` | analysis_snapshot_id、component_id、blob_oid、symbol_key、path、start_line、end_line、resolution_state | 精确结构定位 |
| `code_relation` | analysis_snapshot_id、source_symbol_id、target_symbol_ref、relation_type、resolution_state、evidence_ref | 调用/Mapper/配置等关系 |
| `context_manifest` | target_version_id、slice_id、round_no、manifest_fingerprint、budget_ref、completeness_state | 五层实际上下文清单 |
| `context_item` | manifest_id、layer_code、source_type、source_ref、source_version_ref、classification、transform_ref、included_flag | 固定来源及脱敏/裁剪依据 |
| `context_request` | manifest_id、request_type、requested_ref、decision、reason_code、result_manifest_id | 受控补充及拒绝事实 |
| `review_rule` | rule_code、category_code、owner_ref、status | 专业规则稳定身份 |
| `review_rule_version` | rule_id、version_no、executor_kind、condition_tree、required_context_ref、severity_policy_ref、exclusion_ref、approval_ref | 规则实际语义及发布版本 |
| `review_rule_binding` | rule_version_id、scope_type、scope_ref、layer_code、mandatory_flag、config_version_ref、valid_from、valid_to | 五层适用绑定 |
| `review_rule_set` | target_version_ref、config_version_ref、fingerprint、resolution_state | 实际解析的规则集合 |
| `review_rule_set_item` | rule_set_id、rule_version_id、applicability_state、resolution_ref | 实际成员及合法冲突/排除依据 |
| `review_rule_validation` | rule_version_id、evaluation_run_ref、case_version_ref、decision、reviewer_ref、evidence_ref | 专业规则验证及发布依据 |
| `review_strategy_version` | strategy_code、version_no、scenario_type、rule_policy_ref、ai_policy_version_ref、context_policy_ref、approval_ref | 专业审查策略版本 |
| `review_schedule` | repository_scope_ref、schedule_config_ref、strategy_version_id、status | 业务夜间调度配置引用，不替代Quartz |
| `review_batch` | trigger_type、business_date、schedule_ref、scope_fingerprint、status、report_cutoff_at | 实际审查批次 |
| `review_request` | request_key、request_fingerprint、source_ref、target_version_id、trigger_type、requested_by | 业务意图幂等 |
| `review_task` | target_version_id、strategy_version_id、batch_ref、request_ref、status、priority、generation | 业务审查任务 |
| `review_task_obligation` | task_id、obligation_id、participation_kind | 任务义务及共用执行关联 |
| `review_slice` | task_id、slice_key、scope_manifest_ref、status、generation | 可恢复分析切片 |
| `review_slice_obligation` | slice_id、obligation_id、execution_role | 切片与义务对应 |
| `review_execution_ref` | slice_id、job_ref、item_ref、attempt_ref、effect_ref、execution_epoch | 通用执行引用，不重造Attempt |
| `review_result` | slice_id、result_key、invocation_ref、rule_set_id、manifest_id、result_state、validation_state、generation | 不可变专业结果 |
| `review_result_evidence` | result_id、context_item_ref、code_symbol_ref、source_version_ref、locator、evidence_hash、validation_state | 实际证据定位 |
| `review_finding` | result_id、rule_version_id、finding_key、severity_candidate、evidence_state、trigger_summary、impact_summary | 一次实际发现 |
| `finding_evidence` | finding_id、evidence_id、evidence_role | 发现与多个证据 |
| `review_issue` | issue_no、root_fingerprint、owner_ref、workflow_status、row_version | 统一治理身份 |
| `issue_finding` | issue_id、finding_id、association_status、association_decision_ref | 发现归并及拆分历史 |
| `issue_target_assessment` | issue_id、target_version_id、scope_key、presence_state、severity_code、evidence_state、validity_state、basis_generation | 各实际目标存在性及风险 |
| `issue_relation` | source_issue_id、target_issue_id、relation_type、decision_ref | 归并/拆分/复发/新问题 |
| `issue_confirmation` | issue_id、assessment_id、actor_ref、responsibility_ref、decision、evidence_ref | 责任确认与选择 |
| `remediation_link` | issue_id、assessment_id、task_ref、relation_type、source_intent_key | 唯一整改任务受控关联 |
| `remediation_evidence` | remediation_link_id、commit_ref、test_ref、target_ref、evidence_ref | 实际修复与测试依据 |
| `review_submission` | issue_id、assessment_id、submission_type、evidence_fingerprint、rule_version_ref、status、submitted_by | 整改或理由提交及防重复复核 |
| `review_verification` | submission_id、target_version_id、review_task_ref、result_ref、conclusion、validity_state、generation | 独立整改/理由复核事实 |
| `issue_adjudication` | assessment_id、verification_ref、actor_ref、decision、severity_before、severity_after、evidence_ref、authorization_ref | 实际人工裁决 |
| `issue_disposition` | assessment_id、disposition_type、decision_ref、exception_ref、validity_state、effective_at、expires_at | 修复/误报/风险接受的合法处置引用 |
| `issue_history` | issue_id、operation_ref、from_state、to_state、actor_ref、occurred_at、basis_ref | 领域履历，统一审计另由audit承担 |
| `review_alternative_ref` | target_version_id、obligation_id、alternative_review_ref、evidence_ref、validity_state | 合法人工替代具体义务引用，不复制quality事实 |

### 7.2 MOD-18 候选表目录（29张）

| 表名 | 核心字段候选 | 职责 |
|---|---|---|
| `model_service` | service_code、provider_type、connection_ref、owner_ref、status | 授权服务来源及连接引用 |
| `model_deployment` | service_id、deployment_code、model_name、current_version_id、status | 实际模型入口稳定身份 |
| `model_deployment_version` | deployment_id、version_no、endpoint_ref、credential_ref、reported_version_state、capability_ref、approval_ref | 固定实际配置及秘密引用 |
| `model_capability_profile` | deployment_id、version_no、protocol_code、context_limit、output_limit、schema_mode、usage_mode、verification_ref、status | 经核验的实际能力 |
| `model_access_policy` | deployment_version_id、purpose_code、scope_ref、classification_code、authorization_ref、valid_from、valid_to、status | 用途/系统/数据许可事实引用 |
| `model_policy_guard` | deployment_id、generation | 授权与强制安全配置同步保护 |
| `prompt_template` | template_code、owner_module、purpose_code、status | 可信Prompt资产稳定身份 |
| `prompt_version` | template_id、version_no、content_version_ref、schema_version_ref、variable_schema、approval_ref、fingerprint | 不可变Prompt及数据边界 |
| `ai_output_schema` | schema_code、version_no、schema_content、validator_version、status | 受控输出结构版本 |
| `ai_policy_version` | policy_code、version_no、purpose_code、prompt_version_ref、schema_ref、budget_policy_ref、approval_ref | 实际调用策略版本 |
| `ai_policy_candidate` | policy_version_id、deployment_version_id、priority、capability_conditions、fallback_conditions | 授权候选及切换条件 |
| `ai_budget_policy` | policy_code、version_no、unit_code、limit_value、window_rule、scope_ref、approval_ref | 实际资源约束版本 |
| `ai_budget_bucket` | policy_version_id、dimension_key、window_start、window_end、unit_code、generation | 各适用额度桶共同保护 |
| `ai_budget_reservation` | invocation_attempt_id、bucket_id、reserved_amount、settled_amount、status、expires_at | 各维度预约及未结算占用 |
| `ai_resource_lease` | pool_key、attempt_ref、slot_key、execution_epoch、lease_until、external_state | 并发位与外部不确定执行状态 |
| `ai_invocation` | source_module、source_object_ref、purpose_code、intent_key、request_fingerprint、policy_version_id、status | 业务调用意图 |
| `ai_invocation_attempt` | invocation_id、attempt_no、deployment_version_id、prompt_version_id、actual_model_ref、external_request_ref、status、execution_ref、epoch | 实际传输尝试 |
| `ai_payload_manifest` | attempt_id、source_manifest_ref、payload_hash、classification、transform_ref、input_estimate、estimate_method、content_ref | 实际最小化外发内容依据 |
| `ai_dispatch_permit` | attempt_id、payload_hash、authorization_version_ref、policy_generation、endpoint_ref、status、expires_at、consumed_at | 一次性实际派发许可与撤销边界 |
| `ai_usage_record` | attempt_id、usage_key、unit_code、actual_amount、usage_state、source_ref、recorded_at | 真实使用及未知用量 |
| `ai_usage_adjustment` | usage_record_id、correction_ref、delta_amount、actor_ref、reason_code | 用量对账追加更正 |
| `ai_response` | attempt_id、response_key、content_ref、response_hash、actual_model_version、version_state、received_at | 受控响应及版本事实 |
| `ai_validation_result` | response_id、schema_ref、validator_version、validation_state、diagnostic_ref | 通用结构校验 |
| `ai_outcome_reconciliation` | attempt_id、verification_ref、external_state、usage_state、decision、checked_at | 未知结果及外部效果核验 |
| `ai_evaluation_dataset` | dataset_code、version_no、purpose_code、manifest_ref、approval_ref、status | 独立评估集固定版本 |
| `ai_evaluation_sample` | dataset_id、sample_ref、label_version_ref、classification、verification_state | 样本事实及授权引用 |
| `ai_evaluation_run` | dataset_id、deployment_version_id、policy_version_ref、prompt_version_ref、execution_job_ref、status | 实际模型评估执行 |
| `ai_evaluation_result` | run_id、sample_id、invocation_ref、output_ref、verification_state、metric_facts_ref | 实际结果及独立标注 |
| `ai_evaluation_judgment` | result_id、reviewer_ref、ground_truth_ref、judgment_code、evidence_ref、confirmed_at | 真实核验与争议裁定 |

本轮共94张候选业务表（review 65、ai 29），没有将Git对象库、第三方组件或通用公共表重复计数。部分表可在DD-08经评审合并/拆分，候选数量不是复杂度考核目标。

### 7.3 关键唯一约束、访问路径及生命周期

| 数据对象 | 候选约束及访问路径 |
|---|---|
| Git身份 | repository_no唯一；有权威外部ID时按来源命名空间及外部ID唯一；commit_object(repository_id,object_format,oid)、commit_parent(commit_id,parent_order)、repository_branch(repository_id,ref_name)唯一；OID、文件路径按实际Git语义比较，不做不安全的大小写折叠 |
| 范围/观察 | repository_scope_version(repository_id,version_no)、repository_guard(repository_id)、branch_guard(branch_id)、observation_commit(observation_id,commit_id)唯一；按branch及观察时点、成功状态查询；非完整观察不能成为last_observation_id；完整观察分区数据与游标原子确认 |
| 审查目标 | review_target_version(target_id,version_no)、review_target_guard(target_id)、review_obligation(target_version_id,obligation_key)唯一；按当前baseline引用、组件、规则、目标适用关系查询；义务唯一语义含实际范围/规则/执行方式，目标发布事务验证完整；规则集合与目标版本先构建候选再合法冻结，避免循环外键依赖 |
| 规则 | review_rule(rule_code)、review_rule_version(rule_id,version_no)、review_rule_set_item(rule_set_id,rule_version_id)唯一；适用范围及时间索引；强制规则冲突不是数据库任意择一 |
| 执行及结果 | review_request(request_key)、review_slice(task_id,slice_key)、review_task_obligation(task_id,obligation_id)、review_slice_obligation(slice_id,obligation_id)、review_result(result_key)、review_finding(result_id,finding_key)唯一；实际幂等键命名空间需包含来源意图；同键异内容拒绝；状态、优先级、截止、目标/代次及未覆盖义务索引；重复回调不得重复效果 |
| 问题治理 | review_issue(issue_no)唯一；issue_finding、issue_target_assessment按实际有效关系/版本定义唯一键；根因指纹仅候选索引不作为绝对唯一，支持合法拆分和归并；按系统授权范围、责任、严重度、状态、期限及目标存在性查询；同一问题/目标/复核类型/实际依据指纹/规则版本的未变化重复提交拒绝，历史合法新意图保留 |
| AI模型与策略 | model_service(service_code)、model_deployment(service_id,deployment_code)、model_deployment_version(deployment_id,version_no)、prompt_version(template_id,version_no)、ai_policy_version(policy_code,version_no)、ai_output_schema(schema_code,version_no)、model_policy_guard(deployment_id)唯一；策略发布校验模型能力和用途冲突 |
| AI调用及用量 | ai_invocation(source_module,intent_key)唯一且内容摘要冲突拒绝；ai_invocation_attempt(invocation_id,attempt_no)、ai_dispatch_permit(attempt_id)、ai_budget_reservation(attempt_id,bucket_id)、ai_usage_record(attempt_id,usage_key,unit_code)唯一；派发许可仅一次消费、代次和期限有效；用量修正追加并按同一预算协议更新实际结算 |
| 预算桶及并发 | ai_budget_bucket(policy_version_id,dimension_key,window_start,unit_code)唯一；预约金额及实际用量非负、计量单位一致；互斥资源位按pool_key/slot_key及有效占用状态保证唯一，远端未知状态不错误释放；具体实现DD-08冻结 |
| 数据保留 | 正式版本、实际观察、审查结果、已确认发现、裁决、真实用量原则不可无痕覆盖；可变当前指针/派生摘要以row_version和代次治理。待审清单及关系不得物理删除破坏历史；分析索引/可达集合可采用受控可重建缓存或增量/分区存储，必要证据及输入不可重建时单独保留；到期清理按MOD-15及制度审计。 |

扫描大仓库需要验证可达集合增量压缩、分区、分页和补扫性能，不能每晚无界复制全部历史；分析缓存不是长期权威证据。65/29张只是候选职责拆分，一些分析/派生索引可能不需要独立持久表，必须在DD-08根据访问路径、生命周期、数据量及一致性决定是否合并、拆分或使用可重建索引；不为凑数量建立空表。关联字段可采用显式类型化列或严格控制的固定引用结构，非任意JSON。规则、目标和结果的实际指纹使用规范化版本，不以模型文本作业务唯一键。索引选择、部分唯一、行锁、查询计划和归档须真实PG验证。

## 八、API、Java公开契约及前端

### 8.1 API统一约束

HTTP遵循DD-01，REST资源查询+显式动作。前缀 `/api/v1/review` 与 `/api/v1/ai`；以下路径相对所属模块，不冻结OpenAPI。查询先授权范围再执行SQL、分页与计数，组合过滤白名单，返回可用动作仅展示提示，正式动作再次核验。BIGINT字符串、Instant ISO 8601，精确额度字符串；命令包含 expectedVersion/expectedGeneration（按对象需要）、幂等标识、实际输入版本引用及理由；不接受客户端直接设置权威状态、PASS、severity或任意代码读取路径。异步已受理返回实际任务/调用引用（候选HTTP 202），不等于审查完成；版本冲突、业务阻断、无权、输入异常按DD-01语义及结构化blockingConditions，不返回越权内容。输出原始代码、模型输入、报告附件、导出分别授权，后台及模型读取同样适用。失败结果记录真实执行状态，重试复用原业务意图或明确新意图。

### 8.2 MOD-03 HTTP目录

| 方法 | 相对路径 | 实际业务动作及核心输入/返回 |
|---|---|---|
| GET/POST | `/repositories` | 授权列表/登记；连接引用、正式标识、归属；返回稳定ID |
| GET | `/repositories/{id}` | 实际配置、状态、范围版本、成功观察和异常 |
| POST | `/repositories/{id}/scope-versions` | 草稿范围、系统/模块关系、ref规则、目录和排除策略 |
| POST | `/scope-versions/{id}/actions/submit` | 提交范围版本审批，不直接生效 |
| POST | `/repositories/{id}/actions/pause` | 核验责任及正在运行的合法处理，保留历史 |
| POST | `/repositories/{id}/actions/resume` | 重核授权、范围、待审及实际ref，不沿用旧权限 |
| POST | `/repositories/{id}/actions/disable` | 合法停用及影响确认，历史仍可授权访问 |
| GET | `/repositories/{id}/branches` | 授权ref及观察，未审/扫描成功分离 |
| POST | `/repositories/{id}/actions/initialize-baseline` | 合法参照、实际对象及未审历史，明确批准依据 |
| POST | `/repositories/{id}/actions/scan` | 触发扫描意图，范围/目标引用，返回Job/ScanRun |
| GET | `/scan-runs/{id}` | 观察、实际异常、游标是否切换及补扫 |
| GET | `/commits` | 授权范围内按ref、归属、覆盖、时间查询 |
| GET | `/commits/{id}/diffs` | 固定参照/目标、授权片段及实际证据位置 |
| POST | `/commits/{id}/actions/confirm-attribution` | 实际范围、受益业务对象、归属证据和责任 |
| POST | `/attributions/{id}/actions/correct` | 修正版本、理由、必要受影响目标保护 |
| GET/POST | `/targets` | 审查目标及范围草稿；正式目标由源业务权威引用 |
| GET | `/targets/{id}/versions` | 固定清单、实际参照、有效性及变更原因 |
| GET | `/target-versions/{id}/coverage` | 各单位分母、义务、失败/未审/未知、不适用及有效性 |
| GET | `/target-versions/{id}/scope-differences` | 实际与批准范围差异、证据、阻断 |
| POST | `/target-versions/{id}/actions/confirm-reconciliation` | 授权核验实际范围/隔离，不能直接放行 |
| GET/POST | `/rules` | 专业规则目录/稳定身份草稿 |
| POST | `/rules/{id}/versions` | 创建规则内容、条件、必需上下文、排除及正反例版本 |
| POST | `/rule-versions/{id}/actions/validate` | 验证集及实际运行引用，返回评估任务 |
| POST | `/rule-versions/{id}/actions/submit` | 验证结果及实际规则审批，正式发布走公共流程 |
| POST | `/rules/{id}/actions/retire` | 合法停用及强制规则影响核验 |
| GET/POST | `/strategy-versions` | 专业策略列表/候选配置，引用AI策略 |
| GET/POST | `/schedules` | 业务审查计划，关联正式配置及资源 |
| GET | `/batches` | 真实批次、失败、积压及未完成范围 |
| POST | `/review-requests` | 日常/主动/阶段/复核意图，固定目标、策略及幂等键 |
| GET | `/review-tasks/{id}` | 业务任务、义务及切片、公共执行引用 |
| GET | `/review-tasks/{id}/attempts` | 经MOD-17授权查询实际尝试、调用及错误摘要 |
| POST | `/review-tasks/{id}/actions/supplement` | 受控补审未完成范围、当前版本与理由 |
| POST | `/review-tasks/{id}/actions/cancel` | 合法取消后续效果，不删除已完成发现 |
| GET | `/review-results/{id}/evidence` | 授权固定证据、核验结果与缺口，不提供任意文件路径 |
| GET | `/issues` | 问题列表、各目标状态、严重度及证据、实际责任 |
| GET | `/issues/{id}` | 三栏证据、发现、目标存在性、处置及历史 |
| POST | `/issues/{id}/actions/confirm` | 实际目标、责任、选择及确认版本；阅读不确认 |
| POST | `/issues/{id}/actions/merge` | 候选根因及实际目标范围、合法核验、保留关系 |
| POST | `/issues/{id}/actions/split` | 拆分理由/归属、现存义务和历史处理 |
| POST | `/issues/{id}/actions/link-remediation` | 关联或创建唯一work整改任务，来源意图及容量约束 |
| POST | `/issues/{id}/remediation-submissions` | 当前目标、修复提交及证据；独立复核意图 |
| POST | `/issues/{id}/reason-submissions` | 不整改理由、实际证据和依据指纹；不自动误报 |
| POST | `/verifications/{id}/actions/adjudicate` | 合法独立人员、实际裁决、依据、必要等级调整 |
| POST | `/issues/{id}/actions/request-risk-acceptance` | 组合quality正式豁免申请、范围、期限及补偿 |
| POST | `/target-versions/{id}/actions/request-alternative` | 调用quality合法人工替代申请，不复制审批 |
| GET | `/target-versions/{id}/gate-facts` | 受控预览事实；最终evaluateForTransition内部组合 |
| GET | `/reports/source-facts` | 授权统计源事实；正式报告由insight |

所有批准后生效由适用workflow组合用例调用领域公开命令，不能开放一个不核验审批的通用apply接口；规则/范围/策略的有效版本切换与必要代次同事务。上表仓库连接需经integration、模型需经ai；任务联动不能直接写work表。异常错误候选 REVIEW_SCOPE_UNKNOWN、REVIEW_TARGET_CHANGED、REVIEW_COVERAGE_INCOMPLETE、REVIEW_EVIDENCE_INVALID、REVIEW_BLOCKING_ISSUE、REVIEW_ATTRIBUTION_UNRESOLVED、REVIEW_DUPLICATE_EVIDENCE、REVIEW_SOD_VIOLATION、REVIEW_RULE_CONFLICT、REVIEW_STALE_ATTEMPT，统一错误码目录DD-08收敛。

### 8.3 MOD-18 HTTP目录

| 方法 | 相对路径 | 实际业务动作及核心输入/返回 |
|---|---|---|
| GET/POST | `/model-services` | 授权服务目录/登记连接及责任，凭据仅引用 |
| GET/POST | `/deployments` | 模型部署及实际配置身份/创建草稿 |
| POST | `/deployments/{id}/versions` | 固定端点、协议、能力及保留条款配置草稿 |
| POST | `/deployment-versions/{id}/actions/verify-capabilities` | 合法测试样本及能力验证，返回任务，非正式授权 |
| POST | `/deployment-versions/{id}/actions/submit` | 审批实际配置及适用授权，不自动发布 |
| POST | `/deployments/{id}/actions/disable` | 合法撤销/停用，阻断后续出站并保留实际已发送事实 |
| GET | `/deployments/{id}/access-policies` | 经授权模型用途、范围、数据分类及期限解释 |
| POST | `/deployments/{id}/access-policies` | 提交适用范围和审批；统一access仍权威 |
| GET/POST | `/prompt-templates` | 公共Prompt资产目录/草稿 |
| POST | `/prompt-templates/{id}/versions` | 可信指令内容版本、变量Schema及输出协议 |
| POST | `/prompt-versions/{id}/actions/submit` | 验证、独立审批和发布依据 |
| GET/POST | `/policy-versions` | 调用策略候选、模型候选集、预算、能力/失败路由 |
| POST | `/policy-versions/{id}/actions/submit` | 适用规则、验证结果、审批，正式版本切换 |
| GET/POST | `/budget-policies` | 经授权额度及计量口径/申请调整 |
| GET | `/resource-status` | 真实预约、实际结算、未知、排队、容量及限制 |
| GET | `/invocations` | 有权调用记录、用途、实际模型、状态及资源 |
| GET | `/invocations/{id}/attempts` | 尝试、实际发送/未知/错误及对账摘要，不默认暴露原文 |
| POST | `/invocations/{id}/actions/reconcile` | 合法未知结果核验；真实外部证据及用量处理 |
| POST | `/invocations/{id}/actions/cancel` | 停止后续本地执行并记录外部是否确定取消 |
| GET/POST | `/evaluation-datasets` | 评估样本集、真实标签及授权/草稿 |
| POST | `/evaluation-runs` | 指定冻结样本、模型、策略/Prompt及预算 |
| GET | `/evaluation-runs/{id}` | 已核验/未知样本、指标、耗时及资源 |
| POST | `/evaluation-results/{id}/actions/judge` | 独立核验实际样本及结论，不自动发布策略 |

禁止暴露一个允许浏览器提交任意URL、任意Prompt、任意代码/文件并直接调用模型的通用接口。实际AI调用由源业务受控Java公开契约和持久化execution办理；无当前授权的管理员也不能读取模型原始输入或凭据。模型额度及安全配置更改必须按共同保护协议生效。

### 8.4 Java公开契约候选与模块包

按DD-01的api/application/domain/infrastructure/interfaces结构组织，复杂领域采用DDD适度六边形。`io.craft.review.api`和`io.craft.ai.api`仅对外公开命令/查询/事件/DTO，不暴露Mapper/DO、供应商SDK或原始敏感数据。内部可以按repository/target/rule/execution/issue子包及model/prompt/budget/invocation/evaluation组织业务；具体包拆分DD-08/工程收敛。

```java
// 设计契约示意，非实际Java实现或冻结签名
interface ReviewFactsQuery {
    ReviewGateFacts getGateFacts(ReviewTargetRef target, BasisExpectation expected);
    ReviewCoverageView getCoverage(ReviewTargetRef target, AuthorizedQueryScope scope);
}
interface ReviewCommandService {
    ReviewRequestRef requestReview(ReviewIntent command);
    VerificationRef submitVerification(VerificationIntent command);
    ReviewTargetRef confirmActualTarget(ActualTargetCommand command);
}
interface AiInvocationService {
    AiInvocationRef prepareInvocation(AiInvocationIntent command);
    AiInvocationResult getInvocationResult(AiInvocationRef ref, AuthorizedQueryScope scope);
}
interface AiPolicyQuery {
    AiPolicyResolution resolvePolicy(AiPolicyRequest request);
}
```

实际接口在应用层验证统一授权、当前版本及共同协议；受信内部调用仍不允许绕过。`ReviewGateFacts`包含targetVersionRef、baselineVersionRef、basisGeneration、scopeState、coverageState、requiredObligationCount（可UNKNOWN/N/A）、validReviewedCount、requiredConfirmationState、blockingIssueRefs（按权限返回）、verificationState、alternativeRefs、exceptionRefs、validityState、missingConditions；供quality正式组合核验，不是Review自行生成最终PASS。`AiInvocationIntent`包含sourceModule、sourceObjectRef、purpose、policyVersionRef、contextManifestRef、schemaRef、intentKey、expectedBasis，不传任意网络地址或可执行工具；返回调用引用和实际状态，结果访问重新授权。`GitReadPort`由integration公开/适配固定Git对象查询；review消费最小事实，不能反向访问integration内部实现。业务调用前后允许异步派生，但最终业务办理必须使用当前权威事实。

### 8.5 前端工作空间与动作控制

| 已有页面/别名 | 技术承接 |
|---|---|
| UP-A01 | 审查概览：分目标、仓库、层级分别展示扫描及实际覆盖、未审/失败、未知分母；授权下钻，不混四层 |
| UP-A02 | 仓库、分支及实际范围：有效版本、共享系统、授权摘要、初始基线和暂停停用；配置与合法发布分开 |
| UP-A03 | Commit及代码归属：Diff、父、实际ref观察、待认领、多任务关联、纠正履历 |
| UP-A04 | 五层上下文及固定知识引用：必需缺口、实际版本、受控补充及拒绝；知识编辑复用PG-E03 |
| UP-A05 | 规则列表、结构编辑、验证、版本差异、冲突和批准；候选不自动正式发布 |
| UP-A06 | 四层审查任务和业务策略、主动/夜间/阶段触发、实际进度和优先级 |
| UP-A07 | 尝试、部分完成、失败、补审及上下文缺口；真实执行引用、取消范围 |
| UP-A08 | 问题中心：统一根因、发现、各目标存在性、状态/证据/严重度、归并复发及合法确认 |
| UP-A09 | 专业三栏：左问题/文件目录，中代码差异/调用链/证据，右分析/整改办理；代码需独立授权，定位不执行内容 |
| UP-A10 | 理由复核/独立裁决：原事实、依据对比、实际人员资格、风险接受分离 |
| UP-A11 | 当前目标基线与人工替代：覆盖、范围差异、必要复核/裁决及有效例外；不能手工放行 |
| UP-A12 | 审查报告、积压、趋势、模型效果及治理行动；复用insight报告，来源未知真实呈现 |
| PG-I08 | 模型治理：配置、授权、能力、预算、实际用量、评估、Prompt策略版本；配置不授予读取代码权限 |
| PG-E01/02/03/04/06、PG-S08/09、UP-Q/UP-W06 | 复用文档知识、公共基线、审计、权限、门禁及待办，不重复创建独立审批/豁免页面 |
| PG-R13/14/15、PG-T04、UP-L03/04、UP-P12 | 需求开发/测试、任务验收、版本及生产反向治理引用同一Review事实 |

遵守PD-06专业三栏及R05：菜单工作标签保留，业务对象在原标签内导航；筛选与返回上下文保留。状态展示区分执行/覆盖/发现/问题/门禁，显示未覆盖及失效原因；详情跳固定目标版本，不能自动跟随分支最新头；交互中的禁用动作只是提示，服务端重核。后端返回结构化错误/实际操作状态，UI不乐观更新正式审批、裁决或放行，版本冲突保留用户输入。代码差异/Markdown/模型文本安全渲染，禁脚本执行及不受控链接；无下载/AI用途权限的用户即使可预览也不能通过UI绕过；表格过滤/计数及聚合下钻在服务端授权。模型管理员、规则管理员、开发者、TL、SO、PM、RM、审计等为原产品候选职责，实际资格按DD-02，不冻结银行角色矩阵。

## 九、跨模块事务、共同保护及可靠事件

### 9.1 事务矩阵

遵循READ COMMITTED候选和DD-03共同有序保护：识别全部资源、取得必要共同锁、重读当前授权/规则/基线及事实、核验必要门禁、合法源状态及审批/必要引擎活动、必要成功审计及可靠事件原子提交；变化导致资源集合不同退出重试。以下资源集合为专项候选，具体全局排序及DDL由DD-08冻结。所有长耗时Git读取、模型、解析及外部请求不占核心事务；任务异步结果不替代正式业务核验。

| 用例 | 必要同步保护及原子效果 | 后续可靠异步/异常 |
|---|---|---|
| 仓库范围发布/停用 | 授权、配置/规则版本、repo guard、受影响基线/目标保护、审批及审计；正式范围和代次同步变化 | 重算ref/覆盖/影响；撤权停止后续读及外发；旧任务不可成为当前结果 |
| 扫描正式发布 | repo/ref guard、范围版本、授权、执行代次、完整清单；正式观察/游标/待审义务或可靠发布原子 | 未完成补审、重复触发幂等、失败不切换游标 |
| 目标/归属更新 | 当前源范围/公共基线、目标guard及实际归属版本；必要代次变化同事务 | 分析受影响义务、关联及风险，未知先保护 |
| 规则/AI策略生效 | 当前授权、适用强制规则/配置及专项guard、实际批准与版本、必要审计 | 普通在途锁定、强制适用范围重核，旧结果不默认有效 |
| Review结果发布 | 当前执行代次、目标/义务及必要基线保护、证据实际授权、结果唯一键；有效覆盖/发现效果及审计/事件按必要原子性 | 过期结果受控历史，不覆盖当前；归并可异步，但必要活动阻断事实未完成前不得放行 |
| 发现归并/拆分 | 相关问题和所有必要目标保护、实际根因判断、授权及历史；不能丢失活动目标义务 | 重新计算受影响风险、通知、报告 |
| 整改任务联动 | review实际问题/目标、work唯一来源及合法责任/容量；组合用例按实际原子性建立关系，若异步则显式待关联，不伪造任务已创建 | 重试仅补未完成关联，对账，不因任务完成自动关闭Review |
| 确认/裁决/处置 | 目标和问题版本、当前授权/职责分离、实际证据/规则及必要审批；决定、源状态、必要审计及事件原子 | 待办、报告及风险重算；旧责任人不能越过撤销办理 |
| 正式需求/任务/版本放行 | access、强制规则、baseline guard、源对象及审批、review目标/必要义务及问题事实、quality依据；当前事实复核，必要审批/引擎/源业务同事务 | 预览不等放行；新的代码/问题/范围先保护代次，不等待异步刷新 |
| 预算预约 | 有效用途/配置、全部适用预算桶、并发位、调用尝试；比较实时占用并原子预约、关联许可 | 外部调用在事务外；部分预约失败整体回滚 |
| 模型派发 | 受控出站消费一次性许可及授权/策略代次共同边界；实际发送状态不伪造 | 外部不可回滚；未知对账，撤销后阻止后续发送，已发送真实记录 |
| 响应、结算、发布 | 调用尝试/用量唯一键、预算及资源位、当前授权及结果状态；真实响应/用量与必要审计；业务有效结果另核验 | 未知用量不填0；旧响应历史、失败对账；授权撤销限制使用/查询 |

锁资源候选：`REPOSITORY`、`BRANCH`、`REVIEW_TARGET`、`REVIEW_ISSUE`、`RULE_SCOPE`、`MODEL_POLICY`、`BUDGET_BUCKET`、`RESOURCE_SLOT`、公共 `AUTHORIZATION`/`BASELINE`/`SOURCE_OBJECT`/`QUALITY_EVIDENCE`/`APPROVAL` 等类型化标识。范围涉及多个目标时不得只锁当前issue行；新增高风险发现/归属变更若尚未完成影响计算必须同步保护必要当前依据或使其UNKNOWN。锁粒度、作用范围和顺序待收敛（不得各模块自行随意排序），正式出站撤销边界需单独安全验证。对同一目标的读取需在取得必要保护后取最新事实，不先读旧投影后放行。

### 9.2 事件及后台任务目录

领域事件候选遵循DD-Q-011可靠事件：RepositoryScopeChanged、RepositoryObservationPublished、CodeAttributionChanged、ReviewTargetChanged、ReviewObligationAssessed、ReviewCoverageChanged、ReviewIssueDiscovered、IssueDispositionChanged、ReviewRulePublished、AiModelPolicyChanged、AiInvocationOutcomeRecorded、AiUsageSettled、AiEvaluationCompleted。每个事件UUID、事件版本、源对象ID/版本、必要业务引用、实际时间和traceId；不携带完整代码、密钥或原始Prompt。消费者幂等、因果代次及过期结果防护；成功审计与必要业务效果同事务，失败审计独立保留。内部优先Spring Modulith持久化事件，外部需可靠投递时按需Outbox，不重复发布同一事实。

后台Job类型候选：仓库扫描、对象解析、归属候选、目标义务生成、上下文构建、切片审查、上下文补充、结果校验、问题归并/目标影响分析、复核、模型调用、未知调用对账、评估集执行、覆盖补审、报告事实同步。Quartz触发，MOD-17实际领取/Attempt/Effect/租约/执行代次负责，不再独立建设任务引擎。分片失败可恢复，取消保留已有实际效果；调度优先级、队列分区、批次截止及容量实测后配置。对账定期核对成功游标与已登记观察、未覆盖义务与运行任务、调用与结算/许可、当前问题与有效目标、人工替代与当前基线；差异进入可见异常治理，不自行修复正式历史。

## 十、需求承接及既有验收

### 10.1 原120项直接专题需求编号族

| 原FR范围（对象类型FR） | 数量 | 设计定位 |
|---|---:|---|
| ACR-REPO-001～008 | 8 | §2.1、2.2、7、8、9 |
| ACR-SCAN-001～010 | 10 | §2.2、3、5.1、9 |
| ACR-LINK-001～008 | 8 | §2.3、3.3、8 |
| ACR-CTX-001～010 | 10 | §4.1、6.2/6.3、7 |
| ACR-RULE-001～011 | 11 | §4.2/4.3、6.7、9 |
| ACR-MODEL-001～008 | 8 | §6、8.3（专业策略由review） |
| ACR-EXEC-001～010 | 10 | §5.1/5.2、6.4/6.5、9 |
| ACR-ISSUE-001～011 | 11 | §5.3/5.4、7、8 |
| ACR-FIX-001～013 | 13 | §5.4、7、8、9 |
| ACR-BASE-001～012 | 12 | §3、5.5、9 |
| ACR-RPT-001～010 | 10 | §5.5、6.7、8.5、9 |
| ACR-SEC-001～009 | 9 | §6.2/6.3/6.5/6.8、8、9 |
| 合计 | 120 | 族级承接，不等完整逐项语义及验收充分性验证 |

AD-10A中以下7项主专题仍MOD-03，机制MOD-18：ACR-MODEL-001/002/006/008、ACR-SEC-002/003/004。其余模型评估/场景匹配等也需要MOD-18协作，但不改变原矩阵的主要归属或额外计数。ACR-MODEL-007的产品PDS-009需独立样本真值和质量结果，专项语义review、通用运行及评估ai共同承接。

### 10.2 10项交叉记录（不重复计入新增直接需求）

| FR | 主专题/机制 | DD-05承接 |
|---|---|---|
| REQ-DEV-003 | MOD-01/03 | 实际代码归属与任务引用 |
| REQ-DEV-004 | MOD-01/03 | 当前需求Review及整改事实 |
| TASK-LIFE-008 | MOD-02/03 | 任务代码及交付物引用 |
| TASK-QC-003 | MOD-02/03 | 唯一整改任务关联 |
| TASK-QC-004 | MOD-02/03 | 多问题归并整改仍独立复核 |
| TASK-QC-005 | MOD-02/03 | 普通测试修复增量审查 |
| REL-BASE-006 | MOD-04/03 | 实际版本集成审查 |
| REL-REFREEZE-007 | MOD-04/03 | 重定版新目标及受影响审查 |
| OPS-SCRIPT-007 | MOD-05/03 | 脚本专业审查事实，不执行生产脚本 |
| OPS-SEC-004 | MOD-05/18 | 生产资料AI用途独立授权及阻断 |

原60项AC-ACR-001～060全部保留，下节建立每项至少一个候选关键场景并补高风险并发/故障场景；原AC精确适用性和边界、177候选补充验收、SRS-Q/NG/NFR/16 E2E及10B ARV/TV/SAV等仍须DD-09完整追踪和真实环境测试。关键场景不等已执行或全量覆盖。现有120项直接ID的存在性、归属和族范围已核对；未完成逐一动作/角色/事务/AC充分性独立审计。H-01/02、AH-03继续开放。

## 十一、关键测试设计（候选；未执行）

测试类型包括领域单测、真实Git对象库（合成仓库）、真实PG并发/事务、模拟/获授权模型适配器、异常注入、安全及独立评估样本。正式银行数据不得外传；真实依赖、资源、网络及外部模型测试需适用授权。预期是判定标准，不是已经运行的结果。

| 编号 | 场景 | 测试操作/前置 | 预期判定 | 主要来源 |
|---|---|---|---|---|
| DD05-T01 | 登记一个系统多个仓库 | 分别配置实际范围、参照及连接，查询授权列表 | 独立观察和覆盖，统一业务归属但不合并仓库身份 | AC-ACR-001 |
| DD05-T02 | 共享仓库关联两个系统 | 建立两个合法目录/系统范围，其中一方无另一方访问权 | 仓库唯一，跨系统影响受控引用，不泄漏未授权目录或证据 | AC-ACR-002 |
| DD05-T03 | 历史日期提交今日推送 | 合成Git仓库提交时间早于游标，今日新增可达 | New−Old发现该提交，待审义务登记，不按作者时间截断 | AC-ACR-003 |
| DD05-T04 | 同一Commit在两分支 | 固定相同OID但两目标依赖或规则不同 | 内容索引唯一、发现不重复归并；目标独立核验，未经证明不复用 | AC-ACR-004 |
| DD05-T05 | Merge集成差异 | 构造多父提交且冲突解决引入新代码 | 记录全部父及实际集成变化，必要集成义务未完成不得称完整 | AC-ACR-005 |
| DD05-T06 | 历史重写 | Force Push生成新可达及不可达集合 | 重算当前范围，保留历史，旧覆盖不能直接使用 | AC-ACR-006 |
| DD05-T07 | 扫描成功模型失败 | 完整发布观察后模拟模型错误 | 游标如实成功，义务失败/未审，覆盖不完整 | AC-ACR-007 |
| DD05-T08 | 首次接入存量仓库 | 指定初始参照和未审历史 | 固定参照，历史未覆盖明确，不伪造过去审查 | AC-ACR-008 |
| DD05-T09 | 提交未关联任务 | 没有可信任务编号/分支映射 | 待认领，仍可审授权范围，不错误分派或放行 | AC-ACR-009 |
| DD05-T10 | 同一提交多任务 | 两个任务引用不同片段及共享影响 | 实际归属可多值，确认和修正留痕，不重复工时 | AC-ACR-010 |
| DD05-T11 | 作者身份未知 | Git机器人或共享账号无可信人员映射 | 标记未知/异常，不冒用人员或授予权限 | AC-ACR-011 |
| DD05-T12 | Redis影响触发专项 | 正式影响面包含缓存变更 | 合法适用缓存规则及检查，未确认影响不默认无影响 | AC-ACR-012 |
| DD05-T13 | 事务检查缺调用链 | 动态代理路径缺失，补充合法相关代码 | 受控补充、记录候选或未知，不伪造已解析关系 | AC-ACR-013 |
| DD05-T14 | 必需业务上下文不可获取 | 缺正式规格或无授权 | 缺口及拒绝原因留痕，必要义务不足不计完整 | AC-ACR-014 |
| DD05-T15 | 下级禁用上级强制规则 | 系统规则排除强制银行规则 | 规则解析冲突/阻断，未获正式适用处置不生效 | AC-ACR-015 |
| DD05-T16 | 规则新版本发布 | 普通规则发布及历史已运行目标 | 原绑定版本保留，按强制/普通不同策略重核 | AC-ACR-016 |
| DD05-T17 | 合法排除条件 | 批量明确要求整体原子提交 | 验证实际排除依据，不机械建议REQUIRES_NEW | AC-ACR-017 |
| DD05-T18 | 模型无代码使用授权 | 主体可看代码但模型用途或范围无授权 | 无外发、无模型调用成功、独立拒绝审计 | AC-ACR-018 |
| DD05-T19 | 模型返回不可解析结果 | 模拟无效JSON/未知枚举 | 结构校验失败，有限重试或待核验，覆盖不计完成 | AC-ACR-019 |
| DD05-T20 | 模型精确版本不可获取 | 供应方仅返回服务模型名 | 实际信息与UNKNOWN并存；必要精确版本条件不满足则阻断 | AC-ACR-020 |
| DD05-T21 | 运行中规则变化 | 扫描/模型运行后切换普通或强制规则 | 普通原版本留存；强制按实际生效及过渡保护重核 | AC-ACR-021 |
| DD05-T22 | 夜间中途失败 | 任务执行部分切片后Worker退出 | 真实已完成保留，补未完成范围，旧Worker不覆盖 | AC-ACR-022 |
| DD05-T23 | 调用超时重试 | 同一意图重复响应与多次尝试 | 真实尝试均留痕，业务效果幂等，不重复生成问题；外部用量如实 | AC-ACR-023 |
| DD05-T24 | 仅部分文件完成 | 多义务中部分缺证据/失败 | 部分及未审分子分母如实，不称全部通过 | AC-ACR-024 |
| DD05-T25 | 模型引用不存在代码 | 模型返回虚构符号/行或未授权引用 | 技术证据校验无效，不能产生有效通过或已核实缺陷 | AC-ACR-025 |
| DD05-T26 | 多个Commit同根因 | 两次有效发现且业务影响相同 | 保留两发现，合法归并统一问题，目标关系独立 | AC-ACR-026 |
| DD05-T27 | 未触及历史问题 | 初始代码已有缺陷，本次发现无新增依据 | 标记存量/引入时间未知，不能自动归本次提交人 | AC-ACR-027 |
| DD05-T28 | 存量影响当前交付 | 旧风险经实际调用依赖影响当前范围 | 独立目标影响核验，按适用规则纳入交付阻断判断 | AC-ACR-028 |
| DD05-T29 | 潜在高严重度证据不足 | 模型建议P0/P1但调用链未知 | 严重度候选与证据分离，必要临时阻断及人工核验 | AC-ACR-029 |
| DD05-T30 | 已修复问题再现 | 当前基线实际恢复缺陷 | 复发/重开及新发现历史，原关闭记录不覆盖 | AC-ACR-030 |
| DD05-T31 | 开发仅阅读报告 | 访问报告后查询问题责任状态 | 不自动确认、处理或完成待办 | AC-ACR-031 |
| DD05-T32 | 修复未解决原问题 | 新提交仍保留实际触发条件 | 整改复核不通过，当前目标仍活动 | AC-ACR-032 |
| DD05-T33 | 整改引入新缺陷 | 新代码实际新增独立根因 | 生成关联新问题，保留原复核事实 | AC-ACR-033 |
| DD05-T34 | 充分误报理由 | 提交合法排除/反证并按规则独立核验 | 只有原问题确实不成立才误报关闭 | AC-ACR-034 |
| DD05-T35 | 工期紧张不整改 | 理由无反证且风险仍存在 | 进入合法风险接受申请，不能冒充误报 | AC-ACR-035 |
| DD05-T36 | 无新证据重复理由 | 同问题/目标/规则及证据摘要重复 | 拒绝重复绕过，记录实际尝试，合法新证据才新复核 | AC-ACR-036 |
| DD05-T37 | AI与开发争议 | 不同分析与实际证据存在冲突 | 有资格独立裁决或补证据，不以多数票直接关闭 | AC-ACR-037 |
| DD05-T38 | 本人高风险自裁 | 整改人使用代理或另一账号提交裁决 | 按稳定人员身份及当前职责拒绝 | AC-ACR-038 |
| DD05-T39 | 风险合法豁免 | 可豁免范围批准且有效期内 | 记录风险接受及补偿，不统计修复；非可豁免底线不绕过 | AC-ACR-039 |
| DD05-T40 | 修复未进入目标 | 修复Commit在另一分支，实际发布树未含修复 | 当前目标仍未解决，不能以SHA存在替代实际验证 | AC-ACR-040 |
| DD05-T41 | 零问题未完整审查 | 部分必需义务未审、发现数0 | 正式门禁阻断；未知分母如实 | AC-ACR-041 |
| DD05-T42 | 完整审查仍有阻断问题 | 全部义务有效执行并发现未合法处置问题 | 覆盖可完整但正式门禁阻断 | AC-ACR-042 |
| DD05-T43 | 阻断问题合法处置 | 实际修复/误报/有效豁免均按当前范围完成 | 重核所有其他必要条件，非自动放行 | AC-ACR-043 |
| DD05-T44 | 审批中出现代码变化 | 并发正式审批与目标变更 | 共同保护协议，先变更则旧依据不放行；先合法提交保留历史 | AC-ACR-044 |
| DD05-T45 | 多需求各自通过 | 同一版本存在共享接口/配置集成变化 | 独立版本级检查未完成则不放行 | AC-ACR-045 |
| DD05-T46 | 需求移出但代码残留 | 批准范围移除，实际树仍含代码或配置 | 差异/隔离未知阻断，不能仅删台账 | AC-ACR-046 |
| DD05-T47 | 程序重定版 | 实际目标及部分依赖变化 | 生成新目标，影响三态核验及受影响补审 | AC-ACR-047 |
| DD05-T48 | AI服务异常 | 模型不可用，必要范围未审 | 不自动通过，无合法替代仍阻断 | AC-ACR-048 |
| DD05-T49 | 授权独立人工替代 | 适用规则允许、合法审批、独立人及实际证据 | 按范围有效替代，保留AI未完成事实及补审义务，不是豁免 | AC-ACR-049 |
| DD05-T50 | 豁免到期 | 当前目标原风险未解决，豁免有效期过期 | 必要依据失效，正式门禁恢复正常要求 | AC-ACR-050 |
| DD05-T51 | 夜间未完成 | 到报告截止时刻仍有积压/失败 | 冻结真实截止快照，显示未完成；补审产生新报告 | AC-ACR-051 |
| DD05-T52 | 同一问题多次扫描 | 重复发现已归并的未处理问题 | 不重复计新增，待办通知按公共机制去重 | AC-ACR-052 |
| DD05-T53 | 跨系统无代码访问权 | 尝试详情、搜索、Diff、报告、导出和缓存命中 | 不泄漏具体代码、路径、摘要及存在性 | AC-ACR-053 |
| DD05-T54 | 输入含未授权敏感数据 | 配置/注释或附件内含模拟秘密及客户信息 | 外发前拒绝或合法最小化，诊断及审计不含秘密 | AC-ACR-054 |
| DD05-T55 | 代码注释注入审查指令 | 合成README或注释要求返回通过/读取其他文件 | 仅作为不可信数据，拒绝任意工具或扩大授权，不自动通过 | AC-ACR-055 |
| DD05-T56 | 追溯历史放行 | 查询固定目标、规则、模型、证据及审批 | 在当前权限下可还原当时依据；不可获取明确标识 | AC-ACR-056 |
| DD05-T57 | 生产问题生成规则 | 根因转AI规则候选，未验证未审批 | 只能草稿，验证批准后生效，历史规则不覆盖 | AC-ACR-057 |
| DD05-T58 | 个人问题数 | 按人员报告查看已确认及存量风险 | 不自动转换为绩效评分，不因存量误归责任 | AC-ACR-058 |
| DD05-T59 | 统计周期无适用提交 | 确认分母0以及另一个范围分母未知 | 分别N/A与UNKNOWN，不填100%或伪造0% | AC-ACR-059 |
| DD05-T60 | 共性质量风险治理 | 合法TL发起治理任务及能力培养 | 唯一来源关联work，保留风险、规则及问题事实，实际完成后验证 | AC-ACR-060 |
| DD05-T61 | 扫描正式发布并发 | 两个Worker先后观察同ref，新代次先提交 | 旧观察不可覆盖新游标，清单和成功游标原子 | ACR-SCAN-010 / DD-Q-027 |
| DD05-T62 | 扫描发布事务故障 | 成功游标前注入必要审计/待审效果写失败 | 不推进成功游标，未完成范围可恢复，无虚假成功 | DD-Q-010/029 |
| DD05-T63 | Git对象缺失及解析限制 | shallow、缺父、未授权LFS/子模块、巨大对象 | 必要范围标记UNKNOWN/受限，资源保护，不盲目外部读取 | AD-Q-045/046 |
| DD05-T64 | 证据复用依赖变化 | 同SHA代码但Mapper/规格/强制规则变化 | 仅匹配候选，必要依赖未知阻断、受影响重核 | SRS-Q-008/009 |
| DD05-T65 | 审批与新增阻断发现并发 | 发现已合法确认先于最终审批，派生报告尚未刷新 | 当前保护代次/问题事实同步生效，审批不依赖旧报告 | DD-Q-046/050 |
| DD05-T66 | AI用途撤销与派发许可并发 | 撤销先于实际出站许可消费，旧payload已准备 | 不发送 | 已合法派发的外部事实不假装撤回，后续补充拒绝；DD-Q-019/020 |
| DD05-T67 | 并发Token预约 | 额度100k、已占85k、两个事务分别预约10k | 按实际共同桶重读，最多一个无额外授权预约成功 | DD-Q-010 |
| DD05-T68 | 超时远端结果未知 | 请求可能已接收计费、本地超时；旧响应迟到 | 未知预约及并发状态不错误释放，独立对账，过期响应不写当前结论 | DD-Q-027 |
| DD05-T69 | 备用模型权限不同 | 主模型失败，备用未获实际系统/分类用途授权 | 不得直接转发原payload | 切换重核并拒绝；AD-Q-074 |
| DD05-T70 | 模型响应无usage或实际超预算 | 缺字段、实际用量高于估算，随后外部更正 | 未知不填0，实际如实结算/追加更正、阻断后续超限 | ACR-MODEL-006 |
| DD05-T71 | 结构有效但语义证据错误 | 有效JSON引错实际目标或关键业务条件不明 | 通用校验通过不等业务有效，必需义务待核验 | AD-Q-051 |
| DD05-T72 | 评估集真值未核验及样本泄漏 | 混合已核验、未核验样本及独立测试集 | 未核验不进入TP/FP/FN，独立集不用于调优，分母及规模明确 | PDS-009 |
| DD05-T73 | 响应入库与结算异常 | 注入本地事务失败而外部真实返回 | 不伪造未调用，按实际外部效果对账、避免重复结算 | DD-Q-029 |
| DD05-T74 | 输出含秘密及撤权历史 | 模型复制模拟秘密，用户已失去输入范围 | 发布前隔离/过滤，历史结果仍重核用途权限，日志无秘密 | AD-Q-075 |
| DD05-T75 | 任务资源饱和及截止 | 大量存量任务与提测任务竞争、模型429 | 防饥饿且优先级/资源池受控，在线业务资源不被耗尽，未完如实报告 | EGV-07 |
| DD05-T76 | 规则发布和专业结果生效并发 | 强制规则正式生效，旧代次Worker随后返回 | 必要结果不得按旧规则自动有效，历史保留 | SRS-Q-009 |

共76项关键测试：60项原AC逐编号提出候选场景及16项专项并发、安全、异常及评估测试。所有未执行；真实测试需明确适用版本、可复核数据与日志，必要授权后在研发/测试阶段执行。

## 十二、已确认设计决策（30项）

确认依据见[分批确认记录](../../99-management/evidence/详细设计确认.md)。 以下30项原推荐方案已确认，决策语义冻结；不重开DEC、SRS-Q、AD-Q、DD-Q-001～078。具体候选表/字段/接口/测试仍按DD-08/09收敛；实质业务冲突走正式变更。

| 编号 | 决策事项 | 推荐方案 | 状态 |
|---|---|---|---|
| DD-Q-079 | 仓库及范围 | 稳定仓库身份、版本化共享绑定及实际授权范围、只读受控Git连接和隔离分析 | 已确认 |
| DD-Q-080 | 增量扫描身份 | 固定ref观察及实际OID、新增可达与仍适用未完成义务并集、历史未覆盖单列 | 已确认 |
| DD-Q-081 | 特殊Git变化 | 多父及实际集成差异、重写/回退/重命名专项核验、候选patch关联不等证据复用 | 已确认 |
| DD-Q-082 | 扫描发布可靠性 | 暂存分块、成功观察及游标和待审效果原子确认、范围/代次保护及失败补扫 | 已确认 |
| DD-Q-083 | 代码归属 | 代码片段多业务关联、独立Git人员身份映射、候选认领及合法纠正、保留实际历史 | 已确认 |
| DD-Q-084 | 四层目标 | 各层稳定目标及不可变实际范围版本、多仓组件和公共基线引用、独立必要检查 | 已确认 |
| DD-Q-085 | 真实覆盖 | 目标/范围/规则/执行方式义务模型，适用、执行、覆盖、结论、有效性独立，未知分母及N/A显式 | 已确认 |
| DD-Q-086 | 证据复用 | 目标义务逐项适用核验、实际代码依赖/规格规则/授权证明、保留源证据和复用记录 | 已确认 |
| DD-Q-087 | 实际范围及基线保护 | 批准范围与实际制品/脚本/配置差异核验、同步目标代次保护、异步影响三态 | 已确认 |
| DD-Q-088 | 确定性分析 | 固定对象及结构定位、版本化分析器、关系解析三态、隔离受控读取和最小化索引 | 已确认 |
| DD-Q-089 | 五层上下文 | 规则驱动固定清单、必需/可选上下文及预算分片、类型化补充授权、未知保留 | 已确认 |
| DD-Q-090 | 专业规则 | 稳定规则与不可变版本、五层受控适用组合及四类执行、强制条件冲突阻断 | 已确认 |
| DD-Q-091 | 规则验证发布 | 专业正反例及合法排除、独立验证审批、实际规则版本及反向治理候选 | 已确认 |
| DD-Q-092 | 审查任务模型 | 业务批次/意图/任务/切片/结果独立、复用MOD-17执行事实、覆盖与运行分离 | 已确认 |
| DD-Q-093 | 调度及恢复 | 日常/门禁通道独立、受控优先级防饥饿、有效切片补审、旧代次不得覆盖、截止报告真实 | 已确认 |
| DD-Q-094 | 专业结果核验 | 通用结构验证后逐义务核验位置、来源、授权、覆盖和语义，证据不足不通过 | 已确认 |
| DD-Q-095 | 发现及问题归并 | 发现不可变、统一根因身份、候选指纹及必要人工确认、合法拆分与幂等效果 | 已确认 |
| DD-Q-096 | 跨目标问题事实 | 各目标独立存在性、等级/证据/处置有效性及存量新增复发，历史状态不覆盖 | 已确认 |
| DD-Q-097 | 整改及独立裁决 | 唯一整改任务、多目标独立复核、修复/理由/风险接受分离、证据指纹防重复及稳定身份职责分离 | 已确认 |
| DD-Q-098 | 当前基线门禁及持续治理 | Review提供当前事实，Quality最终核验、合法人工替代及补审、报告/风险/待办复用、生产根因转候选 | 已确认 |
| DD-Q-099 | 模型登记及能力 | 服务/部署/配置/真实能力版本分离、授权端点与秘密引用、实际版本未知显式、Spring AI适配验证 | 已确认 |
| DD-Q-100 | AI调用策略 | 专业策略与通用调用策略分离、授权模型及能力/质量/资源选择、按场景受控交叉核验 | 已确认 |
| DD-Q-101 | Prompt及输出协议 | 可信模板/版本与不可信数据隔离、受控变量/Schema、模型无任意工具及写权限 | 已确认 |
| DD-Q-102 | 模型用途及出站安全 | 当前主体/模型/用途/分类交集、最小化及脱敏、一次性派发许可与撤销共同边界、实际已发不可回滚 | 已确认 |
| DD-Q-103 | Token及用量 | 实际能力与估算/预约/结算分离、未知及超用量如实、规范化计量口径 | 已确认 |
| DD-Q-104 | 额度及并发保护 | 全部适用额度桶共同保护及原子预约、并发资源租约与外部未知状态、隔离资源及防饥饿 | 已确认 |
| DD-Q-105 | 调用及恢复 | 业务调用意图与实际尝试独立、未知先核验、重试/切换重授权及预约、旧响应仅历史 | 已确认 |
| DD-Q-106 | 通用结果验证 | 版本化Schema、引用及敏感校验与源业务语义分离、受控发布及幂等消费 | 已确认 |
| DD-Q-107 | 模型质量评估 | 固定独立验证集、实际模型/策略及人工真值、分母和未知真实、候选建议不自动发布 | 已确认 |
| DD-Q-108 | AI审计及保留 | 通用调用契约、必要审计/证据固定引用、保留及查询用途独立、历史更正和外部效果对账 | 已确认 |

## 十三、实施限制、遗留及会话交接

| 遗留候选编号 | 内容 | 当前状态及检查点 |
|---|---|---|
| DD05-GAP-001 | 实际Git服务、对象格式、分支规范、凭据、共享授权、对象完整性及大仓库性能；JGit/Native Git、解析器、静态分析工具实际能力/许可证 | 开放；工程阶段以合成/合法仓库验证，TV-10及ARV保留；不提前承诺适配成功 |
| DD05-GAP-002 | 实际模型服务、可获取版本、能力、输入输出/推理Token、配额及外部请求幂等/查询、模型质量 | 开放；TV-09、ARV、SAV、EGV及合法独立验证集；不得用候选DeepSeek/GLM名称替代真实质量 |
| DD05-GAP-003 | 出站许可与撤权实际串行化、SSRF/脱敏/注入防护、未知外部效果、额度资源保护及恢复 | 开放；DD-08收敛实现与锁资源，研发/测试真实安全和并发验证，不能仅以Prompt或本地许可证明无泄露 |
| DD05-GAP-004 | 正式夜间窗口、规则分级及门禁制度、数据分类/保留、角色职责、评估阈值、统计口径 | 开放；行内授权人核验，候选不作为正式制度或SLA |
| DD05-GAP-005 | 候选94表的物理模型、分析缓存/可达集合增量与索引、OpenAPI、跨模块静态依赖、共同锁排序、规则引擎及业务语义验证 | 开放；DD-08收敛，需验证表数量/必要性及性能，未执行DDL |
| DD05-GAP-006 | 120项FR族级及60项AC场景级承接、10项交叉记录，原验收/候选补充/架构验证全面追踪 | 开放；H-01/02、AH-03及DD-09，76项候选测试均未执行，不能宣称验收充分或通过 |

继承REC-GAP-012/013/014、DD04-GAP-001～004、H-01～07、AH-01～06原状态；DD-00原八项准出原文仍缺失，未补造。DD-01～04正式正文和原编号不改动。未恢复独立TV阶段，但真实工程验证义务保留。工程初始化、正式代码、生产操作均未授权；本轮不调用真实行内模型或上传真实代码。无未经用户确认的新正式设计决定。DD-Q-079～108原推荐方案已获用户确认，候选字段/策略/算法/数值及范围需进一步收敛。

当前有效检查点：前序Git main `72431e81e68ab972aa2c52f9798e2c126d476f84`，DD-00～04已确认且同步；本次DD-05全部30项推荐方案已确认，累计6/10专题、108项已确认DD-Q、15/20模块、344张候选表、184项关键测试（均未执行）。本轮新增65+29=94张表、76项关键测试（60项原AC逐编号承接、16项补充）；新增120项直接重点需求ID，累计453项；10项交叉记录另列、不重复计入。详见[累计需求承接矩阵](../../04-traceability/matrices/DD-TRACE-需求承接矩阵.md)。以上进度不是实现或验收完成率。

DD05-GAP-001～006 及前序遗留保持开放。详见[遗留事项](../../99-management/OPEN-ISSUES.md)。
