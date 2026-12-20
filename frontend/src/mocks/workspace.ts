import { defineStore } from 'pinia'
import { createSeedState } from '@/mocks/seed'
import type {
  AiOutput,
  AiTask,
  AiType,
  ApprovalItem,
  Gate,
  HistoryEntry,
  Maintenance,
  MockState,
  Question,
  ReportItem,
  Requirement,
  Res,
  RoleKey,
  SettingItem,
  StageKey,
  TestCase,
  UatData,
  User,
  Version,
} from '@/types/workspace'
import { STAGES } from '@/types/workspace'

export const STORAGE_KEY = 'craft-ui-prototype-v1'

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
      if (parsed.schema === 5 && Array.isArray(parsed.requirements)) return parsed
    }
  } catch {
    // ignore invalid persisted state
  }
  return createSeedState()
}

const ROLE_ACTIONS: Record<RoleKey, string[]> = {
  BA: [
    'req.import',
    'req.edit',
    'req.submit',
    'question.confirm',
    'question.ask',
    'ai.run',
    'ai.adopt',
    'task.update',
    'design.edit',
    'prep.complete',
  ],
  PM: [
    'req.review',
    'question.confirm',
    'question.ask',
    'ai.run',
    'ai.adopt',
    'plan.approve',
    'design.review',
    'program.approve',
    'resource.approve',
    'review.review',
    'review.verify',
    'production.rootcause',
    'task.update',
    'retro.review',
  ],
  DEV: [
    'dev.work',
    'dev.commit',
    'dev.fix',
    'dev.submit',
    'task.log',
    'ai.run',
    'ai.adopt',
    'review.appeal',
  ],
  QA: [
    'test.manage',
    'test.execute',
    'sit.approve',
    'uat.scenario',
    'quality.recheck',
    'quality.waive',
    'review.verify',
    'ai.run',
    'ai.adopt',
    'material.review',
    'test.approve',
    'task.log',
  ],
  RM: [
    'version.manage',
    'version.scope',
    'version.material',
    'version.itsm',
    'version.verify',
    'version.close',
    'version.reversion',
    'maintenance.authorize',
    'quality.waive',
    'ai.run',
    'ai.adopt',
    'prep.complete',
    'task.update',
    'material.review',
    'review.verify',
    'production.rootcause',
  ],
  OPS: [
    'incident.manage',
    'maintenance.apply',
    'maintenance.edit',
    'maintenance.execute',
    'version.execute',
    'ai.run',
    'ai.adopt',
    'playbook.confirm',
  ],
  BUSINESS: ['question.answer', 'uat.confirm', 'ai.run'],
  ADMIN: [
    'settings.manage',
    'permission.manage',
    'quality.rule.publish',
    'retro.publish',
    'audit.view',
  ],
}

const AI_ROLES: RoleKey[] = ['BA', 'PM', 'DEV', 'QA', 'RM', 'OPS']

export const useMockWorkspace = defineStore('craft', {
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
    capacity(): (
      userId: string,
      week?: string,
    ) => {
      standard: number
      unavailable: number
      reserve: number
      allocated: number
      remaining: number
      conflict: number
    } {
      return (userId: string, week = '2026-12-21') => {
        const user = this.users.find((u) => u.id === userId)
        const standard = user?.standardHours ?? 40
        const unavailable = user?.unavailableHours ?? 0
        const reserve = user?.opsReserveHours ?? 0
        const allocated = this.tasks
          .filter(
            (t) =>
              t.ownerId === userId && t.week === week && t.status !== '已完成' && t.leaf !== false,
          )
          .reduce((sum, t) => sum + t.estimateH, 0)
        const available = standard - unavailable - reserve
        return {
          standard,
          unavailable,
          reserve,
          allocated,
          remaining: available - allocated,
          conflict: Math.max(0, allocated - available),
        }
      }
    },
    planPreview(): (reqId: string) => {
      userId: string
      name: string
      roleLabel: string
      available: number
      formal: number
      candidate: number
      total: number
      gap: number
    }[] {
      return (reqId: string) => {
        const req = this.requirements.find((r) => r.id === reqId)
        const cands = req?.plan?.candidates ?? []
        return this.users.map((u) => {
          const cap = this.capacity(u.id)
          const candidate = cands
            .filter((c) => c.ownerId === u.id)
            .reduce((sum, c) => sum + c.estimateH, 0)
          const available = cap.standard - cap.unavailable - cap.reserve
          const total = cap.allocated + candidate
          return {
            userId: u.id,
            name: u.name,
            roleLabel: u.roleLabel,
            available,
            formal: cap.allocated,
            candidate,
            total,
            gap: Math.max(0, total - available),
          }
        })
      }
    },
    versionBaseline(): (v: Version) => string {
      return (v: Version) => {
        const reqs = v.formalReqIds
          .map((id) => this.requirements.find((r) => r.id === id))
          .filter(Boolean) as Requirement[]
        if (!reqs.length) return '未形成'
        const parts = reqs.map((r) => {
          const last = r.dev?.commits[r.dev.commits.length - 1]?.id ?? '无提交'
          return `${r.id}:${last}`
        })
        return `B-${parts.join('+')}`
      }
    },
    versionAuthFingerprint(): (v: Version) => string {
      return (v: Version) =>
        `${this.versionBaseline(v)}|M:${v.materialVersion}|T:${v.testApproved ? (v.testReportVersion ?? 'approved') : 'pending'}`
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
        else if (v.programApprovedBaseline !== this.versionBaseline(v))
          out.push('程序定版后基线已变化，需重定版')
        if (!v.materialReviewed) out.push('材料脚本变更后缺少独立复核')
        if (!v.materialApproved || v.materialApprovedVersion !== v.materialVersion)
          out.push('材料未定版或版本已变化')
        if (!v.testApproved) out.push('测试未定版')
        if (v.itsm.status !== '已授权') out.push('ITSM 未正式授权')
        else if (v.itsm.authBaseline !== this.versionAuthFingerprint(v))
          out.push('ITSM 授权后基线/材料/测试依据变化，需重新核验')
        return out
      }
    },
    requirementGates(): (reqId: string) => Gate[] {
      return (reqId: string) =>
        this.gates.filter((g) => g.objectType === 'requirement' && g.objectId === reqId)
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
    notify(
      title: string,
      body: string,
      tone: 'info' | 'warning' | 'success' = 'info',
      objectType?: string,
      objectId?: string,
    ) {
      this.notifications.unshift({
        id: `N-${Date.now()}`,
        title,
        body,
        tone,
        objectType,
        objectId,
        at: now(),
        read: false,
      })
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
    evaluateGate(g: Gate): {
      status: Gate['status']
      evidence: string
      reason: string
      basis: string
    } {
      const req = this.requirements.find((r) => r.id === g.objectId)
      const version = this.versions.find((v) => v.id === g.objectId)
      let status: Gate['status'] = '待检查'
      let evidence = g.evidence
      let reason = ''
      let basis = g.basis
      if (g.compute === 'not-applicable') {
        return {
          status: '合法不适用',
          evidence: g.evidence || '当前阶段不适用，不显示为通过',
          reason: g.reason || '未到适用阶段',
          basis: g.basis,
        }
      }
      if (g.compute === 'advisory') {
        return {
          status: g.status === '风险接受' ? '风险接受' : '待检查',
          evidence: g.evidence || '非阻断建议待评估',
          reason: g.reason || '非阻断建议；可整改或按规则申请风险接受',
          basis: g.basis,
        }
      }
      if (g.compute === 'req-analysis' && req?.analysis) {
        const blocking = req.analysis.questions.filter(
          (q) => q.blocking && q.status !== 'confirmed',
        )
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
        basis = req.dev.commits.length
          ? `Commit ${req.dev.commits[req.dev.commits.length - 1].id}`
          : '无提交'
        evidence = open.length
          ? `未整改 Review 问题：${open.map((i) => `${i.id}（${i.severity}）`).join('、')}`
          : fixed.length
            ? `整改待独立复核：${fixed.map((i) => i.id).join('、')}`
            : `自测${req.dev.selfTestDone ? '完成' : '未完成'}；联调${req.dev.integrationTested ? '完成' : '未完成'}；无未关闭问题`
        const latestCommit = req.dev.commits[req.dev.commits.length - 1]
        const currentReview = latestCommit
          ? this.reviewTasks.find(
              (t) => t.layer === 'Commit' && t.target.startsWith(`${latestCommit.id} `),
            )
          : null
        if (open.length) {
          status = '阻断'
          reason = '当前审查存在未整改的阻断问题'
        } else if (fixed.length) {
          status = '待复核'
          reason = '整改证据待独立复核'
        } else if (latestCommit && (!currentReview || currentReview.status === '待执行')) {
          status = '待检查'
          evidence = `当前代码基线 ${latestCommit.id} 尚未完成必要审查`
          reason = '当前代码基线尚未完成必要审查，不可提测'
        } else if (
          req.dev.selfTestDone &&
          req.dev.integrationTested &&
          req.dev.submitStatus === 'passed'
        ) {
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
        evidence = req.sit.basisInvalidated
          ? `测试依据已变化：${req.sit.invalidatedReason ?? '规格/变更导致'}，原结果需重新核验`
          : req.sit.passed
            ? `${req.sit.cases.length} 条用例通过，缺陷已验证`
            : `待执行/未通过用例 ${pending.length} 条；未关闭缺陷 ${openDefects.length} 条`
        if (req.sit.basisInvalidated) {
          status = '失效'
          reason = '测试依据已变化，受影响测试结果需重新核验'
        } else if (req.sit.passed) status = '通过'
        else if (openDefects.length) {
          status = '阻断'
          reason = `存在未关闭缺陷（${openDefects.map((d) => d.id).join('、')}）`
        } else status = '待检查'
      } else if (g.compute === 'req-uat' && req?.uat) {
        const scoped =
          req.delivery === '部分交付'
            ? req.uat.scenarios.filter((s) => s.standard !== 'AT02')
            : req.uat.scenarios
        basis = req.prep?.units[0]?.id ?? '默认交付单元'
        const notPassed = scoped.filter((s) => s.status !== 'passed')
        evidence = req.uat.confirmed
          ? `业务确认人 ${req.uat.confirmedBy ?? ''} 已确认当前交付范围`
          : `${notPassed.length} 个当前范围验收场景未确认（${notPassed.map((s) => s.id).join('、') || '无场景'}）`
        if (req.uat.confirmed && scoped.length > 0 && notPassed.length === 0) status = '通过'
        else if (scoped.some((s) => s.status === 'failed')) {
          status = '阻断'
          reason = '存在未通过的业务验收场景'
        } else {
          status = '待检查'
          reason = '必要业务验收未确认'
        }
      } else if (g.compute === 'req-close' && req) {
        const units = req.prep?.units ?? []
        const allDelivered =
          units.length > 0 && units.every((u) => u.status === '已交付' || u.status === '已验证')
        const verified = Boolean(req.verify?.closed) && allDelivered
        basis = req.verify?.actualVersion ?? '未投产'
        evidence = req.close?.closed
          ? '全部交付单元验证通过、已归档并完成关闭审批'
          : `${
              verified
                ? '全部交付单元已验证'
                : '存在未完成验证的交付单元（' +
                  units
                    .filter((u) => u.status !== '已交付' && u.status !== '已验证')
                    .map((u) => u.id)
                    .join('、') +
                  '）'
            }；归档${req.close?.archived ? '已确认' : '未确认'}；关闭审批${req.close?.approval === 'approved' ? '已批准' : req.close?.approval === 'submitted' ? '待批准' : '未提交'}`
        if (req.close?.closed) status = '通过'
        else if (verified) status = '待复核'
        else {
          status = '阻断'
          reason = '全部必要交付单元完成实际投产及验证前不得关闭'
        }
      } else if (g.compute === 'version-program' && version) {
        const baseline = this.versionBaseline(version)
        const scopeReqs = version.formalReqIds
          .map((id) => this.requirements.find((r) => r.id === id))
          .filter(Boolean) as Requirement[]
        const open = scopeReqs.flatMap((r) =>
          (r.dev?.issues ?? [])
            .filter((i) => i.status === 'open' || i.status === 'fixed')
            .map((i) => ({ req: r, issue: i })),
        )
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
        const unitReqs = version.formalReqIds
          .map((id) => this.requirements.find((r) => r.id === id))
          .filter(Boolean) as Requirement[]
        const missing = unitReqs.filter(
          (r) => !r.sit?.passed || r.sit?.basisInvalidated || !r.uat?.confirmed,
        )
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
          } else if (
            !version.programApproved ||
            !version.testApproved ||
            !version.materialApproved
          ) {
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
          if (g.id.endsWith('-EXEC')) {
            if (m.execution.status === '执行成功') {
              status = '待检查'
              evidence = '执行异常已完成补偿/重新执行，待独立验证'
            } else if (m.execution.status === '已回退') {
              status = '失效'
              evidence = '已回退/补偿，原异常事项失效；重新执行需有效授权'
            } else {
              status = '阻断'
              evidence = `执行状态：${m.execution.status}`
              reason = '执行部分成功/失败，须回退补偿或恢复后再验证'
            }
          } else if (m.reviewValid) {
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
            g.history.unshift({
              at: now(),
              actor: '门禁引擎',
              from,
              to: next.status,
              note: next.reason || next.evidence,
            })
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
      g.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        from: before,
        to: next.status,
        note: '人工触发重新核验',
      })
      this.log('重新核验门禁', `${g.id}：${before} → ${next.status}`)
      return ok(`门禁 ${g.id} 已重新核验：${next.status}`)
    },
    applyWaiver(
      gateId: string,
      payload: { scope: string; compensation: string; due: string; reason?: string },
    ): Res {
      if (!this.can('quality.waive')) return this.deny('风险接受豁免')
      const g = this.gates.find((x) => x.id === gateId)
      if (!g) return fail('未找到门禁')
      if (!g.waivable || g.blocking) return fail('必要阻断项不可豁免，必须完成整改或验证')
      if (!payload.scope || !payload.reason || !payload.compensation || !payload.due)
        return fail('风险接受必须填写批准范围、理由、补偿措施和期限')
      if (g.status === '风险接受') return fail('风险接受已登记，不可重复申请')
      g.waiver = { ...payload, approvedBy: this.currentUser.name }
      g.status = '风险接受'
      g.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        from: '待检查',
        to: '风险接受',
        note: `范围：${payload.scope}；理由：${payload.reason}；补偿：${payload.compensation}；期限：${payload.due}`,
      })
      this.log('风险接受', `${g.id} 风险接受，非修复/非通过`)
      return ok('已登记风险接受（不显示为通过，到期后重新核验）')
    },

    // ---------- requirements ----------
    ensureStageData(req: Requirement, stage: StageKey) {
      if (stage === 'analysis' && !req.analysis) {
        req.analysis = {
          overview: '',
          scope: '',
          rules: [],
          specs: [],
          acs: [],
          questions: [],
          reviewStatus: 'none',
        }
      }
      if (stage === 'project' && !req.project) {
        req.project = {
          feasibility: '',
          estimates: '',
          externalStatus: '未发起',
          materials: [],
          approved: false,
          earlyPrepAllowed: false,
        }
      }
      if (stage === 'plan' && !req.plan) {
        req.plan = { objective: '', milestones: [], approved: false, candidates: [] }
      } else if (stage === 'plan' && req.plan && !req.plan.candidates) {
        req.plan.candidates = []
      }
      if (stage === 'design' && !req.design) {
        req.design = {
          summary: '',
          sections: [],
          impacts: [],
          coverageChecked: false,
          reviewStatus: 'none',
        }
      }
      if (stage === 'dev' && !req.dev) {
        req.dev = {
          selfTestDone: false,
          selfTestNote: '',
          commits: [],
          issues: [],
          submitStatus: 'idle',
          integrationTested: false,
        }
      }
      if (stage === 'sit' && !req.sit) {
        req.sit = { env: 'SIT-DEMO-01', cases: [], defects: [], passed: false }
      }
      if (stage === 'uat' && !req.uat) {
        req.uat = {
          scenarios:
            req.analysis?.acs.map((a) => ({
              id: `UA-${a.id}`,
              title: `验证 ${a.id}：${a.text}`,
              standard: a.id,
              scope: req.prep?.units[0]?.id ?? 'DU01',
              status: 'pending' as const,
            })) ?? [],
          confirmed: false,
        }
      }
      if (stage === 'prep' && !req.prep) {
        req.prep = {
          units: [
            {
              id: `DU-${req.id.slice(-3)}-01`,
              name: 'DU01 · 默认交付单元',
              versionId: req.candidateVersions[0] ?? '',
              status: '未验证',
              scope: '默认交付单元',
            },
          ],
          materials: [{ name: '投产说明', done: false }],
          scriptReviewed: false,
          ready: false,
        }
      }
      if (stage === 'verify' && !req.verify) {
        req.verify = {
          results: (req.prep?.units ?? []).map((u) => ({
            unitId: u.id,
            techDone: false,
            bizDone: false,
            techStatus: '待验证' as const,
            bizStatus: '待验证' as const,
            evidence: '',
          })),
          closed: false,
        }
      } else if (stage === 'verify' && req.verify) {
        for (const u of req.prep?.units ?? []) {
          if (!req.verify.results.some((r) => r.unitId === u.id)) {
            req.verify.results.push({
              unitId: u.id,
              techDone: false,
              bizDone: false,
              techStatus: '待验证',
              bizStatus: '待验证',
              evidence: '',
            })
          }
        }
      }
      if (stage === 'close' && !req.close) {
        req.close = { archived: false, closed: false, approval: 'none' }
      }
    },
    nextStage(stage: StageKey): StageKey | null {
      const idx = STAGES.findIndex((s) => s.key === stage)
      return idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1].key : null
    },
    designMissingSpecs(req: Requirement): string[] {
      if (!req.analysis || !req.design) return []
      // 覆盖关系以设计章节与规格的显式映射为准，概要文字中的提及不视为章节覆盖
      const text = req.design.sections.map((s) => `${s.title} ${s.content}`).join('\n')
      return req.analysis.specs
        .filter((s) => !text.includes(s.id) && !text.includes(s.title))
        .map((s) => s.id)
    },
    refreshRequirementDelivery(req: Requirement): void {
      const units = req.prep?.units ?? []
      if (!units.length) return
      const delivered = units.filter((u) => u.status === '已交付' || u.status === '已验证')
      const allDelivered = delivered.length === units.length
      if (allDelivered) req.delivery = '已验证'
      else if (delivered.length > 0) req.delivery = '部分交付'
      else if (
        req.delivery === '未计划' &&
        units.some((u) => u.status === '待投产' || u.status === 'SIT通过')
      )
        req.delivery = '待交付'
      if (req.verify) {
        for (const u of units) {
          if (!req.verify.results.some((r) => r.unitId === u.id))
            req.verify.results.push({
              unitId: u.id,
              techDone: false,
              bizDone: false,
              techStatus: '待验证',
              bizStatus: '待验证',
              evidence: '',
            })
        }
        req.verify.closed =
          units.length > 0 &&
          units.every((u) => {
            const r = req.verify!.results.find((x) => x.unitId === u.id)
            return (u.status === '已交付' || u.status === '已验证') && r?.techDone && r?.bizDone
          })
      }
      if (req.verify?.closed) {
        if (
          req.currentStage === 'verify' ||
          req.currentStage === 'prep' ||
          req.currentStage === 'close'
        ) {
          req.currentStage = 'close'
          this.ensureStageData(req, 'close')
          if (req.close) req.close.approval = req.close.approval ?? 'none'
        }
      } else {
        if (
          req.currentStage === 'prep' &&
          units.some((u) => delivered.length > 0 || u.status === '待投产')
        ) {
          req.currentStage = 'verify'
          this.ensureStageData(req, 'verify')
        } else if (req.currentStage === 'close' && req.verify && !req.close?.closed) {
          req.currentStage = 'verify'
        }
      }
    },
    invalidateTestBasis(req: Requirement, reason: string, actor?: string): void {
      if (!req.sit) return
      if (
        !req.sit.passed &&
        !req.sit.cases.some((c) => c.status === 'passed' || c.status === 'failed') &&
        !req.sit.defects.length
      )
        return
      req.sit.basisInvalidated = true
      req.sit.invalidatedReason = reason
      req.sit.passed = false
      req.sit.passedAt = undefined
      req.sit.reportVersion = undefined
      req.rev += 1
      req.history.unshift({
        at: now(),
        actor: actor ?? this.currentUser.name,
        action: '测试依据失效',
        detail: `${reason}；原测试结果与报告需重新核验`,
      })
    },
    invalidateAffectedByAnalysisChange(req: Requirement, reason: string): void {
      if (req.design) {
        req.design.coverageChecked = false
        req.design.reviewStatus = 'none'
      }
      if (req.sit) this.invalidateTestBasis(req, reason)
      if (req.uat?.confirmed || req.uat?.scenarios.some((s) => s.status !== 'pending')) {
        req.uat.confirmed = false
        req.uat.confirmedBy = undefined
        req.uat.scenarios.forEach((s) => {
          s.status = 'pending'
          s.confirmedBy = undefined
          s.evidence = undefined
          s.confirmedAt = undefined
        })
        req.rev += 1
        req.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          action: 'UAT 依据失效',
          detail: `${reason}；原业务验收结果需重新核验`,
        })
      }
      for (const v of this.versions) {
        if (v.formalReqIds.includes(req.id) && v.testApproved) {
          v.testApproved = false
          v.testReportVersion = undefined
          const node = v.nodes.find((n) => n.key === 'test')
          if (node) {
            node.status = 'invalid'
            node.note = '范围需求依据变化，原测试定版失效，需重新定版'
          }
          this.pushHistory(v, '测试定版失效', `${req.id} 依据变化：${reason}`)
        }
      }
      this.recomputeGates()
    },
    importRequirement(input: {
      title: string
      systemId: string
      upstream: string
      source: string
      materialName: string
      excerpt: string
      ownerId?: string
    }): Res & { id?: string } {
      if (!this.can('req.import')) return this.deny('导入需求')
      if (!input.title.trim() || !input.upstream.trim()) return fail('需求标题与上游编号不能为空')
      const maxNum = Math.max(
        0,
        ...this.requirements.map((r) =>
          /^REQ-2026-(\d+)$/.exec(r.id) ? Number(/^REQ-2026-(\d+)$/.exec(r.id)![1]) : 0,
        ),
      )
      const id = `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`
      const req: Requirement = {
        id,
        title: input.title.trim(),
        systemId: input.systemId,
        upstream: input.upstream.trim(),
        type: '待分类',
        ownerId: input.ownerId || this.actorId,
        priority: '中',
        risk: '中',
        currentStage: 'receive',
        delivery: '未计划',
        quality: '待检查',
        candidateVersions: [],
        plannedEnd: '2027-01-29',
        createdAt: today(),
        rev: 1,
        rawMaterial: {
          name: input.materialName || '合成原始材料.txt',
          source: input.source || '手工登记',
          receivedAt: now(),
          excerpt: input.excerpt,
        },
        analysis: {
          overview: '',
          scope: '',
          rules: [],
          specs: [],
          acs: [],
          questions: [],
          reviewStatus: 'none',
        },
        changes: [],
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '导入需求',
            detail: `来源 ${input.upstream}，原始材料 ${input.materialName}`,
          },
        ],
      }
      this.requirements.push(req)
      this.log('导入需求', `${id} ${req.title}`)
      this.notifications.unshift({
        id: `N-${Date.now()}`,
        title: `新需求草稿已创建：${id}`,
        body: '请核对解析预览并接收进入分析。',
        tone: 'info',
        objectType: 'requirement',
        objectId: id,
        at: now(),
        read: false,
      })
      return { ...ok(`已创建需求草稿 ${id}`), id }
    },
    updateRequirementBasics(
      reqId: string,
      patch: Partial<
        Pick<Requirement, 'title' | 'type' | 'priority' | 'risk' | 'plannedEnd' | 'ownerId'>
      >,
    ): Res {
      if (!this.can('req.edit')) return this.deny('编辑需求')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      Object.assign(req, patch)
      this.touch(req, '编辑需求摘要', `更新字段：${Object.keys(patch).join('、')}`)
      return ok('需求已保存')
    },
    linkDuplicateRequirement(reqId: string, targetId: string): Res {
      if (!this.can('req.edit')) return this.deny('关联相似需求')
      const req = this.requirements.find((r) => r.id === reqId)
      const target = this.requirements.find((r) => r.id === targetId)
      if (!req || !target) return fail('需求不存在')
      if (reqId === targetId) return fail('不能关联自身')
      if (req.duplicateOf)
        return fail(`已关联相似需求 ${req.duplicateOf}，如需变更请保留原记录后重新登记`)
      req.duplicateOf = targetId
      this.touch(
        req,
        '人工关联相似需求',
        `关联 ${targetId}「${target.title}」（仅关联不自动合并，接收后由责任人决定后续处理）`,
      )
      return ok(`已人工关联相似需求 ${targetId}（不自动合并）`)
    },
    saveCloseLegacy(reqId: string, legacy: string): Res {
      if (!this.can('version.verify') && !this.can('req.review') && !this.can('prep.complete'))
        return this.deny('登记获准延后事项')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      this.ensureStageData(req, 'close')
      if (req.close?.closed) return fail('需求已关闭，遗留事项不可修改')
      if (!legacy.trim()) return fail('请填写获准延后事项及责任人/期限')
      req.close!.legacy = legacy.trim()
      this.touch(req, '登记获准延后事项', `${legacy.trim()}（独立跟踪，不随需求关闭消失）`)
      return ok('获准延后事项已登记，保留责任人与期限并独立跟踪')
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
        req.analysis.specs.push({
          id: 'S01',
          title: `${req.title}（初稿）`,
          text: req.rawMaterial.excerpt,
          sourceRef: req.upstream,
          version: 1,
        })
        req.analysis.acs.push({
          id: 'AT01',
          text: `按规格完成「${req.title}」并通过业务确认。`,
          specIds: ['S01'],
        })
      }
      this.touch(req, '接收需求', `来源 ${req.upstream} 已确认，进入分析阶段`)
      this.ensureAnalysisGate(req)
      this.recomputeGates()
      return ok('已接收，进入分析阶段')
    },
    ensureAnalysisGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-analysis')) {
        this.gates.push({
          id: `G-${req.id.slice(-3)}-AN`,
          objectType: 'requirement',
          objectId: req.id,
          stage: '分析',
          rule: '分析疑问关闭与评审',
          compute: 'req-analysis',
          status: '待检查',
          basis: `${req.id} rev${req.rev}`,
          evidence: '',
          ownerId: req.ownerId,
          due: req.plannedEnd,
          reason: '',
          blocking: true,
          waivable: false,
          history: [],
        })
      }
    },
    ensureDevGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-dev')) {
        this.gates.push({
          id: `G-${req.id.slice(-3)}-DEV`,
          objectType: 'requirement',
          objectId: req.id,
          stage: '开发',
          rule: '提测门禁：当前基线 Review 与整改',
          compute: 'req-dev',
          status: '待检查',
          basis: '',
          evidence: '',
          ownerId: req.ownerId,
          due: req.plannedEnd,
          reason: '',
          blocking: true,
          waivable: false,
          history: [],
        })
      }
    },
    ensureSitGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-sit')) {
        this.gates.push({
          id: `G-${req.id.slice(-3)}-SIT`,
          objectType: 'requirement',
          objectId: req.id,
          stage: 'SIT',
          rule: 'SIT 准出',
          compute: 'req-sit',
          status: '待检查',
          basis: '无报告版本',
          evidence: '',
          ownerId: 'u-xu',
          due: req.plannedEnd,
          reason: '',
          blocking: true,
          waivable: false,
          history: [],
        })
      }
    },
    ensureUatGate(req: Requirement) {
      if (!this.gates.some((g) => g.objectId === req.id && g.compute === 'req-uat')) {
        this.gates.push({
          id: `G-${req.id.slice(-3)}-UAT`,
          objectType: 'requirement',
          objectId: req.id,
          stage: 'UAT',
          rule: 'UAT 业务验收',
          compute: 'req-uat',
          status: '待检查',
          basis: '默认交付单元',
          evidence: '',
          ownerId: 'u-gu',
          due: req.plannedEnd,
          reason: '',
          blocking: true,
          waivable: false,
          history: [],
        })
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
      req.analysis.questions.push({
        id,
        text,
        proposer: this.currentUser.name,
        ownerId: req.ownerId,
        answererId: 'u-gu',
        due: '2026-12-25',
        blocking,
        status: 'pending',
      })
      this.touch(req, '新增疑问', `${id}：${text}${blocking ? '（阻断）' : ''}`)
      this.recomputeGates()
      return ok(`已登记疑问 ${id}`)
    },
    submitAnalysisReview(reqId: string): Res {
      if (!this.can('req.submit')) return this.deny('提交分析评审')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.analysis) return fail('需求不存在')
      const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
      if (blocking.length)
        return fail(
          `阻断疑问未确认关闭（${blocking.map((q) => q.id).join('、')}），不可提交评审或进入立项`,
        )
      if (req.analysis.reviewStatus === 'submitted') return fail('评审已提交，等待研发负责人处理')
      if (req.analysis.reviewStatus === 'approved') return fail('分析评审已通过')
      if (!req.analysis.specs.length) return fail('缺少规格条目，无法提交评审')
      req.analysis.reviewStatus = 'submitted'
      this.touch(req, '提交分析评审', '固定当前规格、疑问与规则，提交研发负责人审批')
      const ap: ApprovalItem = {
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `需求分析评审：${req.id} ${req.title}`,
        objectType: 'requirement',
        objectId: req.id,
        objectLabel: `${req.id} 分析评审`,
        requiredRole: 'PM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: `规格版本 rev${req.rev}；疑问 ${req.analysis.questions.length} 项均已关闭。`,
        onApprove: `analysis-approve:${req.id}`,
      }
      this.approvals.unshift(ap)
      this.notify(
        '分析评审待审批',
        `${req.id} 已提交分析评审，等待研发负责人批准。`,
        'info',
        'requirement',
        req.id,
      )
      this.recomputeGates()
      return ok('已提交分析评审，等待研发负责人批准')
    },
    generateSrs(reqId: string): Res {
      if (!this.can('req.edit')) return this.deny('生成需求规格说明书')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.analysis) return fail('分析数据不存在')
      if (!req.analysis.specs.length) return fail('缺少结构化规格，无法生成需求规格说明书')
      const n = (req.analysis.srsHistory?.length ?? 0) + 1
      const version = `SRS-${req.id}-v${n}.0`
      const specVersions = req.analysis.specs.map((s) => `${s.id}@v${s.version}`).join('，')
      req.analysis.srsVersion = version
      req.analysis.srsHistory = req.analysis.srsHistory ?? []
      req.analysis.srsHistory.unshift({
        version,
        at: now(),
        actor: this.currentUser.name,
        specVersions,
      })
      this.touch(
        req,
        '生成需求规格说明书',
        `${version}（合成模拟文档）：规格 ${req.analysis.specs.length} 条、验收标准 ${req.analysis.acs.length} 条`,
      )
      this.recomputeGates()
      return ok(`已基于当前结构化规格生成 ${version}（模拟需求规格说明书），历史版本保留`)
    },
    saveProject(
      reqId: string,
      input: { feasibility: string; estimates: string; materialNote?: string },
    ): Res {
      if (!this.can('req.edit') && !this.can('req.review')) return this.deny('编辑立项材料')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.project) return fail('立项数据不存在')
      if (req.currentStage !== 'project') return fail('仅立项阶段可编辑立项材料')
      if (!input.feasibility.trim()) return fail('初步技术方案/可行性不能为空')
      req.project.feasibility = input.feasibility.trim()
      req.project.estimates = input.estimates.trim() || req.project.estimates
      if (input.materialNote?.trim() && !req.project.materials.includes(input.materialNote.trim()))
        req.project.materials.push(input.materialNote.trim())
      if (req.project.approved) {
        req.project.approved = false
        this.pushHistory(req, '立项材料变更', '已批准立项材料被修改，需重新批准')
      }
      this.touch(req, '编辑立项材料', `初步方案/估算更新；材料 ${req.project.materials.length} 项`)
      return ok('立项材料草稿已保存；正式立项仍需审批')
    },
    recordExternalApproval(
      reqId: string,
      externalId: string,
      status: '待审批' | '已批准' | '已拒绝' | '未知',
    ): Res {
      if (!this.can('req.edit') && !this.can('req.review')) return this.deny('登记立项外部状态')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.project) return fail('立项数据不存在')
      if (!externalId.trim()) return fail('外部编号不能为空')
      req.project.externalId = externalId.trim()
      req.project.externalStatus = status
      req.project.earlyPrepAllowed = status === '已批准'
      this.touch(req, '登记立项外部状态', `${externalId.trim()} → ${status}`)
      return ok(
        `已登记外部状态：${status}${status === '已批准' ? '' : '（未形成正式立项依据，阻断实施）'}`,
      )
    },
    approveProject(reqId: string): Res {
      if (!this.can('req.review')) return this.deny('批准立项')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.project || !req.analysis) return fail('立项数据不存在')
      if (req.currentStage !== 'project') return fail('仅立项阶段可批准立项')
      const blocking = req.analysis.questions.filter((q) => q.blocking && q.status !== 'confirmed')
      if (blocking.length || req.analysis.reviewStatus !== 'approved')
        return fail('分析疑问或评审未通过，不可批准立项')
      if (req.project.externalStatus !== '已批准')
        return fail(
          `外部立项状态为「${req.project.externalStatus}」，不是已批准，阻断正式实施与提前准备`,
        )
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
      const existingTasks = this.tasks.filter((t) => t.requirementId === reqId)
      const candidates = req.plan.candidates ?? []
      if (!existingTasks.length && !candidates.length) return fail('计划缺少任务，不能批准')
      // 预演冲突：正式任务 + 本需求未批准候选任务；批准前不改变全局任务与正式容量
      const preview = this.planPreview(reqId)
      const conflicts = preview.filter((p) => p.gap > 0)
      if (conflicts.length)
        return fail(
          `候选计划存在资源容量冲突（${conflicts.map((c) => `${c.name} 缺口 ${c.gap}h`).join('、')}），请调整候选负责人或先处置正式容量冲突后批准`,
        )
      // 批准后正式提交候选任务
      const committed: string[] = []
      for (const c of candidates) {
        const seq = this.tasks.length + 1
        const id = `T-${String(seq + 300).padStart(3, '0')}`
        this.tasks.push({
          id,
          requirementId: reqId,
          title: c.title,
          stage: c.stage,
          ownerId: c.ownerId,
          collaborators: [],
          estimateH: c.estimateH,
          actualH: 0,
          start: c.start,
          end: c.end,
          status: '待办',
          progress: 0,
          deps: [],
          leaf: true,
          versionId: req.candidateVersions[0],
          week: c.week,
          deliverable: c.deliverable,
          acceptance: c.acceptance,
          source: `${reqId} / 计划批准`,
        })
        committed.push(id)
      }
      req.plan.candidates = []
      req.plan.approved = true
      req.plan.originalApprovedAt = tonight()
      req.currentStage = 'design'
      this.ensureStageData(req, 'design')
      this.touch(
        req,
        '计划批准',
        `${existingTasks.length + committed.length} 个正式任务（新提交候选 ${committed.join('、') || '0 个'}），基线计划已锁定`,
      )
      this.recomputeGates()
      return ok(`计划已批准，${committed.length} 个候选任务已转为正式任务并同步资源；进入设计阶段`)
    },
    updatePlanCandidate(
      reqId: string,
      candidateId: string,
      patch: Partial<{
        ownerId: string
        estimateH: number
        title: string
        start: string
        end: string
      }>,
    ): Res {
      if (!this.can('req.edit') && !this.can('plan.approve')) return this.deny('编辑计划候选')
      const req = this.requirements.find((r) => r.id === reqId)
      const c = req?.plan?.candidates?.find((x) => x.id === candidateId)
      if (!req?.plan || !c) return fail('计划候选不存在')
      if (req.plan.approved) return fail('计划已批准，调整需走正式资源调整审批')
      if (patch.estimateH !== undefined && patch.estimateH <= 0) return fail('预计工量必须大于 0')
      Object.assign(c, patch)
      this.touch(
        req,
        '编辑计划候选',
        `${c.id} ${c.title}：${Object.keys(patch).join('、')}（未批准，不改变正式任务/容量）`,
      )
      return ok('计划候选已更新（预演中，不改变正式分配）')
    },
    removePlanCandidate(reqId: string, candidateId: string): Res {
      if (!this.can('req.edit') && !this.can('plan.approve')) return this.deny('移除计划候选')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.plan?.candidates) return fail('计划候选不存在')
      const idx = req.plan.candidates.findIndex((c) => c.id === candidateId)
      if (idx < 0) return fail('计划候选不存在')
      const removed = req.plan.candidates.splice(idx, 1)[0]
      this.touch(req, '移除计划候选', `${removed.id} ${removed.title}`)
      return ok('已移除计划候选（不影响正式任务）')
    },
    submitDesignReview(reqId: string): Res {
      if (!this.can('design.edit') && !this.can('req.edit')) return this.deny('提交设计评审')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.design) return fail('设计数据不存在')
      if (req.design.reviewStatus === 'submitted') return fail('设计评审已提交')
      if (req.design.reviewStatus === 'approved') return fail('设计评审已通过')
      if (!req.design.summary.trim()) return fail('设计概要不能为空')
      const missing = this.designMissingSpecs(req)
      if (missing.length)
        return fail(`必要规格未被设计覆盖（${missing.join('、')}），不可提交正式设计评审`)
      if (!req.design.coverageChecked) return fail('尚未完成规格覆盖检查，不可提交正式设计评审')
      req.design.reviewStatus = 'submitted'
      this.touch(req, '提交设计评审', '固定设计基线，提交研发负责人评审')
      this.approvals.unshift({
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `设计评审：${req.id}`,
        objectType: 'requirement',
        objectId: req.id,
        objectLabel: `${req.id} 设计评审`,
        requiredRole: 'PM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: '设计覆盖检查已完成，申请评审通过进入开发。',
        onApprove: `design-approve:${req.id}`,
      })
      return ok('设计评审已提交')
    },
    saveDesign(reqId: string, summary: string, extraSection?: string): Res {
      if (!this.can('design.edit') && !this.can('req.edit')) return this.deny('编辑设计')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.design) return fail('设计数据不存在')
      req.design.summary = summary
      if (extraSection?.trim())
        req.design.sections.push({ title: '补充说明', content: extraSection.trim() })
      req.design.coverageChecked = false
      req.design.reviewStatus = 'none'
      this.touch(req, '编辑设计文档', '设计内容已更新，需重新执行覆盖检查与评审')
      this.recomputeGates()
      return ok('设计已保存，需重新覆盖检查')
    },
    saveDesignDocument(
      reqId: string,
      input: { summary: string; sections: { title: string; content: string }[]; impacts: string[] },
    ): Res {
      if (!this.can('design.edit') && !this.can('req.edit')) return this.deny('编辑设计文档')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.design) return fail('设计数据不存在')
      if (req.currentStage !== 'design') return fail('仅设计阶段可编辑设计文档')
      if (!input.summary.trim()) return fail('设计概要不能为空')
      req.design.summary = input.summary.trim()
      req.design.sections = input.sections
        .filter((s) => s.title.trim() || s.content.trim())
        .map((s) => ({ title: s.title.trim() || '未命名章节', content: s.content.trim() }))
      req.design.impacts = input.impacts.map((s) => s.trim()).filter(Boolean)
      req.design.coverageChecked = false
      req.design.reviewStatus = 'none'
      this.touch(
        req,
        '编辑设计文档',
        `设计章节 ${req.design.sections.length} 个；设计内容更新，需重新覆盖检查与评审`,
      )
      this.recomputeGates()
      return ok('设计文档已保存（草稿）；评审结论需重新核验')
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
      if (req)
        this.pushHistory(req, '登记任务投入', `${task.id} +${hours}h（累计 ${task.actualH}h）`)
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
    acceptTask(taskId: string, note: string): Res {
      if (!this.can('task.update') && !this.can('req.review')) return this.deny('验收任务成果')
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) return fail('任务不存在')
      if (task.status !== '已完成') return fail('任务尚未完成，不能验收成果')
      if (task.accepted) return fail('任务成果已验收')
      if (!note.trim()) return fail('请填写成果验收说明')
      task.accepted = true
      task.acceptanceNote = note.trim()
      const req = this.requirements.find((r) => r.id === task.requirementId)
      if (req) this.pushHistory(req, '任务成果验收', `${task.id} ${task.title}：${note.trim()}`)
      this.log('任务成果验收', `${task.id}：${note.trim()}`)
      return ok(`任务 ${task.id} 成果验收通过（执行完成与验收分别记录）`)
    },
    setTaskDependency(taskId: string, depId: string): Res {
      if (!this.can('task.update') && !this.can('plan.approve')) return this.deny('调整任务依赖')
      const task = this.tasks.find((t) => t.id === taskId)
      const dep = this.tasks.find((t) => t.id === depId)
      if (!task || !dep) return fail('任务或前置依赖不存在')
      if (taskId === depId) return fail('任务不能依赖自身')
      if (task.deps.includes(depId)) return fail('该依赖已存在')
      // 循环依赖检测：从 dep 出发沿其依赖是否能回到 task
      const seen = new Set<string>()
      const stack = [depId]
      while (stack.length) {
        const cur = stack.pop()!
        if (cur === taskId)
          return fail(`检测到循环依赖：${taskId} → ${depId} 将形成依赖环，已阻止提交`)
        if (seen.has(cur)) continue
        seen.add(cur)
        const t = this.tasks.find((x) => x.id === cur)
        if (t) stack.push(...t.deps)
      }
      task.deps.push(depId)
      this.log('调整任务依赖', `${taskId} 依赖 ${depId}（无循环依赖）`)
      return ok(`已为 ${taskId} 添加前置依赖 ${depId}`)
    },
    registerCommit(reqId: string, message: string): Res {
      if (!this.can('dev.commit')) return this.deny('关联代码提交')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      if (!message.trim()) return fail('提交说明不能为空')
      const n = req.dev.commits.length + 1
      const commit = {
        id: `C-${String(n).padStart(2, '0')}`,
        taskId:
          this.tasks.find((t) => t.requirementId === reqId && t.stage === 'dev')?.id ?? 'T-001',
        message: message.trim(),
        repo: 'demo-app-a',
        files: [`src/main/java/demo/Change${n}.java`],
        baseline: `B-${String(n).padStart(2, '0')}`,
        at: today(),
      }
      req.dev.commits.push(commit)
      req.dev.submitStatus = 'idle'
      this.touch(
        req,
        '关联代码提交',
        `${commit.id} ${commit.message}（基线 ${commit.baseline}）；新提交使旧审查结论失效，待重新审查`,
      )
      this.ensureDevGate(req)
      this.reviewTasks.unshift({
        id: `RV-${Date.now().toString().slice(-4)}`,
        layer: 'Commit',
        target: `${commit.id} ${commit.message}`,
        targetId: reqId,
        ruleVersion: 'CR-JAVA-001 v1.3',
        baseline: commit.baseline,
        status: '待执行',
        issues: 0,
        attempt: 1,
        at: now(),
      })
      this.invalidateVersionApprovals(reqId)
      if (
        req.sit &&
        (req.sit.passed ||
          req.sit.cases.some((c) => c.status === 'passed' || c.status === 'failed'))
      ) {
        this.invalidateTestBasis(req, `新增代码提交 ${commit.id}`, this.currentUser.name)
      }
      this.recomputeGates()
      return ok(`已关联提交 ${commit.id}，新提交审查任务待执行；旧审查/定版证据按当前基线重新核验`)
    },
    invalidateVersionApprovals(reqId: string) {
      for (const v of this.versions) {
        if (
          v.formalReqIds.includes(reqId) &&
          v.programApproved &&
          v.programApprovedBaseline !== this.versionBaseline(v)
        ) {
          v.status = '需重定版'
          const node = v.nodes.find((n) => n.key === 'program')
          if (node) {
            node.status = 'invalid'
            node.note = '定版后范围代码变化，旧程序定版失效'
          }
          this.pushHistory(v, '程序定版失效', `${reqId} 新提交使基线变化，需申请重定版`)
          this.notify(
            '版本需重定版',
            `${v.id} 程序定版后基线变化，旧定版证据已失效。`,
            'warning',
            'version',
            v.id,
          )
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
      issue.history.push({
        at: now(),
        actor: this.currentUser.name,
        action: '提交整改',
        detail: reason.trim(),
      })
      this.touch(req, 'Review 问题整改', `${issue.id}：${reason.trim()}，待独立复核`)
      const rv = this.reviewTasks.find((t) => t.targetId === reqId && t.issues > 0)
      if (rv) rv.status = '部分覆盖'
      this.recomputeGates()
      return ok(`${issue.id} 已提交整改，等待独立复核`)
    },
    verifyIssue(
      reqId: string,
      issueId: string,
      decision: 'verified' | 'reopen',
      comment: string,
    ): Res {
      if (!this.can('review.verify')) return this.deny('独立复核 Review 问题')
      const req = this.requirements.find((r) => r.id === reqId)
      const issue = req?.dev?.issues.find((i) => i.id === issueId)
      if (!req || !issue) return fail('问题不存在')
      if (issue.status !== 'fixed') return fail('问题不处于待复核状态')
      if (this.actorId === 'u-chen' && issue.commitId) return fail('提交整改人不得独立复核同一问题')
      if (decision === 'verified') {
        issue.status = 'verified'
        issue.history.push({
          at: now(),
          actor: this.currentUser.name,
          action: '独立复核通过',
          detail: comment || '复核整改证据有效',
        })
        this.touch(req, '独立复核通过', `${issue.id} 关闭`)
        const openForCommit = req.dev!.issues.filter(
          (i) => i.commitId === issue.commitId && i.status !== 'verified',
        )
        const rv = this.reviewTasks.find(
          (t) =>
            t.targetId === reqId &&
            t.layer === 'Commit' &&
            t.target.startsWith(`${issue.commitId} `),
        )
        if (rv) rv.status = openForCommit.length ? '已阻断' : '已完成'
        this.recomputeGates()
        return ok(`${issue.id} 独立复核通过`)
      }
      issue.status = 'open'
      issue.history.push({
        at: now(),
        actor: this.currentUser.name,
        action: '复核退回',
        detail: comment || '整改证据不足',
      })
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
      if (unresolved.length)
        return fail(
          `Review 问题未关闭（${unresolved.map((i) => i.id).join('、')}），提测受阻；任务完成不等于提测通过`,
        )
      if (!req.dev.selfTestDone) return fail('自测未完成，不可提测')
      if (!req.dev.integrationTested) return fail('联调未完成，不可提测')
      if (!req.dev.commits.length) return fail('缺少代码提交，不可提测')
      const latest = req.dev.commits[req.dev.commits.length - 1]
      const currentReview = this.reviewTasks.find(
        (t) => t.layer === 'Commit' && t.targetId === reqId && t.target.startsWith(`${latest.id} `),
      )
      if (!currentReview || currentReview.status !== '已完成') {
        return fail(
          `当前代码基线 ${latest.id} 尚未完成必要审查（状态：${currentReview?.status ?? '未审查'}），不可提测；请先执行当前基线审查`,
        )
      }
      req.dev.submitStatus = 'passed'
      req.currentStage = 'sit'
      this.ensureStageData(req, 'sit')
      this.ensureSitGate(req)
      this.touch(req, '提测通过', '当前基线 Review 与整改、自测、联调均满足，进入 SIT')
      this.notify('需求进入 SIT', `${req.id} 已通过提测门禁。`, 'success', 'requirement', req.id)
      this.recomputeGates()
      return ok('提测通过，进入 SIT 阶段')
    },
    addTestCase(
      reqId: string,
      input: { title: string; type: TestCase['type']; specRef: string; expected: string },
    ): Res {
      if (!this.can('test.manage')) return this.deny('创建测试用例')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.sit) return fail('SIT 数据不存在')
      const id = `TC-${String(req.sit.cases.length + 1).padStart(2, '0')}`
      req.sit.cases.push({ id, ...input, status: 'pending' })
      this.touch(
        req,
        '创建测试用例',
        `${id} ${input.title}（${input.type}，规格 ${input.specRef}）`,
      )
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
    recordTestResult(
      reqId: string,
      caseId: string,
      result: 'passed' | 'failed',
      actual: string,
      evidence = '',
    ): Res {
      if (!this.can('test.execute')) return this.deny('登记测试实际结果')
      const req = this.requirements.find((r) => r.id === reqId)
      const tc = req?.sit?.cases.find((c) => c.id === caseId)
      if (!req?.sit || !tc) return fail('用例不存在')
      if (tc.status === 'candidate') return fail('用例候选尚未纳入测试范围，不能直接登记结果')
      if (req.sit.basisInvalidated)
        return fail('测试依据已变化，请先执行测试依据重新核验，再登记结果')
      if (!actual.trim()) return fail('必须显式填写实际测试结果，不得自动复制预期结果作为通过证据')
      if (!evidence.trim()) return fail('必须填写测试证据（测试对象/环境/执行记录编号等）')
      tc.actual = actual.trim()
      tc.evidence = evidence.trim()
      tc.status = result
      tc.executor = this.currentUser.name
      tc.executedAt = now()
      this.touch(
        req,
        '登记测试实际结果',
        `${tc.id}（${req.sit.env} · ${this.currentUser.name}）→ ${result === 'passed' ? '通过' : '失败'}；实际：${actual.trim()}；证据：${evidence.trim()}`,
      )
      if (result === 'failed') {
        const existing = req.sit.defects.find((d) => d.caseId === tc.id && d.status !== 'verified')
        if (!existing) {
          const did = `D-${String(req.sit.defects.length + 1).padStart(2, '0')}`
          req.sit.defects.push({
            id: did,
            title: `用例 ${tc.id} 执行失败`,
            severity: '严重',
            blocking: true,
            caseId: tc.id,
            ownerId: this.actorId,
            status: 'open',
            history: [
              {
                at: now(),
                actor: this.currentUser.name,
                action: '发现缺陷',
                detail: `用例 ${tc.id} 实际结果与预期不一致：${actual.trim()}`,
              },
            ],
          })
        }
      }
      this.recomputeGates()
      return ok(`${tc.id} 已登记实际结果与证据：${result === 'passed' ? '通过' : '失败'}`)
    },
    confirmDefect(reqId: string, defectId: string, note = '已确认缺陷'): Res {
      if (!this.can('test.manage') && !this.can('sit.approve')) return this.deny('确认测试缺陷')
      const req = this.requirements.find((r) => r.id === reqId)
      const d = req?.sit?.defects.find((x) => x.id === defectId)
      if (!req?.sit || !d) return fail('缺陷不存在')
      if (d.status !== 'open') return fail('仅新发现缺陷可确认')
      d.status = 'confirmed'
      d.history = d.history ?? []
      d.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '确认缺陷',
        detail: note || '确认缺陷成立',
      })
      this.touch(req, '确认缺陷', `${d.id} ${d.title}（阻断缺陷进入修复）`)
      this.recomputeGates()
      return ok(`${d.id} 已确认，进入修复`)
    },
    fixDefect(reqId: string, defectId: string, note: string): Res {
      if (!this.can('dev.fix') && !this.can('test.manage')) return this.deny('提交缺陷修复')
      const req = this.requirements.find((r) => r.id === reqId)
      const d = req?.sit?.defects.find((x) => x.id === defectId)
      if (!req?.sit || !d) return fail('缺陷不存在')
      if (d.status !== 'confirmed') return fail('仅已确认缺陷可提交修复')
      if (!note.trim()) return fail('请填写修复说明与证据')
      d.status = 'fixed'
      d.history = d.history ?? []
      d.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '修复提交',
        detail: note.trim(),
      })
      this.touch(req, '缺陷修复提交', `${d.id}：${note.trim()}（待在 SIT 内回归并复核关闭）`)
      this.recomputeGates()
      return ok(`${d.id} 已提交修复，需回归测试并复核关闭`)
    },
    verifyDefect(reqId: string, defectId: string, note = '回归通过并复核关闭'): Res {
      if (!this.can('sit.approve') && !this.can('review.verify')) return this.deny('复核关闭缺陷')
      const req = this.requirements.find((r) => r.id === reqId)
      const d = req?.sit?.defects.find((x) => x.id === defectId)
      if (!req?.sit || !d) return fail('缺陷不存在')
      if (d.status !== 'fixed') return fail('缺陷尚未修复，不能复核关闭')
      const fixer = d.history?.find((h) => h.action === '修复提交')?.actor
      if (fixer === this.currentUser.name) return fail('职责分离：缺陷修复人不得复核关闭同一缺陷')
      const caseItem = d.caseId ? req.sit.cases.find((c) => c.id === d.caseId) : undefined
      if (caseItem && caseItem.status !== 'passed')
        return fail(`关联用例 ${caseItem.id} 尚未回归通过，不可复核关闭缺陷`)
      d.status = 'verified'
      d.history = d.history ?? []
      d.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '复核关闭',
        detail: note || '回归通过，复核关闭',
      })
      this.touch(req, '缺陷复核关闭', `${d.id} 回归通过并复核关闭`)
      this.recomputeGates()
      return ok(`${d.id} 已复核关闭`)
    },
    passSit(reqId: string): Res {
      if (!this.can('sit.approve')) return this.deny('SIT 准出')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.sit) return fail('SIT 数据不存在')
      if (req.currentStage !== 'sit') return fail('仅 SIT 阶段可准出')
      if (req.sit.basisInvalidated)
        return fail(
          `测试依据已变化（${req.sit.invalidatedReason ?? '规格/变更'}），需重新核验测试结果后方可准出`,
        )
      if (!req.sit.cases.length) return fail('没有测试用例，不可准出')
      const notPassed = req.sit.cases.filter((c) => c.status !== 'passed')
      if (notPassed.length)
        return fail(
          `存在未执行或未通过的用例（${notPassed.map((c) => c.id).join('、')}），不得准出；候选用例不计入通过`,
        )
      const openDefects = req.sit.defects.filter((d) => d.status !== 'verified')
      if (openDefects.length)
        return fail(
          `存在未闭环缺陷（${openDefects.map((d) => `${d.id}:${d.status === 'open' ? '待确认' : d.status === 'confirmed' ? '待修复' : '待复核'}`).join('、')}），阻断 SIT 准出；用例改为通过不等于缺陷已关闭`,
        )
      req.sit.passed = true
      req.sit.passedAt = today()
      req.sit.reportVersion = req.sit.reportVersion || `SIT-RPT-${req.id}-v${req.rev}`
      req.quality = 'SIT通过'
      req.currentStage = 'uat'
      this.ensureStageData(req, 'uat')
      this.ensureUatGate(req)
      this.touch(req, 'SIT 准出', `报告 ${req.sit.reportVersion}；缺陷全部闭环；进入 UAT`)
      this.recomputeGates()
      return ok('SIT 准出通过，进入 UAT')
    },
    revalidateSit(reqId: string): Res {
      if (!this.can('test.manage')) return this.deny('测试依据重新核验')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.sit) return fail('SIT 数据不存在')
      if (!req.sit.basisInvalidated) return fail('当前测试依据未失效，无需重新核验')
      req.sit.basisInvalidated = false
      req.sit.invalidatedReason = undefined
      req.sit.passed = false
      req.sit.passedAt = undefined
      req.sit.reportVersion = undefined
      req.sit.cases.forEach((c) => {
        if (c.status === 'passed' || c.status === 'failed') {
          c.status = 'pending'
          c.actual = undefined
          c.evidence = undefined
          c.executor = undefined
          c.executedAt = undefined
        }
      })
      this.touch(
        req,
        '测试依据重新核验',
        '原通过/失败用例重置为待执行，需按新依据重新登记实际结果与证据',
      )
      this.recomputeGates()
      return ok('已按变更后的依据重置受影响用例，请重新执行并登记实际结果')
    },
    uatScopedApplicable(req: Requirement): UatData['scenarios'] {
      if (!req.uat) return []
      if (req.delivery === '部分交付') return req.uat.scenarios.filter((s) => s.standard !== 'AT02')
      return req.uat.scenarios
    },
    recordUatResult(
      reqId: string,
      scenarioId: string,
      result: 'passed' | 'failed',
      evidence: string,
    ): Res {
      if (!this.can('uat.confirm')) return this.deny('登记 UAT 业务验收结果')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.uat) return fail('UAT 数据不存在')
      if (req.currentStage !== 'uat') return fail('仅 UAT 阶段可登记业务验收结果')
      const scoped = this.uatScopedApplicable(req)
      const s = scoped.find((x) => x.id === scenarioId)
      if (!s) {
        const any = req.uat.scenarios.find((x) => x.id === scenarioId)
        if (any) return fail(`场景 ${scenarioId} 属于后续交付范围，本次不可确认，保持原验收状态`)
        return fail('验收场景不存在')
      }
      if (!evidence.trim()) return fail('必须填写业务验收证据/说明')
      s.status = result
      s.confirmedBy = this.currentUser.name
      s.evidence = evidence.trim()
      s.confirmedAt = now()
      this.touch(
        req,
        '登记 UAT 场景结果',
        `${s.id}（${s.standard} · ${s.scope ?? '当前范围'}）→ ${result === 'passed' ? '通过' : '不通过'}；确认人 ${this.currentUser.name}；证据：${evidence.trim()}`,
      )
      this.recomputeGates()
      return ok(
        `${s.id} 已由 ${this.currentUser.name} 登记为${result === 'passed' ? '通过' : '不通过'}`,
      )
    },
    completeUatStage(reqId: string): Res {
      if (!this.can('uat.confirm')) return this.deny('UAT 当前交付范围准出确认')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.uat) return fail('UAT 数据不存在')
      if (req.currentStage !== 'uat') return fail('仅 UAT 阶段可确认准出')
      const scoped = this.uatScopedApplicable(req)
      if (!scoped.length) return fail('缺少当前范围验收场景')
      const notPassed = scoped.filter((s) => s.status !== 'passed')
      if (notPassed.length)
        return fail(
          `当前交付范围仍有未通过场景（${notPassed.map((s) => s.id).join('、')}），阻断 UAT 准出`,
        )
      req.uat.confirmed = true
      req.uat.confirmedBy = this.currentUser.name
      req.currentStage = 'prep'
      this.ensureStageData(req, 'prep')
      this.touch(
        req,
        'UAT 当前范围准出',
        `${this.currentUser.name} 确认当前交付范围（${scoped.map((s) => s.standard).join('、')}）验收通过；其他交付阶段保持原状态`,
      )
      this.recomputeGates()
      return ok('当前交付范围 UAT 验收通过，进入投产准备；未交付分期验收保持原状态')
    },
    confirmUat(reqId: string, evidence: string): Res {
      if (!this.can('uat.confirm')) return this.deny('UAT 业务验收确认')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.uat) return fail('UAT 数据不存在')
      if (req.currentStage !== 'uat') return fail('仅 UAT 阶段可确认业务验收')
      const scoped = this.uatScopedApplicable(req)
      if (!scoped.length) return fail('缺少当前范围验收场景')
      for (const s of scoped) {
        if (s.status !== 'passed') {
          const res = this.recordUatResult(reqId, s.id, 'passed', evidence)
          if (!res.ok) return res
        }
      }
      return this.completeUatStage(reqId)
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
      const targetVersion = req.candidateVersions[0]
      req.prep.units.forEach((u) => {
        // 投产准备只标记待投产，不产生实际投产/验证结果
        if (
          (!u.versionId || u.versionId === targetVersion) &&
          u.status !== '已交付' &&
          u.status !== '已验证'
        ) {
          u.status = '待投产'
        }
      })
      if (req.delivery === '未计划' || req.delivery === '待交付') req.delivery = '待交付'
      this.touch(
        req,
        '交付准备完成',
        `交付材料齐备，当前交付单元状态更新为待投产（不改变实际投产/验证结果）；关联版本 ${targetVersion || '未指定'}`,
      )
      this.recomputeGates()
      return ok('交付准备已完成，交付单元显示待投产；实际投产与验证仍以版本工作区为准')
    },
    submitCloseApproval(reqId: string): Res {
      if (!this.can('version.verify') && !this.can('req.review'))
        return this.deny('提交需求关闭审批')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      this.ensureStageData(req, 'close')
      if (req.currentStage !== 'close') return fail('仅全部必要交付单元验证完成后可提交关闭审批')
      const units = req.prep?.units ?? []
      if (
        !units.length ||
        !units.every((u) => u.status === '已交付' || u.status === '已验证') ||
        !req.verify?.closed
      ) {
        return fail('全部必要交付单元尚未完成实际投产与验证，不可提交关闭审批')
      }
      if (req.close!.approval === 'approved') return fail('关闭审批已批准')
      if (
        req.close!.approval === 'submitted' ||
        this.approvals.some((a) => a.status === 'pending' && a.onApprove === `req-close:${req.id}`)
      )
        return fail('关闭审批已在办理中')
      req.close!.approval = 'submitted'
      this.touch(req, '提交关闭审批', '全部必要交付单元已验证，提交关闭审批（需审批人确认）')
      this.approvals.unshift({
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `需求关闭审批：${req.id} ${req.title}`,
        objectType: 'requirement',
        objectId: req.id,
        objectLabel: `${req.id} 关闭审批`,
        requiredRole: 'PM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: `全部 ${units.length} 个交付单元已完成实际投产与验证；归档目录${req.close!.archived ? '已确认' : '未确认'}。`,
        onApprove: `req-close:${req.id}`,
      })
      this.notify(
        '需求关闭待审批',
        `${req.id} 申请关闭，等待研发负责人审批。`,
        'info',
        'requirement',
        req.id,
      )
      return ok('关闭审批已提交，等待研发负责人批准')
    },
    closeRequirement(reqId: string): Res {
      if (!this.can('version.verify') && !this.can('req.review')) return this.deny('关闭需求')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.verify || !req.prep) return fail('验证或交付单元数据不存在')
      if (req.close?.closed) return fail('需求已关闭')
      if (req.currentStage !== 'close' && req.currentStage !== 'verify')
        return fail('仅投产验证或关闭阶段可关闭需求')
      const reasons: string[] = []
      const units = req.prep.units
      const unverifiedUnits = units.filter((u) => u.status !== '已交付' && u.status !== '已验证')
      if (!units.length) reasons.push('缺少交付单元')
      if (unverifiedUnits.length)
        reasons.push(
          `交付单元未完成实际投产/验证：${unverifiedUnits.map((u) => `${u.id}（${u.status}）`).join('、')}`,
        )
      const notVerifiedResults = units.filter((u) => {
        const r = req.verify!.results.find((x) => x.unitId === u.id)
        return !(r?.techDone && r?.bizDone)
      })
      if (notVerifiedResults.length)
        reasons.push(`技术/业务验证未通过：${notVerifiedResults.map((u) => u.id).join('、')}`)
      if (!req.verify.closed) reasons.push('需求级验证尚未全部闭环')
      if (!req.close) reasons.push('关闭记录未初始化')
      if (req.close && !req.close.archived) reasons.push('归档目录未确认')
      if (req.close?.approval !== 'approved')
        reasons.push(
          `关闭审批未批准（当前：${req.close?.approval === 'submitted' ? '待审批' : '未提交'}）`,
        )
      if (reasons.length)
        return fail(`需求关闭被拒绝：${reasons.join('；')}。原阶段与正式状态保持不变`)
      if (req.currentStage !== 'close') {
        req.currentStage = 'close'
        this.ensureStageData(req, 'close')
      }
      req.close!.closed = true
      req.close!.closedAt = now()
      req.close!.summary =
        req.close!.summary || `${req.title} 全部必要交付单元完成实际投产与验证并关闭。`
      req.delivery = '已验证'
      req.quality = '通过'
      this.touch(
        req,
        '需求关闭',
        `全部 ${units.length} 个必要交付单元验证通过、归档完成、关闭审批（${req.close!.approvedBy ?? '审批人'}）批准，合法关闭`,
      )
      this.recomputeGates()
      return ok('需求已关闭')
    },
    addChange(reqId: string, input: { title: string; reason: string; after: string }): Res {
      if (!this.can('req.edit')) return this.deny('登记需求变更申请')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req) return fail('需求不存在')
      if (!input.title.trim() || !input.reason.trim() || !input.after.trim())
        return fail('变更标题、理由与变更后内容不能为空')
      const id = `CHG-${String(req.changes.length + 1).padStart(3, '0')}`
      req.changes.push({
        id,
        title: input.title.trim(),
        reason: input.reason.trim(),
        before: req.analysis?.overview ?? '（原需求基线）',
        after: input.after.trim(),
        status: 'draft',
        submittedBy: this.currentUser.name,
        at: now(),
      })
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
      this.touch(
        req,
        '变更批准生效',
        `${ch.id} ${ch.title}：形成新基线；影响规格/设计覆盖与评审/任务/测试依据/UAT/版本测试定版，受影响证据待重验`,
      )
      this.invalidateAffectedByAnalysisChange(req, `需求变更 ${ch.id} ${ch.title}`)
      for (const v of this.versions) {
        if (
          v.formalReqIds.includes(req.id) &&
          v.programApproved &&
          v.programApprovedBaseline !== this.versionBaseline(v)
        ) {
          this.invalidateVersionApprovals(req.id)
        }
      }
      this.ensureAnalysisGate(req)
      this.recomputeGates()
      return ok(
        '变更已批准，新基线生效；受影响设计/测试/UAT/版本定版已识别并待重新核验，旧历史保留',
      )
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
    createVersion(input: {
      name: string
      systemId: string
      window: string
      method: '正常' | '特殊' | '紧急'
    }): Res {
      if (!this.can('version.scope')) return this.deny('新建候选版本')
      if (!input.name.trim() || !input.window) return fail('版本号与投产窗口不能为空')
      if (this.versions.some((v) => v.name === input.name.trim())) return fail('版本号已存在')
      const id = input.name.trim()
      const nodes: Version['nodes'] = [
        {
          key: 'plan',
          label: '计划与范围',
          date: input.window,
          status: 'in_progress',
          ownerId: this.actorId,
          note: '候选版本已创建，待确认范围',
        },
        {
          key: 'prep',
          label: '交付准备',
          date: input.window,
          status: 'pending',
          ownerId: 'u-lin',
          note: '待准备',
        },
        {
          key: 'program',
          label: '程序定版',
          date: input.window,
          status: 'pending',
          ownerId: 'u-zhou',
          note: '未到节点',
        },
        {
          key: 'material',
          label: '材料定版',
          date: input.window,
          status: 'pending',
          ownerId: 'u-shen',
          note: '未到节点',
        },
        {
          key: 'test',
          label: '测试定版',
          date: input.window,
          status: 'pending',
          ownerId: 'u-xu',
          note: '未到节点',
        },
        {
          key: 'itsm',
          label: 'ITSM 与就绪',
          date: input.window,
          status: 'pending',
          ownerId: 'u-shen',
          note: '未申请',
        },
        {
          key: 'reversion',
          label: '重定版',
          date: '按需',
          status: 'pending',
          ownerId: 'u-shen',
          note: '按需',
        },
        {
          key: 'execute',
          label: '投产执行',
          date: input.window,
          status: 'pending',
          ownerId: 'u-han',
          note: '未到窗口',
        },
        {
          key: 'verify',
          label: '投产验证',
          date: input.window,
          status: 'pending',
          ownerId: 'u-shen',
          note: '未到窗口',
        },
        {
          key: 'close',
          label: '版本关闭',
          date: input.window,
          status: 'pending',
          ownerId: 'u-shen',
          note: '未到窗口',
        },
      ]
      this.versions.push({
        id,
        name: id,
        systemId: input.systemId,
        window: input.window,
        method: input.method,
        ownerId: this.actorId,
        status: '计划中',
        candidateReqIds: [],
        candidateUnitIds: [],
        formalReqIds: [],
        formalUnitIds: [],
        scopeLocked: false,
        materialVersion: 'v0.1',
        materialReviewed: false,
        materialApproved: false,
        testApproved: false,
        itsm: { ticket: '', status: '未申请' },
        nodes,
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '新建候选版本',
            detail: `${input.method}窗口 ${input.window}`,
          },
        ],
      })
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
          if (u.versionId && u.versionId !== v.id)
            return fail(
              `交付单元 ${unitId} 当前关联版本为 ${u.versionId}，不能直接纳入 ${v.id}；请先在对应需求调整交付版本`,
            )
          u.versionId = v.id
        }
      }
      if (!reqId) return fail('未找到交付单元')
      if (!v.candidateUnitIds.includes(unitId)) v.candidateUnitIds.push(unitId)
      const hasPending = this.approvals.some(
        (a) => a.status === 'pending' && a.onApprove === `scope:${versionId}:${unitId}:${reqId}`,
      )
      if (hasPending) return fail('该范围纳入审批已在办理中')
      v.formalUnitIds.push(unitId)
      if (reqId && !v.formalReqIds.includes(reqId)) v.formalReqIds.push(reqId)
      this.pushHistory(v, '范围调整（待批准）', `候选纳入 ${unitId}（${reqId}），待正式审批/锁定`)
      this.recomputeGates()
      return ok(`已将 ${unitId} 加入正式范围；请锁定范围或发起审批确认`)
    },
    removeFromFormalScope(versionId: string, unitId: string, residualNote = ''): Res {
      if (!this.can('version.scope')) return this.deny('移出正式范围')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.scopeLocked) return fail('正式范围已锁定，移出需通过变更与代码核验')
      const idx = v.formalUnitIds.indexOf(unitId)
      if (idx < 0) return fail('交付单元不在正式范围')
      if (!residualNote.trim())
        return fail('移出交付范围前必须核验实际程序制品及残留代码，并填写核验说明')
      v.residualChecks = v.residualChecks ?? {}
      v.residualChecks[unitId] = `${residualNote.trim()}（${this.currentUser.name} · ${now()}）`
      v.formalUnitIds.splice(idx, 1)
      const stillUsed = this.requirements.some(
        (r) =>
          r.prep?.units.some((u) => u.id === unitId) &&
          this.versions.some((ver) => ver.id !== versionId && ver.formalUnitIds.includes(unitId)),
      )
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
      v.formalReqIds = this.requirements
        .filter((r) => (r.prep?.units ?? []).some((u) => remainingReqUnits.includes(u.id)))
        .map((r) => r.id)
      this.pushHistory(
        v,
        '范围移出',
        `${unitId} 已从台账范围移出；实际程序制品/残留代码核验：${residualNote.trim()}`,
      )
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
      this.pushHistory(
        v,
        '正式范围批准锁定',
        `${v.formalReqIds.join('、')} / ${v.formalUnitIds.join('、')}`,
      )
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
      const gate = this.gates.find(
        (g) => g.objectId === versionId && g.compute === 'version-program',
      )
      const next = gate ? this.evaluateGate(gate) : null
      if (next && (next.status === '阻断' || next.status === '失效'))
        return fail(`程序定版受阻：${next.reason || next.evidence}`)
      v.programApproved = true
      v.programBaseline = baseline
      v.programApprovedBaseline = baseline
      const node = v.nodes.find((n) => n.key === 'program')
      if (node) {
        node.status = 'approved'
        node.note = `程序基线 ${baseline} 已定版批准`
      }
      this.pushHistory(v, '程序定版批准', `基线 ${baseline}；当前 Review 覆盖有效`)
      this.reviewTasks
        .filter((t) => t.layer === 'Version' && t.targetId === versionId)
        .forEach((t) => {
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
      if (v.itsm.status === '已授权') {
        v.itsm.status = '已失效'
        const itsmNode = v.nodes.find((n) => n.key === 'itsm')
        if (itsmNode) {
          itsmNode.status = 'invalid'
          itsmNode.note = '材料/脚本变更后授权依据变化，需重新核验授权'
        }
      }
      const node = v.nodes.find((n) => n.key === 'material')
      if (node) {
        node.status = 'invalid'
        node.note = `材料更新为 ${v.materialVersion}，独立复核已失效`
      }
      this.pushHistory(
        v,
        '材料内容变更',
        `版本 ${v.materialVersion}：${note || '更新投产出脚本/配置'}；原独立复核失效`,
      )
      this.notify(
        '材料复核失效',
        `${v.id} 材料变更至 ${v.materialVersion}，需重新独立复核与材料定版。`,
        'warning',
        'version',
        v.id,
      )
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
      if (next && next.status !== '通过' && next.status !== '待检查')
        return fail(`测试定版受阻：${next.reason || next.evidence}`)
      if (next?.reason?.includes('缺少') || next?.reason?.includes('未锁定'))
        return fail(`测试定版受阻：${next.reason}`)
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
      if (v.itsm.status === '已授权' && v.itsm.authBaseline === this.versionAuthFingerprint(v))
        return fail('当前基线/材料/测试依据已存在有效授权')
      if (
        !v.programApproved ||
        v.programApprovedBaseline !== this.versionBaseline(v) ||
        !v.materialApproved ||
        v.materialApprovedVersion !== v.materialVersion ||
        !v.testApproved
      )
        return fail('三类定版未全部有效，不能登记 ITSM 正式授权')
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
    recordExecution(
      versionId: string,
      outcome: '全部成功' | '部分成功' | '执行失败',
      note: string,
    ): Res {
      if (!this.can('version.execute')) return this.deny('登记投产执行记录')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!this.versionReady(v))
        return fail(`版本未就绪或授权/定版已失效，不可执行：${this.versionBlockers(v).join('；')}`)
      if (v.execution && !['未执行', '已回退', '回退失败'].includes(v.execution.status))
        return fail('已登记执行结果，重复执行需先完成异常回退/补偿并重新授权')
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
      const actualScope =
        outcome === '全部成功'
          ? [...v.formalUnitIds]
          : v.formalUnitIds.slice(0, Math.max(0, v.formalUnitIds.length - 1))
      const failedUnitIds =
        outcome === '全部成功' ? [] : v.formalUnitIds.filter((id) => !actualScope.includes(id))
      v.execution = {
        runbookVersion: `RB-${v.id}-${v.materialVersion}`,
        status: outcome,
        actualScope,
        failedUnitIds,
        attempts,
        note: note.trim(),
        at: now(),
      }
      const node = v.nodes.find((n) => n.key === 'execute')
      if (node) {
        node.status = outcome === '全部成功' ? 'done' : 'blocked'
        node.note =
          outcome === '全部成功'
            ? `第 ${attempts} 次尝试模拟执行全部成功，实际范围 ${actualScope.join('、')}，待独立验证`
            : outcome === '部分成功'
              ? `部分成功（第 ${attempts} 次尝试）：实际范围 ${actualScope.join('、') || '未形成完整交付单元'}；未覆盖 ${failedUnitIds.join('、') || '部分步骤'}，需异常处置/回退补偿与恢复验证，不得验证或关闭`
              : `执行失败（第 ${attempts} 次尝试）：实际范围 ${actualScope.join('、') || '无'}；需回退/补偿与重新授权执行，不得验证或关闭`
      }
      this.pushHistory(
        v,
        '投产执行记录（模拟）',
        `第 ${attempts} 次尝试 · ${outcome}：${note.trim()}；实际范围 ${actualScope.join('、') || '无完整单元'}${failedUnitIds.length ? `；失败/未完成单元 ${failedUnitIds.join('、')}` : ''}`,
      )
      this.recomputeGates()
      return ok(
        `已登记模拟执行结果：${outcome}（第 ${attempts} 次尝试，实际范围 ${actualScope.join('、') || '无完整单元'}）`,
      )
    },
    rollbackVersion(
      versionId: string,
      note: string,
      outcome: '回退成功' | '回退失败' = '回退成功',
    ): Res {
      if (!this.can('version.execute')) return this.deny('登记版本回退/补偿')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.execution || ['未执行', '已回退'].includes(v.execution.status))
        return fail('当前没有可回退的执行记录')
      if (!['部分成功', '执行失败', '全部成功', '回退失败'].includes(v.execution.status))
        return fail('当前执行状态不可回退')
      if (!note.trim()) return fail('请填写回退/补偿与恢复说明')
      if (outcome === '回退失败') {
        v.execution.status = '回退失败'
        v.execution.note = `${v.execution.note.split('；回退/补偿：')[0]}；回退失败：${note.trim()}；需继续补偿/人工处置，不得验证或关闭`
        v.verification = { results: [], closed: false }
        const execNode = v.nodes.find((n) => n.key === 'execute')
        if (execNode) {
          execNode.status = 'blocked'
          execNode.note = '回退失败：需继续补偿/人工处置并重新核验，不得验证或关闭'
        }
        this.pushHistory(
          v,
          '投产执行回退失败（模拟）',
          `${note.trim()}；需继续补偿/处置，保留实际执行历史`,
        )
        this.notify(
          '版本回退失败',
          `${v.id} 回退失败，需继续补偿/人工处置后再验证。`,
          'warning',
          'version',
          v.id,
        )
        this.recomputeGates()
        return ok('已登记回退失败；需继续补偿/处置，系统未将版本状态标记为成功')
      }
      v.execution.status = '已回退'
      v.execution.note = `${v.execution.note.split('；回退/补偿：')[0]}；回退/补偿：${note.trim()}`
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
      this.pushHistory(
        v,
        '投产执行回退/补偿（模拟）',
        `${note.trim()}；授权失效，需重新授权后执行并验证`,
      )
      this.notify(
        '版本回退后授权失效',
        `${v.id} 已登记回退/补偿，需重新授权并执行成功后才能验证。`,
        'warning',
        'version',
        v.id,
      )
      this.recomputeGates()
      return ok('已登记回退/补偿；原授权失效，需重新登记正式授权并执行成功后才能验证与关闭')
    },
    verifyVersionUnit(
      versionId: string,
      unitId: string,
      tech: boolean,
      biz: boolean,
      evidence: string,
      techStatus?: '通过' | '失败' | '待验证' | '延迟验证',
      bizStatus?: '通过' | '失败' | '待验证' | '延迟验证',
    ): Res {
      if (!this.can('version.verify')) return this.deny('独立投产验证')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.execution || v.execution.status === '未执行')
        return fail('尚未登记投产执行结果，不可验证')
      if (v.execution.status !== '全部成功')
        return fail(
          `当前执行状态为「${v.execution.status}」，必须先完成回退/补偿、重新授权并执行成功，不得验证或关闭`,
        )
      if (!v.formalUnitIds.includes(unitId)) return fail('交付单元不在本版本正式范围')
      if (!v.execution.actualScope.includes(unitId))
        return fail('交付单元不在实际执行范围，验证范围必须对应实际发布范围')
      if (!evidence.trim()) return fail('请填写验证证据（合成）')
      const tStatus = techStatus ?? (tech ? '通过' : '待验证')
      const bStatus = bizStatus ?? (biz ? '通过' : '待验证')
      const techPass = tStatus === '通过'
      const bizPass = bStatus === '通过'
      if (!v.verification) v.verification = { results: [], closed: false }
      const existing = v.verification.results.find((r) => r.unitId === unitId)
      const patch = {
        tech: techPass,
        biz: bizPass,
        techStatus: tStatus,
        bizStatus: bStatus,
        evidence: evidence.trim(),
        verifiedBy: this.currentUser.name,
        verifiedAt: now(),
      }
      if (existing) Object.assign(existing, patch)
      else v.verification.results.push({ unitId, ...patch })
      for (const r of this.requirements) {
        const u = r.prep?.units.find((x) => x.id === unitId)
        if (u) {
          // 记录该交付单元在需求侧的技术/业务验证结果（分别记录身份与证据）
          this.ensureStageData(r, 'verify')
          if (r.verify) {
            const res = r.verify.results.find((x) => x.unitId === unitId)
            if (res)
              Object.assign(res, {
                techDone: techPass,
                bizDone: bizPass,
                techStatus: tStatus,
                bizStatus: bStatus,
                evidence: evidence.trim(),
                verifiedBy: this.currentUser.name,
                verifiedAt: now(),
              })
            else
              r.verify.results.push({
                unitId,
                techDone: techPass,
                bizDone: bizPass,
                techStatus: tStatus,
                bizStatus: bStatus,
                evidence: evidence.trim(),
                verifiedBy: this.currentUser.name,
                verifiedAt: now(),
              })
            if (r.verify.actualVersion && r.verify.actualVersion !== v.id)
              r.verify.actualVersion = `${r.verify.actualVersion}、${v.id}`
            else r.verify.actualVersion = v.id
          }
          if (techPass && bizPass) {
            u.status = '已交付'
            this.pushHistory(
              r,
              '交付单元验证通过',
              `${v.id} 交付单元 ${unitId} 技术验证（${this.currentUser.name}）与业务验证通过，证据：${evidence.trim()}`,
            )
          } else {
            this.pushHistory(
              r,
              '交付单元验证未完成',
              `${v.id} 交付单元 ${unitId}：技术${tStatus} / 业务${bStatus}；验证人 ${this.currentUser.name}`,
            )
          }
          this.refreshRequirementDelivery(r)
          if (!this.gates.some((g) => g.objectId === r.id && g.compute === 'requirement-verify')) {
            this.gates.push({
              id: `G-${r.id.slice(-3)}-VER`,
              objectType: 'requirement',
              objectId: r.id,
              stage: '投产验证',
              rule: '独立投产验证',
              compute: 'requirement-verify',
              status: '待检查',
              basis: v.id,
              evidence: '',
              ownerId: 'u-shen',
              due: r.plannedEnd,
              reason: '',
              blocking: true,
              waivable: false,
              history: [],
            })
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
      } else {
        v.verification.closed = false
      }
      this.recomputeGates()
      return ok(
        allDone
          ? '全部交付单元验证通过，可关闭版本'
          : `已记录 ${unitId} 验证结果（技术${tStatus}/业务${bStatus}），仍有单元待验证或未通过`,
      )
    },
    closeVersion(versionId: string): Res {
      if (!this.can('version.close')) return this.deny('关闭版本')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (v.status === '已关闭') return fail('版本已关闭')
      if (!v.execution || v.execution.status !== '全部成功')
        return fail('执行尚未全部成功（或已回退/部分成功/失败），不得关闭版本')
      if (!v.verification?.closed) return fail('存在部分交付或未完成的必需验证，不得整体关闭')
      if (v.verification.results.some((r) => !r.tech || !r.biz))
        return fail('存在未验证通过的发布单元')
      const node = v.nodes.find((n) => n.key === 'close')
      if (node) {
        node.status = 'approved'
        node.note = '全部验证完成，版本关闭'
      }
      v.status = '已关闭'
      this.pushHistory(v, '版本关闭', '全部发布单元验证通过，证据包固定')
      return ok('版本已关闭')
    },
    requestWindowChange(versionId: string, newDate: string, reason: string): Res {
      if (!this.can('version.scope')) return this.deny('提交投产窗口调整申请')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) return fail('请选择有效的预览日期')
      if (newDate === v.window) return fail('新日期与原窗口相同')
      if (v.status === '已关闭') return fail('版本已关闭，不可调整窗口')
      if (
        this.approvals.some(
          (a) => a.status === 'pending' && a.onApprove === `window-change:${versionId}:${newDate}`,
        )
      )
        return fail('相同窗口调整已在审批中')
      this.approvals.unshift({
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `版本窗口调整审批：${v.id} → ${newDate}`,
        objectType: 'version',
        objectId: v.id,
        objectLabel: `${v.id} 投产窗口`,
        requiredRole: 'PM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: `原因：${reason || '窗口调整'}；原窗口 ${v.window} → 新窗口 ${newDate}；影响定版节点、ITSM授权期限、执行/验证安排及相关需求计划；批准前正式窗口不变。`,
        onApprove: `window-change:${v.id}:${newDate}`,
      })
      this.pushHistory(
        v,
        '提交窗口调整申请',
        `${v.window} → ${newDate}：${reason || '计划调整'}；批准前正式窗口不变`,
      )
      return ok('窗口调整申请已提交审批；批准前正式窗口与历史计划保持不变')
    },
    requestReversion(versionId: string, reason: string): Res {
      if (!this.can('version.reversion')) return this.deny('申请重定版')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!v.programApproved || v.programApprovedBaseline === this.versionBaseline(v))
        return fail('当前不存在需要重定版的有效定版失效')
      if (!reason.trim()) return fail('请填写重定版原因')
      if (
        this.approvals.some(
          (a) => a.status === 'pending' && a.onApprove === `reversion:${versionId}`,
        )
      )
        return fail('重定版申请已在办理中')
      v.reversion = {
        reason: reason.trim(),
        newBaseline: this.versionBaseline(v),
        approved: false,
        submittedAt: now(),
      }
      this.approvals.unshift({
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `版本重定版申请：${v.id}`,
        objectType: 'version',
        objectId: v.id,
        objectLabel: `${v.id} 重定版`,
        requiredRole: 'RM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: `原因：${reason.trim()}；原基线 ${v.programApprovedBaseline} → 新基线 ${this.versionBaseline(v)}`,
        onApprove: `reversion:${versionId}`,
      })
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
        return v
          ? `${this.versionBaseline(v)}|${v.materialVersion}|${v.scopeLocked ? 'locked' : 'open'}`
          : ''
      }
      if (task.targetType === 'code') {
        const req = this.requirements.find((r) => r.id === task.targetId)
        return req?.dev?.commits.length
          ? `commit-${req.dev.commits[req.dev.commits.length - 1].id}`
          : 'commit-none'
      }
      if (task.targetType === 'team') return 'team-capacity-1'
      const m = this.maintenances.find((x) => x.id === task.targetId)
      if (m)
        return `maintenance-${m.id}-${m.scriptVersion}-${m.reviewValid ? 'reviewed' : 'unreviewed'}-${m.authStatus}`
      const inc = this.incidents.find((x) => x.id === task.targetId)
      if (inc) return `incident-${inc.id}-${inc.timeline.length}-${inc.status}`
      const prob = this.problems.find((x) => x.id === task.targetId)
      if (prob) return `problem-${prob.id}-${prob.rootCauseStatus}-${prob.fixReqId ?? 'nofix'}`
      return 'production-1'
    },
    isAiExpired(task: AiTask): boolean {
      return task.status === 'completed' && task.inputVersion !== this.contextVersion(task)
    },
    runAi(
      type: AiType,
      targetType: AiTask['targetType'],
      targetId: string,
      options?: { fail?: boolean },
    ): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('运行 AI 模拟任务')
      if (options?.fail) {
        const t: AiTask = {
          id: `AI-${Date.now().toString().slice(-5)}`,
          type,
          title: this.aiTitle(type),
          targetType,
          targetId,
          stageLabel: this.aiStage(type),
          inputVersion: this.contextVersion({ targetType, targetId, type }),
          status: 'failed',
          createdAt: now(),
          actorName: this.currentUser.name,
          materials: this.aiMaterials(type, targetType, targetId),
          outputs: [],
          decision: 'pending',
          note: '模拟执行失败：输入材料不可读或模型响应超时，未产生任何候选。',
        }
        this.aiTasks.unshift(t)
        this.log('AI 任务失败（模拟）', `${t.id} ${t.title}`)
        return fail('AI 模拟任务执行失败，未产生候选，可重试或取消')
      }
      const inputVersion = this.contextVersion({ targetType, targetId, type })
      const outputs = this.buildAiOutputs(type, targetId)
      const t: AiTask = {
        id: `AI-${Date.now().toString().slice(-5)}`,
        type,
        title: this.aiTitle(type),
        targetType,
        targetId,
        stageLabel: this.aiStage(type),
        inputVersion,
        status: 'completed',
        createdAt: now(),
        actorName: this.currentUser.name,
        materials: this.aiMaterials(type, targetType, targetId),
        outputs,
        decision: 'pending',
      }
      this.aiTasks.unshift(t)
      this.log('运行 AI 模拟任务', `${t.id} ${t.title}（输入 ${inputVersion}）`)
      return ok(`${t.title} 已完成，生成 ${outputs.length} 项候选，等待人工选择`)
    },
    simulateTerminalAi(
      type: AiType,
      targetType: AiTask['targetType'],
      targetId: string,
      mode: 'failed' | 'cancelled',
    ): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('运行 AI 模拟任务')
      const inputVersion = this.contextVersion({ targetType, targetId, type })
      const t: AiTask = {
        id: `AI-${Date.now().toString().slice(-5)}`,
        type,
        title: this.aiTitle(type),
        targetType,
        targetId,
        stageLabel: this.aiStage(type),
        inputVersion,
        status: mode,
        createdAt: now(),
        actorName: this.currentUser.name,
        materials: this.aiMaterials(type, targetType, targetId),
        outputs: [],
        decision: 'pending',
        note:
          mode === 'failed'
            ? '模拟执行失败：输入材料不可读或模型响应超时，未产生任何候选。'
            : '模拟运行中被用户取消：未产生任何候选，不伪造完成。',
      }
      this.aiTasks.unshift(t)
      this.log(
        mode === 'failed' ? 'AI 任务失败（模拟）' : 'AI 任务取消（模拟）',
        `${t.id} ${t.title}`,
      )
      return fail(
        mode === 'failed'
          ? 'AI 模拟任务执行失败，未产生候选，可重试或取消'
          : 'AI 模拟任务已取消，未产生候选',
      )
    },
    aiTitle(type: AiType): string {
      return (
        {
          'question-detect': '识别需求疑问',
          'minutes-analyze': '分析沟通纪要与歧义',
          'spec-generate': '生成规格与验收标准候选',
          'spec-diff': '生成规格差异候选',
          feasibility: '可行性与立项材料候选',
          'task-split': '拆解研发任务',
          'design-draft': '生成技术设计候选',
          'design-coverage': '设计覆盖检查',
          'dev-context': '生成实施上下文与代码候选',
          'code-review': '生成 Review 复核候选',
          'test-cases': '生成测试用例候选',
          'sit-regression': '分析测试覆盖与回归范围',
          'uat-scenarios': '生成业务验收场景',
          'prep-materials': '分析交付范围与材料缺件',
          'verify-analyze': '分析验证结果差异与缺口',
          'close-summary': '生成需求总结与知识改进候选',
          'version-readiness': '分析版本就绪风险',
          'team-advice': '人员推荐与培养建议',
          'maintenance-plan': '生成维护方案与回退候选',
          retro: '生成复盘行动候选',
        } as Record<AiType, string>
      )[type]
    },
    aiStage(type: AiType): string {
      return (
        {
          'question-detect': '接收/分析',
          'minutes-analyze': '分析',
          'spec-generate': '分析',
          'spec-diff': '分析',
          feasibility: '立项',
          'task-split': '计划',
          'design-draft': '设计',
          'design-coverage': '设计',
          'dev-context': '开发',
          'code-review': '开发/代码审查',
          'test-cases': 'SIT/UAT',
          'sit-regression': 'SIT',
          'uat-scenarios': 'UAT',
          'prep-materials': '投产准备',
          'verify-analyze': '投产验证',
          'close-summary': '关闭',
          'version-readiness': 'ITSM 与就绪',
          'team-advice': '团队资源',
          'maintenance-plan': '生产维护',
          retro: '复盘与改进',
        } as Record<AiType, string>
      )[type]
    },
    aiMaterials(type: AiType, targetType: string, targetId: string): string[] {
      const req = this.requirements.find((r) => r.id === targetId)
      if (type === 'question-detect' || type === 'minutes-analyze')
        return [req?.rawMaterial ? `${req.upstream} 原始材料/纪要` : '需求草稿', '规格草稿']
      if (type === 'spec-generate') return ['原始材料', '业务规则与已确认疑问']
      if (type === 'spec-diff') return ['原始材料', '当前规格与疑问答复']
      if (type === 'feasibility') return ['规格与验收标准', '技术约束与资源信息']
      if (type === 'task-split') return ['规格与验收标准', '团队容量日历']
      if (type === 'design-draft') return ['规格条目', '验收标准', '现有设计草稿']
      if (type === 'design-coverage') return ['规格条目', '设计文档']
      if (type === 'dev-context') return ['当前任务与规格', '设计与接口约束', '当前代码提交']
      if (type === 'test-cases' || type === 'sit-regression')
        return ['规格条目', '验收标准', '设计基线']
      if (type === 'uat-scenarios') return ['规格与验收标准', '当前交付范围']
      if (type === 'prep-materials') return ['交付单元与材料清单', '候选版本信息']
      if (type === 'verify-analyze') return ['实际执行范围与验证结果', '交付单元']
      if (type === 'close-summary') return ['需求历史与交付验证记录']
      if (type === 'version-readiness') return ['版本范围与门禁', '当前门禁核验结果']
      if (type === 'code-review') return ['当前 Commit 差异', '专业规则 CR-JAVA-001']
      if (type === 'team-advice') return ['团队成员档案/能力', '容量日历与任务成果']
      if (type === 'maintenance-plan') return ['维护申请与对象范围', '脚本与当前参数']
      return ['INC-001 时间线', 'PRB-001 根因记录']
    },
    buildAiOutputs(type: AiType, targetId: string): AiOutput[] {
      const req = this.requirements.find((r) => r.id === targetId)
      const mk = (
        idx: number,
        title: string,
        detail: string,
        extra: Partial<AiOutput>,
      ): AiOutput => ({
        id: `OUT-${idx + 1}`,
        title,
        detail,
        sources: [],
        facts: [],
        assumptions: [],
        gaps: [],
        ...extra,
      })
      if (type === 'question-detect' || type === 'minutes-analyze') {
        const existing = new Set(req?.analysis?.questions.map((q) => q.text) ?? [])
        const candidates = [
          {
            title: '“库存状态”字典口径未明确',
            detail: '原文仅描述按库存状态筛选，未指定字典版本及是否包含“冻结中”“待复核”。',
            blocking: true,
            question: '“库存状态”字典口径采用哪一套？是否包含“冻结中”与“待复核”？',
          },
          {
            title: '“统计日期”取值时点未明确',
            detail: '未说明统计日期按业务日终还是账务日切时点取值。',
            blocking: false,
            question: '“统计日期”采用业务日终时点还是账务日切时点？',
          },
          {
            title: '筛选条件的组合逻辑未说明',
            detail: '库存状态与统计日期是同时满足还是可独立查询未明确。',
            blocking: false,
            question: '库存状态与统计日期筛选项采用“同时满足”还是可独立查询？',
          },
        ].filter((c) => !existing.has(c.question))
        const qOutputs = candidates.map((c, i) =>
          mk(i, c.title, c.detail, {
            sources: [`${req?.upstream ?? '原始材料'} 原文段落`],
            facts: ['原始需求文本存在歧义'],
            assumptions: ['以业务主数据字典为准'],
            gaps: ['缺少明确口径'],
            actionable: 'question' as const,
            payload: { blocking: c.blocking, question: c.question },
          }),
        )
        if (type === 'minutes-analyze') {
          return [
            mk(
              0,
              '沟通纪要与待确认事项摘要（候选）',
              `基于「${req?.title ?? '当前需求'}」原始材料整理：已提取业务目标、范围与待确认口径；未确认内容不作为规格结论，需业务答复并确认。`,
              {
                sources: [`${req?.upstream ?? '原始材料'} 沟通纪要/原始材料`],
                facts: ['纪要包含业务目标、范围与待确认口径'],
                assumptions: ['以业务主数据字典为准'],
                gaps: ['缺少业务确认人与确认期限'],
                actionable: 'advice',
              },
            ),
            ...qOutputs.map((o, i) => ({ ...o, id: `OUT-${i + 2}` })),
          ]
        }
        if (!qOutputs.length)
          return [
            mk(
              0,
              '未发现新的阻断疑问',
              '已采纳的疑问覆盖当前原文歧义；可继续补充规格或提交评审。',
              {
                sources: [req?.upstream ?? '原始材料'],
                facts: ['当前疑问列表已包含识别结果'],
                assumptions: [],
                gaps: [],
                actionable: 'advice',
              },
            ),
          ]
        return qOutputs
      }
      if (type === 'spec-generate' && req) {
        const specs = req.analysis?.specs ?? []
        const nextId = `S${String(specs.length + 1).padStart(2, '0')}`
        const ruleText =
          req.analysis?.rules?.join('；') ||
          req.rawMaterial?.excerpt?.slice(0, 80) ||
          '按原始材料执行业务规则'
        return [
          mk(
            0,
            `${nextId} 规格与验收标准候选`,
            `补充结构化规格：系统应支持「${req.title}」；业务规则：${ruleText}；输入校验、异常提示与结果可追溯。同步生成可验证验收标准。`,
            {
              sources: [`${req.upstream} 原始材料`, '业务规则', '已确认疑问答复'],
              facts: ['基于现有业务规则与原始材料生成'],
              assumptions: ['沿用现有权限与数据口径'],
              gaps: ['需人工复核异常分支'],
              actionable: 'spec-new',
              payload: {
                specTitle: `${req.title} 业务规则与异常处理`,
                specText: `系统应支持「${req.title}」的完整业务规则：${ruleText}；输入校验、异常提示与结果可追溯。`,
                acText: `验证「${req.title}」正常、异常与边界场景均符合 ${nextId} 且结果可追溯。`,
                sourceRef: req.upstream,
              },
            },
          ),
        ]
      }
      if (type === 'feasibility' && req) {
        return [
          mk(
            0,
            '技术方案对比（候选 A/B）',
            '方案 A：在现有服务内扩展，改动小、复用现有组件与数据模型，估算 8～12 人日，风险低；方案 B：独立服务实现，周期长、运维成本高。建议方案 A，但需确认口径与跨系统依赖。',
            {
              sources: ['规格条目', '现有系统模块与环境依赖'],
              facts: ['系统 A 已有对账工作台与筛选组件'],
              assumptions: ['复用现有部署与权限模型'],
              gaps: ['未包含性能压测与跨系统依赖确认'],
              actionable: 'project-draft',
              payload: {
                feasibility:
                  '备选方案对比：方案 A 在现有服务内扩展（推荐，改动小、复用现有组件，风险低）；方案 B 独立服务（周期长、运维成本高）。',
                estimates: '方案 A：8～12 人日（分析 2、开发 4、测试 3、投产 1）',
              },
            },
          ),
          mk(
            1,
            '立项申请材料草案',
            `立项申请：背景 ${req.analysis?.overview || req.title}；范围 ${req.analysis?.scope || '按规格范围'}；风险：业务口径待确认、跨系统依赖待核验；资源：研发一组，候选版本 ${req.candidateVersions.join('、') || '待定'}。`,
            {
              sources: ['分析规格与立项要求'],
              facts: ['需求已通过分析评审'],
              assumptions: ['资源可用性以计划预演为准'],
              gaps: ['缺少业务投入确认'],
              actionable: 'project-draft',
              payload: { materialNote: 'AI 立项申请材料草稿（合成）' },
            },
          ),
        ]
      }
      if (type === 'spec-diff') {
        const q = req?.analysis?.questions.find((x) => x.answer) ?? null
        const specs = req?.analysis?.specs ?? []
        const s2 = specs.find((s) => s.id === 'S02') ?? specs[specs.length - 1]
        const answer = q?.answer ?? '以业务确认的答复为准'
        return [
          mk(
            0,
            `${s2?.id ?? 'S01'} 规格文本按业务答复更新`,
            `将规格描述中的“待业务确认”替换为业务答复：「${answer}」`,
            {
              before: s2?.text ?? '（当前规格）',
              after: s2
                ? s2.text.includes('待业务确认')
                  ? s2.text.replace('待业务确认', answer)
                  : `${s2.text}（依据答复：${answer}）`
                : answer,
              sources: [`${q?.id ?? 'Q'} 业务答复`, `${s2?.id ?? 'S'} 当前版本`],
              facts: [answer],
              assumptions: [],
              gaps: [],
              actionable: 'spec',
              payload: { specId: s2?.id, answer },
            },
          ),
        ]
      }
      if (type === 'task-split') {
        return [
          mk(
            0,
            '筛选条件与查询接口调整',
            '调整查询接口接收库存状态与统计日期参数，补充单元测试。估算 12h，建议负责人 唐工。',
            {
              sources: ['S01', 'S02'],
              facts: ['涉及查询接口与前端筛选区'],
              assumptions: ['复用现有筛选组件'],
              gaps: [],
              actionable: 'task',
              payload: {
                title: '筛选条件与查询接口调整',
                ownerId: 'u-tang',
                estimateH: 12,
                stage: 'dev',
                deliverable: '接口调整与单元测试',
                acceptance: '接口支持两个筛选条件',
                start: '2026-12-21',
                end: '2026-12-23',
              },
            },
          ),
          mk(
            1,
            '对账工作台前端筛选区开发',
            '新增状态多选与日期区间控件、已选条件标签。估算 10h，建议负责人 唐工。',
            {
              sources: ['S01', 'S02', 'AT01'],
              facts: ['前端需展示已选条件标签'],
              assumptions: [],
              gaps: [],
              actionable: 'task',
              payload: {
                title: '对账工作台前端筛选区开发',
                ownerId: 'u-tang',
                estimateH: 10,
                stage: 'dev',
                deliverable: '筛选区组件',
                acceptance: '筛选条件可展示与清除',
                start: '2026-12-21',
                end: '2026-12-24',
              },
            },
          ),
          mk(
            2,
            '筛选联调与边界验证',
            '联调组合筛选与空结果场景并补充验证记录。估算 8h，建议负责人 陈工（注意：本周陈工容量已满，将产生 8h 冲突）。',
            {
              sources: ['AT01', 'AT02'],
              facts: ['陈工在 2026-12-21 周已分配 32h，可用容量 32h'],
              assumptions: [],
              gaps: ['需协调资源或调整负责人'],
              actionable: 'task',
              payload: {
                title: '筛选联调与边界验证',
                ownerId: 'u-chen',
                estimateH: 8,
                stage: 'dev',
                deliverable: '联调记录',
                acceptance: '组合筛选场景验证通过',
                start: '2026-12-24',
                end: '2026-12-25',
                conflict: true,
              },
            },
          ),
        ]
      }
      if (type === 'design-draft' && req) {
        const specs = req.analysis?.specs ?? []
        const sections = specs.length
          ? specs.map((s) => ({
              title: `${s.id} ${s.title}设计`,
              content: `针对「${s.id}」设计：${s.text}；包含接口、数据、事务/异常处理与回退逻辑，并映射验收标准 ${
                req.analysis?.acs
                  .filter((a) => a.specIds.includes(s.id))
                  .map((a) => a.id)
                  .join('/') || '对应 AT'
              }。`,
            }))
          : [
              {
                title: '总体设计',
                content: `针对「${req.title}」的架构、接口、数据与异常设计草稿。`,
              },
            ]
        return [
          mk(
            0,
            '技术设计草稿（方案 A）',
            `覆盖规格 ${specs.map((s) => s.id).join('、') || '当前规格'}，包含架构、接口、数据、事务、异常与回退设计；作为草稿，需人工编辑与评审。`,
            {
              sources: specs.map((s) => `${s.id} ${s.title}`).concat(['系统模块与环境依赖']),
              facts: ['覆盖全部结构化规格条目'],
              assumptions: ['复用现有接口与筛选组件'],
              gaps: ['性能容量与跨系统依赖需人工补充'],
              actionable: 'design-draft',
              payload: {
                summary: `技术设计草稿（AI 候选）：覆盖 ${specs.map((s) => `${s.id} ${s.title}`).join('、') || '当前需求'}，说明架构、接口、数据与异常设计。`,
                sections,
                impacts: specs.map((s) => `${s.title}相关模块`),
              },
            },
          ),
          mk(
            1,
            '方案比较（候选 B）',
            '方案 B：新增独立适配层并异步汇总；解耦好但引入额外部署与一致性复杂度，建议不在本期采用。',
            {
              sources: ['规格条目'],
              facts: [],
              assumptions: ['当前交付窗口有限'],
              gaps: [],
              actionable: 'advice',
            },
          ),
        ]
      }
      if (type === 'design-coverage') {
        const specs = req?.analysis?.specs ?? []
        const missing = req ? this.designMissingSpecs(req) : []
        return [
          mk(
            0,
            missing.length
              ? `覆盖缺口：${missing.join('、')} 未在设计章节显式引用`
              : '规格条目均已在设计中引用',
            missing.length
              ? `必要规格 ${missing.join('、')} 尚未被设计覆盖，形成待整改事项；补全设计并重新检查前不得提交正式设计评审。`
              : '覆盖检查通过：全部必要规格均已在设计章节显式引用，可提交设计评审。',
            {
              sources: specs.map((s) => `${s.id} ${s.title}`).concat(['设计文档']),
              facts: ['逐条比对规格条目与设计章节中的编号/标题映射'],
              assumptions: ['设计覆盖以当前规格版本为准'],
              gaps: missing.length ? [`缺少 ${missing.join('、')} 的显式设计说明`] : [],
              actionable: 'advice',
            },
          ),
          mk(
            1,
            '异常场景与未知影响提示',
            '建议补充筛选条件非法组合、无结果状态及接口参数缺失的异常设计说明。',
            {
              sources: ['AT01', 'AT02'],
              facts: [],
              assumptions: ['异常提示沿用现有交互规范'],
              gaps: ['未明确接口参数缺失时的返回结构'],
              actionable: 'advice',
            },
          ),
        ]
      }
      if (type === 'dev-context' && req) {
        const task = this.tasks.find((t) => t.requirementId === req.id && t.stage === 'dev')
        return [
          mk(
            0,
            '研发实施上下文包与代码候选（仅建议）',
            `上下文：任务 ${task?.id ?? '待关联'}，规格 ${req.analysis?.specs.map((s) => s.id).join('、') || '—'}；约束：保持现有接口兼容、异常必须中断并记录证据；代码候选（模拟建议，不自动提交 Git）：在服务层统一捕获校验异常并重新抛出业务异常，补充单元测试。`,
            {
              sources: ['当前任务与规格', '设计文档', 'CR-JAVA-001'],
              facts: ['当前任务与需求、规格存在追溯关系'],
              assumptions: ['调用方按异常终止后续入账'],
              gaps: ['实际代码修改仍需开发人工提交与审查'],
              actionable: 'dev-context',
              payload: {
                note: 'AI 实施上下文：保持接口兼容；异常必须中断并提示字段级错误；修改后需执行当前基线 Review。',
              },
            },
          ),
        ]
      }
      if (type === 'test-cases') {
        const specs = req?.analysis?.specs ?? []
        const specRef = specs[0]?.id ?? 'S01'
        return [
          mk(0, '正常场景：选择单个筛选条件', '选择任一有效值后，列表仅展示匹配记录。', {
            sources: [specRef],
            facts: ['规格定义筛选能力'],
            assumptions: [],
            gaps: [],
            actionable: 'testcase',
            payload: {
              title: '单条件筛选结果正确',
              type: '正常',
              specRef,
              expected: '仅展示匹配记录',
            },
          }),
          mk(1, '异常场景：非法日期区间', '结束日期早于开始日期时提示并阻止查询。', {
            sources: [specRef],
            facts: [],
            assumptions: ['沿用现有日期控件校验'],
            gaps: [],
            actionable: 'testcase',
            payload: {
              title: '非法日期区间提示',
              type: '异常',
              specRef,
              expected: '提示区间不合法且不发起查询',
            },
          }),
          mk(2, '边界场景：清空全部筛选条件', '清空后恢复默认列表并移除已选标签。', {
            sources: ['AT01', 'AT02'],
            facts: [],
            assumptions: [],
            gaps: [],
            actionable: 'testcase',
            payload: {
              title: '清空筛选恢复默认列表',
              type: '边界',
              specRef,
              expected: '恢复默认列表且无筛选标签',
            },
          }),
        ]
      }
      if (type === 'sit-regression' && req) {
        const specs = req.analysis?.specs ?? []
        const firstSpec = specs[0]?.id ?? 'S01'
        return [
          mk(
            0,
            '回归范围建议（候选）',
            `受影响规格 ${specs.map((s) => s.id).join('、') || firstSpec}；建议回归正常筛选、异常输入、边界取值与缺陷修复用例，新增候选需测试负责人纳入后执行。`,
            {
              sources: specs.map((s) => `${s.id} ${s.title}`),
              facts: ['缺陷修复与规格变更影响相关用例'],
              assumptions: ['未受影响核心入账逻辑不回归'],
              gaps: ['需结合缺陷影响面人工确认'],
              actionable: 'testcase',
              payload: {
                title: '回归：规格变更后组合筛选与边界验证',
                type: '边界',
                specRef: firstSpec,
                expected: '组合筛选、异常提示与边界结果均符合当前规格',
              },
            },
          ),
          mk(1, '回归：缺陷复现场景', '按原缺陷步骤回归验证修复有效且未引入新问题。', {
            sources: ['SIT 缺陷记录'],
            facts: [],
            assumptions: [],
            gaps: [],
            actionable: 'testcase',
            payload: {
              title: '回归：原缺陷场景复测',
              type: '异常',
              specRef: firstSpec,
              expected: '原缺陷不再复现且返回正确结果',
            },
          }),
        ]
      }
      if (type === 'uat-scenarios' && req) {
        const acs = req.analysis?.acs ?? []
        const ac = acs[0]
        const scope =
          req.prep?.units.find((u) => u.versionId === req.candidateVersions[0])?.id ??
          req.prep?.units[0]?.id ??
          'DU01'
        return [
          mk(
            0,
            '业务验收场景候选',
            `围绕验收标准 ${ac?.id ?? 'AT01'} 生成业务验收场景：由业务确认人按真实业务步骤操作并分别登记结果与证据，仅覆盖当前交付范围 ${scope}。`,
            {
              sources: [ac?.id ?? 'AT01', `交付范围 ${scope}`],
              facts: ['场景对应规格与验收标准'],
              assumptions: ['业务数据使用合成样例'],
              gaps: ['需业务确认人补充实际证据'],
              actionable: 'uat-scenario',
              payload: {
                title: `业务验收：${ac?.text ?? '按验收标准完成业务操作并核对结果'}`,
                standard: ac?.id ?? 'AT01',
                scope,
              },
            },
          ),
        ]
      }
      if (type === 'prep-materials' && req) {
        const missing = req.prep?.materials.filter((m) => !m.done).map((m) => m.name) ?? []
        return [
          mk(
            0,
            '投产准备材料候选与缺件分析',
            missing.length
              ? `当前缺件：${missing.join('、')}。建议补充「投产验证清单（AI 候选）」并关联版本 ${req.candidateVersions[0] ?? '待定'}；准备完成仅进入待投产，不产生实际验证结果。`
              : '当前材料清单已完成；仍需版本范围、定版、授权与独立验证。',
            {
              sources: ['交付单元与材料清单', '候选版本信息'],
              facts: [`交付单元 ${req.prep?.units.map((u) => u.id).join('、') || '未形成'}`],
              assumptions: ['材料为合成示例'],
              gaps: missing,
              actionable: 'prep-material',
              payload: { name: `投产验证清单（AI 候选 · ${req.id}）` },
            },
          ),
        ]
      }
      if (type === 'verify-analyze' && req) {
        const units = req.prep?.units ?? []
        const pending = units.filter((u) => u.status !== '已交付' && u.status !== '已验证')
        return [
          mk(
            0,
            '验证结果差异与缺口分析',
            pending.length
              ? `尚未完成验证的交付单元：${pending.map((u) => `${u.id}（${u.status}）`).join('、')}；验证范围必须对应当前版本实际执行范围，技术验证与业务验证需分别记录身份与证据。`
              : '全部交付单元已完成验证，仍需确认关闭审批与归档条件。',
            {
              sources: ['实际执行范围', '交付单元验证结果'],
              facts: [`技术/业务验证结果 ${req.verify?.results.length ?? 0} 条`],
              assumptions: [],
              gaps: pending.map((u) => `${u.id} 待验证`),
              actionable: 'advice',
            },
          ),
        ]
      }
      if (type === 'close-summary' && req) {
        const stageLabel = STAGES.find((s) => s.key === req.currentStage)?.label ?? req.currentStage
        return [
          mk(
            0,
            '需求总结与改进建议（候选）',
            `总结：${req.title} 经历 ${stageLabel}，交付单元 ${req.prep?.units.map((u) => `${u.id}:${u.status}`).join('、') || '未形成'}；改进建议：沉淀验收标准与测试用例映射、将异常处理经验纳入工程知识。`,
            {
              sources: ['需求历史与交付验证记录'],
              facts: ['基于需求历史与当前交付状态生成'],
              assumptions: ['仅作关闭材料草稿'],
              gaps: req.prep?.units.some((u) => u.status !== '已交付' && u.status !== '已验证')
                ? ['仍有交付单元未验证']
                : [],
              actionable: 'close-summary',
              payload: {
                summary: `需求总结（AI 候选）：${req.title} 已完成当前记录的交付与验证过程；已沉淀验收标准与异常场景，改进建议见候选记录。`,
              },
            },
          ),
        ]
      }
      if (type === 'team-advice') {
        const caps = this.users.map((u) => ({ u, c: this.capacity(u.id) }))
        const devs = caps
          .filter((x) => x.u.role === 'DEV')
          .sort((a, b) => b.c.remaining - a.c.remaining)
        const overloaded = caps.filter((x) => x.c.conflict > 0)
        return [
          mk(
            0,
            '人员推荐与容量分析',
            `推荐优先分配给剩余容量更充足的人员：${devs.map((d) => `${d.u.name}（剩余 ${d.c.remaining}h）`).join('、')}；当前超载：${overloaded.map((o) => `${o.u.name} 缺口 ${o.c.conflict}h`).join('、') || '无'}。`,
            {
              sources: ['团队成员档案/能力', '容量日历与任务成果'],
              facts: devs.map((d) => `${d.u.name} 剩余 ${d.c.remaining}h`),
              assumptions: ['技能匹配基于成员能力记录'],
              gaps: ['实际任务依赖与排期需人工确认'],
              actionable: 'advice',
            },
          ),
          mk(
            1,
            '能力差距与培养建议',
            '陈工在“代码审查能力”有培养目标，建议结合 Review 独立复核任务安排结对培养并登记成果证据；角色授权与能力等级独立管理。',
            {
              sources: ['成员培养目标', '任务成果记录'],
              facts: ['培养目标：代码审查能力'],
              assumptions: [],
              gaps: ['缺少阶段培养成果证据'],
              actionable: 'advice',
            },
          ),
        ]
      }
      if (type === 'maintenance-plan') {
        const m = this.maintenances.find((x) => x.id === targetId)
        return [
          mk(
            0,
            '维护方案与执行步骤候选',
            `针对 ${m?.id ?? targetId}（${m?.scope ?? '对象范围'}）：先备份当前参数与配置，按低峰窗口分步执行，每步校验影响范围；需先完成独立复核与正式授权。`,
            {
              sources: ['维护申请与对象范围', '脚本与当前参数'],
              facts: [m?.scriptVersion ? `当前脚本 ${m.scriptVersion}` : '合成维护申请'],
              assumptions: ['窗口内无其他重大变更'],
              gaps: ['需独立复核确认脚本与回退步骤'],
              actionable: 'maintenance-draft',
              payload: { text: '维护方案候选：低峰窗口分步执行并逐步校验影响范围。' },
            },
          ),
          mk(
            1,
            '回退与验证方案候选',
            '回退：恢复原参数/配置并核验受影响批次；验证：技术核验生效值、业务核验关键流程、数据核验一致性与积压修复；部分成功必须先回退/补偿或恢复后再验证。',
            {
              sources: ['维护申请风险与参数'],
              facts: ['参数需记录原值、目标值与有效期'],
              assumptions: [],
              gaps: ['实际验证数据需执行后取得'],
              actionable: 'maintenance-draft',
              payload: {
                text: '回退与验证候选：技术/业务/数据三类独立验证，部分成功/失败必须回退补偿。',
              },
            },
          ),
        ]
      }
      if (type === 'version-readiness') {
        const v = this.versions.find((x) => x.id === targetId)
        const blockers = v ? this.versionBlockers(v) : []
        const gateRefs = this.gates
          .filter(
            (g) =>
              g.objectType === 'version' &&
              g.objectId === targetId &&
              ['阻断', '失效', '待复核', '阻断'].includes(g.status),
          )
          .map((g) => `${g.id} ${g.objectId} ${g.rule}`)
        return [
          mk(
            0,
            `${targetId} 就绪风险分析`,
            blockers.length
              ? `当前存在 ${blockers.length} 项阻断：${blockers.join('；')}。定位对象：版本 ${targetId}；相关门禁：${gateRefs.join('、') || '无'}。`
              : '当前未识别到阻断。',
            {
              sources: ['版本当前门禁与范围', ...gateRefs],
              facts: blockers.length ? blockers : ['版本就绪核验通过'],
              assumptions: [],
              gaps: blockers.filter(
                (b) => b.includes('缺少') || b.includes('未申请') || b.includes('未定版'),
              ),
              actionable: 'advice',
            },
          ),
        ]
      }
      if (type === 'code-review') {
        const open = req?.dev?.issues.find((i) => i.status === 'open') ?? req?.dev?.issues[0]
        return [
          mk(
            0,
            open ? `${open.id} 复核建议` : '未发现待复核问题',
            open
              ? `针对「${open.title}」：${open.aiSuggestion ?? open.description}。AI 仅提供候选建议，不代替人工复核与裁决。`
              : '当前无未关闭问题。',
            {
              sources: [
                `Commit ${open?.commitId ?? '当前'} ${open?.file ?? ''}:${open?.line ?? ''}`,
                'CR-JAVA-001',
              ],
              facts: open ? [open.description] : [],
              assumptions: ['调用方以异常中断后续流程'],
              gaps: ['需人工核验调用链与证据充分度'],
              actionable: 'review-suggestion',
            },
          ),
        ]
      }
      if (type === 'retro') {
        return [
          mk(
            0,
            '候选检查规则：异常必须中断并告警',
            '将“批处理异常被吞”纳入上线前专项检查清单，验证根因确认后生效。',
            {
              sources: ['PRB-001 根因假设 H1'],
              facts: ['事件表现为批量中断'],
              assumptions: ['根因确认后适用'],
              gaps: ['根因尚未最终确认'],
              actionable: 'advice',
            },
          ),
          mk(
            1,
            '候选 Review 规则：catch 块禁止静默吞异常',
            '作为专业代码规则候选，需独立验证与审核发布后才生效。',
            {
              sources: ['INC-001 时间线'],
              facts: [],
              assumptions: [],
              gaps: ['需规则负责人验证'],
              actionable: 'advice',
            },
          ),
        ]
      }
      // 兜底：未知类型不生成有效候选
      return []
    },
    editAiOutput(
      taskId: string,
      outputId: string,
      patch: { title?: string; detail?: string; after?: string },
    ): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('编辑 AI 候选')
      const task = this.aiTasks.find((t) => t.id === taskId)
      const output = task?.outputs.find((o) => o.id === outputId)
      if (!task || !output) return fail('AI 候选不存在')
      if (task.status !== 'completed') return fail('仅已完成任务的候选可编辑')
      if (output.adopted) return fail('已采纳候选不可直接编辑；请重新生成或手工调整源草稿')
      if (task.decision === 'rejected') return fail('已驳回任务不可编辑采纳')
      if (this.isAiExpired(task)) return fail('输入版本已过期，禁止编辑后采纳；请重新执行')
      if (patch.title !== undefined && patch.title.trim()) output.title = patch.title.trim()
      if (patch.detail !== undefined && patch.detail.trim()) output.detail = patch.detail.trim()
      if (patch.after !== undefined && patch.after.trim()) output.after = patch.after.trim()
      output.edited = true
      output.payload = { ...(output.payload ?? {}) }
      if (output.actionable === 'question' && patch.detail !== undefined)
        output.payload.question = output.detail
      if (output.actionable === 'spec' && patch.after !== undefined)
        output.payload.answer = output.after
      task.note = '人工编辑候选后待采纳（原始生成记录保留于编号与来源）'
      this.log(
        '编辑 AI 候选',
        `${task.id}/${output.id}：人工修改${patch.title !== undefined ? '标题' : ''}${patch.detail !== undefined ? '内容' : ''}${patch.after !== undefined ? '差异后文本' : ''}`,
      )
      return ok('候选修改已保存；采纳后进入源业务草稿')
    },
    adoptAi(taskId: string, outputIds?: string[], reason?: string): Res {
      if (!this.can('ai.adopt') && !AI_ROLES.includes(this.role)) return this.deny('采纳 AI 候选')
      const task = this.aiTasks.find((t) => t.id === taskId)
      if (!task) return fail('AI 任务不存在')
      if (task.status !== 'completed') return fail('任务未成功完成，无法采纳')
      if (task.decision === 'rejected') return fail('任务已驳回')
      if (this.isAiExpired(task))
        return fail('输入版本已变化，候选已过期，禁止直接采纳；请基于新版本重新执行')
      const selected = task.outputs.filter((o) => !outputIds || outputIds.includes(o.id))
      if (!selected.length) return fail('请选择要采纳的候选')
      for (const o of selected) this.applyAiOutput(task, o)
      const adoptedCount = task.outputs.filter((o) => o.adopted).length
      task.decision = adoptedCount === task.outputs.length ? 'adopted' : 'partial'
      task.note =
        reason ||
        `人工采纳 ${selected.length} 项${selected.some((o) => o.edited) ? '（含人工编辑候选）' : ''}`
      this.log(
        '采纳 AI 候选',
        `${task.id}：${selected.map((o) => o.title).join('、')}${selected.some((o) => o.edited) ? '（含人工编辑）' : ''}`,
      )
      this.recomputeGates()
      const req = this.requirements.find((r) => r.id === task.targetId)
      if (task.type === 'design-coverage' && req?.design) {
        const missing = this.designMissingSpecs(req)
        if (missing.length)
          return ok(
            `已记录覆盖缺口：${missing.join('、')} 仍未被设计覆盖，正式设计评审保持阻断；请补全设计后重新检查`,
          )
      }
      return ok(`已采纳 ${selected.length} 项候选到源草稿；正式生效仍需按源业务流程办理`)
    },
    rejectAi(taskId: string, reason: string): Res {
      const task = this.aiTasks.find((t) => t.id === taskId)
      if (!task) return fail('AI 任务不存在')
      if (task.decision === 'adopted' || task.decision === 'partial')
        return fail('已采纳候选的任务不可整体驳回')
      if (!reason.trim()) return fail('请填写驳回原因')
      task.decision = 'rejected'
      task.rejectReason = reason.trim()
      this.log('驳回 AI 候选', `${task.id}：${reason.trim()}`)
      return ok('已驳回并记录原因，不修改源草稿')
    },
    applyAiOutput(task: AiTask, output: AiOutput) {
      output.adopted = true
      const req = this.requirements.find((r) => r.id === task.targetId)
      if (
        (task.type === 'question-detect' || task.type === 'minutes-analyze') &&
        output.actionable === 'question' &&
        req?.analysis
      ) {
        const q = output.payload as { blocking?: boolean; question?: string }
        const id = `Q-${String(req.analysis.questions.length + 1).padStart(3, '0')}`
        const qq: Question = {
          id,
          text: q.question ?? output.title,
          proposer: 'AI 助手',
          ownerId: req.ownerId,
          answererId: 'u-gu',
          due: '2026-12-25',
          blocking: Boolean(q.blocking),
          status: 'pending',
          sourceRef: req.upstream,
          aiGenerated: true,
        }
        req.analysis.questions.push(qq)
        this.touch(
          req,
          '采纳 AI 疑问候选',
          `${id} ${qq.text}${qq.blocking ? '（阻断）' : ''}，已进入疑问列表`,
        )
      } else if (
        task.type === 'spec-generate' &&
        output.actionable === 'spec-new' &&
        req?.analysis
      ) {
        const p = output.payload as {
          specTitle?: string
          specText?: string
          acText?: string
          sourceRef?: string
        }
        const specs = req.analysis.specs
        const sid = `S${String(specs.length + 1).padStart(2, '0')}`
        specs.push({
          id: sid,
          title: p.specTitle ?? output.title,
          text: p.specText ?? output.detail,
          sourceRef: p.sourceRef ?? req.upstream,
          version: 1,
          history: [],
        })
        const aid = `AT${String(req.analysis.acs.length + 1).padStart(2, '0')}`
        req.analysis.acs.push({
          id: aid,
          text: p.acText ?? `验证 ${sid} 对应场景通过。`,
          specIds: [sid],
        })
        req.analysis.reviewStatus = 'none'
        this.touch(
          req,
          '采纳 AI 规格与验收标准候选',
          `${sid} ${p.specTitle ?? output.title}；新增验收标准 ${aid}`,
        )
        this.invalidateAffectedByAnalysisChange(req, `新增规格 ${sid}`)
      } else if (task.type === 'spec-diff' && output.actionable === 'spec' && req?.analysis) {
        const p = output.payload as { specId?: string }
        const spec = req.analysis.specs.find((s) => s.id === p.specId) ?? req.analysis.specs[0]
        if (spec && output.after) {
          spec.history = spec.history ?? []
          spec.history.unshift({
            version: spec.version,
            text: spec.text,
            at: now(),
            reason: `采纳 AI 差异候选（${task.id}${output.edited ? '，人工编辑' : ''}）`,
          })
          spec.text = output.after
          spec.version += 1
          req.analysis.reviewStatus = 'none'
          this.touch(
            req,
            '采纳 AI 规格修改候选',
            `${spec.id} 保留 v${spec.version - 1} 历史并更新为 v${spec.version}：${output.after}`,
          )
          this.invalidateAffectedByAnalysisChange(req, `规格 ${spec.id} 修改`)
        }
      } else if (task.type === 'feasibility' && output.actionable === 'project-draft' && req) {
        this.ensureStageData(req, 'project')
        const p = output.payload as {
          feasibility?: string
          estimates?: string
          materialNote?: string
        }
        if (req.project) {
          if (p.feasibility) req.project.feasibility = p.feasibility
          if (p.estimates) req.project.estimates = p.estimates
          if (p.materialNote && !req.project.materials.includes(p.materialNote))
            req.project.materials.push(p.materialNote)
          if (req.project.approved) req.project.approved = false
          this.touch(req, '采纳 AI 立项材料候选', `${output.title} 已进入立项草稿（未批准）`)
        }
      } else if (task.type === 'task-split' && output.actionable === 'task' && req) {
        const p = output.payload as {
          title: string
          ownerId: string
          estimateH: number
          stage: StageKey
          deliverable: string
          acceptance: string
          start: string
          end: string
        }
        this.ensureStageData(req, 'plan')
        const plan = req.plan!
        plan.candidates = plan.candidates ?? []
        const cid = `PC-${req.id.slice(-3)}-${String(plan.candidates.length + 1).padStart(2, '0')}`
        if (!plan.candidates.some((c) => c.title === p.title)) {
          plan.candidates.push({
            id: cid,
            title: p.title,
            ownerId: p.ownerId,
            estimateH: p.estimateH,
            start: p.start,
            end: p.end,
            deliverable: p.deliverable,
            acceptance: p.acceptance,
            stage: p.stage,
            week: '2026-12-21',
          })
        }
        if (!req.candidateVersions.length) req.candidateVersions.push('V1.2.0')
        this.touch(
          req,
          '采纳 AI 任务候选（计划候选）',
          `${cid} ${p.title}（${this.userName(p.ownerId)} ${p.estimateH}h）；候选预演阶段不改变正式任务与资源分配`,
        )
      } else if (task.type === 'design-draft' && output.actionable === 'design-draft' && req) {
        this.ensureStageData(req, 'design')
        const p = output.payload as {
          summary?: string
          sections?: { title: string; content: string }[]
          impacts?: string[]
        }
        if (req.design) {
          req.design.summary = p.summary ?? output.detail
          req.design.sections = (p.sections ?? []).map((s) => ({ ...s }))
          req.design.impacts = p.impacts ?? []
          req.design.coverageChecked = false
          req.design.reviewStatus = 'none'
          this.touch(
            req,
            '采纳 AI 设计草稿候选',
            `设计章节 ${req.design.sections.length} 个；草稿需人工编辑、覆盖检查与评审（AI 草稿与人工评审独立）`,
          )
        }
      } else if (task.type === 'design-coverage' && req?.design) {
        const missing = this.designMissingSpecs(req)
        req.design.coverageChecked = missing.length === 0
        req.design.reviewStatus = 'none'
        this.touch(
          req,
          '采纳 AI 设计覆盖检查',
          missing.length
            ? `存在覆盖缺口：${missing.join('、')}；设计覆盖检查未通过，正式评审保持阻断`
            : '全部必要规格已被设计章节覆盖，覆盖检查通过；仍需提交设计评审',
        )
      } else if (task.type === 'dev-context' && output.actionable === 'dev-context' && req?.dev) {
        const p = output.payload as { note?: string }
        req.dev.aiContext = p.note ?? output.detail
        this.touch(
          req,
          '采纳 AI 实施上下文',
          '实施上下文进入开发草稿；代码候选仅建议，不自动修改代码或提交 Git',
        )
      } else if (
        (task.type === 'test-cases' || task.type === 'sit-regression') &&
        output.actionable === 'testcase' &&
        req
      ) {
        this.ensureStageData(req, 'sit')
        const p = output.payload as {
          title: string
          type: TestCase['type']
          specRef: string
          expected: string
        }
        if (!req.sit) return
        if (req.sit.cases.some((c) => c.title === p.title)) return
        const tcId = `TC-${String(req.sit.cases.length + 1).padStart(2, '0')}`
        req.sit.cases.push({
          id: tcId,
          title: p.title,
          type: p.type,
          specRef: p.specRef,
          expected: p.expected,
          status: 'candidate',
        })
        this.touch(
          req,
          '采纳 AI 测试用例候选',
          `${tcId} ${p.title}（候选，待测试负责人纳入；候选不计入通过数量）`,
        )
      } else if (task.type === 'uat-scenarios' && output.actionable === 'uat-scenario' && req) {
        this.ensureStageData(req, 'uat')
        const p = output.payload as { title?: string; standard?: string; scope?: string }
        if (req.uat && !req.uat.scenarios.some((s) => s.title === (p.title ?? output.title))) {
          const sid = `UA-${String(req.uat.scenarios.length + 1).padStart(2, '0')}`
          req.uat.scenarios.push({
            id: sid,
            title: p.title ?? output.title,
            standard: p.standard ?? 'AT01',
            scope: p.scope,
            status: 'pending',
          })
          this.touch(
            req,
            '采纳 AI 验收场景候选',
            `${sid} ${p.title ?? output.title}（对应 ${p.standard ?? 'AT01'} · 范围 ${p.scope ?? '当前范围'}，待业务确认）`,
          )
        }
      } else if (task.type === 'prep-materials' && output.actionable === 'prep-material' && req) {
        this.ensureStageData(req, 'prep')
        const p = output.payload as { name?: string }
        const name = p.name ?? '投产验证清单（AI 候选）'
        if (req.prep && !req.prep.materials.some((m) => m.name === name)) {
          req.prep.materials.push({ name, done: false })
          req.prep.ready = false
          this.touch(
            req,
            '采纳 AI 交付材料候选',
            `新增待准备材料：${name}（缺件显式展示，需人工准备并完成）`,
          )
        }
      } else if (task.type === 'close-summary' && output.actionable === 'close-summary' && req) {
        this.ensureStageData(req, 'close')
        const p = output.payload as { summary?: string }
        if (req.close) {
          req.close.summary = p.summary ?? output.detail
          this.touch(
            req,
            '采纳 AI 需求总结候选',
            '总结进入关闭材料草稿；知识/改进建议保持候选，不自动发布为强制规则',
          )
        }
      } else if (task.type === 'maintenance-plan' && output.actionable === 'maintenance-draft') {
        const m = this.maintenances.find((x) => x.id === task.targetId)
        const p = output.payload as { text?: string }
        if (m) {
          m.aiDraft = `${m.aiDraft ? m.aiDraft + '；' : ''}${p.text ?? output.detail}`
          this.pushHistory(
            m,
            '采纳 AI 维护方案候选',
            `${output.title}；仅进入草稿，不改变当前脚本/复核/授权`,
          )
        }
      } else if (task.type === 'verify-analyze' || task.type === 'team-advice') {
        this.managementFocus.unshift({
          id: `MF-${Date.now().toString().slice(-4)}`,
          title: output.title.slice(0, 40) + '：' + output.detail.slice(0, 50),
          source: `AI ${task.id} / ${task.targetId}`,
          ownerId: this.actorId,
          status: '跟踪中',
        })
        this.log('采纳 AI 建议到管理关注', `${task.id}/${output.id} ${output.title}`)
      } else if (task.type === 'version-readiness') {
        const v = this.versions.find((x) => x.id === task.targetId)
        if (v) {
          this.managementFocus.unshift({
            id: `MF-${Date.now().toString().slice(-4)}`,
            title: output.detail.slice(0, 80),
            source: `版本 ${v.id} / AI ${task.id}`,
            ownerId: v.ownerId,
            status: '跟踪中',
          })
          this.pushHistory(v, '采纳 AI 就绪分析', '分析结论加入管理关注，不改变门禁状态')
        }
      } else if (task.type === 'retro') {
        const retro = this.retros[0]
        if (retro) {
          const exists = retro.actions.some((a) => a.title.includes(output.title.slice(0, 10)))
          if (!exists) {
            retro.actions.push({
              id: `ACT-${String(retro.actions.length + 1).padStart(3, '0')}`,
              category: output.title.includes('Review') ? 'Review规则' : '检查规则',
              title: `候选：${output.title}`,
              ownerId: 'u-zhou',
              due: '2026-12-30',
              status: '草稿',
            })
            this.auditLog.unshift({
              at: now(),
              actor: this.currentUser.name,
              action: '采纳 AI 复盘候选',
              detail: output.title,
            })
          }
        }
      } else if (output.actionable === 'advice') {
        this.log(
          '采纳 AI 建议候选',
          `${task.id}/${output.id} ${output.title}（仅记录采纳，不改变正式状态）`,
        )
      }
    },

    // ---------- team / capability ----------
    addUserSkill(userId: string, skill: string, evidence: string): Res {
      if (!this.can('task.update') && !this.can('settings.manage'))
        return this.deny('维护人员能力档案')
      const u = this.users.find((x) => x.id === userId)
      if (!u) return fail('人员不存在')
      if (!skill.trim() || !evidence.trim()) return fail('能力项与评价依据/成果证据均不能为空')
      if (u.skills.includes(skill.trim())) return fail('能力项已存在；变更等级需记录新的评价依据')
      u.skills.push(skill.trim())
      u.evidence = u.evidence ?? []
      u.evidence.unshift(
        `${skill.trim()}（评价依据：${evidence.trim()}；记录人 ${this.currentUser.name} · ${now()}）`,
      )
      this.log(
        '更新人员能力档案',
        `${u.name} 新增能力 ${skill.trim()}：${evidence.trim()}；能力矩阵同步`,
      )
      return ok(`已更新 ${u.name} 能力档案，能力矩阵同步；能力与业务授权分别管理`)
    },
    recordGrowthEvidence(userId: string, evidence: string): Res {
      if (!this.can('task.update') && !this.can('review.verify'))
        return this.deny('登记培养成果证据')
      const u = this.users.find((x) => x.id === userId)
      if (!u) return fail('人员不存在')
      if (!evidence.trim()) return fail('请填写培养阶段实际成果/效果证据')
      u.growthEvidence = u.growthEvidence ?? []
      u.growthEvidence.unshift(`${now()} ${evidence.trim()}（记录人 ${this.currentUser.name}）`)
      this.log('登记培养成果', `${u.name}：${evidence.trim()}`)
      return ok(`已登记 ${u.name} 培养成果证据`)
    },

    // ---------- code review / tasks / resources ----------
    addTask(input: {
      requirementId: string
      title: string
      ownerId: string
      estimateH: number
      stage?: StageKey
      deliverable?: string
      acceptance?: string
      versionId?: string
    }): Res {
      if (!this.can('task.update') && !this.can('resource.approve'))
        return this.deny('新增/安排任务')
      const req = this.requirements.find((r) => r.id === input.requirementId)
      if (!req) return fail('需求不存在')
      const seq = this.tasks.length + 1
      const id = `T-${String(seq + 400).padStart(3, '0')}`
      this.tasks.push({
        id,
        requirementId: input.requirementId,
        title: input.title,
        stage: input.stage ?? 'dev',
        ownerId: input.ownerId,
        collaborators: [],
        estimateH: input.estimateH,
        actualH: 0,
        start: '2026-12-21',
        end: '2026-12-23',
        status: '待办',
        progress: 0,
        deps: [],
        leaf: true,
        versionId: input.versionId ?? req.candidateVersions[0],
        week: '2026-12-21',
        deliverable: input.deliverable ?? '任务成果',
        acceptance: input.acceptance ?? '按交付标准验收',
        source: `${req.id} / 人工新增`,
      })
      const cap = this.capacity(input.ownerId)
      this.log(
        '新增任务',
        `${id} ${input.title} → ${this.userName(input.ownerId)} ${input.estimateH}h`,
      )
      this.pushHistory(
        req,
        '新增计划任务',
        `${id} ${input.title}（${this.userName(input.ownerId)} ${input.estimateH}h）`,
      )
      if (cap.conflict > 0)
        this.notify(
          '资源容量冲突',
          `${this.userName(input.ownerId)} 本周产生 ${cap.conflict}h 容量缺口，请预演调整方案。`,
          'warning',
          'task',
          id,
        )
      return ok(
        cap.conflict > 0
          ? `已新增任务 ${id}，触发容量冲突：${this.userName(input.ownerId)} 缺口 ${cap.conflict}h`
          : `已新增任务 ${id}`,
      )
    },
    requestReassign(taskId: string, newOwnerId: string, reason: string): Res {
      if (!this.can('task.update') && !this.can('resource.approve'))
        return this.deny('提交资源调整审批')
      const task = this.tasks.find((t) => t.id === taskId)
      if (!task) return fail('任务不存在')
      if (task.ownerId === newOwnerId) return fail('新负责人与原负责人相同')
      if (!reason.trim()) return fail('请填写调整原因')
      const pending = this.approvals.find(
        (a) => a.status === 'pending' && a.onApprove === `reassign:${taskId}:${newOwnerId}`,
      )
      if (pending) return fail('相同调整方案已在审批中')
      this.approvals.unshift({
        id: `AP-${Date.now().toString().slice(-5)}`,
        title: `任务调整审批：${taskId} → ${this.userName(newOwnerId)}`,
        objectType: 'task',
        objectId: taskId,
        objectLabel: `${taskId} ${task.title}`,
        requiredRole: 'PM',
        status: 'pending',
        requestedBy: this.currentUser.name,
        requestedAt: now(),
        detail: `原因：${reason.trim()}；原负责人 ${this.userName(task.ownerId)}，新负责人 ${this.userName(newOwnerId)}，工量 ${task.estimateH}h。审批前不改变正式分配。`,
        onApprove: `reassign:${taskId}:${newOwnerId}`,
      })
      return ok('调整方案已提交审批；批准前不改变正式分配')
    },
    runCodeScan(reqId: string): Res {
      if (!this.can('review.verify') && !this.can('dev.commit'))
        return this.deny('重新执行审查任务')
      const req = this.requirements.find((r) => r.id === reqId)
      if (!req?.dev) return fail('开发数据不存在')
      const last = req.dev.commits[req.dev.commits.length - 1]
      if (!last) return fail('无可审查提交')
      this.reviewTasks.unshift({
        id: `RV-${Date.now().toString().slice(-4)}`,
        layer: 'Commit',
        target: `${last.id} ${last.message}`,
        targetId: reqId,
        ruleVersion: 'CR-JAVA-001 v1.3',
        baseline: last.baseline,
        status: req.dev.issues.some((i) => i.status === 'open') ? '已阻断' : '已完成',
        issues: req.dev.issues.filter((i) => i.status === 'open').length,
        attempt: 1,
        at: now(),
      })
      this.log('执行审查任务', `${reqId} / ${last.id}`)
      return ok(`已对当前基线 ${last.id} 完成审查（模拟），覆盖按实际目标记录`)
    },
    approveApproval(id: string, comment: string): Res {
      const ap = this.approvals.find((a) => a.id === id)
      if (!ap) return fail('审批事项不存在')
      if (ap.status !== 'pending') return fail('审批已办理，不能重复处理')
      if (this.role !== ap.requiredRole)
        return fail(`当前角色无权批准，需要 ${ap.requiredRole} 角色（办理前请切换模拟角色）`)
      const code = ap.onApprove ?? ''
      const [kind, a1, a2, a3] = code.split(':')
      if (kind === 'analysis-approve') {
        const req = this.requirements.find((r) => r.id === a1)
        if (!req?.analysis) return fail('需求不存在')
        const blocking = req.analysis.questions.filter(
          (q) => q.blocking && q.status !== 'confirmed',
        )
        if (blocking.length) return fail('阻断疑问未关闭，不能通过评审')
        req.analysis.reviewStatus = 'approved'
        req.analysis.reviewComment = comment || '评审通过'
        req.currentStage = 'project'
        this.ensureStageData(req, 'project')
        this.touch(
          req,
          '分析评审通过',
          `批准人 ${this.currentUser.name}：${comment || '评审通过'}；进入立项阶段`,
        )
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
        this.pushHistory(
          v,
          '范围纳入审批通过',
          `${a2}（${a3}）正式纳入范围；批准人 ${this.currentUser.name}`,
        )
      } else if (kind === 'reassign') {
        const task = this.tasks.find((t) => t.id === a1)
        if (!task) return fail('任务不存在')
        const old = this.userName(task.ownerId)
        task.ownerId = a2
        const relatedReq = this.requirements.find((r) => r.id === task.requirementId)
        if (relatedReq)
          this.pushHistory(
            relatedReq,
            '批准任务调整',
            `${task.id} 负责人 ${old} → ${this.userName(a2)}（审批 ${ap.id}）`,
          )
        this.log('资源调整生效', `${task.id} → ${this.userName(a2)}`)
        this.notify(
          '资源调整已生效',
          `${task.id} 负责人已调整为 ${this.userName(a2)}，源任务与资源计划同步。`,
          'success',
          'task',
          task.id,
        )
      } else if (kind === 'maintenance-auth') {
        const m = this.maintenances.find((x) => x.id === a1)
        if (!m) return fail('维护申请不存在')
        if (!m.reviewValid) return fail('脚本独立复核已失效，不能授权')
        m.authStatus = '已授权'
        m.authScriptVersion = m.scriptVersion
        this.pushHistory(
          m,
          '正式维护授权',
          `授权脚本 ${m.scriptVersion}，批准人 ${this.currentUser.name}`,
        )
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
        this.notify(
          '重定版已批准',
          `${v.id} 新基线 ${baseline}，需重新完成材料复核、测试定版与 ITSM 核验。`,
          'warning',
          'version',
          v.id,
        )
        this.recomputeGates()
      } else if (kind === 'req-close') {
        const req = this.requirements.find((r) => r.id === a1)
        if (!req) return fail('需求不存在')
        this.ensureStageData(req, 'close')
        const units = req.prep?.units ?? []
        if (
          !units.length ||
          !units.every((u) => u.status === '已交付' || u.status === '已验证') ||
          !req.verify?.closed
        ) {
          return fail('审批依据已变化：必要交付单元验证已不满足，不能通过关闭审批')
        }
        req.close!.approval = 'approved'
        req.close!.approvedBy = this.currentUser.name
        req.close!.approvedAt = now()
        this.pushHistory(
          req,
          '关闭审批通过',
          `批准人 ${this.currentUser.name}：${comment || '同意关闭'}；全部必要交付单元已验证`,
        )
      } else if (kind === 'window-change') {
        const v = this.versions.find((x) => x.id === a1)
        if (!v) return fail('版本不存在')
        if (v.status === '已关闭') return fail('版本已关闭，不可调整投产窗口')
        const oldWindow = v.window
        v.window = a2
        const execNode = v.nodes.find((n) => n.key === 'execute')
        const verifyNode = v.nodes.find((n) => n.key === 'verify')
        const closeNode = v.nodes.find((n) => n.key === 'close')
        if (execNode) execNode.date = a2
        if (verifyNode) verifyNode.date = a2
        if (closeNode) closeNode.date = a2
        this.pushHistory(
          v,
          '投产窗口批准调整',
          `${oldWindow} → ${a2}（审批 ${ap.id}，批准人 ${this.currentUser.name}）；历史计划保留`,
        )
        this.notify(
          '版本窗口已批准调整',
          `${v.id} 投产窗口由 ${oldWindow} 调整为 ${a2}。`,
          'info',
          'version',
          v.id,
        )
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
      if (this.role !== ap.requiredRole)
        return fail(`当前角色无权驳回，需要 ${ap.requiredRole} 角色`)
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
      if (ap.onApprove?.startsWith('req-close:')) {
        const req = this.requirements.find((r) => r.id === ap.objectId)
        if (req?.close) {
          req.close.approval = 'none'
          this.touch(req, '关闭审批驳回', comment.trim())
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
      inc.timeline.push({
        at: now(),
        actor: this.currentUser.name,
        action: '响应记录',
        detail: text.trim(),
      })
      if (inc.status === '已登记') inc.status = '响应中'
      this.log('事件响应记录', `${inc.id}：${text.trim()}`)
      return ok('已登记事件时间线')
    },
    recoverIncident(incidentId: string, evidence: string): Res {
      if (!this.can('incident.manage')) return this.deny('登记事件恢复')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (!evidence.trim()) return fail('请填写恢复证据')
      if (inc.status === '已关闭') return fail('事件已关闭，不可重复登记恢复')
      inc.status = '待确认恢复'
      inc.recoveryEvidence = evidence.trim()
      inc.recoveryProposedBy = this.currentUser.name
      inc.recoveryConfirmedBy = undefined
      inc.recoveryConfirmedAt = undefined
      inc.timeline.push({
        at: now(),
        actor: this.currentUser.name,
        action: '提交恢复证据（待确认）',
        detail: evidence.trim(),
      })
      this.log('事件恢复待确认', `${inc.id}：${evidence.trim()}`)
      return ok('已提交恢复证据与拟恢复状态，待独立确认人确认；确认前事件为待确认恢复')
    },
    verifyIncidentRecovery(incidentId: string, note = '恢复证据核实，确认全部恢复'): Res {
      if (!this.can('review.verify') && !this.can('version.verify'))
        return this.deny('确认事件恢复')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (inc.status !== '待确认恢复') return fail('事件不处于待确认恢复状态')
      if (!inc.recoveryEvidence) return fail('缺少实际恢复证据，不可确认恢复')
      if (inc.recoveryProposedBy === this.currentUser.name)
        return fail('职责分离：恢复登记人不得确认本人提交的恢复')
      inc.status = '已恢复'
      inc.recoveryConfirmedBy = this.currentUser.name
      inc.recoveryConfirmedAt = now()
      inc.timeline.push({
        at: now(),
        actor: this.currentUser.name,
        action: '确认全部恢复',
        detail: note,
      })
      this.log('确认事件恢复', `${inc.id}：${note}`)
      return ok('已确认全部恢复（确认人已记录）；事件恢复不直接关闭根因问题')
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
    createFixRequirement(problemId: string, versionId = 'V1.3.0'): Res {
      if (!this.can('req.import') && !this.can('production.rootcause'))
        return this.deny('创建修复需求候选')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (p.rootCauseStatus !== '根因已确认') return fail('根因未确认，不得直接固化修复需求')
      if (p.fixReqId) return fail(`修复需求已存在：${p.fixReqId}`)
      const targetVersion = this.versions.find((v) => v.id === versionId)
      if (!targetVersion) return fail('计划修复版本不存在')
      if (targetVersion.status === '已关闭')
        return fail('已关闭的历史版本不可作为新修复需求的计划交付版本')
      const maxNum = Math.max(
        0,
        ...this.requirements.map((r) =>
          /^REQ-2026-(\d+)$/.exec(r.id) ? Number(/^REQ-2026-(\d+)$/.exec(r.id)![1]) : 0,
        ),
      )
      const id = `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`
      const unitId = `DU-${id.slice(-3)}-01`
      const req: Requirement = {
        id,
        title: `修复需求：${p.title}`,
        systemId: 'sys-a',
        upstream: p.id,
        type: '缺陷修复',
        ownerId: 'u-lin',
        priority: '高',
        risk: '高',
        currentStage: 'receive',
        delivery: '未计划',
        quality: '待检查',
        candidateVersions: [versionId],
        plannedEnd: '2027-01-15',
        createdAt: today(),
        rev: 1,
        rawMaterial: {
          name: `${p.id} 根因记录（合成）`,
          source: '生产问题复盘',
          receivedAt: now(),
          excerpt: `根因：${p.hypotheses.find((h) => h.confirmed)?.text ?? ''}`,
        },
        analysis: {
          overview: '',
          scope: '',
          rules: [],
          specs: [],
          acs: [],
          questions: [],
          reviewStatus: 'none',
        },
        prep: {
          units: [
            {
              id: unitId,
              name: 'DU01 · 永久修复交付单元',
              versionId,
              status: '未验证',
              scope: `永久修复 ${p.id}`,
            },
          ],
          materials: [{ name: '修复投产说明', done: false }],
          scriptReviewed: false,
          ready: false,
        },
        changes: [],
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '创建修复需求候选',
            detail: `来源生产问题 ${p.id}；根因已确认；计划进入 ${versionId}（交付单元 ${unitId}），待需求生命周期办理`,
          },
        ],
      }
      this.requirements.push(req)
      p.fixReqId = id
      // 形成候选关系，供后续关联实际修复版本；不等于已完成实际交付
      if (!targetVersion.candidateReqIds.includes(id)) targetVersion.candidateReqIds.push(id)
      if (!targetVersion.candidateUnitIds.includes(unitId))
        targetVersion.candidateUnitIds.push(unitId)
      this.pushHistory(p, '创建修复需求', `${id}（候选版本 ${versionId} / 交付单元 ${unitId}）`)
      this.pushHistory(
        targetVersion,
        '新增修复需求候选',
        `${id} 的交付单元 ${unitId} 加入候选范围（未正式纳入）`,
      )
      this.log('创建修复需求', `${p.id} → ${id} → 候选 ${versionId}`)
      return ok(
        `已创建修复需求候选 ${id}，候选交付单元 ${unitId} 关联 ${versionId}；需经需求与版本生命周期形成实际交付`,
      )
    },
    applyIncident(input: {
      title: string
      systemId: string
      service: string
      source: string
      level: string
      impact: string
      potentialImpact: string
    }): Res {
      if (!this.can('incident.manage')) return this.deny('登记生产事件')
      if (!input.title.trim() || !input.impact.trim()) return fail('事件标题与实际影响不能为空')
      const seq = this.incidents.length + 1
      const id = `INC-${String(seq).padStart(3, '0')}`
      this.incidents.push({
        id,
        title: input.title.trim(),
        systemId: input.systemId,
        service: input.service || '核心服务',
        source: input.source || '人工登记（模拟）',
        occurredAt: now(),
        foundAt: now(),
        level: input.level || '一般',
        impact: input.impact.trim(),
        potentialImpact: input.potentialImpact.trim() || '待评估（缺证）',
        ownerId: 'u-han',
        status: '已登记',
        timeline: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '登记事件',
            detail: `来源 ${input.source || '人工登记'}；实际影响：${input.impact.trim()}`,
          },
        ],
        relatedProblemIds: [],
      })
      this.log('登记生产事件', `${id} ${input.title.trim()}`)
      return ok(`已登记生产事件 ${id}`)
    },
    updateIncidentStatus(
      incidentId: string,
      status: '响应中' | '部分恢复' | '已关闭',
      note: string,
    ): Res {
      if (!this.can('incident.manage')) return this.deny('更新生产事件状态')
      const inc = this.incidents.find((x) => x.id === incidentId)
      if (!inc) return fail('事件不存在')
      if (!note.trim()) return fail('请填写操作说明/证据')
      if (status === '已关闭' && (inc.status !== '已恢复' || !inc.recoveryConfirmedBy))
        return fail('事件尚未全部恢复并经确认人确认，不可关闭（恢复也不自动关闭根因问题）')
      if (inc.status === '待确认恢复' && status !== '已关闭')
        return fail('待确认恢复状态需由独立确认人确认恢复，不可直接变更')
      inc.status = status
      inc.timeline.push({
        at: now(),
        actor: this.currentUser.name,
        action: status,
        detail: note.trim(),
      })
      this.log('事件状态更新', `${incidentId} → ${status}`)
      return ok(`事件 ${incidentId} 已更新为 ${status}`)
    },
    runIncidentAssist(incidentId: string): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('生成事件时间线与假设候选')
      const inc = this.incidents.find((i) => i.id === incidentId)
      if (!inc) return fail('事件不存在')
      const t: AiTask = {
        id: `AI-${Date.now().toString().slice(-5)}`,
        type: 'retro',
        title: '整理事件时间线与根因假设',
        targetType: 'production',
        targetId: incidentId,
        stageLabel: '应急与恢复',
        inputVersion: `incident-${incidentId}-${inc.timeline.length}`,
        status: 'completed',
        createdAt: now(),
        actorName: this.currentUser.name,
        materials: [`${incidentId} 时间线`, '关联维护记录'],
        outputs: [
          {
            id: 'OUT-1',
            title: '时间线整理（候选）',
            detail: `发现 ${inc.foundAt} → 响应 → 应急维护 → 恢复；共 ${inc.timeline.length} 条记录。建议补充影响范围和确认人证据。`,
            sources: [`${incidentId} 时间线`],
            facts: inc.timeline.map((x) => `${x.at} ${x.action}`),
            assumptions: [],
            gaps: inc.recoveryEvidence ? [] : ['缺少恢复证据'],
            actionable: 'advice',
          },
          {
            id: 'OUT-2',
            title: '根因假设候选（待人工确认，不自动认定）',
            detail:
              'H3：异常处理逻辑静默吞掉校验失败，导致批量任务中断后未失败告警；需结合代码基线与运行版本反证确认。',
            sources: [`${incidentId} 时间线`, 'PRB-001 疑似版本与变更记录'],
            facts: ['批量任务连续失败'],
            assumptions: ['疑似与校验异常处理相关'],
            gaps: ['根因未经证实，不自动认定根因与金额'],
            actionable: 'advice',
          },
        ],
        decision: 'pending',
      }
      this.aiTasks.unshift(t)
      this.log('AI 事件辅助（模拟）', `${incidentId} 生成时间线与假设候选`)
      return ok('已生成事件时间线与根因假设候选，等待人工确认；不自动认定根因')
    },
    addHypothesis(problemId: string, text: string, counter?: string): Res {
      if (!this.can('production.rootcause')) return this.deny('补充根因假设')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!text.trim()) return fail('假设内容不能为空')
      p.hypotheses.push({
        text: text.trim(),
        counter: counter?.trim() || '待验证',
        confirmed: false,
      })
      this.pushHistory(p, '补充根因假设', text.trim())
      return ok('已登记待验证的根因假设')
    },
    setProblemFixVersion(problemId: string, versionId: string): Res {
      if (!this.can('production.rootcause') && !this.can('version.verify'))
        return this.deny('关联实际修复版本')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      const v = this.versions.find((x) => x.id === versionId)
      if (!v) return fail('版本不存在')
      if (!p.fixReqId) return fail('尚未创建修复需求，不能关联修复版本')
      if (p.closed) return fail('问题已关闭，不可修改修复版本')
      const fixReq = this.requirements.find((r) => r.id === p.fixReqId)
      if (!fixReq) return fail('修复需求不存在')
      const fixUnits = fixReq.prep?.units.map((u) => u.id) ?? []
      const related =
        v.candidateReqIds.includes(fixReq.id) ||
        v.formalReqIds.includes(fixReq.id) ||
        fixUnits.some((uid) => v.candidateUnitIds.includes(uid) || v.formalUnitIds.includes(uid))
      if (!related) {
        return fail(
          `版本 ${versionId} 不包含修复需求 ${fixReq.id} 或其交付单元，无实际修复关系，不能认定为修复版本（操作已拒绝）`,
        )
      }
      p.fixVersionId = versionId
      this.pushHistory(
        p,
        '关联修复版本',
        `${versionId}（版本包含修复需求或交付单元关系；实际交付与效果验证仍需执行/验证证据）`,
      )
      this.log('关联修复版本', `${p.id} → ${versionId}`)
      return ok(
        `已关联修复版本 ${versionId}：版本包含 ${fixReq.id} 的候选/正式交付关系；完成实际交付并验证后方可认定效果`,
      )
    },
    verifyProblemEffect(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify'))
        return this.deny('验证永久修复效果')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!p.fixReqId) return fail('尚未创建修复需求')
      if (!p.fixVersionId) return fail('修复需求尚未关联实际修复版本')
      const fixReq = this.requirements.find((r) => r.id === p.fixReqId)
      const fixVer = this.versions.find((v) => v.id === p.fixVersionId)
      if (!fixReq || !fixVer) return fail('修复需求或版本不存在')
      const fixUnits = fixReq.prep?.units ?? []
      const actualRelation =
        fixVer.formalReqIds.includes(fixReq.id) ||
        fixUnits.some((u) => fixVer.formalUnitIds.includes(u.id))
      if (!actualRelation)
        return fail(
          `修复版本 ${fixVer.id} 的正式范围不包含修复需求 ${fixReq.id} 或其交付单元，不具有实际修复交付关系，不能认定修复完成`,
        )
      const unitVerified =
        fixUnits.length > 0 &&
        fixUnits.every((u) => {
          const r = fixVer.verification?.results.find((x) => x.unitId === u.id)
          return (u.status === '已交付' || u.status === '已验证') && r?.tech && r?.biz
        })
      const delivered =
        fixVer.execution?.status === '全部成功' &&
        Boolean(fixVer.verification?.closed) &&
        unitVerified &&
        (fixReq.verify?.closed || fixReq.delivery === '已验证')
      if (!delivered)
        return fail(
          `修复版本 ${fixVer.id} 尚未针对修复需求完成正式投产、独立技术/业务验证与交付，效果不能认定`,
        )
      p.effectVerified = true
      p.status = '效果已验证'
      this.pushHistory(
        p,
        '效果验证通过',
        `关联实际交付版本 ${p.fixVersionId}，修复需求 ${fixReq.id} 交付单元验证通过，效果观察确认`,
      )
      this.log('生产问题效果验证', p.id)
      return ok('永久修复效果已验证（模拟）；关闭仍需独立复核')
    },
    addProblemIncident(problemId: string, incidentId: string): Res {
      if (!this.can('production.rootcause')) return this.deny('关联生产事件')
      const p = this.problems.find((x) => x.id === problemId)
      const inc = this.incidents.find((x) => x.id === incidentId)
      if (!p || !inc) return fail('问题或事件不存在')
      if (p.incidentIds.includes(incidentId)) return fail('该事件已关联')
      p.incidentIds.push(incidentId)
      if (!inc.relatedProblemIds.includes(problemId)) inc.relatedProblemIds.push(problemId)
      this.pushHistory(p, '关联生产事件', incidentId)
      return ok(`已关联事件 ${incidentId}`)
    },
    reviewProblemIndependent(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify'))
        return this.deny('生产问题独立复核')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (!p.effectVerified) return fail('效果尚未验证，不可独立复核')
      if (p.ownerId === this.actorId)
        return fail('职责分离：问题责任人不得独立复核本人问题（模拟）')
      p.independentReviewed = true
      this.pushHistory(p, '独立复核通过', '复核根因、修复版本与效果证据')
      return ok('独立复核通过，可关闭问题')
    },
    closeProblem(problemId: string): Res {
      if (!this.can('version.verify') && !this.can('review.verify'))
        return this.deny('关闭生产问题')
      const p = this.problems.find((x) => x.id === problemId)
      if (!p) return fail('问题不存在')
      if (p.closed) return fail('问题已关闭')
      if (!p.effectVerified || !p.independentReviewed)
        return fail('效果验证或独立复核未完成，不可关闭')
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
      this.notify(
        '维护脚本复核失效',
        `${m.id} 脚本更新为 ${m.scriptVersion}，不得执行。`,
        'warning',
        'maintenance',
        m.id,
      )
      return ok(`脚本已更新为 ${m.scriptVersion}，独立复核与授权失效，门禁阻断`)
    },
    recheckMaintenanceReview(maintenanceId: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize'))
        return this.deny('维护脚本独立复核')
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
      if (from !== next.status)
        g.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          from,
          to: next.status,
          note: next.evidence,
        })
    },
    authorizeMaintenance(maintenanceId: string): Res {
      if (!this.can('maintenance.authorize')) return this.deny('正式维护授权')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (!m.reviewValid) return fail('独立复核已失效，不得授权')
      m.authStatus = '已授权'
      m.authScriptVersion = m.scriptVersion
      this.pushHistory(
        m,
        '正式授权',
        `授权脚本 ${m.scriptVersion}，办理人 ${this.currentUser.name}`,
      )
      return ok('已登记正式授权（模拟）')
    },
    executeMaintenance(
      maintenanceId: string,
      outcome: '执行成功' | '部分成功' | '执行失败',
      note: string,
    ): Res {
      if (!this.can('maintenance.execute')) return this.deny('登记维护执行')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.closed) return fail('维护已关闭，不可重复执行')
      if (m.authStatus !== '已授权' || m.authScriptVersion !== m.scriptVersion)
        return fail('缺少覆盖当前脚本版本的正式授权，执行被阻断')
      if (!m.reviewValid) return fail('脚本独立复核失效，执行被阻断')
      if (!note.trim()) return fail('请填写执行结果说明')
      if (m.execution.status === '执行成功') return fail('当前维护已执行成功，不可重复执行')
      if (m.execution.status === '部分成功' || m.execution.status === '执行失败')
        return fail('当前执行存在异常，请先登记回退/补偿或恢复后再尝试')
      const attempts = (m.execution.attempts ?? 0) + 1
      m.execution = { status: outcome, note: note.trim(), at: now(), attempts }
      m.verification = { tech: false, biz: false, data: false, note: '' }
      if (m.parameters[0])
        m.parameters[0].actual =
          outcome === '执行成功'
            ? m.parameters[0].target
            : outcome === '部分成功'
              ? '部分生效（以实际为准）'
              : '未生效/待回退核验'
      this.pushHistory(
        m,
        '维护执行记录（模拟）',
        `第 ${attempts} 次尝试 · ${outcome}：${note.trim()}；脚本 ${m.scriptVersion}；范围 ${m.scope}`,
      )
      if (outcome !== '执行成功') {
        if (!this.gates.some((g) => g.id === `G-${m.id}-EXEC`)) {
          this.gates.push({
            id: `G-${m.id}-EXEC`,
            objectType: 'maintenance',
            objectId: m.id,
            stage: '执行',
            rule: '维护执行异常补偿与恢复',
            compute: 'maintenance-review',
            status: '阻断',
            basis: `${m.id} 脚本 ${m.scriptVersion}`,
            evidence:
              outcome === '部分成功' ? '执行部分成功，存在未补偿异常' : '执行失败，需回退/补偿',
            ownerId: m.applicantId,
            due: today(),
            reason: '需回退/补偿并恢复验证，不得验证通过或关闭',
            blocking: true,
            waivable: false,
            history: [],
          })
        }
      }
      return ok(`已登记模拟执行结果：${outcome}`)
    },
    rollbackMaintenance(maintenanceId: string, note: string): Res {
      if (!this.can('maintenance.execute')) return this.deny('登记回退/补偿')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (!['部分成功', '执行成功', '执行失败'].includes(m.execution.status))
        return fail('仅已执行修改且存在异常的维护可回退')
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
        execGate.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          from: '阻断',
          to: '失效',
          note: note.trim(),
        })
      }
      return ok('已登记模拟回退/补偿；恢复验证完成前不可关闭，重新执行需有效授权')
    },
    verifyMaintenance(maintenanceId: string, note: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize'))
        return this.deny('维护独立验证')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.execution.status === '未执行') return fail('尚未执行，不可验证')
      if (m.execution.status === '部分成功' || m.execution.status === '执行失败')
        return fail(
          `执行状态为「${m.execution.status}」，必须先完成回退/补偿或恢复处置并重新执行成功，不得验证通过或关闭`,
        )
      if (m.execution.status === '已回退') return fail('维护已回退，恢复验证需先重新执行成功')
      if (!note.trim()) return fail('请填写验证说明')
      m.verification = { tech: true, biz: true, data: true, note: note.trim() }
      this.pushHistory(m, '独立验证通过', note.trim())
      return ok('维护独立验证通过，可关闭')
    },
    closeMaintenance(maintenanceId: string): Res {
      if (!this.can('review.verify') && !this.can('maintenance.authorize'))
        return this.deny('关闭生产维护')
      const m = this.maintenances.find((x) => x.id === maintenanceId)
      if (!m) return fail('维护申请不存在')
      if (m.closed) return fail('维护已关闭')
      if (m.execution.status !== '执行成功') return fail('执行未成功或已回退，不可关闭')
      if (!(m.verification.tech && m.verification.biz && m.verification.data))
        return fail('技术/业务/数据独立验证未全部通过，不可关闭')
      m.closed = true
      m.closedAt = now()
      this.pushHistory(m, '维护关闭', '独立验证通过，证据归档（模拟）')
      return ok('维护已关闭并归档（模拟）')
    },
    applyMaintenance(input: {
      title: string
      scope: string
      type: Maintenance['type']
      reason: string
      risk: Maintenance['risk']
      window: string
      script: string
    }): Res {
      if (!this.can('maintenance.apply')) return this.deny('提交生产维护申请')
      if (!input.title.trim() || !input.scope.trim() || !input.reason.trim())
        return fail('标题、对象范围与原因不能为空')
      const seq = this.maintenances.length + 1
      const id = `OPS-${String(seq).padStart(3, '0')}`
      const m: Maintenance = {
        id,
        title: input.title.trim(),
        applicantId: this.actorId,
        scope: input.scope.trim(),
        type: input.type,
        reason: input.reason.trim(),
        risk: input.risk,
        window: input.window || '待排期',
        scriptVersion: 'v1.0',
        script: input.script || '-- 合成示例脚本，不可执行\n-- 请填写目标参数与验证步骤',
        reviewValid: false,
        itSM: `ITSM-DEMO-${1030 + seq}`,
        authStatus: '未申请',
        execution: { status: '未执行', note: '', attempts: 0 },
        verification: { tech: false, biz: false, data: false, note: '' },
        parameters: [
          {
            name: 'demo.param.target',
            before: '待确认',
            target: '待确认',
            expiry: '执行后按窗口恢复',
          },
        ],
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '创建维护申请',
            detail: `${input.type} · 风险 ${input.risk} · ${input.reason.trim()}`,
          },
        ],
      }
      this.maintenances.push(m)
      this.gates.push({
        id: `G-${id}-REV`,
        objectType: 'maintenance',
        objectId: id,
        stage: '脚本复核',
        rule: '维护脚本独立复核',
        compute: 'maintenance-review',
        status: '失效',
        basis: `${id} 脚本 v1.0`,
        evidence: '尚未独立复核',
        ownerId: 'u-shen',
        due: today(),
        reason: '缺少独立复核',
        blocking: true,
        waivable: false,
        history: [],
      })
      this.log('提交生产维护申请', `${id} ${m.title}`)
      return ok(`已创建维护申请 ${id}，待独立复核与正式授权`)
    },
    publishCodeRule(ruleId: string): Res {
      if (
        !this.can('review.verify') &&
        !this.can('retro.review') &&
        !this.can('quality.rule.publish')
      )
        return this.deny('审核发布专业规则')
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
      retro.processGaps = gapsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
      retro.effect = effect.trim() || retro.effect
      this.log('更新复盘', `${retroId} 更新过程缺口与复发/效果跟踪`)
      return ok('复盘内容已保存（模拟），行动项仍需审核发布')
    },
    publishRetroAction(retroId: string, actionId: string): Res {
      if (!this.can('retro.publish') && !this.can('retro.review'))
        return this.deny('审核发布复盘行动')
      const retro = this.retros.find((r) => r.id === retroId)
      const action = retro?.actions.find((a) => a.id === actionId)
      if (!retro || !action) return fail('行动项不存在')
      if (action.status === '已发布') return fail('行动已发布')
      if (action.status === '草稿') {
        action.status = '待审核'
        return ok('已提交行动项审核；批准前不产生强制规则')
      }
      if (this.role !== 'ADMIN' && this.role !== 'QA')
        return fail('发布需质量负责人或管理员审核（模拟）')
      action.status = '已发布'
      let target = ''
      if (action.category === 'Review规则') {
        this.codeRules.push({
          id: `CR-${Date.now().toString().slice(-4)}`,
          name: action.title.replace('候选：', ''),
          scope: 'Java / 全部仓库',
          version: 'v1.0',
          severity: '严重',
          status: '已发布',
          description: `来源于复盘 ${retro.id}，经审核发布。`,
        })
        target = '代码审查 / 专业规则（已发布）'
      } else if (action.category === '检查规则') {
        this.settings.push({
          id: `SET-${Date.now().toString().slice(-4)}`,
          section: 'quality-rules',
          kind: 'check',
          name: action.title.replace('候选：', ''),
          code: `GATE-FROM-${retro.id}`,
          ownerId: 'u-xu',
          version: 'v1.0',
          status: '启用',
          updatedAt: today(),
          note: `来源于复盘 ${retro.id}，经审核发布`,
          data: {
            level: '版本',
            condition: '批处理/数据校验类需求',
            evidence: '异常中断与告警记录',
          },
          history: [
            {
              at: now(),
              actor: this.currentUser.name,
              action: '复盘审核发布',
              detail: `${retro.id}/${action.id}`,
            },
          ],
        })
        target = '系统设置 / 质量规则（已启用）'
      } else if (action.category === '测试用例') {
        const req = this.requirements.find((r) => r.id === 'REQ-2026-003')
        if (req) {
          this.ensureStageData(req, 'sit')
          req.sit!.cases.push({
            id: `TC-R${req.sit!.cases.length + 1}`,
            title: action.title.replace('候选：', ''),
            type: '异常',
            specRef: req.analysis?.specs[0]?.id ?? 'S01',
            expected: '异常被中断并产生告警，不静默吞掉',
            status: 'candidate',
          })
        }
        target = '测试用例候选库（候选，不算通过）'
      } else if (action.category === '知识') {
        this.settings.push({
          id: `SET-${Date.now().toString().slice(-4)}`,
          section: 'ai-knowledge',
          kind: 'knowledge',
          name: action.title.replace('候选：', ''),
          code: `KB-FROM-${retro.id}`,
          ownerId: 'u-zhou',
          version: 'v1.0',
          status: '启用',
          updatedAt: today(),
          note: `来源于复盘 ${retro.id}，已审核发布，仅作 AI 建议依据`,
          data: { type: '案例', scope: '开发 / 代码审查 / 投产准备' },
          history: [
            {
              at: now(),
              actor: this.currentUser.name,
              action: '复盘审核发布',
              detail: `${retro.id}/${action.id}`,
            },
          ],
        })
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
    saveSetting(input: {
      section: string
      kind?: string
      name: string
      code: string
      note?: string
      status?: SettingItem['status']
      data?: NonNullable<SettingItem['data']>
    }): Res {
      if (!this.can('settings.manage')) return this.deny('维护系统设置')
      if (!input.name.trim() || !input.code.trim()) return fail('名称与编码不能为空')
      const dup = this.settings.find(
        (s) => s.section === input.section && s.code === input.code.trim(),
      )
      if (dup) return fail(`编码 ${input.code} 在该设置域已存在，编码唯一`)
      this.settings.push({
        id: `SET-${Date.now().toString().slice(-4)}`,
        section: input.section,
        kind: input.kind,
        name: input.name.trim(),
        code: input.code.trim(),
        ownerId: this.actorId,
        version: 'v0.1',
        status: input.status ?? '草稿',
        updatedAt: today(),
        note: input.note ?? '',
        data: input.data,
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '新建设置草稿',
            detail: `${input.section}/${input.code} ${input.name.trim()}`,
          },
        ],
      })
      this.log('新增设置项', `${input.section}/${input.code} ${input.name}`)
      return ok('设置项已保存为草稿，需校验、审核发布后生效')
    },
    updateSetting(
      id: string,
      patch: {
        name?: string
        note?: string
        data?: NonNullable<SettingItem['data']>
        version?: string
        status?: SettingItem['status']
      },
      action = '编辑设置项',
    ): Res {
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
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action,
        detail: `${before} → ${s.name} ${s.version}（草稿/待核验）`,
      })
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
        s.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          action: '规则预检/复核',
          detail: '必填、编码唯一、角色与引用检查通过（模拟）；已生效配置版本保持不变',
        })
        s.updatedAt = today()
        this.log('设置预检复核', `${s.code} 预检通过（保持生效）`)
        return ok(`${s.name} 预检通过（模拟），已生效版本保持不变`)
      }
      s.history = s.history ?? []
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '校验通过',
        detail: '编码唯一、必填字段、规则冲突与引用检查通过（模拟预检）',
      })
      s.status = '待审核'
      s.updatedAt = today()
      this.log('设置校验', `${s.code} 校验通过，待审核发布`)
      return ok(`${s.name} 校验通过，已提交审核发布`)
    },
    publishSetting(id: string): Res {
      if (!this.can('settings.manage')) return this.deny('审核发布设置项')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      if (
        s.status === '待审核' ||
        s.status === '候选验证' ||
        s.status === '已失效' ||
        s.status === '停用'
      ) {
        const m = /^v(\d+)\.(\d+)$/.exec(s.version)
        if (
          s.status === '待审核' &&
          m &&
          (m[1] === '0' ||
            s.history?.some((h) => h.action.includes('编辑') || h.action.includes('变更')))
        )
          s.version = `v${Number(m[1]) + (m[1] === '0' ? 1 : 0)}.0`
        s.status = '启用'
        s.updatedAt = today()
        s.history = s.history ?? []
        s.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          action: '审核发布',
          detail: `发布 ${s.version} 生效，历史版本保留`,
        })
        if (s.section === 'quality-rules' && (s.kind === 'check' || s.kind === 'checklist')) {
          for (const g of this.gates) {
            if (g.status === '合法不适用') continue
            g.history.unshift({
              at: now(),
              actor: this.currentUser.name,
              from: g.status,
              to: g.status,
              note: `质量规则 ${s.code} ${s.version} 发布，受影响对象需重新核验`,
            })
          }
          this.notify(
            '质量规则已更新',
            `${s.name} ${s.version} 已发布，质量中心相关对象显示重新核验要求。`,
            'warning',
          )
        }
        this.log('审核发布设置', `${s.code} ${s.version}`)
        return ok(
          `${s.name} 已审核发布生效（${s.version}）${s.section === 'quality-rules' ? '；相关门禁已标记需重新核验' : ''}`,
        )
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
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '停用',
        detail: '停用但保留历史引用，不删除历史版本',
      })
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
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '失效重核',
        detail: reason || '依赖规则/基线变化，需重新校验发布',
      })
      this.log('设置失效重核', `${s.code}：${reason}`)
      return ok(`${s.name} 已标记失效，需重新校验发布`)
    },
    appendSettingHistory(
      id: string,
      action: string,
      detail: string,
      dataPatch?: NonNullable<SettingItem['data']>,
    ): Res {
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
      if (!this.can('ai.run') && !this.can('settings.manage'))
        return this.deny('测试 AI 场景/知识样例')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('设置项不存在')
      const result = `样例输入：合成需求片段；输出：${s.section === 'ai-knowledge' ? '识别 1 项口径疑问候选，引用来源 1 条，缺证 1 项（模拟）' : '校验通过（模拟）'}`
      s.data = { ...(s.data ?? {}), lastTest: { at: now(), result, actor: this.currentUser.name } }
      s.history = s.history ?? []
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '测试样例',
        detail: result,
      })
      this.log('测试 AI 场景样例', `${s.code}：${result}`)
      return ok(`测试完成：${result}`)
    },
    runIntegrationAction(id: string, action: 'test' | 'retry' | 'reconcile'): Res {
      if (!this.can('settings.manage')) return this.deny('外部集成模拟操作')
      const s = this.settings.find((x) => x.id === id)
      if (!s) return fail('外部集成不存在')
      const label =
        action === 'test'
          ? '连接测试（模拟）'
          : action === 'retry'
            ? '重试同步（模拟）'
            : '对账（模拟）'
      const result =
        action === 'test'
          ? `连接测试成功（模拟）；仅代表连通与能力可用，不构成外部授权（${now()}）`
          : action === 'retry'
            ? `冲突重试完成：1 条外部对象已重新同步（模拟，不代表业务批准）`
            : `对账完成：外部编号 ITSM-DEMO-1024 状态待正式批准，差异 0（模拟）`
      s.data = {
        ...(s.data ?? {}),
        lastAction: label,
        lastResult: result,
        lastAt: now(),
        conflict: action === 'retry' ? false : s.data?.conflict,
        reconciledAt: action === 'reconcile' ? now() : s.data?.reconciledAt,
      }
      s.history = s.history ?? []
      s.history.unshift({ at: now(), actor: this.currentUser.name, action: label, detail: result })
      this.log(label, `${s.code}：${result}`)
      return ok(result)
    },
    correctAudit(originalAt: string, reason: string): Res {
      if (!this.can('audit.view')) return this.deny('审计授权更正')
      if (!reason.trim()) return fail('更正原因不能为空')
      this.auditLog.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '审计授权更正',
        detail: `针对原记录 ${originalAt} 的授权更正：${reason.trim()}（原记录保留，不覆盖）`,
      })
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
        s.data = {
          ...(s.data ?? {}),
          attempts: (s.data?.attempts ?? 1) + 1,
          lastResult: '重试前核验真实状态后恢复成功（模拟）',
        }
        s.history.unshift({
          at: now(),
          actor: this.currentUser.name,
          action: '合法重试恢复',
          detail: '先核验源状态与幂等，再登记恢复成功；不直接修改业务数据库',
        })
        s.updatedAt = today()
        this.log('后台任务恢复', `${s.code} 重试成功`)
        return ok(`${s.name} 已恢复成功（模拟），保留失败尝试历史`)
      }
      s.status = '成功'
      s.data = {
        ...(s.data ?? {}),
        verified: true,
        lastResult: `恢复核验与业务对账通过（模拟 ${now()}）`,
      }
      s.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '恢复核验/业务对账',
        detail: '核对备份恢复后业务一致性，未通过项不视为恢复',
      })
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
    createReport(input: {
      template: ReportItem['template']
      scope: string
      period: string
    }): Res & { id?: string } {
      if (!AI_ROLES.includes(this.role)) return this.deny('新建管理报告')
      if (!input.scope.trim() || !input.period.trim()) return fail('范围与期间不能为空')
      const id = `RPT-${String(this.reports.length + 1).padStart(3, '0')}`
      this.reports.unshift({
        id,
        title: `${input.scope} ${input.template}（${input.period}）`,
        template: input.template,
        scope: input.scope,
        period: input.period,
        version: 'v0.1',
        snapshot: `SNAP-${today()}-${String(900 + this.reports.length)}`,
        ownerId: this.actorId,
        status: '草稿',
        summary: '待基于固定授权输入生成事实摘要；预测、AI 推断、建议与缺证需分别展示。',
        history: [
          {
            at: now(),
            actor: this.currentUser.name,
            action: '创建报告草稿',
            detail: `模板 ${input.template} · 范围 ${input.scope} · 期间 ${input.period}`,
          },
        ],
      })
      this.log('新建管理报告', `${id} ${input.template}`)
      return { ...ok(`已新建报告草稿 ${id}`), id }
    },
    generateReportCandidate(reportId: string, summary: string): Res {
      if (!AI_ROLES.includes(this.role)) return this.deny('生成报告 AI 摘要')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status === '已发布' || r.status === '已更正')
        return fail('已发布报告不可直接覆盖，请走授权更正流程并保留历史版本')
      r.summary = summary
      r.version = `v${Number(r.version.replace('v', '').split('.')[0]) + 1}.0`
      r.history = r.history ?? []
      r.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '生成 AI 摘要候选',
        detail: '填入草稿，需人工补充与复核',
      })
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
      r.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '人工补充并提交审核',
        detail: `固定来源快照 ${r.snapshot}，等待复核`,
      })
      this.log('提交报告审核', `${r.id} ${r.version}`)
      return ok('报告已提交人工复核与审核发布')
    },
    publishReport(reportId: string): Res {
      if (!this.can('req.review')) return this.deny('审核发布管理报告')
      const r = this.reports.find((x) => x.id === reportId)
      if (!r) return fail('报告不存在')
      if (r.status === '已发布' || r.status === '已更正')
        return fail('报告已发布，如需修改请走授权更正')
      if (r.status !== '待审核') return fail('报告需先由编制人提交审核（草稿不可直接发布）')
      r.status = '已发布'
      r.publishedAt = now()
      r.history = r.history ?? []
      r.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '审核发布',
        detail: `发布 ${r.version}，来源快照 ${r.snapshot}`,
      })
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
      r.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '授权更正',
        detail: `${oldVersion} → ${r.version}；原因：${reason.trim()}；原版本保留`,
      })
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
      r.history.unshift({
        at: now(),
        actor: this.currentUser.name,
        action: '归档',
        detail: `归档 ${r.version}`,
      })
      return ok('报告已归档，历史版本与快照保留')
    },
  },
})

function tonight(): string {
  return now()
}
