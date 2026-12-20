#!/usr/bin/env python3
"""生成原型覆盖追踪清单（派生文件，不修改原矩阵）。"""
from pathlib import Path
import csv

ROOT = Path(__file__).resolve().parents[1]
MATRICES = ROOT.parent / "docs/06-product/matrices"
OUT = ROOT / "docs"

def load(name):
    with open(MATRICES / name, encoding="utf-8-sig") as f:
        return list(csv.DictReader(f))

def write(name, fieldnames, rows):
    with open(OUT / name, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames)
        w.writeheader()
        w.writerows(rows)

# 原型页面/入口与规则（按工作空间 + 视图名归类；同一组件可复用）
def map_view(ws, name):
    page = "src/pages/"
    status, note, entry, rule = "已模拟", "合成数据、本地模拟状态；未做正式验收", "", ""
    if ws.startswith("需求管理"):
        page += "RequirementsPage.vue / RequirementDetailPage.vue"
        rule = "需求同源实体、阶段门禁、疑问/规格/变更/任务/测试/交付联动"
        if "列表" in name: entry = "需求管理 / 需求集合（列表/看板/时间线/筛选/保存视图）"
        elif "接收" in name: entry = "需求详情 / 接收阶段（导入、AI 解析预览、查重确认、人工关联）"
        elif "详情" in name or "生命周期" in name: entry = "需求详情 / 摘要、十一阶段导航、阶段工作区、右侧行动与门禁"
        elif "分析" in name or "范围" in name: entry = "需求详情 / 分析阶段"
        elif "规格" in name or "追踪" in name: entry = "需求详情 / 分析阶段 + 双向追溯标签 + 规格说明书"
        elif "疑问" in name: entry = "需求详情 / 分析阶段 / 疑问"
        elif "评审" in name: entry = "需求详情 / 分析/设计阶段 / ApprovalInline"
        elif "立项" in name: entry = "需求详情 / 立项阶段（外部状态、材料草稿、可行性 AI）"
        elif "计划" in name or "WBS" in name or "里程碑" in name: entry = "需求详情 / 计划阶段（AI 任务候选、预演冲突、批准提交）"
        elif "跨系统依赖" in name: entry = "需求详情 / 计划 + 追溯（仅展示与记录，缺少独立依赖台账办理）"; status = "部分模拟"; note = "跨系统依赖仅作为影响说明/显示，未提供独立责任、期限、证据台账办理"
        elif "风险" in name or "阻塞" in name: entry = "需求详情 / 右侧门禁与阻断行动 + 概览/质量中心"
        elif "设计" in name: entry = "需求详情 / 设计阶段（章节编辑、覆盖映射、AI 设计候选、评审）"
        elif "开发" in name or "准出" in name: entry = "需求详情 / 开发阶段（任务、自测、联调、Commit、Review、提测门禁）"
        elif "SIT" in name or "缺陷" in name: entry = "需求详情 / SIT 阶段（实际结果+证据、缺陷确认/修复/复核）"
        elif "UAT" in name: entry = "需求详情 / UAT 阶段（分场景、范围隔离、业务角色）"
        elif "覆盖矩阵" in name: entry = "需求详情 / SIT-UAT 覆盖与双向追溯"
        elif "交付单元" in name: entry = "需求详情 / 投产准备 / 交付单元"
        elif "验证" in name or "交付准备" in name: entry = "需求详情 / 投产验证 / 版本工作区同步"
        elif "关闭" in name: entry = "需求详情 / 关闭阶段（全部单元验证、归档、关闭审批、延后事项）"
        elif "变更" in name: entry = "需求详情 / 变更申请标签（批准后受影响依据失效重核）"
        elif "基线" in name: entry = "需求详情 / 变更、追溯、历史"
        elif "暂停" in name or "终止" in name: entry = "需求详情（未提供暂停/恢复/终止独立动作）"; status = "未逐项实现"; note = "暂停、恢复、终止及任务/容量/版本影响核验未作为独立交互实现"
        elif "投入" in name or "生产追溯" in name: entry = "需求详情 / 历史、任务详情、关联生产记录"; status = "部分模拟"; note = "投入汇总与生产追溯为局部展示，未形成完整台账"
        elif "导入" in name or "迁移" in name: entry = "需求管理 / 导入需求（合成材料 → 解析预览 → 草稿）"; status = "部分模拟"; note = "仅模拟文本材料与 Excel 字段映射预览，不解析真实文件"
        else: entry = "需求详情 / 对应阶段"
    elif ws.startswith("版本管理"):
        page += "VersionsPage.vue / VersionDetailPage.vue / CalendarPage.vue"
        rule = "候选/正式/实际范围区分、三类定版、ITSM 授权指纹、执行与独立验证、重定版"
        if "列表" in name: entry = "版本管理 / 版本列表（筛选、新建候选）"
        elif "详情" in name: entry = "版本详情 / 十节点工作区 + 就绪阻断与门禁"
        elif "范围" in name: entry = "版本详情 / 计划与范围（纳入审批、锁定、残留核验移出）"
        elif "程序" in name: entry = "版本详情 / 程序定版（基线、Review、重定版失效）"
        elif "材料" in name or "Runbook" in name: entry = "版本详情 / 材料定版（脚本变更使复核/授权失效）"
        elif "测试" in name: entry = "版本详情 / 测试定版（SIT/UAT 结果门槛）"
        elif "ITSM" in name: entry = "版本详情 / ITSM 与就绪（授权依据指纹）"
        elif "重定版" in name or "重定" in name: entry = "版本详情 / 重定版节点与审批"
        elif "执行" in name or "异常" in name or "回退" in name: entry = "版本详情 / 投产执行与异常回退补偿重授权"
        elif "验证" in name or "关闭" in name: entry = "版本详情 / 投产验证与关闭（技术/业务/延迟/失败/待验证）"
        elif "考核" in name or "预测" in name: entry = "管理分析 / 版本考核"; page = "src/pages/AnalyticsPage.vue"; status = "部分模拟"; note = "版本考核与预测为统计展示，未实现正式认定引擎"
        elif "日历" in name or "周计划" in name: entry = "投产日历（周/月、调整预览、窗口调整审批）"
        else: entry = "版本详情 / 对应节点"
    elif ws.startswith("团队与资源"):
        page += "TeamPage.vue / PlanningPage.vue / ResourcesPage.vue"
        rule = "任务/人员/容量同源；候选预演不改变正式分配；批准后同步"
        if "成员" in name or "能力档案" in name: entry = "团队成员 / 成员表 + 档案抽屉（能力与评价依据）"
        elif "能力矩阵" in name: entry = "团队成员 / 能力矩阵（同源集合）"
        elif "主备" in name or "培养" in name: entry = "成员档案 / 主备与培养 + 培养成果证据"; status = "部分模拟"; note = "培养目标、措施、期限与成果证据可登记；未实现完整阶段培养流程"
        elif "容量" in name or "负荷" in name: entry = "资源调度 / 周容量表 + 人员×日期热力"
        elif "资源协调" in name or "预演" in name: entry = "资源调度 / 冲突与方案对比审批 + 计划候选预演"
        elif "WBS" in name: entry = "综合研发计划 / 任务列表-看板-甘特 + 需求计划候选"; status = "部分模拟"; note = "WBS 列表/候选/甘特可用；父任务与子任务层级汇总树未完整实现"
        elif "任务列表" in name or "看板" in name: entry = "综合研发计划 / 列表与看板"
        elif "任务详情" in name or "执行" in name or "成果" in name: entry = "任务详情抽屉（投入、成果、验收、依赖、源对象）"
        elif "验收" in name or "质量" in name: entry = "任务详情 / 成果验收（与执行完成分开）"
        elif "变更及交接" in name or "交接" in name: entry = "综合计划 / 资源调整审批与任务换人（未提供完整任务交接单）"; status = "部分模拟"; note = "资源调整审批可换人；任务范围调整/交接单未逐项实现"
        elif "甘特" in name: entry = "综合研发计划 / 甘特时间线"
        elif "依赖" in name or "关键路径" in name: entry = "任务详情 / 前置依赖 + 循环依赖阻止"; status = "部分模拟"; note = "依赖增删与循环依赖检测已实现；关键路径自动计算未实现"
        elif "估算" in name: entry = "AI 任务拆解估算 + 任务详情预计/实际/剩余"; status = "部分模拟"; note = "估算区间候选与剩余展示；无历史工量依据统计"
        elif "投入" in name: entry = "任务详情 / 实际投入登记 + 需求/资源同步"
        elif "风险" in name: entry = "任务详情 / 容量冲突与阻塞提示"
        elif "效能" in name: entry = "管理分析 / 团队效能"; page = "src/pages/AnalyticsPage.vue"; status = "部分模拟"; note = "容量/投入统计可下钻；工量估算偏差未计算"
        else: entry = "团队与资源 / 对应视图"
    elif ws.startswith("质量治理 / 代码审查"):
        page += "CodeReviewPage.vue"
        rule = "四层覆盖独立、Commit 新提交使旧审查失效、独立人工裁决、候选规则待发布"
        if "概览" in name: entry = "代码审查 / 覆盖概览"
        elif "仓库" in name or "资产" in name: entry = "代码审查 / 代码资产"
        elif "Commit" in name or "提交" in name: entry = "代码审查 / 提交追溯 + 需求开发提交"
        elif "上下文" in name or "知识引用" in name: entry = "代码审查 / 问题三栏 AI 建议 + 需求 AI 助手知识提示"; status = "部分模拟"; note = "AI 材料与知识提示为部分呈现，无完整专业审查上下文组装"
        elif "规则" in name: entry = "代码审查 / 专业规则（候选验证/发布/停用）"
        elif "策略" in name or "任务" in name: entry = "代码审查 / 审查任务（四层）"
        elif "尝试" in name or "补审" in name: entry = "代码审查 / 实际执行记录（模拟）"
        elif "问题列表" in name or "归并" in name: entry = "代码审查 / 问题视图（归并/复发为展示级）"
        elif "证据" in name or "整改" in name: entry = "代码审查 / 问题三栏（文件结构/差异证据/办理裁决）"
        elif "理由复核" in name or "裁决" in name: entry = "代码审查 / 独立复核与退回（提交人不可复核）"
        elif "人工替代" in name or "当前基线" in name: entry = "需求开发门禁 + 版本程序定版 + 质量中心"; status = "部分模拟"; note = "当前基线与门禁联动已实现；合法人工替代独立流程未逐项实现"
        elif "报告" in name or "趋势" in name: entry = "代码审查 / 趋势报告"
        else: entry = "代码审查 / 对应子视图"
    elif ws.startswith("生产治理"):
        page += "IncidentsPage.vue / ProblemsPage.vue / MaintenancePage.vue / RetroPage.vue"
        rule = "事件恢复不关闭根因；修复需求关联实际交付版本；脚本复核/授权/执行/回退/验证；复盘行动审核发布"
        if ws.endswith("生产事件") or "事件" in name:
            entry = "生产事件 / 登记、响应、恢复确认、关闭、AI 时间线与假设"
            if "影响" in name: status = "部分模拟"; note = "实际与潜在影响分开展示；资金影响金额未建模"
        elif ws.endswith("生产问题") or "问题" in name or "根因" in name:
            entry = "生产问题 / 根因假设确认、修复需求、关联版本、效果验证、独立复核、关闭"
            if "修复" in name or "效果" in name: note = "要求正式范围与实际交付验证关系；不能任意关联历史版本认定修复"
        elif ws.endswith("生产维护") or "维护" in name or "脚本" in name:
            entry = "生产维护 / 申请、脚本、独立复核、正式授权、执行/失败/回退、独立验证、关闭、AI 方案候选"
        elif "复盘" in name or "行动" in name:
            entry = "复盘与改进 / 缺口、行动候选、审核发布同步、知识提示与效果跟踪"
            if "效果" in name: status = "部分模拟"; note = "效果跟踪为文本记录，未实现长期复发统计"
        else: entry = "生产治理 / 对应入口"
    elif ws.startswith("统计与报告"):
        page += "AnalyticsPage.vue / ReportsPage.vue"
        rule = "事实/推断/建议/缺证分开；指标来源时点/口径；报告快照/审核/更正"
        entry = "管理分析 / 对应主题" if ws.endswith("管理分析") else "管理报告 / 报告工作区"
        if "版本考核" in name: status = "部分模拟"; note = "版本事实/预测/正式认定分开展示，正式认定引擎未实现"
        elif "AI" in name or "提效" in name: status = "部分模拟"; note = "AI 使用/采纳/驳回/过期与人工编辑标记可统计；任务耗时/成果质量测量未完整实现，缺证不按 0"
        elif "生产" in name or "稳定性" in name: status = "部分模拟"; note = "事件/问题/维护下钻可用；响应/恢复时长与复发自动统计未完整实现"
        elif "质量" in name: status = "部分模拟"; note = "门禁/Review/缺陷可下钻；重复问题自动识别与趋势统计有限"
        elif "团队" in name or "效能" in name: status = "部分模拟"; note = "容量与投入可统计；估算偏差未计算"
        elif "报告" in name: note = "草稿→提交审核→发布→归档→授权更正保留历史"
    elif ws.startswith("系统设置"):
        page += "SettingsPage.vue + src/components/settings/*.vue"
        rule = "配置生命周期 草稿→校验→审核发布→变更/停用；版本与历史保留；真实外部系统仅模拟"
        setting_entry = {
            "组织与系统": "系统设置 / 组织与系统",
            "权限管理": "系统设置 / 权限管理",
            "流程与审批": "系统设置 / 流程与审批",
            "质量规则": "系统设置 / 质量规则",
            "基础配置": "系统设置 / 基础配置",
            "AI与知识配置": "系统设置 / AI 与知识配置",
            "文档与数据": "系统设置 / 文档与数据",
            "统计与通知配置": "系统设置 / 统计与通知配置",
            "外部集成": "系统设置 / 外部集成",
            "审计与运行管理": "系统设置 / 审计与运行管理",
        }
        tail = ws.split("/")[-1].strip()
        entry = setting_entry.get(tail, f"系统设置 / {tail}") + f" / {name}"
        if "组织" in name and "组织与系统" in ws: status = "部分模拟"; note = "组织树可查看、配置项可新增/校验/停用；树节点完整编辑与关系维护有限"
        elif "人员" in name or "账号" in name: status = "部分模拟"; note = "人员与模拟角色/预演可用；账号、任职与交接完整台账未逐项实现"
        elif "任职" in name or "交接" in name: status = "部分模拟"; note = "组织归属可查；完整任职与交接流程未逐项实现"
        elif "代理" in name: status = "部分模拟"; note = "临时授权创建/审批/撤销已模拟；审批代理未独立实现"
        elif "流程模板" in name or "画布" in name: status = "部分模拟"; note = "流程模板画布为只读节点展示+角色预演/校验/迁移；拖拽式编排未实现"
        elif "流程实例" in name: entry += "（源审批实例列表）"
        elif "人员" in name and "审计" in name: status = "部分模拟"
        elif "平台运行" in name: status = "部分模拟"; note = "后台任务与运行项可查看/重试；平台拓扑与真实运行指标未实现"
        elif "升级" in name or "离线交付" in name: status = "部分模拟"; note = "升级预检与提交授权环境验证为模拟；真实离线交付未实现"
        elif "文档" in name or "Excel" in name or "导入" in name or "迁移" in name or "导出" in name: note = "文件导入/导出/迁移为合成示例与模拟批次；不处理真实文件"
        elif "外部" in name or "集成" in name: note = "连接测试/重试/对账仅本地模拟，同步成功不等于外部授权"
        elif "组织" in name or "团队" in name or "应用系统" in name or "模块" in name or "环境" in name: note = "配置项支持新增草稿/校验/发布/停用与关系历史"
    elif ws.startswith("概览"):
        page += "OverviewPage.vue / SiteHeader.vue / CollaborationPage.vue"
        rule = "空间模板、来源与下钻、统一待办/审批/消息/AI、消息已读不等于办结"
        if "工作台模板" in name: entry = "概览 / 个人·团队·系统负责人·多系统工作台模板"
        elif "风险中心" in name: entry = "概览 / 当前行动、管理关注（源对象办理）"
        elif "统一待办" in name: entry = "全局待办抽屉 + /collaboration/todos"
        elif "消息" in name: entry = "通知抽屉 + /collaboration/notifications"
        elif "偏好" in name: entry = "概览 / 模板切换 + 主题/侧栏偏好（工作台组件自定义未完整实现）"; status = "部分模拟"; note = "支持主题、侧栏折叠与模板切换；组件级个人偏好配置未实现"
        else: entry = "概览 / 工作台"
    elif ws.startswith("质量治理"):
        page += "QualityPage.vue"
        rule = "门禁当前依据/证据/结论独立，必要阻断不可豁免，基线/规则变化重核"
        entry = "质量中心 / 统一列表、详情、重新核验、风险接受、源对象定位"
        if "风险" in name or "豁免" in name: entry = "质量中心 / 风险接受申请（范围、理由、补偿、期限、授权）"
        elif "失效" in name: entry = "质量中心 / 异常失效标签 + 重新核验"
        elif "CheckList" in name or "检查" in name: entry = "质量中心 + 源业务阶段检查 / 系统设置质量规则"
        else: entry = "质量中心 / 对应检查与门禁"
    else:
        page += "OverviewPage.vue"
        entry = "原型对应工作空间"
        status = "部分模拟"
        note = "未建立专门组件映射，按通用工作台/数据层承接"
    return page, entry, rule, status, note

# 1) 138 views
views = load("PD-生命周期-138项原业务视图承接.csv")
view_rows = []
view_map = {}
for r in views:
    page, entry, rule, status, note = map_view(r["候选工作空间"], r["原视图"])
    view_map[r["原视图ID"]] = (status, page, entry)
    view_rows.append({
        "原视图ID": r["原视图ID"], "原菜单ID": r["原菜单ID"], "原视图": r["原视图"],
        "候选工作空间": r["候选工作空间"], "原型页面/组件": page, "操作入口": entry,
        "模拟业务规则": rule, "实际结果": "合成数据交互可演示（非正式验收）" if status != "未逐项实现" else "未提供独立动作",
        "验证状态": status, "说明": note,
    })
write("view-coverage-138.csv", list(view_rows[0].keys()), view_rows)

# 2) 508 actions
actions = load("PD-生命周期-508项原动作定位.csv")
action_rows = []
for r in actions:
    vid = r["原视图ID"]
    if vid in view_map:
        status, page, entry = view_map[vid]
    else:
        page, entry, rule, status, note = map_view(r["候选工作空间"], r["候选业务位置"])
    action = r["原动作"]
    note = ""
    if status == "已模拟":
        verify = "归类覆盖（通用办理组件），未逐项自动化"
    elif status == "部分模拟":
        verify = "部分覆盖，未逐项自动化"
    elif status == "未逐项实现":
        verify = "未逐项实现"
    else:
        verify = "归类覆盖，待核验"
    if any(k in action for k in ["暂停", "恢复", "终止"]) and r["候选工作空间"].startswith("需求管理"):
        status, verify, note = "未逐项实现", "未逐项实现", "需求暂停/恢复/终止未作为独立交互实现"
    if "跨系统" in action or "跨系统" in r["候选业务位置"]:
        status, verify, note = "部分模拟", "部分覆盖（影响说明/展示级）", "跨系统依赖无独立责任/期限/证据台账办理"
    if "父子" in action or "父任务" in action:
        status, verify, note = "部分模拟", "部分覆盖", "父/子任务汇总树未完整实现"
    action_rows.append({
        "原动作ID": r["原动作ID"], "原视图ID": vid, "原操作ID": r["原操作ID"], "原动作": action,
        "候选工作空间": r["候选工作空间"], "候选业务位置": r["候选业务位置"],
        "原型页面/组件": page, "原型入口": entry, "模拟业务规则": "按源对象当前依据、角色权限与模拟门禁条件校验，结果与历史可追溯",
        "实际结果": "可执行模拟动作并产生状态/历史变化" if status == "已模拟" else ("部分可执行或仅展示/模拟" if status == "部分模拟" else "未提供独立交互"),
        "验证状态": verify, "说明": note,
    })
write("action-coverage-508.csv", list(action_rows[0].keys()), action_rows)

# 3) 829 requirements
reqs = load("PD-生命周期-829项需求产品承接.csv")
temp_status = {
    "临时:FR-01": ("已模拟", "系统设置/AI与知识配置 + 各阶段 AI 入口"),
    "临时:FR-02": ("已模拟", "全局 AI 记录中心 + AiWorkbench 材料/缺证"),
    "临时:FR-03": ("已模拟", "AiWorkbench 输入版本过期禁止采纳 + 源变更失效"),
    "临时:FR-04": ("已模拟", "AI 运行/模拟失败/模拟取消（同步模拟，无真实队列）"),
    "临时:FR-05": ("已模拟", "AiWorkbench 编辑候选/差异/部分采纳/驳回"),
    "临时:FR-06": ("已模拟", "AiWorkbench 来源/事实/假设/缺证"),
    "临时:FR-07": ("已模拟", "全局 AI 抽屉 + /collaboration/ai + 源对象 AI 助手"),
    "临时:FR-08": ("部分模拟", "质量中心门禁重核 + 代码审查 AI 复核建议；无独立主动扫描"),
    "临时:FR-09": ("部分模拟", "AI 与知识配置验证集/场景测试样例（小样本模拟）"),
    "临时:FR-10": ("部分模拟", "导入需求解析预览（不解析真实文件）"),
    "临时:FR-11": ("部分模拟", "分析沟通纪要 AI 摘要 + 疑问流程"),
    "临时:FR-12": ("已模拟", "AI 规格差异候选 + 疑问闭环 + 变更申请"),
    "临时:FR-13": ("部分模拟", "结构化规格/SRS 模拟文档/版本历史与双向追溯；无完整文档编辑对账"),
    "临时:FR-14": ("部分模拟", "立项 AI 可行性/方案对比/估算候选 + 可编辑立项材料"),
    "临时:FR-15": ("部分模拟", "立项材料草稿/AI 材料候选；自动草拟范围有限"),
    "临时:FR-16": ("已模拟", "计划阶段 AI 任务候选 → 预演 → 调整 → 批准提交"),
    "临时:FR-17": ("部分模拟", "AI 任务估算区间 + 预计/实际/剩余；无历史依据统计分析"),
    "临时:FR-18": ("部分模拟", "团队成员 AI 培养建议 + 培养成果证据登记"),
    "临时:FR-19": ("已模拟", "设计章节编辑 + AI 设计草稿候选 + 评审"),
    "临时:FR-20": ("已模拟", "设计覆盖与一致性检查（按章节规格映射）"),
    "临时:FR-21": ("部分模拟", "AI 实施上下文草稿进入开发 + 任务/规格关联"),
    "临时:FR-22": ("已模拟", "SIT/UAT AI 测试用例候选 → 纳入 → 显式实际结果与证据"),
    "临时:FR-23": ("部分模拟", "AI 回归范围与用例候选；测试依据变化失效重核"),
    "临时:FR-24": ("部分模拟", "UAT 分场景/分范围、AI 验收场景候选；AI 缺口分析有限"),
    "临时:FR-25": ("已模拟", "版本 AI 就绪分析 + 阻断对象定位"),
    "临时:FR-26": ("部分模拟", "材料变更失效/复核/授权联动 + 就绪分析；无 AI 材料差异专用比对"),
    "临时:FR-27": ("已模拟", "事件 AI 时间线与假设候选、关联问题、采纳为待验证假设"),
    "临时:FR-28": ("部分模拟", "已发布工程知识在需求 AI 面板提示；未实现各阶段主动匹配引擎"),
    "临时:FR-29": ("部分模拟", "管理分析/AI 提效（任务/采纳/驳回/过期、人工编辑标记）；任务耗时/质量评估缺测仍标缺证"),
    "临时:NFR-01": ("未执行", "未做正式可用性与效率测量"),
    "临时:NFR-02": ("部分模拟", "验证集/场景测试样例与管理分析 AI 提效；无完整全阶段评估体系"),
    "临时:FR-30": ("部分模拟", "AI 实施上下文与代码候选（仅草稿建议）+ Review 建议；无完整编码助手"),
    "临时:FR-31": ("部分模拟", "技术/业务独立验证状态、实际范围、验证缺口 AI 分析；AI 差异识别有限"),
    "临时:FR-32": ("部分模拟", "关闭 AI 总结候选 + 知识/改进候选 + 复盘发布；自动知识提取有限"),
    "临时:FR-33": ("部分模拟", "维护 AI 方案/回退/验证候选进入 aiDraft；不自动改写正式脚本"),
}
req_rows = []
for r in reqs:
    rid = r["需求ID或临时键"]
    name = r["需求名称"]
    if rid in temp_status:
        status, entry = temp_status[rid]
        page = "见对应页面/组件（" + (entry.split(" / ")[0] if " / " in entry else entry) + "）"
        note = "AI/新增需求临时追踪键；按相关页面能力承接"
    elif rid.startswith("SRS-NFR-UX"):
        status, page, entry, note = "非交互/待核验", "全产品", "全产品交互与可访问性", "可用性/效率/可访问性正式测量未执行"
    elif rid.startswith(("NFR:", "SRS-NFR")):
        status, page, entry, note = "部分模拟", "全产品（非功能约束）", "各页面模拟状态/权限/模拟标识", "非功能约束未正式验证"
    else:
        vids = [x.strip() for x in (r["原视图追踪ID"] or "").replace("；", ";").split(";") if x.strip()]
        mapped = [view_map[v] for v in vids if v in view_map]
        if mapped:
            order = {"未逐项实现": 3, "部分模拟": 2, "已模拟": 1, "非交互/待核验": 0}
            worst = max(mapped, key=lambda m: order.get(m[0], 0))
            status, page, entry = worst
            note = "按原视图追踪ID归类承接；同组件复用"
            if len({m[1] for m in mapped}) > 1:
                page = " / ".join(sorted({m[1] for m in mapped}))
        else:
            st, pg, et, _rule, nt = map_view(r["候选主工作空间或位置"].split(" / ")[0] + (" / " + r["候选主工作空间或位置"].split(" / ")[1] if " / " in r["候选主工作空间或位置"] else ""), name)
            status, page, entry, note = st, pg, r["候选主工作空间或位置"], "按候选工作空间归类承接；未逐项语义核对"
    req_rows.append({
        "需求ID或临时键": rid, "需求名称": name, "需求领域": r["需求领域"], "处置": r["处置"],
        "原视图追踪ID": r["原视图追踪ID"], "候选主工作空间或位置": r["候选主工作空间或位置"],
        "原型页面/组件": page, "映射业务入口": entry, "实现状态": status, "说明": note,
    })
write("requirement-coverage-829.csv", list(req_rows[0].keys()), req_rows)

# 4) 35 temp keys
temp_rows = []
for r in reqs:
    if r["需求ID或临时键"].startswith("临时:"):
        status, entry = temp_status.get(r["需求ID或临时键"], ("部分模拟", "见对应业务位置"))
        temp_rows.append({
            "临时键": r["需求ID或临时键"], "需求名称": r["需求名称"], "原型承接位置": entry,
            "实现状态": status,
            "说明": "已模拟" if status == "已模拟" else ("部分覆盖/未完整实现" if status == "部分模拟" else "未执行或未逐项实现"),
            "原候选位置": r["候选主工作空间或位置"],
        })
write("temp-keys-35.csv", list(temp_rows[0].keys()), temp_rows)

from collections import Counter
print("views", len(view_rows), Counter(x["验证状态"] for x in view_rows))
print("actions", len(action_rows), Counter(x["验证状态"] for x in action_rows).most_common(6))
print("requirements", len(req_rows), Counter(x["实现状态"] for x in req_rows))
print("temp", len(temp_rows), Counter(x["实现状态"] for x in temp_rows))
