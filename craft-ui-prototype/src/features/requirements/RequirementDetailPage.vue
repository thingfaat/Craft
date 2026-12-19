<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  CircleAlert,
  FileText,
} from '@lucide/vue'
import WorkspaceBreadcrumb from '@/components/craft/WorkspaceBreadcrumb.vue'
import {
  stages,
  requirementTabs,
  detailProjection,
  type Requirement,
  type RequirementStage,
  type RequirementTab,
} from './fixtures'
const props = defineProps<{ requirement: Requirement }>()
const emit = defineEmits<{ back: [] }>()
const tab = ref<RequirementTab>('概览')
const focusedStage = ref<RequirementStage>(props.requirement.stage)
const actionOpen = ref(true)
const currentIndex = computed(() => stages.indexOf(props.requirement.stage))
const selectedProjection = computed(() =>
  tab.value === '概览' ? null : detailProjection(props.requirement, tab.value),
)
watch(
  () => props.requirement.id,
  () => {
    tab.value = '概览'
    focusedStage.value = props.requirement.stage
    actionOpen.value = true
  },
)
const stageActions: Record<RequirementStage, readonly string[]> = {
  接收: ['核验来源与上游编号', '明确系统归属及提出方'],
  分析: ['确认需求范围和影响', '核验疑问及结构化规格'],
  立项: ['核验立项实际依据', '检查审批与外部流程'],
  计划: ['确认任务和里程碑', '核验依赖与容量'],
  设计: ['核对技术方案及影响面', '确认设计评审依据'],
  开发: ['查看实际任务与代码变更', '核验提测及当前 Review'],
  SIT: ['核验测试对象及规格覆盖', '查看缺陷整改及回归'],
  UAT: ['确认适用验收标准', '核验业务验证结果'],
  投产准备: ['核对交付范围及版本', '检查定版和授权依据'],
  投产验证: ['核验实际发布范围', '确认技术、业务及延迟验证'],
  关闭: ['确认必要关闭条件', '保留历史与遗留责任'],
}
</script>
<template>
  <section class="dashboard-page req-page req-detail-page">
    <header class="page-heading req-page-heading">
      <div>
        <WorkspaceBreadcrumb :items="['研发管理', '需求管理', '需求列表', '需求详情']" />
        <div class="req-title-line">
          <h1>{{ requirement.name }}</h1>
          <span class="req-badge current">{{ requirement.stage }}</span><span
            v-if="requirement.draft"
            class="req-badge"
            >原型草稿</span
          >
        </div>
        <p>{{ requirement.id }} · {{ requirement.system }} · {{ requirement.category }}</p>
      </div>
      <button type="button" class="secondary-button" @click="emit('back')">
        <ArrowLeft :size="16" />返回列表
      </button>
    </header>
    <article class="surface req-detail-header">
      <div class="req-detail-meta">
        <div>
          <span>上游编号</span><strong>{{ requirement.upstream || '待关联' }}</strong>
        </div>
        <div>
          <span>责任人</span><strong>{{ requirement.owner }}</strong>
        </div>
        <div>
          <span>计划完成</span><strong>{{ requirement.plannedDate || '待安排' }}</strong>
        </div>
        <div>
          <span>候选版本</span><strong>{{ requirement.version }}</strong>
        </div>
        <div>
          <span>风险</span
          ><strong
            ><span class="req-badge" :data-status="requirement.risk">{{
              requirement.risk
            }}</span></strong
          >
        </div>
      </div>
      <div class="req-state-strip">
        <div>
          <span>执行状态</span><strong>{{ requirement.execution }}</strong>
        </div>
        <div>
          <span>质量状态</span
          ><strong
            ><span class="req-badge" :data-status="requirement.quality">{{
              requirement.quality
            }}</span></strong
          >
        </div>
        <div>
          <span>审批状态</span><strong>{{ requirement.approval }}</strong>
        </div>
        <div>
          <span>交付状态</span><strong>{{ requirement.delivery }}</strong>
        </div>
      </div>
    </article>
    <article class="surface req-lifecycle">
      <div class="req-section-heading">
        <div>
          <h2>需求生命周期</h2>
          <p>当前阶段 {{ requirement.stage }} · 11 阶段，点击查看阶段信息</p>
        </div>
      </div>
      <div class="req-stage-scroll">
        <ol class="req-steps">
          <li
            v-for="(stage, index) in stages"
            :key="stage"
            :class="{
              past: index < currentIndex,
              current: index === currentIndex,
              focused: focusedStage === stage,
            }"
          >
            <button
              type="button"
              :aria-current="index === currentIndex ? 'step' : undefined"
              :aria-pressed="focusedStage === stage"
              @click="focusedStage = stage"
            >
              <span class="req-step-index">{{ index + 1 }}</span><span>{{ stage }}</span>
            </button>
          </li>
        </ol>
      </div>
    </article>
    <nav class="req-tab-row" aria-label="需求详情业务页签" role="tablist">
      <button
        v-for="item in requirementTabs"
        :key="item"
        role="tab"
        type="button"
        :aria-selected="tab === item"
        @click="tab = item"
      >
        {{ item }}
      </button>
    </nav>
    <div class="req-detail-layout" :class="{ 'action-closed': !actionOpen }">
      <div class="req-detail-content" role="tabpanel" :aria-label="tab">
        <template v-if="tab === '概览'"
          ><article class="surface req-detail-panel">
            <header class="req-section-heading">
              <div>
                <h2>需求基础信息</h2>
                <p>来源、责任及业务目标</p>
              </div>
              <FileText :size="19" class="muted-icon" />
            </header>
            <dl class="req-definition-grid">
              <div>
                <dt>需求编号</dt>
                <dd>{{ requirement.id }}</dd>
              </div>
              <div>
                <dt>上游编号</dt>
                <dd>{{ requirement.upstream || '待关联' }}</dd>
              </div>
              <div>
                <dt>系统归属</dt>
                <dd>{{ requirement.system }}</dd>
              </div>
              <div>
                <dt>分类</dt>
                <dd>{{ requirement.category }}</dd>
              </div>
              <div>
                <dt>需求来源</dt>
                <dd>{{ requirement.source }}</dd>
              </div>
              <div>
                <dt>提出方</dt>
                <dd>{{ requirement.requester }}</dd>
              </div>
              <div>
                <dt>实际责任人</dt>
                <dd>{{ requirement.owner }}</dd>
              </div>
              <div>
                <dt>示例职责</dt>
                <dd>{{ requirement.role }}</dd>
              </div>
            </dl>
            <div class="req-description">
              <h3>需求说明</h3>
              <p>{{ requirement.summary }}</p>
            </div>
          </article>
          <article class="surface req-detail-panel">
            <header class="req-section-heading">
              <div>
                <h2>近期关注</h2>
                <p>风险、阻断及待处理事项</p>
              </div>
              <CircleAlert :size="19" class="muted-icon" />
            </header>
            <div class="req-attention-row">
              <span class="req-badge" :data-status="requirement.risk">{{
                requirement.risk
              }}</span><span>风险影响范围及实际证据需独立核验。</span
              ><button class="secondary-button" type="button" @click="tab = '检查门禁'">
                查看门禁<ArrowRight :size="14" />
              </button>
            </div>
            <div class="req-attention-row">
              <span class="req-badge" :data-status="requirement.approval">{{
                requirement.approval
              }}</span><span>按当前阶段核验适用业务依据。</span
              ><button class="secondary-button" type="button" @click="tab = '文档证据'">
                查看证据<ArrowRight :size="14" />
              </button>
            </div></article
        ></template>
        <article v-else-if="selectedProjection" class="surface req-detail-panel">
          <header class="req-section-heading">
            <div>
              <h2>{{ selectedProjection.title }}</h2>
              <p>{{ selectedProjection.description }}</p>
            </div>
            <span class="muted-tag">模拟投影</span>
          </header>
          <div class="req-projection-scroll">
            <table class="work-table req-projection-table">
              <thead>
                <tr>
                  <th v-for="col in selectedProjection.columns" :key="col">{{ col }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, index) in selectedProjection.rows" :key="index">
                  <td v-for="(value, col) in row" :key="col">
                    <span v-if="col === row.length - 1" class="req-badge" :data-status="value">{{
                      value
                    }}</span><span v-else>{{ value }}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </article>
      </div>
      <aside v-if="actionOpen" class="surface req-action-panel">
        <header class="req-section-heading">
          <div>
            <h2>当前行动</h2>
            <p>
              {{ focusedStage === requirement.stage ? '当前阶段' : '选中阶段' }} ·
              {{ focusedStage }}
            </p>
          </div>
          <button
            type="button"
            class="icon-button"
            aria-label="收起当前行动"
            @click="actionOpen = false"
          >
            <ChevronRight :size="18" />
          </button>
        </header>
        <div class="req-action-summary">
          <ListChecks :size="20" />
          <div>
            <strong>{{ focusedStage }}阶段核验</strong><small>示例行动及必要依据</small>
          </div>
        </div>
        <div class="req-action-item" v-for="item in stageActions[focusedStage]" :key="item">
          <i></i>{{ item }}
        </div>
        <div class="req-action-notice">
          本地原型仅展示当前行动与候选条件，具体办理资格及结果需按正式合同核验。
        </div>
      </aside>
      <button
        v-else
        type="button"
        class="secondary-button req-expand-action"
        @click="actionOpen = true"
      >
        <ChevronLeft :size="16" />当前行动
      </button>
    </div>
  </section>
</template>
