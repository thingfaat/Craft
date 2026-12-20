import { defineStore } from 'pinia'
import { createSeedState } from '@/data/seed'
import type {
  AiOutput,
  AiTask,
  AiType,
  AnalysisData,
  ApprovalItem,
  DevData,
  Gate,
  HistoryEntry,
  Maintenance,
  MockState,
  Question,
  ReportItem,
  Requirement,
  RoleKey,
  SettingItem,
  SpecItem,
  StageKey,
  Task,
  TestCase,
  User,
  Version,
} from '@/data/types'
import { STAGES } from '@/data/types'

const STORAGE_KEY = 'craft-ui-prototype-v1'

export interface Res {
  ok: boolean
  message: string
}

const ok = (message: string): Res => ({ ok: true, message })
const fail = (message: string): Res => ({ ok: false, message })

function now(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

function today(): string {
  return now().slice(0, 10)
}

function loadState(): MockState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as MockState
      if (parsed.schema === 2 && Array.isArray(parsed.requirements)) return parsed
    }
  } catch {
    // ignore invalid persisted state
  }
  return createSeedState()
}

const ROLE_ACTIONS: Record<RoleKey, string[]> = {
  BA: ['req.import', 'req.edit', 'req.submit', 'question.confirm', 'question.ask', 'ai.run', 'ai.adopt', 'task.update', 'design.edit', 'prep.complete'],
  PM: ['req.review', 'question.confirm', 'question.ask', 'ai.run', 'ai.adopt', 'plan.approve', 'design.review', 'program.approve', 'resource.approve', 'review.review', 'review.verify', 'production.rootcause', 'task.update', 'retro.review'],
  DEV: ['dev.work', 'dev.commit', 'dev.fix', 'dev.submit', 'task.log', 'ai.run', 'ai.adopt', 'review.appeal'],
  QA: ['test.manage', 'test.execute', 'sit.approve', 'uat.scenario', 'quality.recheck', 'quality.waive', 'review.verify', 'ai.run', 'ai.adopt', 'material.review', 'test.approve', 'task.log'],
  RM: ['version.manage', 'version.scope', 'version.material', 'version.itsm', 'version.verify', 'version.close', 'version.reversion', 'maintenance.authorize', 'quality.waive', 'ai.run', 'ai.adopt', 'prep.complete', 'task.update', 'material.review', 'review.verify', 'production.rootcause'],
  OPS: ['incident.manage', 'maintenance.apply', 'maintenance.edit', 'maintenance.execute', 'version.execute', 'ai.run', 'ai.adopt', 'playbook.confirm'],
  BUSINESS: ['question.answer', 'uat.confirm', 'ai.run'],
  ADMIN: ['settings.manage', 'permission.manage', 'quality.rule.publish', 'retro.publish', 'audit.view'],
}

const AI_ROLES: RoleKey[] = ['BA', 'PM', 'DEV', 'QA', 'RM', 'OPS']

export const useCraftStore = defineStore('craft', {
  state: (): MockState => loadState(),
  getters: {
    currentUser(state): User {
      return state.users.find((u) => u.id === state.actorId) ?? state.users[0]
    },
    role(): RoleKey {
      return this.currentUser.role
    },
    systemName(): (id: string) => string {
      return (id: string) => this.systems.find((s) => s.id === id)?.name ?? id
    },
    userName(): (id: string) => string {
      return (id: string) => this.users.find((u) => u.id === id)?.name ?? id
    },
    stageLabel(): (key: StageKey) => string {
      return (key: StageKey) => STAGES.find((s) => s.key === key)?.label ?? key
    },
    capacity(): (userId: string, week?: string) => { standard: number; unavailable: number; reserve: number; allocated: number; remaining: number; conflict: number } {
      return (userId: string, week = '2026-12-21') => {
        const user = this.users.find((u) => u.id === userId)
        const standard = user?.standardHours ?? 40
        const unavailable = user?.unavailableHours ?? 0
        const reserve = user?.opsReserveHours ?? 0
        const allocated = this.tasks.filter((t) => t.ownerId === userId && t.week === week && t.status !== '已完成').reduce((sum, t) => sum + t.estimateH, 0)
        const available = standard - unavailable - reserve
        return { standard, unavailable, reserve, allocated, remaining: available - allocated, conflict: Math.max(0, allocated - available) }
      }
    },
    versionBaseline(): (v: Version) => string {
      return (v: Version) => {
        const reqs = v.formalReqIds.map((id) => this.requirements.find((r) => r.id === id)).filter(Boolean) as Requirement[]
        if (!reqs.length) return '未形成'
        const parts = reqs.map((r) => {
          const last = r.dev?.commits[r.dev.commits.length - 1]?.id ?? '无提交'
          return `${r.id}:${last}`
        })
        return `B-${parts.join('+')}`
      }
    },
    versionAuthFingerprint(): (v: Version) => string {
      return (v: Version) => `${this.versionBaseline(v)}|M:${v.materialVersion}|T:${v.testApproved ? (v.testReportVersion ?? 'approved') : 'pending'}`
    },
    versionReady(): (v: Version) => boolean {
      return (v: Version) => {
        const baseline = this.versionBaseline(v)
        return Boolean(
          v.scopeLocked &&
            v.programApproved &&
            v.programApprovedBaseline === baseline &&
            v.materialApproved &&
            v.materialApprovedVersion === v.materialVersion &&
            v.materialReviewed &&
            v.testApproved &&
            v.itsm.status === '已授权' &&
            v.itsm.authBaseline === this.versionAuthFingerprint(v) &&
            baseline !== '未形成',
        )
      }
    },
    versionBlockers(): (v: Version) => string[] {
      return (v: Version) => {
        const out: string[] = []
        if (!v.scopeLocked) out.push('正式范围未批准锁定')
        if (!v.programApproved) out.push('程序未定版')
        else if (v.programApprovedBaseline !== this.versionBaseline(v)) out.push('程序定版后基线已变化，需重定版')
        if (!v.materialReviewed) out.push('材料脚本变更后缺少独立复核')
        if (!v.materialApproved || v.materialApprovedVersion !== v.materialVersion) out.push('材料未定版或版本已变化')
        if (!v.testApproved) out.push('测试未定版')
        if (v.itsm.status !== '已授权') out.push('ITSM 未正式授权')
        else if (v.itsm.authBaseline !== this.versionAuthFingerprint(v)) out.push('ITSM 授权后基线/材料/测试依据变化，需重新核验')
        return out
      }
    },
    requirementGates(): (reqId: string) => Gate[] {
      return (reqId: string) => this.gates.filter((g) => g.objectType === 'requirement' && g.objectId === reqId)
    },
  },
  actions: {
    can(action: string): boolean {
      return ROLE_ACTIONS[this.role].includes(action)
    },
    canAs(userId: string, action: string): boolean {
      const u = this.users.find((x) => x.id === userId)
      return u ? ROLE_ACTIONS[u.role].includes(action) : false
    },
    log(action: string, detail: string) {
      this.auditLog.unshift({ at: now(), actor: this.currentUser.name, action, detail })
      if (this.auditLog.length > 200) this.auditLog.pop()
    },
    deny(action: string): Res {
      const msg = `当前模拟角色「${this.currentUser.name} · ${this.currentUser.roleLabel}」无权执行「${action}」`
      this.log('权限拒绝', `${msg}`)
      return fail(msg)
    },
    pushHistory(target: { history: HistoryEntry[] }, action: string, detail: string) {
      target.history.unshift({ at: now(), actor: this.currentUser.name, action, detail })
    },
    notify(title: string, body: string, tone: 'info' | 'warning' | 'success' = 'info', objectType?: string, objectId?: string) {
      this.notifications.unshift({ id: `N-${Date.now()}`, title, body, tone, objectType, objectId, at: now(), read: false })
    },
    touch(req: Requirement, action: string, detail: string) {
      req.rev += 1
      this.pushHistory(req, action, detail)
      this.log(action, `${req.id}：${detail}`)
    },
    setActor(id: string) {
      const user = this.users.find((u) => u.id === id)
      if (user) {
        this.actorId = id
        this.log('切换模拟角色', `${user.name} · ${user.roleLabel}`)
      }
    },
    setSpace(space: MockState['space'], systemFocus?: string) {
      this.space = space
      if (systemFocus) this.systemFocus = systemFocus
    },
    resetDemo() {
      const fresh = createSeedState()
      localStorage.removeItem(STORAGE_KEY)
      this.$patch((state) => {
        Object.assign(state, fresh)
      })
      this.log('重置示例数据', '恢复全部模拟对象到初始状态')
    },

    // ---------- gates ----------
    evaluateGate(g: Gate): { status: Gate['status']; evidence: string; reason: string; basis: string } {
      const req = this.requirements.find((r) => r.id === g.objectId)
      const version = this.versions.find((v) => v.id === g.objectId)
      let status: Gate['status'] = '待检查'
      let evidence = g.evidence
      let reason = ''
      let basis = g.basis
      if (g.compute === 'req-analysis' && req?.analysis) {
        const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
        const unconfirmed = req.analysis.questions.filter((q) => q.status !== 'confirmed')
        basis = `${req.id} rev${req.rev}`
        evidence = blocking.length
          ? `阻断疑问未确认：${blocking.map((q) => q.id).join('、')}`
          : unconfirmed.length
            ? `非阻断疑问待确认：${unconfirmed.map((q) => q.id).join('、')}`
            : '全部疑问已确认'
        if (blocking.length) {
          status = '阻断'
          reason = '存在未确认的阻断疑问'
        } else if (req.analysis.reviewStatus === 'approved') {
          status = '通过'
        } else if (req.analysis.reviewStatus === 'submitted') {
          status = '待复核'
          reason = '分析评审待研发负责人批准'
        } else {
          status = '待检查'
          reason = '分析评审未提交'
        }
      } else if (g.compute === 'req-dev' && req?.dev) {
        const open = req.dev.issues.filter((i) => i.status === 'open')
        const fixed = req.dev.issues.filter((i) => i.status === 'fixed')
        basis = req.dev.commits.length ? `Commit ${req.dev.commits[req.dev.commits.length - 1].id}` : '无提交'
        evidence = open.length
          ? `未整改 Review 问题：${open.map((i) => `${i.id}（${i.severity}）`).join('、')}`
          : fixed.length
            ? `整改待独立复核：${fixed.map((i) => i.id).join('、')}`
            : `自测${req.dev.selfTestDone ? '完成' : '未完成'}；联调${req.dev.integrationTested ? '完成' : '未完成'}；无未关闭问题`
        if (open.length) {
          status = '阻断'
          reason = '当前审查存在未整改的阻断问题'
        } else if (fixed.length) {
          status = '待复核'
          reason = '整改证据待独立复核'
        } else if (req.dev.selfTestDone && req.dev.integrationTested && req.dev.submitStatus === 'passed') {
          status = '通过'
        } else if (req.dev.selfTestDone && req.dev.integrationTested) {
          status = '待检查'
          reason = '条件已满足，可提交提测'
        } else {
          status = '待检查'
          reason = '自测或联调未完成'
        }
      } else if (g.compute === 'req-sit' && req?.sit) {
        const pending = req.sit.cases.filter((c) => c.status !== 'passed')
        const openDefects = req.sit.defects.filter((d) => d.status !== 'verified')
        basis = req.sit.reportVersion ?? '无报告版本'
        evidence = req.sit.passed
          ? `${req.sit.cases.length} 条用例通过，缺陷已验证`
          : `待执行/未通过用例 ${pending.length} 条；未关闭缺陷 ${openDefects.length} 条`
        if (req.sit.passed) status = '通过'
        else if (openDefects.length) {
          status = '阻断'
          reason = '存在未关闭缺陷'
        } else status = '待检查'
      } else if (g.compute === 'req-uat' && req?.uat) {
        const scoped = req.uat.scenarios.slice(0, 1)
        basis = req.prep?.units[0]?.id ?? '默认交付单元'
        evidence = req.uat.confirmed ? `业务确认人 ${req.uat.confirmedBy ?? ''} 已确认` : `${scoped.filter((s) => s.status !== 'passed').length} 个验收场景未确认`
        if (req.uat.confirmed) status = '通过'
        else {
          status = '待检查'
          reason = '必要业务验收未确认'
        }
      } else if (g.compute === 'req-close' && req) {
        const verified = req.verify?.closed && req.verify.results.every((r) => r.techDone && r.bizDone)
        basis = req.verify?.actualVersion ?? '未投产'
        evidence = verified ? '全部交付单元技术/业务验证通过并归档' : '必要验证未全部通过'
        if (req.close?.closed) status = '通过'
        else if (verified) status = '待复核'
        else {
          status = '阻断'
          reason = '必需投产验证未通过，不得关闭'
        }
      } else if (g.compute === 'version-program' && version) {
        const baseline = this.versionBaseline(version)
        const scopeReqs = version.formalReqIds.map((id) => this.requirements.find((r) => r.id === id)).filter(Boolean) as Requirement[]
        const open = scopeReqs.flatMap((r) => (r.dev?.issues ?? []).filter((i) => i.status === 'open' || i.status === 'fixed').map((i) => ({ req: r, issue: i })))
        basis = baseline
        if (version.programApproved) {
          if (version.programApprovedBaseline !== baseline) {
            status = '失效'
            evidence = `定版基线 ${version.programApprovedBaseline} 与当前 ${baseline} 不一致`
            reason = '定版后范围代码变化，需申请重定版'
          } else {
            status = '通过'
            evidence = `程序基线 ${baseline} 已定版`
          }
        } else if (!version.scopeLocked) {
          status = '阻断'
          evidence = `范围未锁定；当前基线 ${baseline}`
          reason = '正式范围未批准'
        } else if (open.length) {
          status = '阻断'
          evidence = open.map((o) => `${o.req.id}/${o.issue.id}`).join('、')
          reason = '范围需求存在未关闭的 Review 问题'
        } else if (baseline === '未形成') {
          status = '待检查'
          evidence = '范围需求尚无有效代码提交'
          reason = '缺少程序基线'
        } else {
          status = '待检查'
          evidence = `范围已锁定；可定版基线 ${baseline}`
          reason = '等待程序定版批准'
        }
      } else if (g.compute === 'version-test' && version) {
        const baseline = this.versionBaseline(version)
        basis = `范围 ${version.formalUnitIds.length ? version.formalUnitIds.join('、') : '未锁定'}`
        const unitReqs = version.formalReqIds.map((id) => this.requirements.find((r) => r.id === id)).filter(Boolean) as Requirement[]
        const missing = unitReqs.filter((r) => !r.sit?.passed || !r.uat?.confirmed)
        if (version.testApproved) {
          if (version.testReportVersion) {
            status = '通过'
            evidence = `测试报告 ${version.testReportVersion} 已定版`
          } else {
            status = '通过'
            evidence = '测试定版已批准'
          }
        } else if (!version.scopeLocked) {
          status = '阻断'
          evidence = '正式范围未锁定'
          reason = '缺少确定的范围与测试依据'
        } else if (missing.length) {
          status = '阻断'
          evidence = `缺少必要 SIT/UAT 结果：${missing.map((r) => r.id).join('、')}`
          reason = '必需测试验收未完成'
        } else {
          status = '待检查'
          evidence = `范围 ${baseline} 的 SIT/UAT 结果齐备`
          reason = '待测试定版批准'
        }
      } else if (g.compute === 'version-itsm' && version) {
        const fingerprint = this.versionAuthFingerprint(version)
        basis = version.itsm.ticket || '未登记外部编号'
        if (version.itsm.status === '已授权') {
          if (version.itsm.authBaseline !== fingerprint) {
            status = '失效'
            evidence = `授权依据 ${version.itsm.authBaseline} 与当前 ${fingerprint} 不一致`
            reason = '正式授权后基线/材料/测试依据变化，需重新核验'
          } else if (!version.programApproved || !version.testApproved || !version.materialApproved) {
            status = '失效'
            evidence = '授权所依据的定版条件已变化'
            reason = '前置定版未全部有效'
          } else {
            status = '通过'
            evidence = `${version.itsm.ticket} 已授权，有效期至 ${version.itsm.authExpires ?? '窗口结束'}`
          }
        } else if (version.itsm.status === '已失效') {
          status = '失效'
          evidence = '授权已失效'
          reason = '需重新申请核验'
        } else if (version.itsm.status === '待正式批准') {
          status = '待检查'
          evidence = `${version.itsm.ticket} 外部流程待正式批准，尚未形成授权`
          reason = '缺少正式授权'
        } else {
          status = '待检查'
          evidence = '未申请 ITSM 时间与正式投产流程'
          reason = '未发起 ITSM'
        }
      } else if (g.compute === 'maintenance-review') {
        const m = this.maintenances.find((x) => x.id === g.objectId)
        if (m) {
          basis = `${m.id} 脚本 ${m.scriptVersion}`
          if (m.reviewValid) {
            status = '通过'
            evidence = `独立复核人 ${this.userName(m.reviewedBy ?? '')}，脚本 ${m.scriptVersion}`
          } else {
            status = '失效'
            evidence = `脚本已更新为 ${m.scriptVersion}，独立复核未覆盖当前版本`
            reason = '脚本变更使必要复核失效'
          }
        }
      } else if (g.compute === 'requirement-verify' && req) {
        const result = req.verify?.results[0]
        basis = req.verify?.actualVersion ?? '未投产'
        if (result?.techDone && result?.bizDone) status = '通过'
        else {
          status = '待检查'
          evidence = '技术/业务验证未全部完成'
          reason = '必需验证未完成'
        }
      }
      return { status, evidence, reason, basis }
    },
    recomputeGates() {
      for (const g of this.gates) {
        const next = this.evaluateGate(g)
        if (g.status !== next.status || g.evidence !== next.evidence || g.basis !== next.basis) {
          const from = g.status
          g.status = next.status
          g.evidence = next.evidence
          g.reason = next.reason
          g.basis = next.basis
          if (from !== next.status) {
            g.history.unshift({ at: now(), actor: '门禁引擎', from, to: next.status, note: next.reason || next.evidence })
          }
        }
      }
    },
    recheckGate(id: string): Res {
      if (!this.can('quality.recheck')) return this.deny('重新核验质量门禁')
      const g = this.gates.find((x) => x.id === id)
      if (!g) return fail('未找到门禁')
      const before = g.status
      const next = this.evaluateGate(g)
      g.status = next.status
      g.evidence = next.evidence
      g.reason = next.reason
      g.basis = next.basis
      g.history.unshift({ at: now(), actor: this.currentUser.name, from: before, to: next.status, note: '人工触发重新核验' })
      this.log('重新核验门禁', `${g.id}：${before} → ${next.status}`)
      return ok(`门禁 ${g.id} 已重新核验：${next.status}`)
    },
    applyWaiver(gateId: string, payload: { scope: string; compensation: string; due: string }): Res {
      if (!this.can('quality.waive')) return this.deny('风险接受豁免')
      const g = this.gates.find((x) => x.id === gateId)
      if (!g) return fail('未找到门禁')
      if (!g.waivable || g.blocking) return fail('必要阻断项不可豁免，必须完成整改或验证')
      if (!payload.scope || !payload.compensation || !payload.due) return fail('风险接受必须填写范围、补偿措施和期限')
      g.waiver = { ...payload, approvedBy: this.currentUser.name }
      g.status = '风险接受'
      g.history.unshift({ at: now(), actor: this.currentUser.name, from: '待检查', to: '风险接受', note: `范围：${payload.scope}；补偿：${payload.compensation}；期限：${payload.due}` })
      this.log('风险接受', `${g.id} 风险接受，非修复/非通过`)
      return ok('已登记风险接受（不显示为通过，到期后重新核验）')
    },

    // ---------- requirements ----------
    ensureStageData(req: Requirement, stage: StageKey) {
      if (stage === 'analysis' && !req.analysis) {
        req.analysis = { overview: '', scope: '', rules: [], specs: [], acs: [], questions: [], reviewStatus: 'none' }
      }
      if (stage === 'project' && !req.project) {
        req.project = { feasibility: '', estimates: '', externalStatus: '未发起', materials: [], approved: false, earlyPrepAllowed: false }
      }
      if (stage === 'plan' && !req.plan) {
        req.plan = { objective: '', milestones: [], approved: false }
      }
      if (stage === 'design' && !req.design) {
        req.design = { summary: '', sections: [], impacts: [], coverageChecked: false, reviewStatus: 'none' }
      }
      if (stage === 'dev' && !req.dev) {
        req.dev = { selfTestDone: false, selfTestNote: '', commits: [], issues: [], submitStatus: 'idle', integrationTested: false }
      }
      if (stage === 'sit' && !req.sit) {
        req.sit = { env: 'SIT-DEMO-01', cases: [], defects: [], passed: false }
      }
      if (stage === 'uat' && !req.uat) {
        req.uat = { scenarios: req.analysis?.acs.map((a) => ({ id: `UA-${a.id}`, title: `验证 ${a.id}：${a.text}`, standard: a.id, status: 'pending' as const })) ?? [], confirmed: false }
      }
      if (stage === 'prep' && !req.prep) {
        req.prep = { units: [{ id: `DU-${req.id.slice(-3)}-01`, name: 'DU01 · 默认交付单元', versionId: req.candidateVersions[0] ?? '', status: '未验证', scope: '默认交付单元' }], materials: [{ name: '投产说明', done: false }], scriptReviewed: false, ready: false }
      }
      if (stage === 'verify' && !req.verify) {
        req.verify = { results: (req.prep?.units ?? []).map((u) => ({ unitId: u.id, techDone: false, bizDone: false, evidence: '' })), closed: false }
      }
      if (stage === 'close' && !req.close) {
        req.close = { archived: false, closed: false }
      }
    },
    nextStage(stage: StageKey): StageKey | null {
      const idx = STAGES.findIndex((s) => s.key === stage)
      return idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1].key : null
    },
    importRequirement(input: { title: string; systemId: string; upstream: string; source: string; materialName: string; excerpt: string }): Res & { id?: string } {
      if (!this.can('req.import')) return this.deny('导入需求')
      if (!input.title.trim() || !input.upstream.trim()) return fail('需求标题与上游编号不能为空')
      const maxNum = Math.max(0, ...this.requirements.map((r) => (/^REQ-2026-(\d+)$/.exec(r.id) ? Number(/^REQ-2026-(\d+)$/.exec(r.id)![1]) : 0)))
      const id = `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`
      const req: Requirement = {
        id,
        title: input.title.trim(),
        systemId: input.systemId,
        upstream: input.upstream.trim(),
        type: '待分类',
        ownerId: this.actorId,
        priority: '中',
        risk: '中',
        currentStage: 'receive',
        delivery: '未计划',
        quality: '待检查',
        candidateVersions: [],
        plannedEnd: '2027-01-29',
        createdAt: today(),
        rev: 1,
        rawMaterial: { name: input.materialName || '合成原始材料.txt', source: input.source || '手工登记', receivedAt: now(), excerpt: input.excerpt },
        analysis: { overview: '', scope: '', rules: [], specs: [], acs: [], questions: [], reviewStatus: 'none' },
        changes: [],
        history: [{ at: now(), actor: this.currentUser.name, action: '导入需求', detail: `来源 ${input.upstream}，原始材料 ${input.materialName}` }],
      }
      this.requirements.push(req)
      this.log('导入需求', `${id} ${req.title}`)
      this.notifications.unshift({ id: `N-${Date.now()}`, title: `新需求草稿已创建：${id}`, body: '请核对解析预览并接收进入分析。', tone: 'info', objectType: 'requirement', objectId: id, at: now(), read: false })
      return { ...ok(`已创建需求草稿 ${id}`), id }
    },
    updateRequirementBasics(reqId: string, patch: Partial<Pick<Requirement, 'title' | 'type' | 'priority' | 'risk' | 'plannedEnd' | 'ownerId'>>): Res {
      if (!this.can('req.edit')) return this.deny('编辑需求')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      Object.assign(req, patch)
      this.touch(req, '编辑需求摘要', `更新字段：${Object.keys(patch).join('、')}`)
      return ok('需求已保存')
    },
    acceptRequirement(reqId: string): Res {
      if (!this.can('req.edit')) return this.deny('接收需求')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      if (req.currentStage !== 'receive') return fail('仅接收阶段可执行接收')
      if (!req.rawMaterial?.excerpt) return fail('缺少原始材料，无法接收')
      req.currentStage = 'analysis'
      this.ensureStageData(req, 'analysis')
      req.type = req.type === '待分类' ? '功能优化' : req.type
      if (req.analysis && !req.analysis.specs.length) {
        req.analysis.overview = req.rawMaterial.excerpt.slice(0, 120)
        req.analysis.scope = '按原始材料范围分析，待细化业务规则与影响面。'
        req.analysis.specs.push({ id: 'S01', title: `${req.title}（初稿）`, text: req.rawMaterial.excerpt, sourceRef: req.upstream, version: 1 })
        req.analysis.acs.push({ id: 'AT01', text: `按规格完成「${req.title}」并通过业务确认。`, specIds: ['S01'] })
      }
      this.touch(req, '接收需求', `来源 ${req.upstream} 已确认，进入分析阶段`)
      this.ensureAnalysisGate(req)
      this.recomputeGates()
      return ok('已接收，进入分析阶段')
    },
    ensureAnalysisGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-analysis')) {
        this.gates.push({ id: `G-${req.id.slice(-3)}-AN`, objectType: 'requirement', objectId: req.id, stage: '分析', rule: '分析疑问关闭与评审', compute: 'req-analysis', status: '待检查', basis: `${req.id} rev${req.rev}`, evidence: '', ownerId: req.ownerId, due: req.plannedEnd, reason: '', blocking: true, waivable: false, history: [] })
      }
    },
    ensureDevGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-dev')) {
        this.gates.push({ id: `G-${req.id.slice(-3)}-DEV`, objectType: 'requirement', objectId: req.id, stage: '开发', rule: '提测门禁：当前基线 Review 与整改', compute: 'req-dev', status: '待检查', basis: '', evidence: '', ownerId: req.ownerId, due: req.plannedEnd, reason: '', blocking: true, waivable: false, history: [] })
      }
    },
    ensureSitGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-sit')) {
        this.gates.push({ id: `G-${req.id.slice(-3)}-SIT`, objectType: 'requirement', objectId: req.id, stage: 'SIT', rule: 'SIT 准出', compute: 'req-sit', status: '待检查', basis: '无报告版本', evidence: '', ownerId: 'u-xu', due: req.plannedEnd, reason: '', blocking: true, waivable: false, history: [] })
      }
    },
    ensureUatGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-uat')) {
        this.gates.push({ id: `G-${req.id.slice(-3)}-UAT`, objectType: 'requirement', objectId: req.id, stage: 'UAT', rule: 'UAT 业务验收', compute: 'req-uat', status: '待检查', basis: '默认交付单元', evidence: '', ownerId: 'u-gu', due: req.plannedEnd, reason: '', blocking: true, waivable: false, history: [] })
      }
    },
    answerQuestion(reqId: string, qId: string, answer: string): Res {
      if (!this.can('question.answer')) return this.deny('业务答复需求疑问')
      const req = this.requirements.find((r) => r.id === reqId)
      const q = req?.analysis?.questions.find((x) => x.id === qId)
      if (!req || !q) return fail('疑问不存在')
      if (!answer.trim()) return fail('答复内容不能为空')
      if (q.status === 'confirmed') return fail('疑问已确认关闭，不能重复答复')
      q.answer = answer.trim()
      q.status = 'answered'
      this.touch(req, '业务答复疑问', `${q.id}：${answer.trim()}`)
      this.recomputeGates()
      return ok(`${q.id} 已答复，待需求责任人确认`)
    },
    confirmQuestion(reqId: string, qId: string): Res {
      if (!this.can('question.confirm')) return this.deny('确认疑问答复')
      const req = this.requirements.find((r) => r.id === reqId)
      const q = req?.analysis?.questions.find((x) => x.id === qId)
      if (!req || !q) return fail('疑问不存在')
      if (q.status !== 'answered') return fail('疑问尚无业务答复，不能确认')
      q.status = 'confirmed'
      this.touch(req, '确认疑问关闭', `${q.id} 答复已确认`)
      this.recomputeGates()
      return ok(`${q.id} 已确认关闭`)
    },
    addQuestion(reqId: string, text: string, blocking: boolean): Res {
      if (!this.can('question.ask')) return this.deny('新增需求疑问')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.analysis) return fail('分析数据不存在')
      const id = `Q-${String(req.analysis.questions.length + 1).padStart(3, '0')}`
      req.analysis.questions.push({ id, text, proposer: this.currentUser.name, ownerId: req.ownerId, answererId: 'u-gu', due: '2026-12-25', blocking, status: 'pending' })
      this.touch(req, '新增疑问', `${id}：${text}${blocking ? '（阻断）' : ''}`)
      this.recomputeGates()
      return ok(`已登记疑问 ${id}`)
    },
    submitAnalysisReview(reqId: string): Res {
      if (!this.can('req.submit')) return this.deny('提交分析评审')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.analysis) return fail('需求不存在')
      const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
      if (blocking.length) return fail(`阻断疑问未确认关闭（${blocking.map((q) => q.id).join('、')}），不可提交评审或进入立项`)
      if (req.analysis.reviewStatus === 'submitted') return fail('评审已提交，等待研发负责人处理')
      if (req.analysis.reviewStatus === 'approved') return fail('分析评审已通过')
      if (!req.analysis.specs.length) return fail('缺少规格条目，无法提交评审')
      req.analysis.reviewStatus = 'submitted'
      this.touch(req, '提交分析评审', '固定当前规格、疑问与规则，提交研发负责人审批')
      const ap: ApprovalItem = { id: `AP-${Date.now().toString().slice(-5)}`, title: `需求分析评审：${req.id} ${req.title}`, objectType: 'requirement', objectId: req.id, objectLabel: `${req.id} 分析评审`, requiredRole: 'PM', status: 'pending', requestedBy: this.currentUser.name, requestedAt: now(), detail: `规格版本 rev${req.rev}；疑问 ${req.analysis.questions.length} 项均已关闭。`, onApprove: `analysis-approve:${req.id}` }
      this.approvals.unshift(ap)
      this.notify('分析评审待审批', `${req.id} 已提交分析评审，等待研发负责人批准。`, 'info', 'requirement', req.id)
      this.recomputeGates()
      return ok('已提交分析评审，等待研发负责人批准')
    },
    recordExternalApproval(reqId: string, externalId: string, status: '待审批' | '已批准' | '未知'): Res {
      if (!this.can('req.edit') && !this.can('req.review')) return this.deny('登记立项外部状态')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.project) return fail('立项数据不存在')
      if (!externalId.trim()) return fail('外部编号不能为空')
      req.project.externalId = externalId.trim()
      req.project.externalStatus = status
      this.touch(req, '登记立项外部状态', `${externalId.trim()} → ${status}`)
      return ok(`已登记外部状态：${status}${status === '已批准' ? '' : '（未形成正式立项依据，阻断实施）'}`)
    },
    approveProject(reqId: string): Res {
      if (!this.can('req.review')) return this.deny('批准立项')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.project || !req.analysis) return fail('立项数据不存在')
      if (req.currentStage !== 'project') return fail('仅立项阶段可批准立项')
      const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
      if (blocking.length || req.analysis.reviewStatus !== 'approved') return fail('分析疑问或评审未通过，不可批准立项')
      if (req.project.externalStatus !== '已批准') return fail(`外部立项状态为「${req.project.externalStatus}」，不是已批准，阻断正式实施与提前准备`)
      req.project.approved = true
      req.currentStage = 'plan'
      this.ensureStageData(req, 'plan')
      this.touch(req, '立项批准', `外部编号 ${req.project.externalId}；进入计划阶段`)
      this.recomputeGates()
      return ok('立项已批准，进入计划阶段')
    },
    approvePlan(reqId: string): Res {
      if (!this.can('plan.approve')) return this.deny('批准研发计划')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.plan) return fail('计划数据不存在')
      if (req.currentStage !== 'plan') return fail('仅计划阶段可批准计划')
      const tasks = this.tasks.filter((t) => t.requirementId === reqId)
      if (!tasks.length) return fail('计划缺少任务，不能批准')
      const conflicts = this.users.map((u) => this.capacity(u.id)).filter((c) => c.conflict > 0)
      if (conflicts.length) return fail(`存在资源容量冲突（缺口 ${conflicts.reduce((s, c) => s + c.conflict, 0)}h），请先在资源调度或计划中处置后批准`)
      req.plan.approved = true
      req.plan.originalApprovedAt = tonight()
      req.currentStage = 'design'
      this.ensureStageData(req, 'design')
      this.touch(req, '计划批准', `${tasks.length} 个任务，基线计划已锁定`)
      return ok('计划已批准，进入设计阶段')
    },
    submitDesignReview(reqId: string): Res {
      if (!this.can('design.edit') && !this.can('req.edit')) return this.deny('提交设计评审')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.design) return fail('设计数据不存在')
      if (req.design.reviewStatus === 'submitted') return fail('设计评审已提交')
      if (req.design.reviewStatus === 'approved') return fail('设计评审已通过')
      if (!req.design.summary.trim()) return fail('设计概要不能为空')
      if (!req.design.coverageChecked) return fail('尚未完成规格覆盖检查，不可提交正式设计评审')
      req.design.reviewStatus = 'submitted'
      this.touch(req, '提交设计评审', '固定设计基线，提交研发负责人评审')
      this.approvals.unshift({ id: `AP-${Date.now().toString().slice(-5)}`, title: `设计评审：${req.id}`, objectType: 'requirement', objectId: req.id, objectLabel: `${req.id} 设计评审`, requiredRole: 'PM', status: 'pending', requestedBy: this.currentUser.name, requestedAt: now(), detail: '设计覆盖检查已完成，申请评审通过进入开发。', onApprove: `design-approve:${req.id}` })
      return ok('设计评审已提交')
    },
    saveDesign(reqId: string, summary: string, extraSection?: string): Res {
      if (!this.can('design.edit') && !this.can('req.edit')) return this.deny('编辑设计')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.design) return fail('设计数据不存在')
      req.design.summary = summary
      if (extraSection?.trim()) req.design.sections.push({ title: '补充说明', content: extraSection.trim() })
      req.design.coverageChecked = false
      req.design.reviewStatus = 'none'
      this.touch(req, '编辑设计文档', '设计内容已更新，需重新执行覆盖检查与评审')
      return ok('设计已保存，需重新覆盖检查')
    },
    logWork(taskId: string, hours: number, note?: string): Res {
      if (!this.can('task.log') && !this.can('dev.work')) return this.deny('登记实际投入')
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) return fail('任务不存在')
      if (hours <= 0) return fail('投入工时必须大于 0')
      task.actualH = Number((task.actualH + hours).toFixed(1))
      if (task.actualH > task.estimateH && task.status !== '已完成') task.status = '进行中'
      this.log('登记投入', `${task.id} 投入 ${hours}h${note ? `：${note}` : ''}`)
      const req = this.requirements.find((r) => r.id === task.requirementId)
      if (req) this.pushHistory(req, '登记任务投入', `${task.id} +${hours}h（累计 ${task.actualH}h）`)
      return ok(`已登记投入 ${hours}h，累计 ${task.actualH}h`)
    },
    completeTask(taskId: string): Res {
      if (!this.can('task.update') && !this.can('task.log')) return this.deny('完成任务')
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) return fail('任务不存在')
      if (task.status === '已完成') return fail('任务已完成')
      task.status = '已完成'
      task.progress = 100
      this.log('完成任务', `${task.id} ${task.title}`)
      return ok(`任务 ${task.id} 已完成并记录成果`)
    },
    registerCommit(reqId: string, message: string): Res {
      if (!this.can('dev.commit')) return this.deny('关联代码提交')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      if (!message.trim()) return fail('提交说明不能为空')
      const n = req.dev.commits.length + 1
      const commit = { id: `C-${String(n).padStart(2, '0')}`, taskId: this.tasks.find((t) => t.requirementId === reqId && t.stage === 'dev')?.id ?? 'T-001', message: message.trim(), repo: 'demo-app-a', files: [`src/main/java/demo/Change${n}.java`], baseline: `B-${String(n).padStart(2, '0')}`, at: today() }
      req.dev.commits.push(commit)
      req.dev.submitStatus = 'idle'
      this.touch(req, '关联代码提交', `${commit.id} ${commit.message}（基线 ${commit.baseline}）`)
      if (req.currentStage === 'dev' || req.currentStage === 'sit') {
        this.ensureDevGate(req)
        this.reviewTasks.unshift({ id: `RV-${Date.now().toString().slice(-4)}`, layer: 'Commit', target: `${commit.id} ${commit.message}`, targetId: reqId, ruleVersion: 'CR-JAVA-001 v1.3', baseline: commit.baseline, status: '待执行', issues: 0, attempt: 1, at: now() })
      }
      this.invalidateVersionApprovals(reqId)
      this.recomputeGates()
      return ok(`已关联提交 ${commit.id}，旧审查/定版证据将按当前基线重新核验`)
    },
    invalidateVersionApprovals(reqId: string) {
      for (const v of this.versions) {
        if (v.formalReqIds.includes(reqId) && v.programApproved && v.programApprovedBaseline !== this.versionBaseline(v)) {
          v.status = '需重定版'
          const node = v.nodes.find((n) => n.key === 'program')
          if (node) {
            node.status = 'invalid'
            node.note = '定版后范围代码变化，旧程序定版失效'
          }
          this.pushHistory(v, '程序定版失效', `${reqId} 新提交使基线变化，需申请重定版`)
          this.notify('版本需重定版', `${v.id} 程序定版后基线变化，旧定版证据已失效。`, 'warning', 'version', v.id)
        }
      }
    },
    markSelfTest(reqId: string): Res {
      if (!this.can('dev.work')) return this.deny('登记自测')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      req.dev.selfTestDone = true
      req.dev.selfTestNote = req.dev.selfTestNote || '自测用例已执行（合成记录）'
      this.touch(req, '登记自测', '自测结果已登记，不等同于提测通过')
      this.ensureDevGate(req)
      this.recomputeGates()
      return ok('自测已登记')
    },
    markIntegration(reqId: string): Res {
      if (!this.can('dev.work')) return this.deny('登记联调')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      if (!req.dev.selfTestDone) return fail('请先完成自测')
      req.dev.integrationTested = true
      this.touch(req, '登记联调', '联调完成（合成记录）')
      this.recomputeGates()
      return ok('联调已完成')
    },
    fixIssue(reqId: string, issueId: string, reason: string): Res {
      if (!this.can('dev.fix')) return this.deny('提交问题整改')
      const req = this.requirements.find((r) => r.id === reqId)
      const issue = req?.dev?.issues.find((i) => i.id === issueId)
      if (!req || !issue) return fail('问题不存在')
      if (issue.status !== 'open') return fail('仅未整改问题可提交整改')
      if (!reason.trim()) return fail('请填写整改说明')
      issue.reason = reason.trim()
      issue.status = 'fixed'
      issue.history.push({ at: now(), actor: this.currentUser.name, action: '提交整改', detail: reason.trim() })
      this.touch(req, 'Review 问题整改', `${issue.id}：${reason.trim()}，待独立复核`)
      const rv = this.reviewTasks.find((t) => t.targetId === reqId && t.issues > 0)
      if (rv) rv.status = '部分覆盖'
      this.recomputeGates()
      return ok(`${issue.id} 已提交整改，等待独立复核`)
    },
    verifyIssue(reqId: string, issueId: string, decision: 'verified' | 'reopen', comment: string): Res {
      if (!this.can('review.verify')) return this.deny('独立复核 Review 问题')
      const req = this.requirements.find((r) => r.id === reqId)
      const issue = req?.dev?.issues.find((i) => i.id === issueId)
      if (!req || !issue) return fail('问题不存在')
      if (issue.status !== 'fixed') return fail('问题不处于待复核状态')
      if (this.actorId === 'u-chen' && issue.commitId) return fail('提交整改人不得独立复核同一问题')
      if (decision === 'verified') {
        issue.status = 'verified'
        issue.history.push({ at: now(), actor: this.currentUser.name, action: '独立复核通过', detail: comment || '复核整改证据有效' })
        this.touch(req, '独立复核通过', `${issue.id} 关闭`)
        const open = req.dev!.issues.filter((i) => i.status !== 'verified')
        const rv = this.reviewTasks.find((t) => t.targetId === reqId && t.issues > 0)
        if (rv) rv.status = open.length ? '已阻断' : '已完成'
        this.recomputeGates()
        return ok(`${issue.id} 独立复核通过`)
      }
      issue.status = 'open'
      issue.history.push({ at: now(), actor: this.currentUser.name, action: '复核退回', detail: comment || '整改证据不足' })
      this.touch(req, '复核退回', `${issue.id}：${comment || '整改证据不足'}`)
      this.recomputeGates()
      return ok(`${issue.id} 已退回整改`)
    },
    submitDevToSit(reqId: string): Res {
      if (!this.can('dev.submit')) return this.deny('提交提测')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      if (req.currentStage !== 'dev') return fail('仅开发阶段可提交提测')
      const unresolved = req.dev.issues.filter((i) => i.status !== 'verified')
      if (unresolved.length) return fail(`Review 问题未关闭（${unresolved.map((i) => i.id).join('、')}），提测受阻；任务完成不等于提测通过`)
      if (!req.dev.selfTestDone) return fail('自测未完成，不可提测')
      if (!req.dev.integrationTested) return fail('联调未完成，不可提测')
      if (!req.dev.commits.length) return fail('缺少代码提交，不可提测')
      req.dev.submitStatus = 'passed'
      req.currentStage = 'sit'
      this.ensureStageData(req, 'sit')
      this.ensureSitGate(req)
      this.touch(req, '提测通过', '当前基线 Review 与整改、自测、联调均满足，进入 SIT')
      this.notify('需求进入 SIT', `${req.id} 已通过提测门禁。`, 'success', 'requirement', req.id)
      this.recomputeGates()
      return ok('提测通过，进入 SIT 阶段')
    },
    addTestCase(reqId: string, input: { title: string; type: TestCase['type']; specRef: string; expected: string }): Res {
      if (!this.can('test.manage')) return this.deny('创建测试用例')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.sit) return fail('SIT 数据不存在')
      const id = `TC-${String(req.sit.cases.length + 1).padStart(2, '0')}`
      req.sit.cases.push({ id, ...input, status: 'pending' })
      this.touch(req, '创建测试用例', `${id} ${input.title}（${input.type}，规格 ${input.specRef}）`)
      this.recomputeGates()
      return ok(`已创建用例 ${id}，待执行`)
    },
    acceptCandidateCase(reqId: string, caseId: string): Res {
      if (!this.can('test.manage')) return this.deny('纳入测试用例候选')
      const req = this.requirements.find((r) => r.id === reqId)
      const tc = req?.sit?.cases.find((c) => c.id === caseId)
      if (!req || !tc) return fail('用例不存在')
      if (tc.status !== 'candidate') return fail('仅候选用例可纳入测试范围')
      tc.status = 'pending'
      this.touch(req, '纳入用例候选', `${tc.id} ${tc.title}（仍待执行，不算通过）`)
      this.recomputeGates()
      return ok(`${tc.id} 已纳入测试范围，待执行`)
    },
    recordTestResult(reqId: string, caseId: string, result: 'passed' | 'failed', actual: string): Res {
      if (!this.can('test.execute')) return this.deny('登记测试实际结果')
      const req = this.requirements.find((r) => r.id === reqId)
      const tc = req?.sit?.cases.find((c) => c.id === caseId)
      if (!req?.sit || !tc) return fail('用例不存在')
      if (tc.status === 'candidate') return fail('用例候选尚未纳入测试范围，不能直接登记结果')
      if (!actual.trim()) return fail('请填写实际结果')
      tc.actual = actual.trim()
      tc.status = result
      tc.executor = this.currentUser.name
      this.touch(req, '登记测试结果', `${tc.id} → ${result === 'passed' ? '通过' : '失败'}：${actual.trim()}`)
      if (result === 'failed') {
        const did = `D-${String(req.sit.defects.length + 1).padStart(2, '0')}`
        req.sit.defects.push({ id: did, title: `用例 ${tc.id} 执行失败`, severity: '一般', status: 'open' })
      }
      this.recomputeGates()
      return ok(`${tc.id} 已登记实际结果：${result === 'passed' ? '通过' : '失败'}`)
    },
    passSit(reqId: string): Res {
      if (!this.can('sit.approve')) return this.deny('SIT 准出')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.sit) return fail('SIT 数据不存在')
      if (req.currentStage !== 'sit') return fail('仅 SIT 阶段可准出')
      if (!req.sit.cases.length) return fail('没有测试用例，不可准出')
      const notPassed = req.sit.cases.filter((c) => c.status !== 'passed')
      if (notPassed.length) return fail(`存在未执行或未通过的用例（${notPassed.map((c) => c.id).join('、')}），不得准出`)
      req.sit.passed = true
      req.sit.passedAt = today()
      req.sit.reportVersion = req.sit.reportVersion || `SIT-RPT-${req.id}-v${req.rev}`
      req.quality = 'SIT通过'
      req.currentStage = 'uat'
      this.ensureStageData(req, 'uat')
      this.ensureUatGate(req)
      this.touch(req, 'SIT 准出', `报告 ${req.sit.reportVersion}；进入 UAT`)
      this.recomputeGates()
      return ok('SIT 准出通过，进入 UAT')
    },
    confirmUat(reqId: string, evidence: string): Res {
      if (!this.can('uat.confirm')) return this.deny('UAT 业务验收确认')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.uat) return fail('UAT 数据不存在')
      if (req.currentStage !== 'uat') return fail('仅 UAT 阶段可确认业务验收')
      if (!evidence.trim()) return fail('请填写业务验收证据/说明')
      req.uat.scenarios.forEach((s) => {
        if (s.standard !== 'AT02' || (req.delivery !== '部分交付')) {
          s.status = 'passed'
          s.confirmedBy = this.currentUser.name
          s.evidence = evidence.trim()
        }
      })
      req.uat.confirmed = true
      req.uat.confirmedBy = this.currentUser.name
      req.currentStage = 'prep'
      this.ensureStageData(req, 'prep')
      this.touch(req, 'UAT 业务确认', `${this.currentUser.name} 确认验收通过：${evidence.trim()}`)
      this.recomputeGates()
      return ok('UAT 业务验收已确认（DU01 范围），进入投产准备')
    },
    togglePrepMaterial(reqId: string, index: number): Res {
      if (!this.can('prep.complete')) return this.deny('维护交付准备材料')
      const req = this.requirements.find((r) => r.id === reqId)
      const m = req?.prep?.materials[index]
      if (!req?.prep || !m) return fail('材料不存在')
      m.done = !m.done
      req.prep.ready = req.prep.materials.every((x) => x.done)
      this.touch(req, m.done ? '完成交付材料' : '撤回交付材料', m.name)
      return ok(`${m.name} 已${m.done ? '标记完成' : '撤回'}`)
    },
    completePrep(reqId: string): Res {
      if (!this.can('prep.complete')) return this.deny('完成交付准备')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.prep) return fail('交付准备数据不存在')
      if (!req.prep.materials.every((m) => m.done)) return fail('交付材料存在缺件，准备未完成')
      req.prep.ready = true
      req.prep.units.forEach((u) => {
        if (u.versionId === 'V1.2.0') u.status = '已验证'
      })
      this.touch(req, '交付准备完成', '交付单元与材料已就绪，等待版本正式范围与投产')
      return ok('交付准备已完成；正式投产仍以版本授权与验证为准')
    },
    closeRequirement(reqId: string): Res {
      if (!this.can('version.verify') && !this.can('req.review')) return this.deny('关闭需求')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.verify) return fail('验证数据不存在')
      if (req.currentStage !== 'verify' && req.currentStage !== 'close') return fail('仅投产验证或关闭阶段可关闭需求')
      const pendingUnits = req.prep?.units.filter((u) => u.versionId === 'V1.2.0') ?? []
      const resultMap = req.verify.results
      const allVerified = pendingUnits.length > 0 && pendingUnits.every((u) => {
        const r = resultMap.find((x) => x.unitId === u.id)
        return r?.techDone && r?.bizDone
      })
      if (!allVerified || !req.verify.closed) return fail('必需交付单元尚未完成技术/业务验证，部分交付需求不得关闭')
      req.currentStage = 'close'
      this.ensureStageData(req, 'close')
      if (!req.close!.archived) return fail('归档目录未确认，不可关闭需求')
      req.close!.closed = true
      req.close!.closedAt = now()
      req.close!.summary = req.close!.summary || `${req.title} 已完成全部交付单元验证并关闭。`
      req.delivery = '已验证'
      req.quality = '通过'
      this.touch(req, '需求关闭', '全部必要交付单元验证通过、归档完成，合法关闭')
      this.recomputeGates()
      return ok('需求已关闭')
    },
    addChange(reqId: string, input: { title: string; reason: string; after: string }): Res {
      if (!this.can('req.edit')) return this.deny('登记需求变更申请')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      if (!input.title.trim() || !input.reason.trim() || !input.after.trim()) return fail('变更标题、理由与变更后内容不能为空')
      const id = `CHG-${String(req.changes.length + 1).padStart(3, '0')}`
      req.changes.push({ id, title: input.title.trim(), reason: input.reason.trim(), before: req.analysis?.overview ?? '（原需求基线）', after: input.after.trim(), status: 'draft', submittedBy: this.currentUser.name, at: now() })
      this.touch(req, '登记变更申请（草稿）', `${id} ${input.title.trim()}`)
      return ok(`已登记变更申请草稿 ${id}`)
    },
    submitChange(reqId: string, changeId: string): Res {
      if (!this.can('req.submit') && !this.can('task.update')) return this.deny('提交变更申请')
      const req = this.requirements.find((r) => r.id === reqId)
      const ch = req?.changes.find((c) => c.id === changeId)
      if (!req || !ch) return fail('变更申请不存在')
      if (ch.status !== 'draft') return fail('仅草稿变更可提交')
      ch.status = 'submitted'
      this.touch(req, '提交变更审批', `${ch.id}：${ch.title}；影响规格/设计/任务/测试/版本待评估`)
      return ok('变更申请已提交审批；批准后形成新基线并使受影响证据待重验')
    },
    reviewChange(reqId: string, changeId: string, approve: boolean): Res {
      if (!this.can('req.review')) return this.deny('审批需求变更')
      const req = this.requirements.find((r) => r.id === reqId)
      const ch = req?.changes.find((c) => c.id === changeId)
      if (!req || !ch) return fail('变更申请不存在')
      if (ch.status !== 'submitted') return fail('仅已提交变更可审批')
      if (!approve) {
        ch.status = 'draft'
        this.touch(req, '变更申请退回', `${ch.id} 退回为草稿`)
        return ok('变更申请已退回')
      }
      ch.status = 'approved'
      if (req.analysis) req.analysis.reviewStatus = 'none'
      if (req.design) {
        req.design.coverageChecked = false
        req.design.reviewStatus = 'none'
      }
      this.touch(req, '变更批准生效', `${ch.id} ${ch.title}：形成新基线，原分析/设计评审与受影响证据标记待重验`)
      for (const v of this.versions) {
        if (v.formalReqIds.includes(req.id) && v.programApproved && v.programApprovedBaseline !== this.versionBaseline(v)) {
          this.invalidateVersionApprovals(req.id)
        }
      }
      this.ensureAnalysisGate(req)
      this.recomputeGates()
      return ok('变更已批准，新基线生效；旧历史保留，受影响门禁待重新核验')
    },
    archiveRequirement(reqId: string): Res {
      if (!this.can('prep.complete') && !this.can('req.review')) return this.deny('确认归档目录')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      this.ensureStageData(req, 'close')
      req.close!.archived = true
      this.touch(req, '确认归档目录', '归档目录与证据索引已确认（合成）')
      return ok('归档目录已确认')
    },

    // ---------- version ----------
    createVersion(input: { name: string; systemId: string; window: string; method: '正常' | '特殊' | '紧急' }): Res {
      if (!this.can('version.scope')) return this.deny('新建候选版本')
      if (!input.name.trim() || !input.window) return fail('版本号与投产窗口不能为空')
      if (this.versions.some((v) => v.name === input.name.trim())) return fail('版本号已存在')
      const id = input.name.trim()
      const nodes: Version['nodes'] = [
        { key: 'plan', label: '计划与范围', date: input.window, status: 'in_progress', ownerId: this.actorId, note: '候选版本已创建，待确认范围' },
        { key: 'prep', label: '交付准备', date: input.window, status: 'pending', ownerId: 'u-lin', note: '待准备' },
        { key: 'program', label: '程序定版', date: input.window, status: 'pending', ownerId: 'u-zhou', note: '未到节点' },
        { key: 'material', label: '材料定版', date: input.window, status: 'pending', ownerId: 'u-shen', note: '未到节点' },
        { key: 'test', label: '测试定版', date: input.window, status: 'pending', ownerId: 'u-xu', note: '未到节点' },
        { key: 'itsm', label: 'ITSM 与就绪', date: input.window, status: 'pending', ownerId: 'u-shen', note: '未申请' },
        { key: 'reversion', label: '重定版', date: '按需', status: 'pending', ownerId: 'u-shen', note: '按需' },
        { key: 'execute', label: '投产执行', date: input.window, status: 'pending', ownerId: 'u-han', note: '未到窗口' },
        { key: 'verify', label: '投产验证', date: input.window, status: 'pending', ownerId: 'u-shen', note: '未到窗口' },
        { key: 'close', label: '版本关闭', date: input.window, status: 'pending', ownerId: 'u-shen', note: '未到窗口' },
      ]
      this.versions.push({ id, name: id, systemId: input.systemId, window: input.window, method: input.method, ownerId: this.actorId, status: '计划中', candidateReqIds: [], candidateUnitIds: [], formalReqIds: [], formalUnitIds: [], scopeLocked: false, materialVersion: 'v0.1', materialReviewed: false, materialApproved: false, testApproved: false, itsm: { ticket: '', status: '未申请' }, nodes, history: [{ at: now(), actor: this.currentUser.name, action: '新建候选版本', detail: `${input.method}窗口 ${input.window}` }] })
      this.log('新建候选版本', `${id} ${input.method}窗口 ${input.window}`)
      return ok(`已创建候选版本 ${id}，候选计划不代表正式范围`)
    },
    addToFormalScope(versionId: string, unitId: string): Res {
      if (!this.can('version.scope')) return this.deny('正式范围审批办理')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.scopeLocked) return fail('正式范围已锁定，调整需通过版本变更流程')
      if (v.formalUnitIds.includes(unitId)) return fail('该交付单元已在正式范围内')
      let reqId = ''
      for (const r of this.requirements) {
        const u = r.prep?.units.find((x) => x.id === unitId)
        if (u) {
          reqId = r.id
          u.versionId = v.id
        }
      }
      if (!reqId) return fail('未找到交付单元')
      if (!v.candidateUnitIds.includes(unitId)) v.candidateUnitIds.push(unitId)
      const hasPending = this.approvals.some((a) => a.status === 'pending' && a.onApprove === `scope:${versionId}:${unitId}:${reqId}`)
      if (hasPending) return fail('该范围纳入审批已在办理中')
      v.formalUnitIds.push(unitId)
      if (reqId && !v.formalReqIds.includes(reqId)) v.formalReqIds.push(reqId)
      this.pushHistory(v, '范围调整（待批准）', `候选纳入 ${unitId}（${reqId}），待正式审批/锁定`)
      this.recomputeGates()
      return ok(`已将 ${unitId} 加入正式范围；请锁定范围或发起审批确认`)
    },
    removeFromFormalScope(versionId: string, unitId: string): Res {
      if (!this.can('version.scope')) return this.deny('移出正式范围')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.scopeLocked) return fail('正式范围已锁定，移出需通过变更与代码核验')
      const idx = v.formalUnitIds.indexOf(unitId)
      if (idx < 0) return fail('交付单元不在正式范围')
      v.formalUnitIds.splice(idx, 1)
      const stillUsed = this.requirements.some((r) => r.prep?.units.some((u) => u.id === unitId) && this.versions.some((ver) => ver.id !== versionId && ver.formalUnitIds.includes(unitId)))
      if (!stillUsed) {
        for (const r of this.requirements) {
          const u = r.prep?.units.find((x) => x.id === unitId)
          if (u) {
            const anyFormal = this.versions.some((ver) => ver.formalUnitIds.includes(unitId))
            if (!anyFormal) u.versionId = ''
          }
        }
      }
      const remainingReqUnits = this.versions.find((x) => x.id === versionId)!.formalUnitIds
      v.formalReqIds = this.requirements.filter((r) => (r.prep?.units ?? []).some((u) => remainingReqUnits.includes(u.id))).map((r) => r.id)
      this.pushHistory(v, '范围移出', `${unitId} 已从台账范围移出；仅台账移出不代表实际代码已移除`)
      this.recomputeGates()
      return ok(`${unitId} 已移出范围（台账层面），实际代码残留仍需核验`)
    },
    lockScope(versionId: string): Res {
      if (!this.can('version.scope')) return this.deny('锁定正式范围')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.formalUnitIds.length) return fail('正式范围为空，不能锁定')
      if (v.scopeLocked) return fail('范围已锁定')
      v.scopeLocked = true
      const node = v.nodes.find((n) => n.key === 'plan')
      if (node) {
        node.status = 'approved'
        node.note = `正式范围已批准锁定：${v.formalUnitIds.join('、')}`
      }
      this.pushHistory(v, '正式范围批准锁定', `${v.formalReqIds.join('、')} / ${v.formalUnitIds.join('、')}`)
      this.recomputeGates()
      return ok('正式范围已批准并锁定')
    },
    approveProgram(versionId: string): Res {
      if (!this.can('program.approve')) return this.deny('批准程序定版')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.scopeLocked) return fail('正式范围未锁定，不可程序定版')
      const baseline = this.versionBaseline(v)
      if (baseline === '未形成') return fail('范围需求没有有效的代码提交，无法形成程序基线')
      const gate = this.gates.find((g) => g.objectId === versionId && g.compute === 'version-program')
      const next = gate ? this.evaluateGate(gate) : null
      if (next && (next.status === '阻断' || next.status === '失效')) return fail(`程序定版受阻：${next.reason || next.evidence}`)
      v.programApproved = true
      v.programBaseline = baseline
      v.programApprovedBaseline = baseline
      const node = v.nodes.find((n) => n.key === 'program')
      if (node) {
        node.status = 'approved'
        node.note = `程序基线 ${baseline} 已定版批准`
      }
      this.pushHistory(v, '程序定版批准', `基线 ${baseline}；当前 Review 覆盖有效`)
      this.reviewTasks.filter((t) => t.layer === 'Version' && t.targetId === versionId).forEach((t) => {
        t.status = '已完成'
        t.baseline = baseline
      })
      this.recomputeGates()
      return ok(`程序定版已批准，基线 ${baseline}`)
    },
    editMaterial(versionId: string, note: string): Res {
      if (!this.can('version.material')) return this.deny('修改投产材料')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      const [maj, min] = v.materialVersion.replace('v', '').split('.').map(Number)
      v.materialVersion = `v${maj}.${(min || 0) + 1}`
      v.materialReviewed = false
      v.materialApproved = false
      const node = v.nodes.find((n) => n.key === 'material')
      if (node) {
        node.status = 'invalid'
        node.note = `材料更新为 ${v.materialVersion}，独立复核已失效`
      }
      this.pushHistory(v, '材料内容变更', `版本 ${v.materialVersion}：${note || '更新投产出脚本/配置'}；原独立复核失效`)
      this.notify('材料复核失效', `${v.id} 材料变更至 ${v.materialVersion}，需重新独立复核与材料定版。`, 'warning', 'version', v.id)
      this.recomputeGates()
      return ok(`材料已更新为 ${v.materialVersion}，旧复核/定版失效，需重新核验`)
    },
    reviewMaterial(versionId: string): Res {
      if (!this.can('material.review')) return this.deny('材料独立复核')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.materialReviewed) return fail('当前材料版本已完成独立复核')
      v.materialReviewed = true
      const node = v.nodes.find((n) => n.key === 'material')
      if (node) {
        node.status = 'pending'
        node.note = `材料 ${v.materialVersion} 已独立复核，待材料定版批准`
      }
      this.pushHistory(v, '材料独立复核', `${this.currentUser.name} 复核材料 ${v.materialVersion}`)
      this.recomputeGates()
      return ok(`材料 ${v.materialVersion} 独立复核通过`)
    },
    approveMaterial(versionId: string): Res {
      if (!this.can('version.material')) return this.deny('批准材料定版')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.materialReviewed) return fail('当前材料版本缺少有效独立复核，不得材料定版')
      v.materialApproved = true
      v.materialApprovedVersion = v.materialVersion
      const node = v.nodes.find((n) => n.key === 'material')
      if (node) {
        node.status = 'approved'
        node.note = `材料 ${v.materialVersion} 已定版批准`
      }
      this.pushHistory(v, '材料定版批准', `材料 ${v.materialVersion}`)
      this.recomputeGates()
      return ok(`材料 ${v.materialVersion} 定版已批准`)
    },
    approveTests(versionId: string): Res {
      if (!this.can('test.approve')) return this.deny('批准测试定版')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.testApproved) return fail('测试已定版')
      const gate = this.gates.find((g) => g.objectId === versionId && g.compute === 'version-test')
      const next = gate ? this.evaluateGate(gate) : null
      if (next && next.status !== '通过' && next.status !== '待检查') return fail(`测试定版受阻：${next.reason || next.evidence}`)
      if (next?.reason?.includes('缺少') || next?.reason?.includes('未锁定')) return fail(`测试定版受阻：${next.reason}`)
      if (next?.status === '阻断') return fail(`测试定版受阻：${next.reason || next.evidence}`)
      const report = `TEST-RPT-${v.id}-${v.formalUnitIds.join('-')}`
      v.testApproved = true
      v.testReportVersion = report
      const node = v.nodes.find((n) => n.key === 'test')
      if (node) {
        node.status = 'approved'
        node.note = `测试报告 ${report} 已定版`
      }
      this.pushHistory(v, '测试定版批准', `报告 ${report}`)
      this.recomputeGates()
      return ok(`测试定版已批准，报告 ${report}`)
    },
    authorizeItsm(versionId: string, authNo: string): Res {
      if (!this.can('version.itsm')) return this.deny('登记 ITSM 正式授权')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.itsm.ticket) return fail('未登记 ITSM 外部编号，不能形成授权')
      if (!authNo.trim()) return fail('请填写外部正式授权编号/凭证（模拟）')
      if (v.itsm.status === '已授权' && v.itsm.authBaseline === this.versionAuthFingerprint(v)) return fail('当前基线/材料/测试依据已存在有效授权')
      if (!v.programApproved || v.programApprovedBaseline !== this.versionBaseline(v) || !v.materialApproved || v.materialApprovedVersion !== v.materialVersion || !v.testApproved) return fail('三类定版未全部有效，不能登记 ITSM 正式授权')
      v.itsm.status = '已授权'
      v.itsm.authBaseline = this.versionAuthFingerprint(v)
      v.itsm.authExpires = `${v.window} 23:59`
      v.itsm.source = `${v.itsm.source ?? '模拟 ITSM'} / 授权凭证 ${authNo.trim()}`
      const node = v.nodes.find((n) => n.key === 'itsm')
      if (node) {
        node.status = 'approved'
        node.note = `${v.itsm.ticket} 已正式授权（${authNo.trim()}）`
      }
      this.pushHistory(v, 'ITSM 正式授权登记', `${authNo.trim()}；基线 ${v.itsm.authBaseline}`)
      this.recomputeGates()
      return ok('ITSM 正式授权已登记（模拟），就绪门禁重新核验')
    },
    recordExecution(versionId: string, outcome: '全部成功' | '部分成功', note: string): Res {
      if (!this.can('version.execute')) return this.deny('登记投产执行记录')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!this.versionReady(v)) return fail(`版本未就绪或授权/定版已失效，不可执行：${this.versionBlockers(v).join('；')}`)
      if (v.execution && v.execution.status !== '未执行' && v.execution.status !== '已回退') return fail('已登记执行结果，重复执行需先完成异常回退/补偿并重新授权')
      if (!note.trim()) return fail('请填写执行记录说明（合成）')
      const attempts = (v.execution?.attempts ?? 0) + 1
      if (v.verification) {
        v.verification.results = []
        v.verification.closed = false
      }
      const verifyNode = v.nodes.find((n) => n.key === 'verify')
      if (verifyNode) {
        verifyNode.status = 'pending'
        verifyNode.note = '待执行成功后的独立技术/业务验证'
      }
      v.execution = { runbookVersion: `RB-${v.id}-${v.materialVersion}`, status: outcome, actualScope: [...v.formalUnitIds], attempts, note: note.trim(), at: now() }
      const node = v.nodes.find((n) => n.key === 'execute')
      if (node) {
        node.status = outcome === '全部成功' ? 'done' : 'blocked'
        node.note = outcome === '全部成功' ? `第 ${attempts} 次尝试模拟执行全部成功，待独立验证` : `部分成功（第 ${attempts} 次尝试）：需异常处置/回退补偿与恢复验证，不得验证或关闭`
      }
      this.pushHistory(v, '投产执行记录（模拟）', `第 ${attempts} 次尝试 · ${outcome}：${note.trim()}；实际范围 ${v.formalUnitIds.join('、')}`)
      this.recomputeGates()
      return ok(`已登记模拟执行结果：${outcome}（第 ${attempts} 次尝试）`)
    },
    rollbackVersion(versionId: string, note: string): Res {
      if (!this.can('version.execute')) return this.deny('登记版本回退/补偿')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.execution || v.execution.status === '未执行') return fail('尚未执行，无需回退')
      if (v.execution.status !== '部分成功' && v.execution.status !== '全部成功') return fail('当前执行状态不可回退')
      if (!note.trim()) return fail('请填写回退/补偿与恢复说明')
      v.execution.status = '已回退'
      v.execution.note = `${v.execution.note}；回退/补偿：${note.trim()}`
      v.verification = { results: [], closed: false }
      v.itsm.status = '已失效'
      v.itsm.source = `${v.itsm.source ?? '模拟 ITSM'} / 执行异常回退后需重新授权`
      const execNode = v.nodes.find((n) => n.key === 'execute')
      if (execNode) {
        execNode.status = 'blocked'
        execNode.note = '已登记回退/补偿；需重新履行授权并再次执行与恢复验证'
      }
      const itsmNode = v.nodes.find((n) => n.key === 'itsm')
      if (itsmNode) {
        itsmNode.status = 'invalid'
        itsmNode.note = '执行异常回退后正式授权已失效，需重新登记授权'
      }
      const verifyNode = v.nodes.find((n) => n.key === 'verify')
      if (verifyNode) {
        verifyNode.status = 'pending'
        verifyNode.note = '回退后待恢复验证'
      }
      this.pushHistory(v, '投产执行回退/补偿（模拟）', `${note.trim()}；授权失效，需重新授权后执行并验证`)
      this.notify('版本回退后授权失效', `${v.id} 已登记回退/补偿，需重新授权并执行成功后才能验证。`, 'warning', 'version', v.id)
      this.recomputeGates()
      return ok('已登记回退/补偿；原授权失效，需重新登记正式授权并执行成功后才能验证与关闭')
    },
    verifyVersionUnit(versionId: string, unitId: string, tech: boolean, biz: boolean, evidence: string): Res {
      if (!this.can('version.verify')) return this.deny('独立投产验证')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.execution || v.execution.status === '未执行') return fail('尚未登记投产执行结果，不可验证')
      if (v.execution.status !== '全部成功') return fail(`当前执行状态为「${v.execution.status}」，必须先完成回退/补偿、重新授权并执行成功，不得验证或关闭`)
      if (!v.formalUnitIds.includes(unitId)) return fail('交付单元不在本版本正式范围')
      if (!evidence.trim()) return fail('请填写验证证据（合成）')
      if (!v.verification) v.verification = { results: [], closed: false }
      const existing = v.verification.results.find((r) => r.unitId === unitId)
      if (existing) Object.assign(existing, { tech, biz, evidence: evidence.trim(), verifiedBy: this.currentUser.name })
      else v.verification.results.push({ unitId, tech, biz, evidence: evidence.trim(), verifiedBy: this.currentUser.name })
      let reqId = ''
      for (const r of this.requirements) {
        const u = r.prep?.units.find((x) => x.id === unitId)
        if (u) {
          reqId = r.id
          if (tech && biz) {
            u.status = '已交付'
            this.ensureStageData(r, 'verify')
            if (r.verify) {
              const res = r.verify.results.find((x) => x.unitId === unitId)
              if (res) Object.assign(res, { techDone: tech, bizDone: biz, evidence: evidence.trim(), verifiedBy: this.currentUser.name })
              r.verify.actualVersion = v.id
              const applicable = r.verify.results.filter((x) => {
                const unit = r.prep?.units.find((uu) => uu.id === x.unitId)
                return unit?.versionId === v.id
              })
              r.verify.closed = applicable.length > 0 && applicable.every((x) => x.techDone && x.bizDone)
              if (r.verify.closed) {
                r.delivery = '已验证'
                r.currentStage = 'close'
                this.ensureStageData(r, 'close')
                this.pushHistory(r, '投产验证通过', `${v.id} 交付单元 ${unitId} 技术/业务验证完成`)
                if (!this.gates.some((g) => g.objectId === r.id && g.compute === 'requirement-verify')) {
                  this.gates.push({ id: `G-${r.id.slice(-3)}-VER`, objectType: 'requirement', objectId: r.id, stage: '投产验证', rule: '独立投产验证', compute: 'requirement-verify', status: '待检查', basis: v.id, evidence: '', ownerId: 'u-shen', due: r.plannedEnd, reason: '', blocking: true, waivable: false, history: [] })
                }
              }
            }
          }
        }
      }
      const allDone = v.formalUnitIds.every((id) => {
        const r = v.verification!.results.find((x) => x.unitId === id)
        return r?.tech && r?.biz
      })
      if (allDone) {
        v.verification.closed = true
        const node = v.nodes.find((n) => n.key === 'verify')
        if (node) {
          node.status = 'approved'
          node.note = '全部发布单元技术/业务验证通过'
        }
        this.pushHistory(v, '独立投产验证通过', `${v.formalUnitIds.length} 个交付单元验证完成`)
      }
      this.recomputeGates()
      return ok(allDone ? '全部交付单元验证通过，可关闭版本' : `已记录 ${unitId} 验证结果，仍有单元待验证`)
    },
    closeVersion(versionId: string): Res {
      if (!this.can('version.close')) return this.deny('关闭版本')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.verification?.closed) return fail('存在部分交付或未完成的必需验证，不得整体关闭')
      if (v.verification.results.some((r) => !r.tech || !r.biz)) return fail('存在未验证通过的发布单元')
      const node = v.nodes.find((n) => n.key === 'close')
      if (node) {
        node.status = 'approved'
        node.note = '全部验证完成，版本关闭'
      }
      v.status = '已关闭'
      this.pushHistory(v, '版本关闭', '全部发布单元验证通过，证据包固定')
      return ok('版本已关闭')
    },
    requestReversion(versionId: string, reason: string): Res {
      if (!this.can('version.reversion')) return this.deny('申请重定版')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.programApproved || v.programApprovedBaseline === this.versionBaseline(v)) return fail('当前不存在需要重定版的有效定版失效')
      if (!reason.trim()) return fail('请填写重定版原因')
      if (this.approvals.some((a) => a.status === 'pending' && a.onApprove === `reversion:${versionId}`)) return fail('重定版申请已在办理中')
      v.reversion = { reason: reason.trim(), newBaseline: this.versionBaseline(v), approved: false, submittedAt: now() }
      this.approvals.unshift({ id: `AP-${Date.now().toString().slice(-5)}`, title: `版本重定版申请：${v.id}`, objectType: 'version', objectId: v.id, objectLabel: `${v.id} 重定版`, requiredRole: 'RM', status: 'pending', requestedBy: this.currentUser.name, requestedAt: now(), detail: `原因：${reason.trim()}；原基线 ${v.programApprovedBaseline} → 新基线 ${this.versionBaseline(v)}`, onApprove: `reversion:${versionId}` })
      this.pushHistory(v, '提交重定版申请', reason.trim())
      return ok('重定版申请已提交，等待批准并重新核验')
    },
    launchReversionShadow(versionId: string): Res {
      if (!this.can('version.scope')) return this.deny('特殊定版预检')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      this.pushHistory(v, '重定版预检', '检查旧记录保留、当前基线与影响范围，不修改已批准内容')
      return ok('已记录重定版预检，旧定版记录保留')
    },

    // ---------- AI ----------
    contextVersion(task: Pick<AiTask, 'targetType' | 'targetId' | 'type'>): string {
      if (task.targetType === 'requirement') {
        const req = this.requirements.find((r) => r.id === task.targetId)
        return req ? `rev${req.rev}` : ''
      }
      if (task.targetType === 'version') {
        const v = this.versions.find((x) => x.id === task.targetId)
        return v ? `${this.versionBaseline(v)}|${v.materialVersion}|${v.scopeLocked ? 'locked' : 'open'}` : ''
      }
      if (task.targetType === 'code') {
        const req = this.requirements.find((r) => r.id === task.targetId)
        return req?.dev?.commits.length ? `commit-${req.dev.commits[req.dev.commits.length - 1].id}` : 'commit-none'
      }
      return 'production-1'
    },
    isAiExpired(task: AiTask): boolean {
      return task.status === 'completed' && task.inputVersion !== this.contextVersion(task)
    },
    runAi(type: AiType, targetType: AiTask['targetType'], targetId: string, options?: { fail?: boolean }): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('运行 AI 模拟任务')
      if (options?.fail) {
        const t: AiTask = { id: `AI-${Date.now().toString().slice(-5)}`, type, title: this.aiTitle(type), targetType, targetId, stageLabel: this.aiStage(type), inputVersion: this.contextVersion({ targetType, targetId, type }), status: 'failed', createdAt: now(), actorName: this.currentUser.name, materials: this.aiMaterials(type, targetType, targetId), outputs: [], decision: 'pending', note: '模拟执行失败：输入材料不可读或模型响应超时，未产生任何候选。' }
        this.aiTasks.unshift(t)
        this.log('AI 任务失败（模拟）', `${t.id} ${t.title}`)
        return fail('AI 模拟任务执行失败，未产生候选，可重试或取消')
      }
      const inputVersion = this.contextVersion({ targetType, targetId, type })
      const outputs = this.buildAiOutputs(type, targetId)
      const t: AiTask = { id: `AI-${Date.now().toString().slice(-5)}`, type, title: this.aiTitle(type), targetType, targetId, stageLabel: this.aiStage(type), inputVersion, status: 'completed', createdAt: now(), actorName: this.currentUser.name, materials: this.aiMaterials(type, targetType, targetId), outputs, decision: 'pending' }
      this.aiTasks.unshift(t)
      this.log('运行 AI 模拟任务', `${t.id} ${t.title}（输入 ${inputVersion}）`)
      return ok(`${t.title} 已完成，生成 ${outputs.length} 项候选，等待人工选择`)
    },
    simulateTerminalAi(type: AiType, targetType: AiTask['targetType'], targetId: string, mode: 'failed' | 'cancelled'): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('运行 AI 模拟任务')
      const inputVersion = this.contextVersion({ targetType, targetId, type })
      const t: AiTask = { id: `AI-${Date.now().toString().slice(-5)}`, type, title: this.aiTitle(type), targetType, targetId, stageLabel: this.aiStage(type), inputVersion, status: mode, createdAt: now(), actorName: this.currentUser.name, materials: this.aiMaterials(type, targetType, targetId), outputs: [], decision: 'pending', note: mode === 'failed' ? '模拟执行失败：输入材料不可读或模型响应超时，未产生任何候选。' : '模拟运行中被用户取消：未产生任何候选，不伪造完成。' }
      this.aiTasks.unshift(t)
      this.log(mode === 'failed' ? 'AI 任务失败（模拟）' : 'AI 任务取消（模拟）', `${t.id} ${t.title}`)
      return fail(mode === 'failed' ? 'AI 模拟任务执行失败，未产生候选，可重试或取消' : 'AI 模拟任务已取消，未产生候选')
    },
    aiTitle(type: AiType): string {
      return ({ 'question-detect': '识别需求疑问', 'spec-diff': '生成规格差异候选', 'task-split': '拆解研发任务', 'design-coverage': '设计覆盖检查', 'test-cases': '生成测试用例候选', 'version-readiness': '分析版本就绪风险', 'code-review': '生成 Review 复核候选', retro: '生成复盘行动候选' } as Record<AiType, string>)[type]
    },
    aiStage(type: AiType): string {
      return ({ 'question-detect': '接收/分析', 'spec-diff': '分析', 'task-split': '计划', 'design-coverage': '设计', 'test-cases': 'SIT/UAT', 'version-readiness': 'ITSM 与就绪', 'code-review': '开发/代码审查', retro: '复盘与改进' } as Record<AiType, string>)[type]
    },
    aiMaterials(type: AiType, targetType: string, targetId: string): string[] {
      const req = this.requirements.find((r) => r.id === targetId)
      if (type === 'question-detect') return [req?.rawMaterial ? `${req.upstream} 原始材料` : '需求草稿', '规格草稿']
      if (type === 'spec-diff') return ['原始材料', '当前规格与疑问答复']
      if (type === 'task-split') return ['规格与验收标准', '团队容量日历']
      if (type === 'design-coverage') return ['规格条目', '设计文档']
      if (type === 'test-cases') return ['规格条目', '验收标准', '设计基线']
      if (type === 'version-readiness') return ['版本范围与门禁', '当前门禁核验结果']
      if (type === 'code-review') return ['当前 Commit 差异', '专业规则 CR-JAVA-001']
      return ['INC-001 时间线', 'PRB-001 根因记录']
    },
    buildAiOutputs(type: AiType, targetId: string): AiOutput[] {
      const req = this.requirements.find((r) => r.id === targetId)
      const mk = (idx: number, title: string, detail: string, extra: Partial<AiOutput>): AiOutput => ({ id: `OUT-${idx + 1}`, title, detail, sources: [], facts: [], assumptions: [], gaps: [], ...extra })
      if (type === 'question-detect') {
        const existing = new Set(req?.analysis?.questions.map((q) => q.text) ?? [])
        const candidates = [
          { title: '“库存状态”字典口径未明确', detail: '原文仅描述按库存状态筛选，未指定字典版本及是否包含“冻结中”“待复核”。', blocking: true, question: '“库存状态”字典口径采用哪一套？是否包含“冻结中”与“待复核”？' },
          { title: '“统计日期”取值时点未明确', detail: '未说明统计日期按业务日终还是账务日切时点取值。', blocking: false, question: '“统计日期”采用业务日终时点还是账务日切时点？' },
          { title: '筛选条件的组合逻辑未说明', detail: '库存状态与统计日期是同时满足还是可独立查询未明确。', blocking: false, question: '库存状态与统计日期筛选项采用“同时满足”还是可独立查询？' },
        ].filter((c) => !existing.has(c.question))
        if (!candidates.length) return [mk(0, '未发现新的阻断疑问', '已采纳的疑问覆盖当前原文歧义；可继续补充规格或提交评审。', { sources: [req?.upstream ?? '原始材料'], facts: ['当前疑问列表已包含识别结果'], assumptions: [], gaps: [], actionable: 'advice' })]
        return candidates.map((c, i) => mk(i, c.title, c.detail, { sources: [`${req?.upstream ?? '原始材料'} 原文段落`], facts: ['原始需求文本存在歧义'], assumptions: ['以业务主数据字典为准'], gaps: ['缺少明确口径'], actionable: 'question', payload: { blocking: c.blocking, question: c.question } }))
      }
      if (type === 'spec-diff') {
        const q = req?.analysis?.questions.find((x) => x.answer) ?? null
        const specs = req?.analysis?.specs ?? []
        const s2 = specs.find((s) => s.id === 'S02') ?? specs[specs.length - 1]
        const answer = q?.answer ?? '以业务确认的答复为准'
        return [
          mk(0, `${s2?.id ?? 'S01'} 规格文本按业务答复更新`, `将规格描述中的“待业务确认”替换为业务答复：「${answer}」`, { before: s2?.text ?? '（当前规格）', after: s2 ? s2.text.includes('待业务确认') ? s2.text.replace('待业务确认', answer) : `${s2.text}（依据答复：${answer}）` : answer, sources: [`${q?.id ?? 'Q'} 业务答复`, `${s2?.id ?? 'S'} 当前版本`], facts: [answer], assumptions: [], gaps: [], actionable: 'spec', payload: { specId: s2?.id, answer } }),
        ]
      }
      if (type === 'task-split') {
        return [
          mk(0, '筛选条件与查询接口调整', '调整查询接口接收库存状态与统计日期参数，补充单元测试。估算 12h，建议负责人 唐工。', { sources: ['S01', 'S02'], facts: ['涉及查询接口与前端筛选区'], assumptions: ['复用现有筛选组件'], gaps: [], actionable: 'task', payload: { title: '筛选条件与查询接口调整', ownerId: 'u-tang', estimateH: 12, stage: 'dev', deliverable: '接口调整与单元测试', acceptance: '接口支持两个筛选条件', start: '2026-12-21', end: '2026-12-23' } }),
          mk(1, '对账工作台前端筛选区开发', '新增状态多选与日期区间控件、已选条件标签。估算 10h，建议负责人 唐工。', { sources: ['S01', 'S02', 'AT01'], facts: ['前端需展示已选条件标签'], assumptions: [], gaps: [], actionable: 'task', payload: { title: '对账工作台前端筛选区开发', ownerId: 'u-tang', estimateH: 10, stage: 'dev', deliverable: '筛选区组件', acceptance: '筛选条件可展示与清除', start: '2026-12-21', end: '2026-12-24' } }),
          mk(2, '筛选联调与边界验证', '联调组合筛选与空结果场景并补充验证记录。估算 8h，建议负责人 陈工（注意：本周陈工容量已满，将产生 8h 冲突）。', { sources: ['AT01', 'AT02'], facts: ['陈工在 2026-12-21 周已分配 32h，可用容量 32h'], assumptions: [], gaps: ['需协调资源或调整负责人'], actionable: 'task', payload: { title: '筛选联调与边界验证', ownerId: 'u-chen', estimateH: 8, stage: 'dev', deliverable: '联调记录', acceptance: '组合筛选场景验证通过', start: '2026-12-24', end: '2026-12-25', conflict: true } }),
        ]
      }
      if (type === 'design-coverage') {
        const specs = req?.analysis?.specs ?? []
        const designText = JSON.stringify(req?.design ?? {})
        const missing = specs.filter((s) => !designText.includes(s.id))
        return [
          mk(0, missing.length ? `覆盖缺口：${missing.map((s) => s.id).join('、')} 未在设计章节显式引用` : '规格条目均已在设计中引用', missing.length ? '设计章节未逐条引用规格编号，建议补充覆盖映射与异常场景说明。' : '覆盖检查通过，可提交设计评审。', { sources: specs.map((s) => `${s.id} ${s.title}`).concat(['设计文档']), facts: ['逐条比对规格条目与设计章节'], assumptions: ['设计覆盖以当前规格版本为准'], gaps: missing.length ? [`缺少 ${missing.map((s) => s.id).join('、')} 的显式设计说明`] : [], actionable: 'design' }),
          mk(1, '异常场景与未知影响提示', '建议补充筛选条件非法组合、无结果状态及接口参数缺失的异常设计说明。', { sources: ['AT01', 'AT02'], facts: [], assumptions: ['异常提示沿用现有交互规范'], gaps: ['未明确接口参数缺失时的返回结构'], actionable: 'design' }),
        ]
      }
      if (type === 'test-cases') {
        const specs = req?.analysis?.specs ?? []
        const specRef = specs[0]?.id ?? 'S01'
        return [
          mk(0, '正常场景：选择单个筛选条件', '选择任一有效值后，列表仅展示匹配记录。', { sources: [specRef], facts: ['规格定义筛选能力'], assumptions: [], gaps: [], actionable: 'testcase', payload: { title: '单条件筛选结果正确', type: '正常', specRef, expected: '仅展示匹配记录' } }),
          mk(1, '异常场景：非法日期区间', '结束日期早于开始日期时提示并阻止查询。', { sources: [specRef], facts: [], assumptions: ['沿用现有日期控件校验'], gaps: [], actionable: 'testcase', payload: { title: '非法日期区间提示', type: '异常', specRef, expected: '提示区间不合法且不发起查询' } }),
          mk(2, '边界场景：清空全部筛选条件', '清空后恢复默认列表并移除已选标签。', { sources: ['AT01', 'AT02'], facts: [], assumptions: [], gaps: [], actionable: 'testcase', payload: { title: '清空筛选恢复默认列表', type: '边界', specRef, expected: '恢复默认列表且无筛选标签' } }),
        ]
      }
      if (type === 'version-readiness') {
        const v = this.versions.find((x) => x.id === targetId)
        const blockers = v ? this.versionBlockers(v) : []
        return [mk(0, `${targetId} 就绪风险分析`, blockers.length ? `当前存在 ${blockers.length} 项阻断：${blockers.join('；')}。` : '当前未识别到阻断。', { sources: ['版本当前门禁与范围'], facts: blockers.length ? blockers : ['版本就绪核验通过'], assumptions: [], gaps: blockers.filter((b) => b.includes('缺少') || b.includes('未申请') || b.includes('未定版')), actionable: 'advice' })]
      }
      if (type === 'code-review') {
        const open = req?.dev?.issues.find((i) => i.status === 'open') ?? req?.dev?.issues[0]
        return [mk(0, open ? `${open.id} 复核建议` : '未发现待复核问题', open ? `针对「${open.title}」：${open.aiSuggestion ?? open.description}。AI 仅提供候选建议，不代替人工复核与裁决。` : '当前无未关闭问题。', { sources: [`Commit ${open?.commitId ?? '当前'} ${open?.file ?? ''}:${open?.line ?? ''}`, 'CR-JAVA-001'], facts: open ? [open.description] : [], assumptions: ['调用方以异常中断后续流程'], gaps: ['需人工核验调用链与证据充分度'], actionable: 'review-suggestion' })]
      }
      return [
        mk(0, '候选检查规则：异常必须中断并告警', '将“批处理异常被吞”纳入上线前专项检查清单，验证根因确认后生效。', { sources: ['PRB-001 根因假设 H1'], facts: ['事件表现为批量中断'], assumptions: ['根因确认后适用'], gaps: ['根因尚未最终确认'], actionable: 'advice' }),
        mk(1, '候选 Review 规则：catch 块禁止静默吞异常', '作为专业代码规则候选，需独立验证与审核发布后才生效。', { sources: ['INC-001 时间线'], facts: [], assumptions: [], gaps: ['需规则负责人验证'], actionable: 'advice' }),
      ]
    },
    adoptAi(taskId: string, outputIds?: string[], reason?: string): Res {
      if (!this.can('ai.adopt') && !AI_ROLES.includes(this.role)) return this.deny('采纳 AI 候选')
      const task = this.aiTasks.find((t) => t.id === taskId)
      if (!task) return fail('AI 任务不存在')
      if (task.status !== 'completed') return fail('任务未成功完成，无法采纳')
      if (task.decision === 'rejected') return fail('任务已驳回')
      if (this.isAiExpired(task)) return fail('输入版本已变化，候选已过期，禁止直接采纳；请基于新版本重新执行')
      const selected = task.outputs.filter((o) => !outputIds || outputIds.includes(o.id))
      if (!selected.length) return fail('请选择要采纳的候选')
      for (const o of selected) this.applyAiOutput(task, o)
      const adoptedCount = task.outputs.filter((o) => o.adopted).length
      task.decision = adoptedCount === task.outputs.length ? 'adopted' : 'partial'
      task.note = reason || `人工采纳 ${selected.length} 项`
      this.log('采纳 AI 候选', `${task.id}：${selected.map((o) => o.title).join('、')}`)
      this.recomputeGates()
      return ok(`已采纳 ${selected.length} 项候选到源草稿；正式生效仍需按源业务流程办理`)
    },
    rejectAi(taskId: string, reason: string): Res {
      const task = this.aiTasks.find((t) => t.id === taskId)
      if (!task) return fail('AI 任务不存在')
      if (task.decision === 'adopted' || task.decision === 'partial') return fail('已采纳候选的任务不可整体驳回')
      if (!reason.trim()) return fail('请填写驳回原因')
      task.decision = 'rejected'
      task.rejectReason = reason.trim()
      this.log('驳回 AI 候选', `${task.id}：${reason.trim()}`)
      return ok('已驳回并记录原因，不修改源草稿')
    },
    applyAiOutput(task: AiTask, output: AiOutput) {
      output.adopted = true
      const req = this.requirements.find((r) => r.id === task.targetId)
      if (task.type === 'question-detect' && output.actionable === 'question' && req?.analysis) {
        const q = output.payload as { blocking?: boolean; question?: string }
        const id = `Q-${String(req.analysis.questions.length + 1).padStart(3, '0')}`
        const qq: Question = { id, text: q.question ?? output.title, proposer: 'AI 助手', ownerId: req.ownerId, answererId: 'u-gu', due: '2026-12-25', blocking: Boolean(q.blocking), status: 'pending', sourceRef: req.upstream, aiGenerated: true }
        req.analysis.questions.push(qq)
        this.touch(req, '采纳 AI 疑问候选', `${id} ${qq.text}${qq.blocking ? '（阻断）' : ''}，已进入疑问列表`)
      } else if (task.type === 'spec-diff' && output.actionable === 'spec' && req?.analysis) {
        const p = output.payload as { specId?: string }
        const spec = req.analysis.specs.find((s) => s.id === p.specId) ?? req.analysis.specs[0]
        if (spec && output.after) {
          spec.text = output.after
          spec.version += 1
          ;(req.analysis as AnalysisData).reviewStatus = 'none'
          this.touch(req, '采纳 AI 规格修改候选', `${spec.id} 更新为 v${spec.version}：${output.after}`)
        }
      } else if (task.type === 'task-split' && output.actionable === 'task' && req) {
        const p = output.payload as { title: string; ownerId: string; estimateH: number; stage: StageKey; deliverable: string; acceptance: string; start: string; end: string }
        const seq = this.tasks.length + 1
        const id = `T-${String(seq + 300).padStart(3, '0')}`
        this.tasks.push({ id, requirementId: req.id, title: p.title, stage: p.stage, ownerId: p.ownerId, collaborators: [], estimateH: p.estimateH, actualH: 0, start: p.start, end: p.end, status: '待办', progress: 0, deps: [], leaf: true, versionId: req.candidateVersions[0], week: '2026-12-21', deliverable: p.deliverable, acceptance: p.acceptance, source: `${req.id} / 计划阶段` })
        if (!req.candidateVersions.length) req.candidateVersions.push('V1.2.0')
        this.touch(req, '采纳 AI 任务候选', `${id} ${p.title}（${this.userName(p.ownerId)} ${p.estimateH}h）`)
      } else if (task.type === 'design-coverage' && req?.design) {
        if (!req.design.summary.trim()) {
          const ids = (req.analysis?.specs ?? []).map((s) => s.id).join('、') || '当前规格'
          req.design.summary = `基于规格 ${ids} 的初步设计方案：${output.detail}`
        }
        if (!req.design.sections.length || output.actionable === 'design') {
          req.design.sections.push({ title: '设计要点（AI 候选，人工采纳）', content: output.detail })
        }
        if (!req.design.impacts.length) {
          req.design.impacts = (req.analysis?.specs ?? []).map((s) => `${s.title}相关模块`)
        }
        req.design.coverageChecked = true
        req.design.reviewStatus = 'none'
        this.touch(req, '采纳 AI 设计覆盖检查', '覆盖检查结论已采纳，补正设计缺口后可提交评审')
      } else if (task.type === 'test-cases' && output.actionable === 'testcase' && req?.sit) {
        const p = output.payload as { title: string; type: TestCase['type']; specRef: string; expected: string }
        if (!req.sit) this.ensureStageData(req, 'sit')
        const tcId = `TC-${String(req.sit.cases.length + 1).padStart(2, '0')}`
        if (req.sit.cases.some((c) => c.title === p.title)) return
        req.sit.cases.push({ id: tcId, title: p.title, type: p.type, specRef: p.specRef, expected: p.expected, status: 'candidate' })
        this.touch(req, '采纳 AI 测试用例候选', `${tcId} ${p.title}（候选，待测试负责人纳入）`)
      } else if (task.type === 'version-readiness') {
        const v = this.versions.find((x) => x.id === task.targetId)
        if (v) {
          this.managementFocus.unshift({ id: `MF-${Date.now().toString().slice(-4)}`, title: output.detail.slice(0, 80), source: `版本 ${v.id} / AI ${task.id}`, ownerId: v.ownerId, status: '跟踪中' })
          this.pushHistory(v, '采纳 AI 就绪分析', '分析结论加入管理关注，不改变门禁状态')
        }
      } else if (task.type === 'retro') {
        const retro = this.retros[0]
        if (retro) {
          const exists = retro.actions.some((a) => a.title.includes(output.title.slice(0, 10)))
          if (!exists) {
            retro.actions.push({ id: `ACT-${String(retro.actions.length + 1).padStart(3, '0')}`, category: output.title.includes('Review') ? 'Review规则' : '检查规则', title: `候选：${output.title}`, ownerId: 'u-zhou', due: '2026-12-30', status: '草稿' })
            this.auditLog.unshift({ at: now(), actor: this.currentUser.name, action: '采纳 AI 复盘候选', detail: output.title })
          }
        }
      }
    },

    // ---------- code review / tasks / resources ----------
    addTask(input: { requirementId: string; title: string; ownerId: string; estimateH: number; stage?: StageKey; deliverable?: string; acceptance?: string; versionId?: string }): Res {
      if (!this.can('task.update') && !this.can('resource.approve')) return this.deny('新增/安排任务')
      const req = this.requirements.find((r) => r.id === input.requirementId)
      if (!req) return fail('需求不存在')
      const seq = this.tasks.length + 1
      const id = `T-${String(seq + 400).padStart(3, '0')}`
      this.tasks.push({ id, requirementId: input.requirementId, title: input.title, stage: input.stage ?? 'dev', ownerId: input.ownerId, collaborators: [], estimateH: input.estimateH, actualH: 0, start: '2026-12-21', end: '2026-12-23', status: '待办', progress: 0, deps: [], leaf: true, versionId: input.versionId ?? req.candidateVersions[0], week: '2026-12-21', deliverable: input.deliverable ?? '任务成果', acceptance: input.acceptance ?? '按交付标准验收', source: `${req.id} / 人工新增` })
      const cap = this.capacity(input.ownerId)
      this.log('新增任务', `${id} ${input.title} → ${this.userName(input.ownerId)} ${input.estimateH}h`)
      this.pushHistory(req, '新增计划任务', `${id} ${input.title}（${this.userName(input.ownerId)} ${input.estimateH}h）`)
      if (cap.conflict > 0) this.notify('资源容量冲突', `${this.userName(input.ownerId)} 本周产生 ${cap.conflict}h 容量缺口，请预演调整方案。`, 'warning', 'task', id)
      return ok(cap.conflict > 0 ? `已新增任务 ${id}，触发容量冲突：${this.userName(input.ownerId)} 缺口 ${cap.conflict}h` : `已新增任务 ${id}`)
    },
    requestReassign(taskId: string, newOwnerId: string, reason: string): Res {
      if (!this.can('task.update') && !this.can('resource.approve')) return this.deny('提交资源调整审批')
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) return fail('任务不存在')
      if (task.ownerId === newOwnerId) return fail('新负责人与原负责人相同')
      if (!reason.trim()) return fail('请填写调整原因')
      const pending = this.approvals.find((a) => a.status === 'pending' && a.onApprove === `reassign:${taskId}:${newOwnerId}`)
      if (pending) return fail('相同调整方案已在审批中')
      this.approvals.unshift({ id: `AP-${Date.now().toString().slice(-5)}`, title: `任务调整审批：${taskId} → ${this.userName(newOwnerId)}`, objectType: 'task', objectId: taskId, objectLabel: `${taskId} ${task.title}`, requiredRole: 'PM', status: 'pending', requestedBy: this.currentUser.name, requestedAt: now(), detail: `原因：${reason.trim()}；原负责人 ${this.userName(task.ownerId)}，新负责人 ${this.userName(newOwnerId)}，工量 ${task.estimateH}h。审批前不改变正式分配。`, onApprove: `reassign:${taskId}:${newOwnerId}` })
      return ok('调整方案已提交审批；批准前不改变正式分配')
    },
    runCodeScan(reqId: string): Res {
      if (!this.can('review.verify') && !this.can('dev.commit')) return this.deny('重新执行审查任务')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      const last = req.dev.commits[req.dev.commits.length - 1]
      if (!last) return fail('无可审查提交')
      this.reviewTasks.unshift({ id: `RV-${Date.now().toString().slice(-4)}`, layer: 'Commit', target: `${last.id} ${last.message}`, targetId: reqId, ruleVersion: 'CR-JAVA-001 v1.3', baseline: last.baseline, status: req.dev.issues.some((i) => i.status === 'open') ? '已阻断' : '已完成', issues: req.dev.issues.filter((i) => i.status === 'open').length, attempt: 1, at: now() })
      this.log('执行审查任务', `${reqId} / ${last.id}`)
      return ok(`已对当前基线 ${last.id} 完成审查（模拟），覆盖按实际目标记录`)
    },
    approveApproval(id: string, comment: string): Res {
      const ap = this.approvals.find((a) => a.id === id)
      if (!ap) return fail('审批事项不存在')
      if (ap.status !== 'pending') return fail('审批已办理，不能重复处理')
      if (this.role !== ap.requiredRole) return fail(`当前角色无权批准，需要 ${ap.requiredRole} 角色（办理前请切换模拟角色）`)
      const code = ap.onApprove ?? ''
      const [kind, a1, a2, a3] = code.split(':')
      if (kind === 'analysis-approve') {
        const req = this.requirements.find((r) => r.id === a1)
        if (!req?.analysis) return fail('需求不存在')
        const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
        if (blocking.length) return fail('阻断疑问未关闭，不能通过评审')
        req.analysis.reviewStatus = 'approved'
        req.analysis.reviewComment = comment || '评审通过'
        req.currentStage = 'project'
        this.ensureStageData(req, 'project')
        this.touch(req, '分析评审通过', `批准人 ${this.currentUser.name}：${comment || '评审通过'}；进入立项阶段`)
      } else if (kind === 'plan-approve') {
        const res = this.approvePlan(a1)
        if (!res.ok) return res
      } else if (kind === 'design-approve') {
        const req = this.requirements.find((r) => r.id === a1)
        if (!req?.design) return fail('设计不存在')
        req.design.reviewStatus = 'approved'
        req.currentStage = 'dev'
        this.ensureStageData(req, 'dev')
        this.ensureDevGate(req)
        this.touch(req, '设计评审通过', `批准人 ${this.currentUser.name}；进入开发阶段`)
      } else if (kind === 'scope') {
        const v = this.versions.find((x) => x.id === a1)
        const req = this.requirements.find((r) => r.id === a3)
        if (!v || !req) return fail('版本或需求不存在')
        if (!v.formalUnitIds.includes(a2)) {
          v.formalUnitIds.push(a2)
          v.formalReqIds.push(a3)
        }
        this.pushHistory(v, '范围纳入审批通过', `${a2}（${a3}）正式纳入范围；批准人 ${this.currentUser.name}`)
      } else if (kind === 'reassign') {
        const task = this.tasks.find((t) => t.id === a1)
        if (!task) return fail('任务不存在')
        const old = this.userName(task.ownerId)
        task.ownerId = a2
        const relatedReq = this.requirements.find((r) => r.id === task.requirementId)
        if (relatedReq) this.pushHistory(relatedReq, '批准任务调整', `${task.id} 负责人 ${old} → ${this.userName(a2)}（审批 ${ap.id}）`)
        this.log('资源调整生效', `${task.id} → ${this.userName(a2)}`)
        this.notify('资源调整已生效', `${task.id} 负责人已调整为 ${this.userName(a2)}，源任务与资源计划同步。`, 'success', 'task', task.id)
      } else if (kind === 'maintenance-auth') {
        const m = this.maintenances.find((x) => x.id === a1)
        if (!m) return fail('维护申请不存在')
        if (!m.reviewValid) return fail('脚本独立复核已失效，不能授权')
        m.authStatus = '已授权'
        m.authScriptVersion = m.scriptVersion
        this.pushHistory(m, '正式维护授权', `授权脚本 ${m.scriptVersion}，批准人 ${this.currentUser.name}`)
        this.recomputeGates()
      } else if (kind === 'reversion') {
        const v = this.versions.find((x) => x.id === a1)
        if (!v?.reversion) return fail('重定版申请不存在')
        const baseline = this.versionBaseline(v)
        v.programApproved = true
        v.programBaseline = baseline
        v.programApprovedBaseline = baseline
        v.programApproved = true
        v.reversion.approved = true
        v.reversion.newBaseline = baseline
        v.reversion.approvedAt = now()
        v.itsm.status = v.itsm.status === '已授权' ? '已失效' : v.itsm.status
        if (v.materialApproved) {
          v.materialApproved = false
          v.materialReviewed = false
        }
        v.testApproved = false
        const node = v.nodes.find((n) => n.key === 'program')
        if (node) {
          node.status = 'approved'
          node.note = `重定版批准：新基线 ${baseline}`
        }
        const revNode = v.nodes.find((n) => n.key === 'reversion')
        if (revNode) {
          revNode.status = 'done'
          revNode.note = `重定版批准：${v.reversion.reason}`
        }
        v.status = '重定版已批准'
        this.pushHistory(v, '重定版批准', `新基线 ${baseline}；材料/测试/ITSM 需重新复核`)
        this.notify('重定版已批准', `${v.id} 新基线 ${baseline}，需重新完成材料复核、测试定版与 ITSM 核验。`, 'warning', 'version', v.id)
        this.recomputeGates()
      } else if (kind === 'production-fix') {
        // reserved
      }
      ap.status = 'approved'
      ap.decidedBy = this.currentUser.name
      ap.decidedAt = now()
      ap.comment = comment || '同意'
      this.log('审批通过', `${ap.id} ${ap.title}`)
      this.recomputeGates()
      return ok(`已批准：${ap.title}`)
    },
    rejectApproval(id: string, comment: string): Res {
      const ap = this.approvals.find((a) => a.id === id)
      if (!ap) return fail('审批事项不存在')
      if (ap.status !== 'pending') return fail('审批已办理')
      if (this.role !== ap.requiredRole) return fail(`当前角色无权驳回，需要 ${ap.requiredRole} 角色`)
      if (!comment.trim()) return fail('驳回必须填写原因')
      ap.status = 'rejected'
      ap.decidedBy = this.currentUser.name
      ap.decidedAt = now()
      ap.comment = comment.trim()
      if (ap.onApprove?.startsWith('analysis-approve:')) {
        const req = this.requirements.find((r) => r.id === ap.objectId)
        if (req?.analysis) {
          req.analysis.reviewStatus = 'none'
          this.touch(req, '分析评审退回', comment.trim())
        }
      }
      if (ap.onApprove?.startsWith('reversion:')) {
        const v = this.versions.find((x) => x.id === ap.objectId)
        if (v?.reversion) {
          v.reversion.approved = false
          this.pushHistory(v, '重定版驳回', comment.trim())
        }
      }
      this.log('审批驳回', `${ap.id}：${comment.trim()}`)
      this.recomputeGates()
      return ok(`已驳回：${ap.title}`)
    },
    requirementHistory(taskId: string): Requirement | { history: HistoryEntry[] } {
      const task = this.tasks.find((t) => t.id === taskId)
      const req = this.requirements.find((r) => r.id === task?.requirementId)
      return req ?? { history: [] }
    },

    // ---------- production ----------
    addIncidentTimeline(incidentId: string, text: string): Res {
      if (!this.can('incident.manage')) return this.deny('登记事件时间线')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (!text.trim()) return fail('请填写时间线内容')
      inc.timeline.push({ at: now(), actor: this.currentUser.name, action: '响应记录', detail: text.trim() })
      if (inc.status === '已登记') inc.status = '响应中'
      this.log('事件响应记录', `${inc.id}：${text.trim()}`)
      return ok('已登记事件时间线')
    },
    recoverIncident(incidentId: string, evidence: string): Res {
      if (!this.can('incident.manage')) return this.deny('登记事件恢复')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (!evidence.trim()) return fail('请填写恢复证据')
      inc.status = '已恢复'
      inc.recoveryEvidence = evidence.trim()
      inc.timeline.push({ at: now(), actor: this.currentUser.name, action: '全部恢复', detail: evidence.trim() })
      this.log('事件恢复', `${inc.id}：${evidence.trim()}`)
      return ok('事件已登记恢复；事件恢复不直接关闭根因问题')
    },
    confirmHypothesis(problemId: string, index: number): Res {
      if (!this.can('production.rootcause')) return this.deny('确认生产问题根因')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!p.hypotheses[index]) return fail('根因假设不存在')
      p.hypotheses.forEach((h, i) => (h.confirmed = i === index))
      p.rootCauseStatus = '根因已确认'
      p.confirmedVersion = p.suspectedVersion
      this.pushHistory(p, '确认根因', p.hypotheses[index].text)
      this.log('确认根因', `${p.id}：${p.hypotheses[index].text}`)
      return ok('根因已确认（模拟），可生成修复需求候选')
    },
    createFixRequirement(problemId: string): Res {
      if (!this.can('req.import') && !this.can('production.rootcause')) return this.deny('创建修复需求候选')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (p.rootCauseStatus !== '根因已确认') return fail('根因未确认，不得直接固化修复需求')
      if (p.fixReqId) return fail(`修复需求已存在：${p.fixReqId}`)
      const maxNum = Math.max(0, ...this.requirements.map((r) => (/^REQ-2026-(\d+)$/.exec(r.id) ? Number(/^REQ-2026-(\d+)$/.exec(r.id)![1]) : 0)))
      const id = `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`
      const req: Requirement = { id, title: `修复需求：${p.title}`, systemId: 'sys-a', upstream: p.id, type: '缺陷修复', ownerId: 'u-lin', priority: '高', risk: '高', currentStage: 'receive', delivery: '未计划', quality: '待检查', candidateVersions: ['V1.3.0'], plannedEnd: '2027-01-15', createdAt: today(), rev: 1, rawMaterial: { name: `${p.id} 根因记录（合成）`, source: '生产问题复盘', receivedAt: now(), excerpt: `根因：${p.hypotheses.find((h) => h.confirmed)?.text ?? ''}` }, analysis: { overview: '', scope: '', rules: [], specs: [], acs: [], questions: [], reviewStatus: 'none' }, changes: [], history: [{ at: now(), actor: this.currentUser.name, action: '创建修复需求候选', detail: `来源生产问题 ${p.id}；根因已确认` }] }
      this.requirements.push(req)
      p.fixReqId = id
      this.pushHistory(p, '创建修复需求', id)
      this.log('创建修复需求', `${p.id} → ${id}`)
      return ok(`已创建修复需求候选 ${id}，后续按需求生命周期办理`)
    },
    applyIncident(input: { title: string; systemId: string; service: string; source: string; level: string; impact: string; potentialImpact: string }): Res {
      if (!this.can('incident.manage')) return this.deny('登记生产事件')
      if (!input.title.trim() || !input.impact.trim()) return fail('事件标题与实际影响不能为空')
      const seq = this.incidents.length + 1
      const id = `INC-${String(seq).padStart(3, '0')}`
      this.incidents.push({ id, title: input.title.trim(), systemId: input.systemId, service: input.service || '核心服务', source: input.source || '人工登记（模拟）', occurredAt: now(), foundAt: now(), level: input.level || '一般', impact: input.impact.trim(), potentialImpact: input.potentialImpact.trim() || '待评估（缺证）', ownerId: 'u-han', status: '已登记', timeline: [{ at: now(), actor: this.currentUser.name, action: '登记事件', detail: `来源 ${input.source || '人工登记'}；实际影响：${input.impact.trim()}` }], relatedProblemIds: [] })
      this.log('登记生产事件', `${id} ${input.title.trim()}`)
      return ok(`已登记生产事件 ${id}`)
    },
    updateIncidentStatus(incidentId: string, status: '响应中' | '部分恢复' | '已关闭', note: string): Res {
      if (!this.can('incident.manage')) return this.deny('更新生产事件状态')
      const inc = this.incidents.find((x) => x.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (!note.trim()) return fail('请填写操作说明/证据')
      if (status === '已关闭' && inc.status !== '已恢复') return fail('事件尚未全部恢复并确认，不可关闭（恢复也不自动关闭根因问题）')
      inc.status = status
      inc.timeline.push({ at: now(), actor: this.currentUser.name, action: status, detail: note.trim() })
      this.log('事件状态更新', `${incidentId} → ${status}`)
      return ok(`事件 ${incidentId} 已更新为 ${status}`)
    },
    runIncidentAssist(incidentId: string): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('生成事件时间线与假设候选')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      const t: AiTask = { id: `AI-${Date.now().toString().slice(-5)}`, type: 'retro', title: '整理事件时间线与根因假设', targetType: 'production', targetId: incidentId, stageLabel: '应急与恢复', inputVersion: `incident-${incidentId}-${inc.timeline.length}`, status: 'completed', createdAt: now(), actorName: this.currentUser.name, materials: [`${incidentId} 时间线`, '关联维护记录'], outputs: [{ id: 'OUT-1', title: '时间线整理（候选）', detail: `发现 ${inc.foundAt} → 响应 → 应急维护 → 恢复；共 ${inc.timeline.length} 条记录。建议补充影响范围和确认人证据。`, sources: [`${incidentId} 时间线`], facts: inc.timeline.map((x) => `${x.at} ${x.action}`), assumptions: [], gaps: inc.recoveryEvidence ? [] : ['缺少恢复证据'], actionable: 'advice' }, { id: 'OUT-2', title: '根因假设候选（待人工确认，不自动认定）', detail: 'H3：异常处理逻辑静默吞掉校验失败，导致批量任务中断后未失败告警；需结合代码基线与运行版本反证确认。', sources: [`${incidentId} 时间线`, 'PRB-001 疑似版本与变更记录'], facts: ['批量任务连续失败'], assumptions: ['疑似与校验异常处理相关'], gaps: ['根因未经证实，不自动认定根因与金额'], actionable: 'advice' }], decision: 'pending' }
      this.aiTasks.unshift(t)
      this.log('AI 事件辅助（模拟）', `${incidentId} 生成时间线与假设候选`)
      return ok('已生成事件时间线与根因假设候选，等待人工确认；不自动认定根因')
    },
    addHypothesis(problemId: string, text: string, counter?: string): Res {
      if (!this.can('production.rootcause')) return this.deny('补充根因假设')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!text.trim()) return fail('假设内容不能为空')
      p.hypotheses.push({ text: text.trim(), counter: counter?.trim() || '待验证', confirmed: false })
      this.pushHistory(p, '补充根因假设', text.trim())
      return ok('已登记待验证的根因假设')
    },
    setProblemFixVersion(problemId: string, versionId: string): Res {
      if (!this.can('production.rootcause') && !this.can('version.verify')) return this.deny('关联实际修复版本')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!this.versions.some((v) => v.id === versionId)) return fail('版本不存在')
      p.fixVersionId = versionId
      this.pushHistory(p, '关联实际修复版本', versionId)
      return ok(`已关联修复版本 ${versionId}（候选计划不等于实际修复）`)
    },
    verifyProblemEffect(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify')) return this.deny('验证永久修复效果')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!p.fixReqId) return fail('尚未创建修复需求')
      if (!p.fixVersionId) return fail('修复需求尚未关联实际修复版本')
      const fixReq = this.requirements.find((r) => r.id === p.fixReqId)
      const fixVer = this.versions.find((v) => v.id === p.fixVersionId)
      const delivered = Boolean(fixReq && fixVer && fixVer.verification?.closed && fixVer.execution && fixVer.execution.status !== '未执行')
      if (!delivered) return fail(`修复版本 ${p.fixVersionId} 尚未完成实际投产执行与独立验证，效果不能认定`)
      p.effectVerified = true
      p.status = '效果已验证'
      this.pushHistory(p, '效果验证通过', `关联实际版本 ${p.fixVersionId}（独立复核前不可关闭）`)
      this.log('生产问题效果验证', p.id)
      return ok('修复效果已验证（模拟）；关闭仍需独立复核')
    },
    reviewProblemIndependent(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify')) return this.deny('生产问题独立复核')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!p.effectVerified) return fail('效果尚未验证，不可独立复核')
      if (p.ownerId === this.actorId) return fail('职责分离：问题责任人不得独立复核本人问题（模拟）')
      p.independentReviewed = true
      this.pushHistory(p, '独立复核通过', '复核根因、修复版本与效果证据')
      return ok('独立复核通过，可关闭问题')
    },
    closeProblem(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify')) return this.deny('关闭生产问题')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (p.closed) return fail('问题已关闭')
      if (!p.effectVerified || !p.independentReviewed) return fail('效果验证或独立复核未完成，不可关闭')
      p.closed = true
      p.closedAt = now()
      p.status = '已关闭'
      this.pushHistory(p, '问题关闭', '根因确认、实际修复、效果验证与独立复核完成')
      return ok('生产问题已关闭（模拟）')
    },
    updateMaintenanceScript(maintenanceId: string, script: string): Res {
      if (!this.can('maintenance.edit')) return this.deny('修改维护脚本')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (!script.trim()) return fail('脚本内容不能为空')
      m.script = script
      const [maj, min] = m.scriptVersion.replace('v', '').split('.').map(Number)
      m.scriptVersion = `v${maj}.${(min || 0) + 1}`
      m.reviewValid = false
      if (m.authStatus === '已授权') m.authStatus = '已失效'
      this.pushHistory(m, '修改脚本', `脚本更新为 ${m.scriptVersion}，原独立复核失效`)
      if (m.authStatus !== '已失效') m.authStatus = '未申请'
      this.recomputeGates()
      const gate = this.gates.find((g) => g.objectId === m.id && g.compute === 'maintenance-review')
      if (gate) this.recomputeGateInternal(gate)
      this.notify('维护脚本复核失效', `${m.id} 脚本更新为 ${m.scriptVersion}，不得执行。`, 'warning', 'maintenance', m.id)
      return ok(`脚本已更新为 ${m.scriptVersion}，独立复核与授权失效，门禁阻断`)
    },
    recheckMaintenanceReview(maintenanceId: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize')) return this.deny('维护脚本独立复核')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (this.actorId === m.applicantId) return fail('职责分离：维护申请人不得独立复核本人脚本')
      m.reviewValid = true
      m.reviewedBy = this.actorId
      this.pushHistory(m, '独立复核通过', `${this.currentUser.name} 复核脚本 ${m.scriptVersion}`)
      const gate = this.gates.find((g) => g.objectId === m.id && g.compute === 'maintenance-review')
      if (gate) this.recomputeGateInternal(gate)
      return ok(`脚本 ${m.scriptVersion} 独立复核通过`)
    },
    recomputeGateInternal(g: Gate) {
      const next = this.evaluateGate(g)
      const from = g.status
      g.status = next.status
      g.evidence = next.evidence
      g.reason = next.reason
      g.basis = next.basis
      if (from !== next.status) g.history.unshift({ at: now(), actor: this.currentUser.name, from, to: next.status, note: next.evidence })
    },
    authorizeMaintenance(maintenanceId: string): Res {
      if (!this.can('maintenance.authorize')) return this.deny('正式维护授权')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (!m.reviewValid) return fail('独立复核已失效，不得授权')
      m.authStatus = '已授权'
      m.authScriptVersion = m.scriptVersion
      this.pushHistory(m, '正式授权', `授权脚本 ${m.scriptVersion}，办理人 ${this.currentUser.name}`)
      return ok('已登记正式授权（模拟）')
    },
    executeMaintenance(maintenanceId: string, outcome: '执行成功' | '部分成功', note: string): Res {
      if (!this.can('maintenance.execute')) return this.deny('登记维护执行')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.closed) return fail('维护已关闭，不可重复执行')
      if (m.authStatus !== '已授权' || m.authScriptVersion !== m.scriptVersion) return fail('缺少覆盖当前脚本版本的正式授权，执行被阻断')
      if (!m.reviewValid) return fail('脚本独立复核失效，执行被阻断')
      if (!note.trim()) return fail('请填写执行结果说明')
      if (m.execution.status === '执行成功') return fail('当前维护已执行成功，不可重复执行')
      if (m.execution.status === '部分成功') return fail('当前为部分成功，请先登记回退/补偿或恢复后再尝试')
      const attempts = (m.execution.attempts ?? 0) + 1
      m.execution = { status: outcome, note: note.trim(), at: now(), attempts }
      m.verification = { tech: false, biz: false, data: false, note: '' }
      if (m.parameters[0]) m.parameters[0].actual = outcome === '执行成功' ? m.parameters[0].target : '部分生效（以实际为准）'
      this.pushHistory(m, '维护执行记录（模拟）', `第 ${attempts} 次尝试 · ${outcome}：${note.trim()}；脚本 ${m.scriptVersion}`)
      if (outcome === '部分成功') {
        this.gates.push({ id: `G-${m.id}-EXEC`, objectType: 'maintenance', objectId: m.id, stage: '执行', rule: '维护执行异常补偿与恢复', compute: 'maintenance-review', status: '阻断', basis: `${m.id} 脚本 ${m.scriptVersion}`, evidence: '执行部分成功，存在未补偿异常', ownerId: m.applicantId, due: today(), reason: '需回退/补偿并恢复验证，不得验证通过或关闭', blocking: true, waivable: false, history: [] })
      }
      return ok(`已登记模拟执行结果：${outcome}`)
    },
    rollbackMaintenance(maintenanceId: string, note: string): Res {
      if (!this.can('maintenance.execute')) return this.deny('登记回退/补偿')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.execution.status !== '部分成功' && m.execution.status !== '执行成功') return fail('仅已执行修改的维护可回退')
      if (!note.trim()) return fail('请填写回退/补偿说明')
      m.execution.status = '已回退'
      m.rollbackNote = note.trim()
      m.verification = { tech: false, biz: false, data: false, note: '' }
      if (m.parameters[0]) m.parameters[0].actual = m.parameters[0].before
      this.pushHistory(m, '回退/补偿登记（模拟）', note.trim())
      const execGate = this.gates.find((g) => g.objectId === m.id && g.id === `G-${m.id}-EXEC`)
      if (execGate) {
        execGate.status = '失效'
        execGate.reason = '回退后需重新授权/执行并验证'
        execGate.history.unshift({ at: now(), actor: this.currentUser.name, from: '阻断', to: '失效', note: note.trim() })
      }
      return ok('已登记模拟回退/补偿；恢复验证完成前不可关闭，重新执行需有效授权')
    },
    verifyMaintenance(maintenanceId: string, note: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize')) return this.deny('维护独立验证')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.execution.status === '未执行') return fail('尚未执行，不可验证')
      if (m.execution.status === '部分成功') return fail('执行部分成功，必须先完成回退/补偿或恢复处置，不得验证通过')
      if (m.execution.status === '已回退') return fail('维护已回退，恢复验证需先重新执行成功')
      if (!note.trim()) return fail('请填写验证说明')
      m.verification = { tech: true, biz: true, data: true, note: note.trim() }
      this.pushHistory(m, '独立验证通过', note.trim())
      return ok('维护独立验证通过，可关闭')
    },
    closeMaintenance(maintenanceId: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize')) return this.deny('关闭生产维护')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.closed) return fail('维护已关闭')
      if (m.execution.status !== '执行成功') return fail('执行未成功或已回退，不可关闭')
      if (!(m.verification.tech && m.verification.biz && m.verification.data)) return fail('技术/业务/数据独立验证未全部通过，不可关闭')
      m.closed = true
      m.closedAt = now()
      this.pushHistory(m, '维护关闭', '独立验证通过，证据归档（模拟）')
      return ok('维护已关闭并归档（模拟）')
    },
    applyMaintenance(input: { title: string; scope: string; type: Maintenance['type']; reason: string; risk: Maintenance['risk']; window: string; script: string }): Res {
      if (!this.can('maintenance.apply')) return this.deny('提交生产维护申请')
      if (!input.title.trim() || !input.scope.trim() || !input.reason.trim()) return fail('标题、对象范围与原因不能为空')
      const seq = this.maintenances.length + 1
      const id = `OPS-${String(seq).padStart(3, '0')}`
      const m: Maintenance = { id, title: input.title.trim(), applicantId: this.actorId, scope: input.scope.trim(), type: input.type, reason: input.reason.trim(), risk: input.risk, window: input.window || '待排期', scriptVersion: 'v1.0', script: input.script || '-- 合成示例脚本，不可执行\n-- 请填写目标参数与验证步骤', reviewValid: false, itSM: `ITSM-DEMO-${1030 + seq}`, authStatus: '未申请', execution: { status: '未执行', note: '', attempts: 0 }, verification: { tech: false, biz: false, data: false, note: '' }, parameters: [{ name: 'demo.param.target', before: '待确认', target: '待确认', expiry: '执行后按窗口恢复' }], history: [{ at: now(), actor: this.currentUser.name, action: '创建维护申请', detail: `${input.type} · 风险 ${input.risk} · ${input.reason.trim()}` }] }
      this.maintenances.push(m)
      this.gates.push({ id: `G-${id}-REV`, objectType: 'maintenance', objectId: id, stage: '脚本复核', rule: '维护脚本独立复核', compute: 'maintenance-review', status: '失效', basis: `${id} 脚本 v1.0`, evidence: '尚未独立复核', ownerId: 'u-shen', due: today(), reason: '缺少独立复核', blocking: true, waivable: false, history: [] })
      this.log('提交生产维护申请', `${id} ${m.title}`)
      return ok(`已创建维护申请 ${id}，待独立复核与正式授权`)
    },
    publishCodeRule(ruleId: string): Res {
      if (!this.can('review.verify') && !this.can('retro.review') && !this.can('quality.rule.publish')) return this.deny('审核发布专业规则')
      const rule = this.codeRules.find((r) => r.id === ruleId)
      if (!rule) return fail('专业规则不存在')
      if (rule.status === '已发布') return fail('规则已发布')
      if (rule.status === '候选验证') {
        rule.status = '已发布'
        this.log('发布专业规则', `${rule.id} ${rule.name} ${rule.version}`)
        return ok(`专业规则 ${rule.id} 已审核发布，历史版本保留`)
      }
      if (rule.status === '已停用') {
        rule.status = '已发布'
        return ok(`专业规则 ${rule.id} 已重新启用`)
      }
      return fail('规则状态不允许发布')
    },
    disableCodeRule(ruleId: string): Res {
      if (!this.can('quality.rule.publish')) return this.deny('停用专业规则')
      const rule = this.codeRules.find((r) => r.id === ruleId)
      if (!rule) return fail('专业规则不存在')
      if (rule.status !== '已发布') return fail('仅已发布规则可停用')
      rule.status = '已停用'
      this.log('停用专业规则', `${rule.id} ${rule.name}`)
      return ok(`专业规则 ${rule.id} 已停用，历史引用保留`)
    },
    updateRetro(retroId: string, gapsText: string, effect: string): Res {
      if (!this.can('retro.review') && !this.can('retro.publish')) return this.deny('编辑复盘记录')
      const retro = this.retros.find((r) => r.id === retroId)
      if (!retro) return fail('复盘不存在')
      retro.processGaps = gapsText.split('\n').map((s) => s.trim()).filter(Boolean)
      retro.effect = effect.trim() || retro.effect
      this.log('更新复盘', `${retroId} 更新过程缺口与复发/效果跟踪`)
      return ok('复盘内容已保存（模拟），行动项仍需审核发布')
    },
    publishRetroAction(retroId: string, actionId: string): Res {
      if (!this.can('retro.publish') && !this.can('retro.review')) return this.deny('审核发布复盘行动')
      const retro = this.retros.find((r) => r.id === retroId)
      const action = retro?.actions.find((a) => a.id === actionId)
      if (!retro || !action) return fail('行动项不存在')
      if (action.status === '已发布') return fail('行动已发布')
      if (action.status === '草稿') {
        action.status = '待审核'
        return ok('已提交行动项审核；批准前不产生强制规则')
      }
      if (this.role !== 'ADMIN' && this.role !== 'QA') return fail('发布需质量负责人或管理员审核（模拟）')
      action.status = '已发布'
      let target = ''
      if (action.category === 'Review规则') {
        this.codeRules.push({ id: `CR-${Date.now().toString().slice(-4)}`, name: action.title.replace('候选：', ''), scope: 'Java / 全部仓库', version: 'v1.0', severity: '严重', status: '已发布', description: `来源于复盘 ${retro.id}，经审核发布。` })
        target = '代码审查 / 专业规则（已发布）'
      } else if (action.category === '检查规则') {
        this.settings.push({ id: `SET-${Date.now().toString().slice(-4)}`, section: 'quality-rules', kind: 'check', name: action.title.replace('候选：', ''), code: `GATE-FROM-${retro.id}`, ownerId: 'u-xu', version: 'v1.0', status: '启用', updatedAt: today(), note: `来源于复盘 ${retro.id}，经审核发布`, data: { level: '版本', condition: '批处理/数据校验类需求', evidence: '异常中断与告警记录' }, history: [{ at: now(), actor: this.currentUser.name, action: '复盘审核发布', detail: `${retro.id}/${action.id}` }] })
        target = '系统设置 / 质量规则（已启用）'
      } else if (action.category === '测试用例') {
        const req = this.requirements.find((r) => r.id === 'REQ-2026-003')
        if (req) {
          this.ensureStageData(req, 'sit')
          req.sit!.cases.push({ id: `TC-R${req.sit!.cases.length + 1}`, title: action.title.replace('候选：', ''), type: '异常', specRef: req.analysis?.specs[0]?.id ?? 'S01', expected: '异常被中断并产生告警，不静默吞掉', status: 'candidate' })
        }
        target = '测试用例候选库（候选，不算通过）'
      } else if (action.category === '知识') {
        this.settings.push({ id: `SET-${Date.now().toString().slice(-4)}`, section: 'ai-knowledge', kind: 'knowledge', name: action.title.replace('候选：', ''), code: `KB-FROM-${retro.id}`, ownerId: 'u-zhou', version: 'v1.0', status: '启用', updatedAt: today(), note: `来源于复盘 ${retro.id}，已审核发布，仅作 AI 建议依据`, data: { type: '案例', scope: '开发 / 代码审查 / 投产准备' }, history: [{ at: now(), actor: this.currentUser.name, action: '复盘审核发布', detail: `${retro.id}/${action.id}` }] })
        target = '系统设置 / AI 与知识配置（工程知识已启用）'
      } else if (action.category === '培养') {
        const u = this.users.find((x) => x.id === action.ownerId)
        if (u) u.growth = action.title.replace('候选：', '')
        target = `团队成员培养计划：${this.userName(action.ownerId)}`
      }
      action.enabled = true
      retro.status = '已审核'
      this.log('发布复盘行动', `${action.id} ${action.title} → ${target}；跟踪复发与效果`)
      return ok(`行动项已审核发布，同步至 ${target}；复发与效果继续跟踪`)
    },

    // ---------- settings / reports / notifications ----------
    saveSetting(input: { section: string; kind?: string; name: string; code: string; note?: string; status?: SettingItem['status']; data?: Record<string, any> }): Res {
      if (!this.can('settings.manage')) return this.deny('维护系统设置')
      if (!input.name.trim() || !input.code.trim()) return fail('名称与编码不能为空')
      const dup = this.settings.find((s) => s.section === input.section && s.code === input.code.trim())
      if (dup) return fail(`编码 ${input.code} 在该设置域已存在，编码唯一`)
      this.settings.push({ id: `SET-${Date.now().toString().slice(-4)}`, section: input.section, kind: input.kind, name: input.name.trim(), code: input.code.trim(), ownerId: this.actorId, version: 'v0.1', status: input.status ?? '草稿', updatedAt: today(), note: input.note ?? '', data: input.data, history: [{ at: now(), actor: this.currentUser.name, action: '新建设置草稿', detail: `${input.section}/${input.code} ${input.name.trim()}` }] })
      this.log('新增设置项', `${input.section}/${input.code} ${input.name}`)
      return ok('设置项已保存为草稿，需校验、审核发布后生效')
    },
    updateSetting(id: string, patch: { name?: string; note?: string; data?: Record<string, any>; version?: string; status?: SettingItem['status'] }, action = '编辑设置项'): Res {
      if (!this.can('settings.manage')) return this.deny('编辑设置项')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      const before = `${s.name} ${s.version}`
      if (patch.name !== undefined) s.name = patch.name
      if (patch.note !== undefined) s.note = patch.note
      if (patch.status !== undefined) s.status = patch.status
      if (patch.version !== undefined) s.version = patch.version
      else if (patch.data || patch.name !== undefined || patch.note !== undefined) {
        const m = /^v(\d+)\.(\d+)$/.exec(s.version)
        if (m) s.version = `v${m[1]}.${Number(m[2]) + 1}`
      }
      if (patch.data) s.data = { ...(s.data ?? {}), ...patch.data }
      s.updatedAt = today()
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action, detail: `${before} → ${s.name} ${s.version}（草稿/待核验）` })
      if (s.status === '启用' || s.status === '已发布') {
        s.status = '草稿'
        s.history[0].detail += '；变更需重新校验发布'
      }
      this.log(action, `${s.section}/${s.code}：${s.name} ${s.version}`)
      return ok(`${s.name} 已保存，版本 ${s.version}；生效需校验并审核发布`)
    },
    validateSetting(id: string): Res {
      if (!this.can('settings.manage')) return this.deny('校验设置项')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (s.status === '启用') {
        s.history = s.history ?? []
        s.history.unshift({ at: now(), actor: this.currentUser.name, action: '规则预检/复核', detail: '必填、编码唯一、角色与引用检查通过（模拟）；已生效配置版本保持不变' })
        s.updatedAt = today()
        this.log('设置预检复核', `${s.code} 预检通过（保持生效）`)
        return ok(`${s.name} 预检通过（模拟），已生效版本保持不变`)
      }
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: '校验通过', detail: '编码唯一、必填字段、规则冲突与引用检查通过（模拟预检）' })
      s.status = '待审核'
      s.updatedAt = today()
      this.log('设置校验', `${s.code} 校验通过，待审核发布`)
      return ok(`${s.name} 校验通过，已提交审核发布`)
    },
    publishSetting(id: string): Res {
      if (!this.can('settings.manage')) return this.deny('审核发布设置项')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (s.status === '待审核' || s.status === '候选验证' || s.status === '已失效' || s.status === '停用') {
        const m = /^v(\d+)\.(\d+)$/.exec(s.version)
        if (s.status === '待审核' && m && (m[1] === '0' || s.history?.some((h) => h.action.includes('编辑') || h.action.includes('变更')))) s.version = `v${Number(m[1]) + (m[1] === '0' ? 1 : 0)}.0`
        s.status = '启用'
        s.updatedAt = today()
        s.history = s.history ?? []
        s.history.unshift({ at: now(), actor: this.currentUser.name, action: '审核发布', detail: `发布 ${s.version} 生效，历史版本保留` })
        this.log('审核发布设置', `${s.code} ${s.version}`)
        return ok(`${s.name} 已审核发布生效（${s.version}）`)
      }
      return fail('仅校验通过/待审核或候选配置可审核发布')
    },
    disableSetting(id: string): Res {
      if (!this.can('settings.manage')) return this.deny('停用设置项')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (s.status !== '启用') return fail('仅已启用配置可停用')
      s.status = '停用'
      s.updatedAt = today()
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: '停用', detail: '停用但保留历史引用，不删除历史版本' })
      this.log('停用设置', `${s.code} ${s.version}`)
      return ok(`${s.name} 已停用，历史引用保留`)
    },
    invalidateSetting(id: string, reason: string): Res {
      if (!this.can('settings.manage')) return this.deny('设置失效重核')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      s.status = '已失效'
      s.updatedAt = today()
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: '失效重核', detail: reason || '依赖规则/基线变化，需重新校验发布' })
      this.log('设置失效重核', `${s.code}：${reason}`)
      return ok(`${s.name} 已标记失效，需重新校验发布`)
    },
    appendSettingHistory(id: string, action: string, detail: string, dataPatch?: Record<string, any>): Res {
      if (!this.can('settings.manage')) return this.deny(action)
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (dataPatch) s.data = { ...(s.data ?? {}), ...dataPatch }
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action, detail })
      s.updatedAt = today()
      this.log(action, `${s.code}：${detail}`)
      return ok(`${action}已完成（模拟）`)
    },
    testSettingScenario(id: string): Res {
      if (!this.can('ai.run') && !this.can('settings.manage')) return this.deny('测试 AI 场景/知识样例')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      const result = `样例输入：合成需求片段；输出：${s.section === 'ai-knowledge' ? '识别 1 项口径疑问候选，引用来源 1 条，缺证 1 项（模拟）' : '校验通过（模拟）'}`
      s.data = { ...(s.data ?? {}), lastTest: { at: now(), result, actor: this.currentUser.name } }
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: '测试样例', detail: result })
      this.log('测试 AI 场景样例', `${s.code}：${result}`)
      return ok(`测试完成：${result}`)
    },
    runIntegrationAction(id: string, action: 'test' | 'retry' | 'reconcile'): Res {
      if (!this.can('settings.manage')) return this.deny('外部集成模拟操作')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('外部集成不存在')
      const label = action === 'test' ? '连接测试（模拟）' : action === 'retry' ? '重试同步（模拟）' : '对账（模拟）'
      const result = action === 'test' ? `连接测试成功（模拟）；仅代表连通与能力可用，不构成外部授权（${now()}）` : action === 'retry' ? `冲突重试完成：1 条外部对象已重新同步（模拟，不代表业务批准）` : `对账完成：外部编号 ITSM-DEMO-1024 状态待正式批准，差异 0（模拟）`
      s.data = { ...(s.data ?? {}), lastAction: label, lastResult: result, lastAt: now(), conflict: action === 'retry' ? false : s.data?.conflict, reconciledAt: action === 'reconcile' ? now() : s.data?.reconciledAt }
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: label, detail: result })
      this.log(label, `${s.code}：${result}`)
      return ok(result)
    },
    correctAudit(originalAt: string, reason: string): Res {
      if (!this.can('audit.view')) return this.deny('审计授权更正')
      if (!reason.trim()) return fail('更正原因不能为空')
      this.auditLog.unshift({ at: now(), actor: this.currentUser.name, action: '审计授权更正', detail: `针对原记录 ${originalAt} 的授权更正：${reason.trim()}（原记录保留，不覆盖）` })
      return ok('已新增授权更正记录，原审计记录保留')
    },
    runOpsTask(id: string, action: 'retry' | 'verify'): Res {
      if (!this.can('settings.manage')) return this.deny('后台任务/备份恢复核验')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('运行记录不存在')
      s.history = s.history ?? []
      if (action === 'retry') {
        if (s.status === '成功') return fail('任务已成功，无需重试')
        s.status = '成功'
        s.data = { ...(s.data ?? {}), attempts: (s.data?.attempts ?? 1) + 1, lastResult: '重试前核验真实状态后恢复成功（模拟）' }
        s.history.unshift({ at: now(), actor: this.currentUser.name, action: '合法重试恢复', detail: '先核验源状态与幂等，再登记恢复成功；不直接修改业务数据库' })
        s.updatedAt = today()
        this.log('后台任务恢复', `${s.code} 重试成功`)
        return ok(`${s.name} 已恢复成功（模拟），保留失败尝试历史`)
      }
      s.status = '成功'
      s.data = { ...(s.data ?? {}), verified: true, lastResult: `恢复核验与业务对账通过（模拟 ${now()}）` }
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: '恢复核验/业务对账', detail: '核对备份恢复后业务一致性，未通过项不视为恢复' })
      s.updatedAt = today()
      this.log('备份恢复对账', `${s.code} 核验通过`)
      return ok(`${s.name} 恢复核验通过（模拟）`)
    },
    setSettingStatus(id: string, status: '启用' | '停用' | '待审核'): Res {
      if (!this.can('settings.manage')) return this.deny('变更设置项状态')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (s.status === status) return fail('设置项已处于该状态')
      if (status === '启用') return this.publishSetting(id)
      if (status === '待审核') return this.validateSetting(id)
      return this.disableSetting(id)
    },
    toggleNotificationRead(id: string) {
      const n = this.notifications.find((x) => x.id === id)
      if (n) n.read = !n.read
    },
    markAllNotificationsRead() {
      this.notifications.forEach((n) => (n.read = true))
    },
    createReport(input: { template: ReportItem['template']; scope: string; period: string }): Res & { id?: string } {
      if (!AI_ROLES.includes(this.role)) return this.deny('新建管理报告')
      if (!input.scope.trim() || !input.period.trim()) return fail('范围与期间不能为空')
      const id = `RPT-${String(this.reports.length + 1).padStart(3, '0')}`
      this.reports.unshift({ id, title: `${input.scope} ${input.template}（${input.period}）`, template: input.template, scope: input.scope, period: input.period, version: 'v0.1', snapshot: `SNAP-${today()}-${String(900 + this.reports.length)}`, ownerId: this.actorId, status: '草稿', summary: '待基于固定授权输入生成事实摘要；预测、AI 推断、建议与缺证需分别展示。', history: [{ at: now(), actor: this.currentUser.name, action: '创建报告草稿', detail: `模板 ${input.template} · 范围 ${input.scope} · 期间 ${input.period}` }] })
      this.log('新建管理报告', `${id} ${input.template}`)
      return { ...ok(`已新建报告草稿 ${id}`), id }
    },
    generateReportCandidate(reportId: string, summary: string): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('生成报告 AI 摘要')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status === '已发布' || r.status === '已更正') return fail('已发布报告不可直接覆盖，请走授权更正流程并保留历史版本')
      r.summary = summary
      r.version = `v${Number(r.version.replace('v', '').split('.')[0]) + 1}.0`
      r.history = r.history ?? []
      r.history.unshift({ at: now(), actor: this.currentUser.name, action: '生成 AI 摘要候选', detail: '填入草稿，需人工补充与复核' })
      this.log('生成报告摘要候选', `${reportId}：${summary.slice(0, 30)}`)
      return ok('AI 摘要已填入报告草稿，需人工补充与审核发布')
    },
    submitReport(reportId: string): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('提交报告审核')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status !== '草稿') return fail('仅草稿报告可提交审核')
      if (!r.summary.trim()) return fail('报告摘要为空，请补充后再提交')
      r.status = '待审核'
      r.history = r.history ?? []
      r.history.unshift({ at: now(), actor: this.currentUser.name, action: '人工补充并提交审核', detail: `固定来源快照 ${r.snapshot}，等待复核` })
      this.log('提交报告审核', `${r.id} ${r.version}`)
      return ok('报告已提交人工复核与审核发布')
    },
    publishReport(reportId: string): Res {
      if (!this.can('req.review')) return this.deny('审核发布管理报告')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status === '已发布' || r.status === '已更正') return fail('报告已发布，如需修改请走授权更正')
      if (r.status !== '待审核') return fail('报告需先由编制人提交审核（草稿不可直接发布）')
      r.status = '已发布'
      r.publishedAt = now()
      r.history = r.history ?? []
      r.history.unshift({ at: now(), actor: this.currentUser.name, action: '审核发布', detail: `发布 ${r.version}，来源快照 ${r.snapshot}` })
      this.log('发布管理报告', `${r.id} ${r.title}`)
      return ok('报告已审核发布')
    },
    correctReport(reportId: string, reason: string, summary: string): Res {
      if (!this.can('req.review')) return this.deny('报告授权更正')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status !== '已发布' && r.status !== '已更正') return fail('仅已发布报告需要授权更正')
      if (!reason.trim()) return fail('更正必须填写原因与授权依据')
      const oldVersion = r.version
      r.version = `v${Number(r.version.replace('v', '').split('.')[0]) + 1}.0-corr`
      if (summary.trim()) r.summary = summary.trim()
      r.status = '已更正'
      r.correctionNote = reason.trim()
      r.history = r.history ?? []
      r.history.unshift({ at: now(), actor: this.currentUser.name, action: '授权更正', detail: `${oldVersion} → ${r.version}；原因：${reason.trim()}；原版本保留` })
      this.log('授权更正报告', `${r.id} ${oldVersion} → ${r.version}`)
      return ok(`报告已授权更正为 ${r.version}，历史版本保留`)
    },
    archiveReport(reportId: string): Res {
      if (!this.can('req.review')) return this.deny('归档管理报告')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status !== '已发布' && r.status !== '已更正') return fail('仅已发布/已更正报告可归档')
      if (r.archived) return fail('报告已归档')
      r.archived = true
      r.history = r.history ?? []
      r.history.unshift({ at: now(), actor: this.currentUser.name, action: '归档', detail: `归档 ${r.version}` })
      return ok('报告已归档，历史版本与快照保留')
    },
  },
})

function tonight(): string {
  return now()
}
