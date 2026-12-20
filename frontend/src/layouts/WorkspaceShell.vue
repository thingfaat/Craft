<script setup lang="ts">
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute, onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router'
import {
  ElDrawer,
  ElInput,
  ElSwitch,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElMessageBox,
} from 'element-plus'
import {
  Fold,
  Expand,
  Search,
  Bell,
  Message,
  User,
  Grid,
  Setting,
  Document,
  Checked,
  Connection,
  Monitor,
  DataAnalysis,
  ArrowDown,
  ArrowRight,
  Close,
  MoreFilled,
  OfficeBuilding,
  Collection,
  UploadFilled,
} from '@element-plus/icons-vue'
import CraftBrand from '@/features/preview/components/CraftBrand.vue'
import { menus, menuById, type MenuId } from '../router/verificationMenus'
import { useWorkspace, spaceById, spaces, target, type Space } from '../stores/workspace'
import { usePreferences } from '../stores/preferences'
import { queries } from '../app/query'
import { resetSimulation } from '../features/preview/projection'
import PreviewPage from '../features/preview/PreviewPage.vue'
import './workspace.css'
import 'element-plus/es/components/drawer/style/css'
import 'element-plus/es/components/input/style/css'
import 'element-plus/es/components/switch/style/css'
import 'element-plus/es/components/dropdown/style/css'
import 'element-plus/es/components/message-box/style/css'

const nav = useWorkspace(),
  prefs = usePreferences(),
  router = useRouter(),
  route = useRoute()
const panel = ref(''),
  search = ref(''),
  mobile = ref(false)
const icons = [
  Grid,
  Document,
  Checked,
  User,
  Collection,
  Connection,
  UploadFilled,
  Monitor,
  DataAnalysis,
  Setting,
]
const narrow = window.matchMedia('(max-width: 760px)')
const small = ref(narrow.matches)
function resize() {
  small.value = narrow.matches
  mobile.value = false
}
const folded = computed(() => nav.collapsed && !small.value)
const space = computed(() => spaceById(nav.space)!)
const settings = computed(() => nav.space === 'settings')
const active = computed(() => menuById(nav.current.active)!)
const groups = computed(() =>
  Array.from(
    new Set(menus.filter((m) => m.id.startsWith('M10') === settings.value).map((m) => m.group)),
  ).map((name) => {
    const entries = menus.filter((m) => m.group === name)
    return {
      name,
      parents: Array.from(new Set(entries.map((m) => m.parent))).map((label) => {
        const items = entries.filter((m) => m.parent === label)
        const id = items[0]!.id.slice(0, 3)
        return { label, items, id, icon: icons[Number(id.slice(1)) - 1] }
      }),
    }
  }),
)
const previewPage = ref<InstanceType<typeof PreviewPage>>()
async function safe() {
  const page = previewPage.value
  if (!page?.dirty) return true
  try {
    await ElMessageBox.confirm('当前模拟表单尚未保存。保存仅在本次会话内有效。', '离开当前页面？', {
      confirmButtonText: '保存',
      cancelButtonText: '放弃',
      distinguishCancelAndClose: true,
      showClose: true,
    })
    return await page.save()
  } catch (action) {
    if (action === 'cancel') {
      page.discard()
      return true
    }
    return false
  }
}
function unload(e: BeforeUnloadEvent) {
  if (previewPage.value?.dirty) {
    e.preventDefault()
    e.returnValue = true
  }
}
onMounted(() => {
  narrow.addEventListener('change', resize)
  window.addEventListener('beforeunload', unload)
})
onBeforeUnmount(() => {
  narrow.removeEventListener('change', resize)
  window.removeEventListener('beforeunload', unload)
})
onBeforeRouteLeave(() => safe())
onBeforeRouteUpdate(() => safe())
watch(
  () => route.path,
  () => {
    const menu = menuById(String(route.meta.menu))
    if (!menu) return
    nav.activate((route.params.spaceKey || 'settings') as Space, menu.id)
    if (prefs.accordion && menu.id !== 'M01') nav.current.open = [menu.id.slice(0, 3)]
    void nextTick(() =>
      document
        .querySelector('.strip .selected')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' }),
    )
    panel.value = ''
    mobile.value = false
  },
  { immediate: true },
)
function go(id: MenuId, where = nav.space) {
  mobile.value = false
  panel.value = ''
  void router.push(target(where, id))
}
function switchSpace(key: Space) {
  go(nav.contexts[key]?.active ?? spaceById(key)!.home, key)
}
function toggle(group: string) {
  const c = nav.current
  c.open = c.open.includes(group)
    ? c.open.filter((i) => i !== group)
    : prefs.accordion
      ? [group]
      : [...c.open, group]
}
async function closeTabs(mode: 'one' | 'others' | 'all', id: MenuId) {
  if (!(await safe())) return
  go(nav.close(mode, id))
}
async function toggleMode() {
  if (await safe()) nav.single = !nav.single
}
async function leave() {
  if (!(await safe())) return
  queries.clear()
  resetSimulation()
  nav.clear()
  void router.push('/health')
}
const choices = computed(() =>
  menus.filter(
    (m) =>
      m.id.startsWith('M10') === settings.value &&
      m.name.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
</script>
<template>
  <div class="workspace" :class="{ folded, mobile }">
    <button v-if="mobile" class="veil" aria-label="关闭导航" @click="mobile = false" />
    <aside aria-label="主导航">
      <CraftBrand :compact="folded" />
      <ElDropdown trigger="click" placement="bottom-start" @command="switchSpace">
        <button class="scope" :aria-label="'切换空间，' + space.name">
          <component
            :is="space.id === 'personal' ? User : space.id === 'mixed' ? Grid : OfficeBuilding"
          /><template v-if="!folded">{{ space.name }}<ArrowDown class="ml-auto" /></template>
        </button>
        <template #dropdown
          ><ElDropdownMenu
            ><ElDropdownItem
              v-for="s in spaces.slice(0, 4)"
              :key="s.id"
              :command="s.id"
              :icon="s.id === 'personal' ? User : s.id === 'mixed' ? Grid : OfficeBuilding"
              >{{ s.name }}</ElDropdownItem
            ></ElDropdownMenu
          ></template
        >
      </ElDropdown>
      <nav>
        <section v-for="group in groups" :key="group.name">
          <p v-if="!folded && group.name !== '工作空间'">{{ group.name }}</p>
          <template v-for="parent in group.parents" :key="parent.id">
            <button
              v-if="parent.id === 'M01'"
              aria-label="工作台"
              :class="{ chosen: nav.tab.id === 'M01' }"
              @click="go('M01')"
            >
              <Grid /><span v-if="!folded">工作台</span>
            </button>
            <ElDropdown
              v-else-if="folded"
              placement="right-start"
              trigger="click"
              @command="go($event)"
            >
              <button
                :aria-label="parent.label"
                :title="parent.label"
                :class="{ chosen: active.parent === parent.label }"
              >
                <component :is="parent.icon" />
              </button>
              <template #dropdown
                ><ElDropdownMenu
                  ><ElDropdownItem v-for="item in parent.items" :key="item.id" :command="item.id">{{
                    item.name
                  }}</ElDropdownItem></ElDropdownMenu
                ></template
              >
            </ElDropdown>
            <template v-else>
              <button
                :aria-expanded="nav.current.open.includes(parent.id)"
                @click="toggle(parent.id)"
              >
                <component :is="parent.icon" />{{ parent.label
                }}<component
                  :is="nav.current.open.includes(parent.id) ? ArrowDown : ArrowRight"
                  class="ml-auto"
                />
              </button>
              <div v-if="nav.current.open.includes(parent.id)" class="children">
                <button
                  v-for="item in parent.items"
                  :key="item.id"
                  :class="{ chosen: nav.tab.id === item.id }"
                  @click="go(item.id)"
                >
                  {{ item.name }}
                </button>
              </div>
            </template>
          </template>
        </section>
      </nav>
      <button
        class="settings"
        :aria-label="settings ? '返回工作空间' : '系统设置'"
        @click="switchSpace(settings ? nav.lastSpace : 'settings')"
      >
        <Setting /><span v-if="!folded">{{ settings ? '返回工作空间' : '系统设置' }}</span>
      </button>
    </aside>
    <div class="desk">
      <header class="topbar">
        <button
          aria-label="切换导航"
          @click="small ? (mobile = !mobile) : (nav.collapsed = !nav.collapsed)"
        >
          <component :is="folded ? Expand : Fold" />
        </button>
        <button class="search" aria-label="搜索菜单" @click="panel = '搜索菜单'">
          <Search /><span>搜索菜单</span>
        </button>
        <span class="mode ml-auto">模拟环境</span>
        <button aria-label="待办" @click="panel = '待办'"><Bell /></button>
        <button aria-label="消息" @click="panel = '消息'"><Message /></button>
        <ElDropdown trigger="click" @command="$event === '退出' ? leave() : (panel = $event)"
          ><button aria-label="用户菜单" class="avatar">林</button>
          <template #dropdown
            ><ElDropdownMenu
              ><ElDropdownItem
                v-for="item in ['个人资料', '偏好设置', '外观', '安全', '退出']"
                :key="item"
                :command="item"
                >{{ item }}</ElDropdownItem
              ></ElDropdownMenu
            ></template
          ></ElDropdown
        >
      </header>
      <div class="tabbar">
        <div v-if="!nav.single" class="strip">
          <div v-for="t in nav.current.tabs" :key="t.id" :class="{ selected: t.id === active.id }">
            <button :aria-current="t.id === active.id ? 'page' : undefined" @click="go(t.id)">
              {{ menuById(t.id)?.name }}
            </button>
            <button
              v-if="!t.pinned"
              :aria-label="'关闭' + menuById(t.id)?.name"
              @click="closeTabs('one', t.id)"
            >
              <Close />
            </button>
          </div>
        </div>
        <div v-else class="strip crumb">
          {{ space.name }} / {{ active.parent }}
          {{ active.id === nav.current.home ? '' : ' / ' + active.name }}
          {{ nav.tab.stack.length ? ' / 详情' : '' }}
        </div>
        <ElDropdown trigger="click"
          ><button aria-label="标签操作"><MoreFilled /></button>
          <template #dropdown
            ><ElDropdownMenu>
              <ElDropdownItem
                v-if="!nav.single && nav.tab.id !== nav.current.home"
                @click="nav.tab.pinned = !nav.tab.pinned"
                >{{ nav.tab.pinned ? '取消固定' : '固定标签' }}</ElDropdownItem
              >
              <ElDropdownItem v-if="!nav.single" @click="closeTabs('others', nav.tab.id)"
                >关闭其他</ElDropdownItem
              >
              <ElDropdownItem v-if="!nav.single" @click="closeTabs('all', nav.tab.id)"
                >关闭全部</ElDropdownItem
              >
              <ElDropdownItem @click="toggleMode">{{
                nav.single ? '多标签模式' : '单标签模式'
              }}</ElDropdownItem>
            </ElDropdownMenu></template
          ></ElDropdown
        >
      </div>
      <main :key="route.path" class="content">
        <PreviewPage ref="previewPage" @open="go($event)" />
      </main>
    </div>
    <ElDrawer
      :model-value="!!panel"
      :title="panel"
      :size="small ? '100%' : '400px'"
      @close="panel = ''"
    >
      <template v-if="panel === '搜索菜单'"
        ><ElInput v-model="search" clearable placeholder="输入菜单名称" />
        <div class="results">
          <button v-for="item in choices" :key="item.id" @click="go(item.id)">
            {{ item.parent }} · {{ item.name }}
          </button>
          <p v-if="!choices.length">未找到菜单</p>
        </div></template
      >
      <template v-else-if="panel === '偏好设置' || panel === '外观'">
        <label>紧凑密度 <ElSwitch v-model="prefs.compact" /></label>
        <label>青绿色主题 <ElSwitch v-model="prefs.teal" /></label>
        <label>手风琴菜单 <ElSwitch v-model="prefs.accordion" /></label>
      </template>
      <p v-else-if="panel === '个人资料'">林澄 · 模拟用户</p>
      <p v-else-if="panel === '安全'">仅供本机验证，未连接正式身份服务。</p>
      <p v-else>暂无{{ panel }}</p>
    </ElDrawer>
  </div>
</template>
