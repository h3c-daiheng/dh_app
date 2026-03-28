# 个人医疗小助手 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个面向病友的微信小程序，支持检查结果录入、指标趋势展示、用药管理和用药提醒。

**Architecture:** 原生微信小程序 + 微信云开发（云函数 + 云数据库）。前端 4 个 Tab 页（首页、检查记录、用药管理、我的），子包包含详情页和图表页。云端 6 个云函数处理登录、CRUD 和定时提醒。

**Tech Stack:** 微信小程序原生开发（WXML/WXSS/JS）、微信云开发、echarts-for-weixin

**Spec:** `docs/superpowers/specs/2026-03-28-medical-assistant-design.md`

---

## 文件结构

### 小程序配置

| 文件 | 职责 |
|------|------|
| `miniprogram/app.js` | 小程序入口，云开发初始化，全局数据 |
| `miniprogram/app.json` | 页面路由、Tab 配置、分包配置、窗口样式 |
| `miniprogram/app.wxss` | 全局样式 |
| `project.config.json` | 项目配置（appid、云环境 ID 等） |

### 工具模块

| 文件 | 职责 |
|------|------|
| `miniprogram/utils/db.js` | 云数据库操作封装（CRUD helper、分页查询） |
| `miniprogram/utils/date.js` | 日期格式化、比较、范围计算 |
| `miniprogram/utils/constants.js` | 诊断类型枚举、频率枚举、检查类型枚举 |
| `miniprogram/utils/validators.js` | 输入验证规则（指标数值、日期、文本长度） |

### 主包页面（Tab 页）

| 文件目录 | 职责 |
|----------|------|
| `miniprogram/pages/home/` | 首页健康概览（指标摘要、今日提醒、快捷入口） |
| `miniprogram/pages/records/` | 检查记录列表（无限滚动、空状态） |
| `miniprogram/pages/medication/` | 用药列表（当前/历史 Tab 切换、空状态） |
| `miniprogram/pages/profile/` | 个人档案（编辑诊断信息、设置） |

### 子包页面（packageA）

| 文件目录 | 职责 |
|----------|------|
| `miniprogram/packageA/pages/record-add/` | 新增/编辑检查记录（指标选择 + 数值录入） |
| `miniprogram/packageA/pages/record-detail/` | 检查记录详情（编辑/删除操作） |
| `miniprogram/packageA/pages/trend/` | 指标趋势折线图（echarts、参考范围色带） |
| `miniprogram/packageA/pages/medication-add/` | 新增/编辑用药 |
| `miniprogram/packageA/pages/reminder/` | 提醒时间和重复规则设置 |

### 组件

| 文件目录 | 职责 |
|----------|------|
| `miniprogram/components/indicator-picker/` | 按分类展示指标列表，勾选指标 |
| `miniprogram/components/value-input/` | 带单位、参考范围的数值输入框，超范围高亮 |
| `miniprogram/components/trend-chart/` | echarts 趋势图封装（折线 + 参考范围色带） |
| `miniprogram/components/empty-state/` | 通用空状态组件（图标 + 文案 + 操作按钮） |
| `miniprogram/components/loading-skeleton/` | 通用骨架屏组件 |

### 云函数

| 文件目录 | 职责 |
|----------|------|
| `cloudfunctions/login/` | 微信登录，获取 openid，创建/返回用户档案 |
| `cloudfunctions/indicators/` | 查询标准指标库（按分类筛选） |
| `cloudfunctions/checkRecords/` | 检查记录 CRUD + 按指标查询趋势数据 |
| `cloudfunctions/medications/` | 用药记录 CRUD |
| `cloudfunctions/reminders/` | 提醒配置 CRUD |
| `cloudfunctions/sendReminder/` | 定时触发器，每 5 分钟执行，发送订阅消息 |

### 数据初始化

| 文件 | 职责 |
|------|------|
| `scripts/init-indicators.js` | 初始化标准指标库数据的脚本（血常规 + 生化指标） |

---

## Phase 1: 项目脚手架与基础设施

### Task 1: 项目初始化与配置

**Files:**
- Create: `project.config.json`
- Create: `miniprogram/app.js`
- Create: `miniprogram/app.json`
- Create: `miniprogram/app.wxss`
- Create: `miniprogram/sitemap.json`

- [ ] **Step 1: 创建 project.config.json**

```json
{
  "miniprogramRoot": "miniprogram/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": false,
    "coverView": true,
    "nodeModules": false,
    "autoAudits": false,
    "showShadowRootInWxmlPanel": true,
    "scopeDataCheck": false,
    "uglifyFileName": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "lazyloadPlaceholderEnable": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "useApiHostProcess": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    },
    "useIsolateContext": true,
    "userConfirmedBundleSwitch": false,
    "packNpmManually": false,
    "packNpmRelationList": [],
    "minifyWXSS": true,
    "disableUseStrict": false,
    "minifyWXML": true,
    "showES6CompileOption": false,
    "useCompilerPlugins": false
  },
  "appid": "YOUR_APPID",
  "projectname": "medical-assistant",
  "libVersion": "3.3.4",
  "cloudfunctionTemplateRoot": "",
  "condition": {}
}
```

- [ ] **Step 2: 创建 app.js（云开发初始化）**

```javascript
// @author claudecode
// @generated

App({
  globalData: {
    userInfo: null,
    openid: null,
    cloudEnvId: 'YOUR_CLOUD_ENV_ID'
  },

  onLaunch() {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
      return
    }
    wx.cloud.init({
      env: this.globalData.cloudEnvId,
      traceUser: true
    })
  }
})
```

- [ ] **Step 3: 创建 app.json（路由、Tab、分包配置）**

```json
{
  "pages": [
    "pages/home/home",
    "pages/records/records",
    "pages/medication/medication",
    "pages/profile/profile"
  ],
  "subpackages": [
    {
      "root": "packageA",
      "pages": [
        "pages/record-add/record-add",
        "pages/record-detail/record-detail",
        "pages/trend/trend",
        "pages/medication-add/medication-add",
        "pages/reminder/reminder"
      ]
    }
  ],
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#4A90D9",
    "backgroundColor": "#ffffff",
    "borderStyle": "black",
    "list": [
      {
        "pagePath": "pages/home/home",
        "text": "首页",
        "iconPath": "static/icons/home.png",
        "selectedIconPath": "static/icons/home-active.png"
      },
      {
        "pagePath": "pages/records/records",
        "text": "检查记录",
        "iconPath": "static/icons/records.png",
        "selectedIconPath": "static/icons/records-active.png"
      },
      {
        "pagePath": "pages/medication/medication",
        "text": "用药管理",
        "iconPath": "static/icons/medication.png",
        "selectedIconPath": "static/icons/medication-active.png"
      },
      {
        "pagePath": "pages/profile/profile",
        "text": "我的",
        "iconPath": "static/icons/profile.png",
        "selectedIconPath": "static/icons/profile-active.png"
      }
    ]
  },
  "window": {
    "navigationBarBackgroundColor": "#4A90D9",
    "navigationBarTitleText": "医疗小助手",
    "navigationBarTextStyle": "white",
    "backgroundColor": "#F5F5F5"
  },
  "cloud": true,
  "sitemapLocation": "sitemap.json"
}
```

- [ ] **Step 4: 创建 app.wxss（全局样式）**

```css
/* @author claudecode */
/* @generated */

page {
  background-color: #F5F5F5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  font-size: 28rpx;
  color: #333333;
  box-sizing: border-box;
}

.container {
  padding: 24rpx;
}

.card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16rpx;
}

.btn-primary {
  background-color: #4A90D9;
  color: #ffffff;
  border-radius: 12rpx;
  font-size: 30rpx;
  padding: 20rpx 0;
  text-align: center;
  border: none;
}

.btn-primary[disabled] {
  opacity: 0.5;
}

.btn-danger {
  background-color: #E74C3C;
  color: #ffffff;
  border-radius: 12rpx;
  font-size: 30rpx;
  padding: 20rpx 0;
  text-align: center;
  border: none;
}

.text-danger {
  color: #E74C3C;
}

.text-warning {
  color: #F39C12;
}

.text-success {
  color: #27AE60;
}

.text-muted {
  color: #999999;
}

.form-group {
  margin-bottom: 24rpx;
}

.form-label {
  font-size: 28rpx;
  color: #666666;
  margin-bottom: 8rpx;
  display: block;
}

.form-input {
  width: 100%;
  height: 80rpx;
  border: 2rpx solid #E0E0E0;
  border-radius: 8rpx;
  padding: 0 20rpx;
  font-size: 28rpx;
  box-sizing: border-box;
}

.form-input-error {
  border-color: #E74C3C;
}

.form-error-text {
  font-size: 24rpx;
  color: #E74C3C;
  margin-top: 4rpx;
}
```

- [ ] **Step 5: 创建 sitemap.json**

```json
{
  "rules": [{
    "action": "allow",
    "page": "*"
  }]
}
```

- [ ] **Step 6: 创建占位 Tab 页面（4个空页面）**

为每个 Tab 页创建最小文件（home、records、medication、profile），每个包含空的 `.js`、`.json`、`.wxml`、`.wxss`。示例 `pages/home/home.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <text>首页</text>
</view>
```

示例 `pages/home/home.js`:

```javascript
// @author claudecode
// @generated

Page({
  data: {},
  onLoad() {}
})
```

示例 `pages/home/home.json`:

```json
{
  "usingComponents": {}
}
```

对 records、medication、profile 重复以上操作。

- [ ] **Step 7: 创建占位子包页面（5个空页面）**

为 packageA 下的 record-add、record-detail、trend、medication-add、reminder 创建同样的最小文件。

- [ ] **Step 8: 创建 static/icons/ 目录和占位图标**

创建 `miniprogram/static/icons/` 目录。放入 8 个 Tab 图标的占位 SVG 或 PNG 文件（home、home-active、records、records-active、medication、medication-active、profile、profile-active）。初期可用简单纯色方块作为占位。

- [ ] **Step 9: 提交**

```bash
git add -A
git commit -m "feat: 项目初始化 - 小程序配置、全局样式、Tab 页面脚手架、分包结构"
```

---

### Task 2: 工具模块

**Files:**
- Create: `miniprogram/utils/constants.js`
- Create: `miniprogram/utils/date.js`
- Create: `miniprogram/utils/validators.js`
- Create: `miniprogram/utils/db.js`

- [ ] **Step 1: 创建 constants.js**

```javascript
// @author claudecode
// @generated

const DIAGNOSIS_TYPES = [
  { value: 'acute_myeloid_leukemia', label: '急性髓系白血病(AML)' },
  { value: 'acute_lymphoblastic_leukemia', label: '急性淋巴细胞白血病(ALL)' },
  { value: 'chronic_myeloid_leukemia', label: '慢性髓系白血病(CML)' },
  { value: 'chronic_lymphocytic_leukemia', label: '慢性淋巴细胞白血病(CLL)' },
  { value: 'myelodysplastic_syndrome', label: '骨髓增生异常综合征(MDS)' },
  { value: 'multiple_myeloma', label: '多发性骨髓瘤(MM)' },
  { value: 'lymphoma_hodgkin', label: '霍奇金淋巴瘤(HL)' },
  { value: 'lymphoma_non_hodgkin', label: '非霍奇金淋巴瘤(NHL)' },
  { value: 'aplastic_anemia', label: '再生障碍性贫血(AA)' },
  { value: 'iron_deficiency_anemia', label: '缺铁性贫血' },
  { value: 'thalassemia', label: '地中海贫血' },
  { value: 'itp', label: '免疫性血小板减少症(ITP)' },
  { value: 'other', label: '其他' }
]

const CHECK_TYPES = [
  { value: 'blood_routine', label: '血常规' },
  { value: 'biochemistry', label: '生化' }
]

const FREQUENCY_TYPES = [
  { value: 'daily', times: 1, label: '每日一次(QD)' },
  { value: 'daily', times: 2, label: '每日两次(BID)' },
  { value: 'daily', times: 3, label: '每日三次(TID)' },
  { value: 'weekly', times: 1, label: '每周一次(QW)' },
  { value: 'asneeded', times: 0, label: '按需服用(PRN)' }
]

const ROUTE_TYPES = [
  { value: 'oral', label: '口服' },
  { value: 'injection_iv', label: '静脉注射' },
  { value: 'injection_sc', label: '皮下注射' },
  { value: 'injection_im', label: '肌肉注射' },
  { value: 'topical', label: '外用' },
  { value: 'other', label: '其他' }
]

const WEEKDAYS = [
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' },
  { value: 7, label: '周日' }
]

module.exports = {
  DIAGNOSIS_TYPES,
  CHECK_TYPES,
  FREQUENCY_TYPES,
  ROUTE_TYPES,
  WEEKDAYS
}
```

- [ ] **Step 2: 创建 date.js**

```javascript
// @author claudecode
// @generated

function formatDate(date) {
  const d = new Date(date)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDateTime(date) {
  const d = new Date(date)
  return `${formatDate(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function getDateRange(range) {
  const now = new Date()
  const end = formatDate(now)
  let start
  switch (range) {
    case '1m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 1, now.getDate()))
      break
    case '3m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 3, now.getDate()))
      break
    case '6m':
      start = formatDate(new Date(now.getFullYear(), now.getMonth() - 6, now.getDate()))
      break
    default:
      start = formatDate(new Date(now.getFullYear() - 5, now.getMonth(), now.getDate()))
  }
  return { start, end }
}

function isFutureDate(dateStr) {
  return new Date(dateStr) > new Date()
}

function getMinDate() {
  const now = new Date()
  return formatDate(new Date(now.getFullYear() - 5, now.getMonth(), now.getDate()))
}

module.exports = {
  formatDate,
  formatDateTime,
  getDateRange,
  isFutureDate,
  getMinDate
}
```

- [ ] **Step 3: 创建 validators.js**

```javascript
// @author claudecode
// @generated

function validateIndicatorValue(value) {
  if (value === '' || value === undefined || value === null) {
    return { valid: false, message: '请输入数值' }
  }
  const num = Number(value)
  if (isNaN(num)) {
    return { valid: false, message: '请输入有效数字' }
  }
  if (num <= 0) {
    return { valid: false, message: '数值必须大于0' }
  }
  if (num > 99999) {
    return { valid: false, message: '数值不能超过99999' }
  }
  const decimalParts = String(value).split('.')
  if (decimalParts.length > 1 && decimalParts[1].length > 2) {
    return { valid: false, message: '最多保留2位小数' }
  }
  return { valid: true, message: '' }
}

function validateRequired(value, fieldName) {
  if (!value || String(value).trim() === '') {
    return { valid: false, message: `请输入${fieldName}` }
  }
  return { valid: true, message: '' }
}

function validateMaxLength(value, maxLen, fieldName) {
  if (value && value.length > maxLen) {
    return { valid: false, message: `${fieldName}不能超过${maxLen}个字符` }
  }
  return { valid: true, message: '' }
}

function validateCheckDate(dateStr) {
  if (!dateStr) {
    return { valid: false, message: '请选择检查日期' }
  }
  const date = new Date(dateStr)
  if (date > new Date()) {
    return { valid: false, message: '检查日期不能选择未来日期' }
  }
  const fiveYearsAgo = new Date()
  fiveYearsAgo.setFullYear(fiveYearsAgo.getFullYear() - 5)
  if (date < fiveYearsAgo) {
    return { valid: false, message: '检查日期不能早于5年前' }
  }
  return { valid: true, message: '' }
}

module.exports = {
  validateIndicatorValue,
  validateRequired,
  validateMaxLength,
  validateCheckDate
}
```

- [ ] **Step 4: 创建 db.js**

```javascript
// @author claudecode
// @generated

const db = wx.cloud.database()
const _ = db.command

const PAGE_SIZE = 20

function getCollection(name) {
  return db.collection(name)
}

async function queryList(collection, where, orderField, skip) {
  const res = await db.collection(collection)
    .where(where)
    .orderBy(orderField, 'desc')
    .skip(skip || 0)
    .limit(PAGE_SIZE)
    .get()
  return res.data
}

async function getById(collection, id) {
  const res = await db.collection(collection).doc(id).get()
  return res.data
}

async function add(collection, data) {
  const now = new Date().toISOString()
  const record = { ...data, createdAt: now, updatedAt: now }
  const res = await db.collection(collection).add({ data: record })
  return res._id
}

async function update(collection, id, data) {
  const now = new Date().toISOString()
  const record = { ...data, updatedAt: now }
  await db.collection(collection).doc(id).update({ data: record })
}

async function remove(collection, id) {
  await db.collection(collection).doc(id).remove()
}

module.exports = {
  db,
  _,
  PAGE_SIZE,
  getCollection,
  queryList,
  getById,
  add,
  update,
  remove
}
```

- [ ] **Step 5: 提交**

```bash
git add miniprogram/utils/
git commit -m "feat: 工具模块 - constants、date、validators、db 封装"
```

---

### Task 3: 通用组件

**Files:**
- Create: `miniprogram/components/empty-state/`
- Create: `miniprogram/components/loading-skeleton/`

- [ ] **Step 1: 创建 empty-state 组件**

`miniprogram/components/empty-state/empty-state.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="empty-state">
  <image class="empty-state__icon" src="{{icon}}" mode="aspectFit" wx:if="{{icon}}"></image>
  <text class="empty-state__text">{{text}}</text>
  <button class="btn-primary empty-state__btn" wx:if="{{btnText}}" bindtap="onBtnTap">{{btnText}}</button>
</view>
```

`miniprogram/components/empty-state/empty-state.wxss`:

```css
/* @author claudecode */
/* @generated */

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 48rpx;
}

.empty-state__icon {
  width: 200rpx;
  height: 200rpx;
  margin-bottom: 32rpx;
  opacity: 0.5;
}

.empty-state__text {
  font-size: 28rpx;
  color: #999999;
  text-align: center;
  margin-bottom: 32rpx;
}

.empty-state__btn {
  width: 320rpx;
  font-size: 28rpx;
}
```

`miniprogram/components/empty-state/empty-state.js`:

```javascript
// @author claudecode
// @generated

Component({
  properties: {
    icon: { type: String, value: '' },
    text: { type: String, value: '暂无数据' },
    btnText: { type: String, value: '' }
  },
  methods: {
    onBtnTap() {
      this.triggerEvent('action')
    }
  }
})
```

`miniprogram/components/empty-state/empty-state.json`:

```json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 2: 创建 loading-skeleton 组件**

`miniprogram/components/loading-skeleton/loading-skeleton.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="skeleton" wx:if="{{loading}}">
  <view class="skeleton__item" wx:for="{{rows}}" wx:key="index"
    style="width: {{item}}%; height: {{height}}rpx;">
  </view>
</view>
```

`miniprogram/components/loading-skeleton/loading-skeleton.wxss`:

```css
/* @author claudecode */
/* @generated */

.skeleton {
  padding: 24rpx;
}

.skeleton__item {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 8rpx;
  margin-bottom: 20rpx;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
```

`miniprogram/components/loading-skeleton/loading-skeleton.js`:

```javascript
// @author claudecode
// @generated

Component({
  properties: {
    loading: { type: Boolean, value: true },
    rows: { type: Array, value: [100, 80, 60, 100, 80] },
    height: { type: Number, value: 32 }
  }
})
```

`miniprogram/components/loading-skeleton/loading-skeleton.json`:

```json
{
  "component": true,
  "usingComponents": {}
}
```

- [ ] **Step 3: 提交**

```bash
git add miniprogram/components/empty-state/ miniprogram/components/loading-skeleton/
git commit -m "feat: 通用组件 - empty-state 空状态、loading-skeleton 骨架屏"
```

---

## Phase 2: 云函数与数据层

### Task 4: login 云函数

**Files:**
- Create: `cloudfunctions/login/index.js`
- Create: `cloudfunctions/login/package.json`

- [ ] **Step 1: 创建 login/package.json**

```json
{
  "name": "login",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 2: 创建 login/index.js**

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  const userRes = await db.collection('users')
    .where({ _openid: openid })
    .limit(1)
    .get()

  if (userRes.data.length > 0) {
    return { code: 0, data: userRes.data[0] }
  }

  const now = new Date().toISOString()
  const newUser = {
    _openid: openid,
    nickName: '',
    avatarUrl: '',
    gender: 0,
    birthDate: '',
    diagnosisType: '',
    diagnosisTypeName: '',
    diagnosisDate: '',
    favoriteIndicators: {},
    createdAt: now,
    updatedAt: now
  }

  const addRes = await db.collection('users').add({ data: newUser })
  return { code: 0, data: { _id: addRes._id, ...newUser } }
}
```

- [ ] **Step 3: 提交**

```bash
git add cloudfunctions/login/
git commit -m "feat: login 云函数 - 微信登录、自动创建用户档案"
```

---

### Task 5: indicators 云函数 + 初始化脚本

**Files:**
- Create: `cloudfunctions/indicators/index.js`
- Create: `cloudfunctions/indicators/package.json`
- Create: `scripts/init-indicators.js`

- [ ] **Step 1: 创建 indicators/package.json**

```json
{
  "name": "indicators",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 2: 创建 indicators/index.js**

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { category } = event
  const query = { enabled: true }
  if (category) {
    query.category = category
  }

  const res = await db.collection('indicators')
    .where(query)
    .orderBy('category', 'asc')
    .orderBy('sortOrder', 'asc')
    .limit(100)
    .get()

  return { code: 0, data: res.data }
}
```

- [ ] **Step 3: 创建 scripts/init-indicators.js**

此脚本通过云开发控制台的数据库导入功能使用，或通过云函数批量插入。内容为完整的指标数据：

```javascript
// @author claudecode
// @generated
// 用法：在云开发控制台中创建 indicators 集合后，将下方数组中的对象逐条导入
// 或者创建一个临时云函数批量插入

const INDICATORS = [
  // === 血常规 ===
  { _id: 'WBC', name: '白细胞计数', shortName: 'WBC', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 3.5, high: 9.5 }, aliases: ['白细胞', 'WBC', '白细胞计数'], sortOrder: 1, enabled: true },
  { _id: 'RBC', name: '红细胞计数', shortName: 'RBC', unit: '×10¹²/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 3.8, high: 5.1 }, aliases: ['红细胞', 'RBC', '红细胞计数'], sortOrder: 2, enabled: true },
  { _id: 'HGB', name: '血红蛋白', shortName: 'HGB', unit: 'g/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 115, high: 150 }, aliases: ['血红蛋白', 'HGB', 'Hb'], sortOrder: 3, enabled: true },
  { _id: 'HCT', name: '红细胞压积', shortName: 'HCT', unit: '%', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 35, high: 45 }, aliases: ['红细胞压积', 'HCT', '血细胞比容'], sortOrder: 4, enabled: true },
  { _id: 'PLT', name: '血小板计数', shortName: 'PLT', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 125, high: 350 }, aliases: ['血小板', 'PLT', '血小板计数'], sortOrder: 5, enabled: true },
  { _id: 'ANC', name: '中性粒细胞绝对值', shortName: 'ANC', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 1.8, high: 6.3 }, aliases: ['中性粒细胞', 'ANC', 'NEUT#'], sortOrder: 6, enabled: true },
  { _id: 'LYMPH', name: '淋巴细胞绝对值', shortName: 'LYMPH', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 1.1, high: 3.2 }, aliases: ['淋巴细胞', 'LYMPH', 'LYM#'], sortOrder: 7, enabled: true },
  { _id: 'MONO', name: '单核细胞绝对值', shortName: 'MONO', unit: '×10⁹/L', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 0.1, high: 0.6 }, aliases: ['单核细胞', 'MONO', 'MON#'], sortOrder: 8, enabled: true },
  { _id: 'RETI', name: '网织红细胞计数', shortName: 'RETI', unit: '%', category: 'blood_routine', categoryName: '血常规', referenceRange: { low: 0.5, high: 1.5 }, aliases: ['网织红细胞', 'RETI', 'RET'], sortOrder: 9, enabled: true },

  // === 生化 ===
  { _id: 'ALT', name: '丙氨酸氨基转移酶', shortName: 'ALT', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 7, high: 40 }, aliases: ['谷丙转氨酶', 'ALT', 'GPT'], sortOrder: 1, enabled: true },
  { _id: 'AST', name: '天冬氨酸氨基转移酶', shortName: 'AST', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 13, high: 35 }, aliases: ['谷草转氨酶', 'AST', 'GOT'], sortOrder: 2, enabled: true },
  { _id: 'TBIL', name: '总胆红素', shortName: 'TBIL', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 3.4, high: 17.1 }, aliases: ['总胆红素', 'TBIL'], sortOrder: 3, enabled: true },
  { _id: 'DBIL', name: '直接胆红素', shortName: 'DBIL', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 0, high: 6.8 }, aliases: ['直接胆红素', 'DBIL'], sortOrder: 4, enabled: true },
  { _id: 'CR', name: '肌酐', shortName: 'Cr', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 41, high: 73 }, aliases: ['肌酐', 'Cr', 'CREA'], sortOrder: 5, enabled: true },
  { _id: 'BUN', name: '尿素氮', shortName: 'BUN', unit: 'mmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 2.6, high: 7.5 }, aliases: ['尿素氮', 'BUN', 'UREA'], sortOrder: 6, enabled: true },
  { _id: 'LDH', name: '乳酸脱氢酶', shortName: 'LDH', unit: 'U/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 120, high: 250 }, aliases: ['乳酸脱氢酶', 'LDH'], sortOrder: 7, enabled: true },
  { _id: 'B2MG', name: 'β2-微球蛋白', shortName: 'β2-MG', unit: 'mg/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 1.0, high: 3.0 }, aliases: ['β2微球蛋白', 'B2MG', 'β2-MG'], sortOrder: 8, enabled: true },
  { _id: 'ALB', name: '白蛋白', shortName: 'ALB', unit: 'g/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 40, high: 55 }, aliases: ['白蛋白', 'ALB', '血清白蛋白'], sortOrder: 9, enabled: true },
  { _id: 'TP', name: '总蛋白', shortName: 'TP', unit: 'g/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 65, high: 85 }, aliases: ['总蛋白', 'TP'], sortOrder: 10, enabled: true },
  { _id: 'UA', name: '尿酸', shortName: 'UA', unit: 'μmol/L', category: 'biochemistry', categoryName: '生化', referenceRange: { low: 155, high: 357 }, aliases: ['尿酸', 'UA', 'URIC'], sortOrder: 11, enabled: true }
]

module.exports = INDICATORS
```

- [ ] **Step 4: 提交**

```bash
git add cloudfunctions/indicators/ scripts/
git commit -m "feat: indicators 云函数 + 标准指标库初始化数据（血常规+生化共20项）"
```

---

### Task 6: checkRecords 云函数

**Files:**
- Create: `cloudfunctions/checkRecords/index.js`
- Create: `cloudfunctions/checkRecords/package.json`

- [ ] **Step 1: 创建 checkRecords/package.json**

```json
{
  "name": "checkRecords",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 2: 创建 checkRecords/index.js**

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command
const PAGE_SIZE = 20

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, data, id, skip, indicatorId, startDate, endDate } = event

  switch (action) {
    case 'list': {
      const res = await db.collection('check_records')
        .where({ _openid: openid })
        .orderBy('checkDate', 'desc')
        .skip(skip || 0)
        .limit(PAGE_SIZE)
        .get()
      return { code: 0, data: res.data }
    }

    case 'get': {
      const res = await db.collection('check_records').doc(id).get()
      if (res.data._openid !== openid) {
        return { code: 403, message: '无权访问' }
      }
      return { code: 0, data: res.data }
    }

    case 'add': {
      const now = new Date().toISOString()
      const record = {
        _openid: openid,
        checkDate: data.checkDate,
        checkType: data.checkType,
        hospitalName: data.hospitalName || '',
        values: data.values,
        note: data.note || '',
        createdAt: now,
        updatedAt: now
      }
      const res = await db.collection('check_records').add({ data: record })
      return { code: 0, data: { _id: res._id } }
    }

    case 'update': {
      const doc = await db.collection('check_records').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      const now = new Date().toISOString()
      await db.collection('check_records').doc(id).update({
        data: {
          checkDate: data.checkDate,
          checkType: data.checkType,
          hospitalName: data.hospitalName || '',
          values: data.values,
          note: data.note || '',
          updatedAt: now
        }
      })
      return { code: 0 }
    }

    case 'delete': {
      const doc = await db.collection('check_records').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      await db.collection('check_records').doc(id).remove()
      return { code: 0 }
    }

    case 'trend': {
      const where = { _openid: openid }
      if (startDate && endDate) {
        where.checkDate = _.gte(startDate).and(_.lte(endDate))
      }
      const res = await db.collection('check_records')
        .where(where)
        .orderBy('checkDate', 'asc')
        .limit(100)
        .get()

      const trendData = res.data
        .map(record => {
          const found = record.values.find(v => v.indicatorId === indicatorId)
          if (!found) return null
          return { date: record.checkDate, value: found.value }
        })
        .filter(Boolean)

      return { code: 0, data: trendData }
    }

    default:
      return { code: 400, message: '未知操作' }
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add cloudfunctions/checkRecords/
git commit -m "feat: checkRecords 云函数 - 检查记录 CRUD + 趋势数据查询"
```

---

### Task 7: medications 云函数

**Files:**
- Create: `cloudfunctions/medications/index.js`
- Create: `cloudfunctions/medications/package.json`

- [ ] **Step 1: 创建 medications/package.json**

```json
{
  "name": "medications",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 2: 创建 medications/index.js**

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const PAGE_SIZE = 20

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, data, id, skip, isActive } = event

  switch (action) {
    case 'list': {
      const where = { _openid: openid }
      if (isActive !== undefined) {
        where.isActive = isActive
      }
      const res = await db.collection('medications')
        .where(where)
        .orderBy('startDate', 'desc')
        .skip(skip || 0)
        .limit(PAGE_SIZE)
        .get()
      return { code: 0, data: res.data }
    }

    case 'get': {
      const res = await db.collection('medications').doc(id).get()
      if (res.data._openid !== openid) {
        return { code: 403, message: '无权访问' }
      }
      return { code: 0, data: res.data }
    }

    case 'add': {
      const now = new Date().toISOString()
      const record = {
        _openid: openid,
        drugName: data.drugName,
        dosage: data.dosage,
        frequency: data.frequency,
        frequencyText: data.frequencyText,
        route: data.route,
        startDate: data.startDate,
        endDate: data.endDate || '',
        isActive: data.isActive !== false,
        note: data.note || '',
        createdAt: now,
        updatedAt: now
      }
      const res = await db.collection('medications').add({ data: record })
      return { code: 0, data: { _id: res._id } }
    }

    case 'update': {
      const doc = await db.collection('medications').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      const now = new Date().toISOString()
      await db.collection('medications').doc(id).update({
        data: {
          drugName: data.drugName,
          dosage: data.dosage,
          frequency: data.frequency,
          frequencyText: data.frequencyText,
          route: data.route,
          startDate: data.startDate,
          endDate: data.endDate || '',
          isActive: data.isActive !== false,
          note: data.note || '',
          updatedAt: now
        }
      })

      // 如果停药，自动禁用关联的提醒
      if (data.isActive === false) {
        await db.collection('reminders')
          .where({ _openid: openid, medicationId: id })
          .update({ data: { enabled: false } })
      }

      return { code: 0 }
    }

    case 'delete': {
      const doc = await db.collection('medications').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      // 删除关联的提醒
      await db.collection('reminders')
        .where({ _openid: openid, medicationId: id })
        .remove()
      await db.collection('medications').doc(id).remove()
      return { code: 0 }
    }

    default:
      return { code: 400, message: '未知操作' }
  }
}
```

- [ ] **Step 3: 提交**

```bash
git add cloudfunctions/medications/
git commit -m "feat: medications 云函数 - 用药记录 CRUD，停药自动禁用提醒"
```

---

### Task 8: reminders + sendReminder 云函数

**Files:**
- Create: `cloudfunctions/reminders/index.js`
- Create: `cloudfunctions/reminders/package.json`
- Create: `cloudfunctions/sendReminder/index.js`
- Create: `cloudfunctions/sendReminder/package.json`
- Create: `cloudfunctions/sendReminder/config.json`

- [ ] **Step 1: 创建 reminders 云函数**

`cloudfunctions/reminders/package.json`:

```json
{
  "name": "reminders",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

`cloudfunctions/reminders/index.js`:

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  const { action, data, id, medicationId } = event

  switch (action) {
    case 'list': {
      const where = { _openid: openid }
      if (medicationId) {
        where.medicationId = medicationId
      }
      const res = await db.collection('reminders')
        .where(where)
        .orderBy('time', 'asc')
        .get()
      return { code: 0, data: res.data }
    }

    case 'add': {
      const now = new Date().toISOString()
      const record = {
        _openid: openid,
        medicationId: data.medicationId,
        drugName: data.drugName,
        time: data.time,
        repeatDays: data.repeatDays,
        enabled: true,
        lastSentAt: '',
        createdAt: now
      }
      const res = await db.collection('reminders').add({ data: record })
      return { code: 0, data: { _id: res._id } }
    }

    case 'update': {
      const doc = await db.collection('reminders').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      await db.collection('reminders').doc(id).update({
        data: {
          time: data.time,
          repeatDays: data.repeatDays,
          enabled: data.enabled
        }
      })
      return { code: 0 }
    }

    case 'delete': {
      const doc = await db.collection('reminders').doc(id).get()
      if (doc.data._openid !== openid) {
        return { code: 403, message: '无权操作' }
      }
      await db.collection('reminders').doc(id).remove()
      return { code: 0 }
    }

    default:
      return { code: 400, message: '未知操作' }
  }
}
```

- [ ] **Step 2: 创建 sendReminder 云函数**

`cloudfunctions/sendReminder/package.json`:

```json
{
  "name": "sendReminder",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

`cloudfunctions/sendReminder/config.json`（定时触发器配置）:

```json
{
  "triggers": [
    {
      "name": "sendReminderTimer",
      "type": "timer",
      "config": "0 */5 * * * * *"
    }
  ]
}
```

`cloudfunctions/sendReminder/index.js`:

```javascript
// @author claudecode
// @generated

const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

// 订阅消息模板 ID（需在微信公众平台申请后替换）
const TEMPLATE_ID = 'YOUR_TEMPLATE_ID'

function alignToWindow(timeStr) {
  // 将时间对齐到 5 分钟窗口
  const [h, m] = timeStr.split(':').map(Number)
  const alignedM = Math.floor(m / 5) * 5
  return `${String(h).padStart(2, '0')}:${String(alignedM).padStart(2, '0')}`
}

exports.main = async () => {
  const now = new Date()
  // 获取中国时区时间 (UTC+8)
  const cnNow = new Date(now.getTime() + 8 * 60 * 60 * 1000)
  const currentTime = alignToWindow(
    `${String(cnNow.getUTCHours()).padStart(2, '0')}:${String(cnNow.getUTCMinutes()).padStart(2, '0')}`
  )
  // 周几：1=周一 ... 7=周日
  const dayOfWeek = cnNow.getUTCDay() === 0 ? 7 : cnNow.getUTCDay()

  // 查询匹配当前对齐时间的已启用提醒（精确匹配，因为提醒时间也对齐到5分钟窗口）
  const remindersRes = await db.collection('reminders')
    .where({
      enabled: true,
      time: currentTime
    })
    .limit(100)
    .get()

  // 在客户端过滤星期匹配（云数据库数组查询限制较多）
  const reminders = remindersRes.data.filter(r => r.repeatDays.includes(dayOfWeek))
  let sentCount = 0

  for (const reminder of reminders) {
    // 防重：检查是否已在当前窗口发送过
    if (reminder.lastSentAt) {
      const lastSent = new Date(reminder.lastSentAt)
      const diffMinutes = (now - lastSent) / 1000 / 60
      if (diffMinutes < 5) continue
    }

    // 检查关联用药是否仍在使用
    try {
      const medRes = await db.collection('medications').doc(reminder.medicationId).get()
      if (!medRes.data.isActive) {
        await db.collection('reminders').doc(reminder._id).update({
          data: { enabled: false }
        })
        continue
      }
    } catch (e) {
      // 用药记录不存在，禁用提醒
      await db.collection('reminders').doc(reminder._id).update({
        data: { enabled: false }
      })
      continue
    }

    // 发送订阅消息
    try {
      await cloud.openapi.subscribeMessage.send({
        touser: reminder._openid,
        templateId: TEMPLATE_ID,
        data: {
          thing1: { value: reminder.drugName },
          time2: { value: reminder.time },
          thing3: { value: '请按时服药' }
        },
        miniprogramState: 'formal',
        page: 'pages/medication/medication'
      })

      await db.collection('reminders').doc(reminder._id).update({
        data: { lastSentAt: now.toISOString() }
      })
      sentCount++
    } catch (e) {
      console.error(`发送提醒失败 ${reminder._id}:`, e)
    }
  }

  return { sent: sentCount, total: reminders.length }
}
```

- [ ] **Step 3: 提交**

```bash
git add cloudfunctions/reminders/ cloudfunctions/sendReminder/
git commit -m "feat: reminders CRUD + sendReminder 定时触发器（每5分钟、防重发、检查用药状态）"
```

---

### Task 8.5: 云数据库安全规则配置

说明：在微信云开发控制台中配置各集合的安全规则。此步骤无法通过代码自动完成，需在云开发控制台手动操作。

- [ ] **Step 1: 配置安全规则**

在云开发控制台 → 数据库 → 各集合 → 权限设置中，配置以下安全规则：

**users 集合：**
```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**check_records 集合：**
```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**medications 集合：**
```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**reminders 集合：**
```json
{
  "read": "auth.openid == doc._openid",
  "write": "auth.openid == doc._openid"
}
```

**indicators 集合：**
```json
{
  "read": true,
  "write": false
}
```

- [ ] **Step 2: 记录完成**

在项目中创建 `docs/database-security-rules.md` 记录以上安全规则配置，方便后续维护。

---

## Phase 3: 前端页面 - 个人档案与登录

### Task 9: 登录流程 + profile 页面

**Files:**
- Modify: `miniprogram/app.js`
- Modify: `miniprogram/pages/profile/profile.js`
- Modify: `miniprogram/pages/profile/profile.wxml`
- Modify: `miniprogram/pages/profile/profile.wxss`
- Modify: `miniprogram/pages/profile/profile.json`

- [ ] **Step 1: 更新 app.js 添加登录逻辑**

在 `onLaunch` 中添加自动登录调用：

```javascript
// 在 onLaunch 末尾追加
this.login()
```

添加 `login` 方法：

```javascript
async login() {
  try {
    const res = await wx.cloud.callFunction({ name: 'login' })
    if (res.result.code === 0) {
      this.globalData.userInfo = res.result.data
      this.globalData.openid = res.result.data._openid
    }
  } catch (e) {
    console.error('登录失败:', e)
  }
}
```

- [ ] **Step 2: 实现 profile 页面**

`profile.json`:

```json
{
  "usingComponents": {},
  "navigationBarTitleText": "我的"
}
```

`profile.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <view class="card profile-header">
    <image class="profile-avatar" src="{{userInfo.avatarUrl || '/static/icons/default-avatar.png'}}" mode="aspectFill"></image>
    <text class="profile-name">{{userInfo.nickName || '未设置昵称'}}</text>
  </view>

  <view class="card">
    <view class="card-title">健康档案</view>

    <view class="form-group">
      <text class="form-label">昵称</text>
      <input class="form-input" value="{{userInfo.nickName}}" bindinput="onInput" data-field="nickName" placeholder="请输入昵称" maxlength="20" />
    </view>

    <view class="form-group">
      <text class="form-label">出生日期</text>
      <picker mode="date" value="{{userInfo.birthDate}}" bindchange="onDateChange" data-field="birthDate" end="{{today}}">
        <view class="form-input picker-value">{{userInfo.birthDate || '请选择'}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">诊断类型</text>
      <picker mode="selector" range="{{diagnosisOptions}}" range-key="label" value="{{diagnosisIndex}}" bindchange="onDiagnosisChange">
        <view class="form-input picker-value">{{userInfo.diagnosisTypeName || '请选择'}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">确诊日期</text>
      <picker mode="date" value="{{userInfo.diagnosisDate}}" bindchange="onDateChange" data-field="diagnosisDate" end="{{today}}">
        <view class="form-input picker-value">{{userInfo.diagnosisDate || '请选择'}}</view>
      </picker>
    </view>

    <button class="btn-primary" bindtap="saveProfile" disabled="{{saving}}">
      {{saving ? '保存中...' : '保存'}}
    </button>
  </view>
</view>
```

`profile.wxss`:

```css
/* @author claudecode */
/* @generated */

.profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40rpx;
}

.profile-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  margin-bottom: 16rpx;
  background-color: #E0E0E0;
}

.profile-name {
  font-size: 34rpx;
  font-weight: 600;
}

.picker-value {
  display: flex;
  align-items: center;
  height: 80rpx;
  line-height: 80rpx;
}
```

`profile.js`:

```javascript
// @author claudecode
// @generated

const app = getApp()
const { DIAGNOSIS_TYPES } = require('../../utils/constants')
const { formatDate } = require('../../utils/date')
const { update } = require('../../utils/db')

Page({
  data: {
    userInfo: {},
    diagnosisOptions: DIAGNOSIS_TYPES,
    diagnosisIndex: 0,
    today: formatDate(new Date()),
    saving: false
  },

  onShow() {
    const userInfo = app.globalData.userInfo || {}
    const diagnosisIndex = DIAGNOSIS_TYPES.findIndex(d => d.value === userInfo.diagnosisType)
    this.setData({
      userInfo: { ...userInfo },
      diagnosisIndex: diagnosisIndex >= 0 ? diagnosisIndex : 0
    })
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`userInfo.${field}`]: e.detail.value })
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`userInfo.${field}`]: e.detail.value })
  },

  onDiagnosisChange(e) {
    const index = Number(e.detail.value)
    const selected = DIAGNOSIS_TYPES[index]
    this.setData({
      diagnosisIndex: index,
      'userInfo.diagnosisType': selected.value,
      'userInfo.diagnosisTypeName': selected.label
    })
  },

  async saveProfile() {
    if (this.data.saving) return
    this.setData({ saving: true })

    try {
      const { userInfo } = this.data
      await update('users', userInfo._id, {
        nickName: userInfo.nickName || '',
        birthDate: userInfo.birthDate || '',
        diagnosisType: userInfo.diagnosisType || '',
        diagnosisTypeName: userInfo.diagnosisTypeName || '',
        diagnosisDate: userInfo.diagnosisDate || ''
      })
      app.globalData.userInfo = { ...userInfo }
      wx.showToast({ title: '保存成功', icon: 'success' })
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
```

- [ ] **Step 3: 提交**

```bash
git add miniprogram/app.js miniprogram/pages/profile/
git commit -m "feat: 登录流程 + 个人档案页面（诊断类型选择、健康信息编辑）"
```

---

## Phase 4: 前端页面 - 检查记录模块

### Task 10: 检查记录列表页

**Files:**
- Modify: `miniprogram/pages/records/records.js`
- Modify: `miniprogram/pages/records/records.wxml`
- Modify: `miniprogram/pages/records/records.wxss`
- Modify: `miniprogram/pages/records/records.json`

- [ ] **Step 1: 实现 records 页面**

`records.json`:

```json
{
  "usingComponents": {
    "empty-state": "/components/empty-state/empty-state",
    "loading-skeleton": "/components/loading-skeleton/loading-skeleton"
  },
  "navigationBarTitleText": "检查记录"
}
```

`records.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <loading-skeleton loading="{{loading}}" rows="{{[100,80,100,80,100]}}"></loading-skeleton>

  <empty-state
    wx:if="{{!loading && list.length === 0}}"
    text="还没有检查记录，点击记录第一次检查结果"
    btnText="新增检查记录"
    bind:action="goAdd">
  </empty-state>

  <view wx:if="{{!loading && list.length > 0}}">
    <view class="card record-item" wx:for="{{list}}" wx:key="_id" bindtap="goDetail" data-id="{{item._id}}">
      <view class="record-header">
        <text class="record-type">{{item.checkType === 'blood_routine' ? '血常规' : '生化'}}</text>
        <text class="record-date">{{item.checkDate}}</text>
      </view>
      <view class="record-values">
        <view class="record-value-tag" wx:for="{{item.values}}" wx:for-item="val" wx:key="indicatorId">
          <text class="tag-name">{{val.indicatorId}}</text>
          <text class="tag-value">{{val.value}}</text>
        </view>
      </view>
      <text class="record-hospital text-muted" wx:if="{{item.hospitalName}}">{{item.hospitalName}}</text>
    </view>
  </view>

  <view class="fab" bindtap="goAdd">+</view>
</view>
```

`records.wxss`:

```css
/* @author claudecode */
/* @generated */

.record-item {
  position: relative;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.record-type {
  font-size: 30rpx;
  font-weight: 600;
  color: #4A90D9;
}

.record-date {
  font-size: 26rpx;
  color: #999999;
}

.record-values {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.record-value-tag {
  background-color: #F0F4FA;
  border-radius: 8rpx;
  padding: 8rpx 16rpx;
  display: flex;
  gap: 8rpx;
}

.tag-name {
  font-size: 24rpx;
  color: #666666;
}

.tag-value {
  font-size: 24rpx;
  font-weight: 600;
  color: #333333;
}

.record-hospital {
  font-size: 24rpx;
}

.fab {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 96rpx;
  height: 96rpx;
  background-color: #4A90D9;
  color: #ffffff;
  font-size: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(74, 144, 217, 0.3);
}
```

`records.js`:

```javascript
// @author claudecode
// @generated

Page({
  data: {
    list: [],
    loading: true,
    hasMore: true,
    skip: 0
  },

  onShow() {
    this.setData({ list: [], skip: 0, hasMore: true })
    this.loadData()
  },

  async loadData() {
    if (!this.data.hasMore) return
    this.setData({ loading: this.data.list.length === 0 })

    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'list', skip: this.data.skip }
      })
      const data = res.result.data
      this.setData({
        list: [...this.data.list, ...data],
        skip: this.data.skip + data.length,
        hasMore: data.length === 20,
        loading: false
      })
    } catch (e) {
      console.error('加载检查记录失败:', e)
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  onReachBottom() {
    this.loadData()
  },

  goAdd() {
    wx.navigateTo({ url: '/packageA/pages/record-add/record-add' })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/packageA/pages/record-detail/record-detail?id=${id}` })
  }
})
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/pages/records/
git commit -m "feat: 检查记录列表页 - 无限滚动、空状态、骨架屏、FAB新增按钮"
```

---

### Task 11: indicator-picker + value-input 组件

**Files:**
- Create: `miniprogram/components/indicator-picker/` (4 files)
- Create: `miniprogram/components/value-input/` (4 files)

- [ ] **Step 1: 创建 indicator-picker 组件**

该组件按分类展示指标列表，支持勾选。接收 `category` 属性，从云端加载对应分类的指标，用户勾选后通过事件返回选中列表。

`indicator-picker.json`:

```json
{
  "component": true,
  "usingComponents": {}
}
```

`indicator-picker.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="picker">
  <view class="picker-item" wx:for="{{indicators}}" wx:key="_id"
    bindtap="toggle" data-id="{{item._id}}"
    class="picker-item {{selectedIds[item._id] ? 'picker-item--selected' : ''}}">
    <view class="picker-checkbox">
      <view class="picker-checkbox-inner" wx:if="{{selectedIds[item._id]}}">✓</view>
    </view>
    <view class="picker-info">
      <text class="picker-name">{{item.name}}</text>
      <text class="picker-detail">{{item.shortName}} · {{item.unit}} · 参考值: {{item.referenceRange.low}}-{{item.referenceRange.high}}</text>
    </view>
  </view>
  <view class="picker-empty" wx:if="{{indicators.length === 0 && !loading}}">
    <text class="text-muted">暂无指标数据</text>
  </view>
</view>
```

`indicator-picker.wxss`:

```css
/* @author claudecode */
/* @generated */

.picker-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.picker-item--selected {
  background-color: #F0F8FF;
  margin: 0 -24rpx;
  padding: 20rpx 24rpx;
  border-radius: 8rpx;
}

.picker-checkbox {
  width: 44rpx;
  height: 44rpx;
  border: 2rpx solid #CCCCCC;
  border-radius: 8rpx;
  margin-right: 20rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.picker-item--selected .picker-checkbox {
  background-color: #4A90D9;
  border-color: #4A90D9;
  color: #ffffff;
}

.picker-checkbox-inner {
  font-size: 28rpx;
  color: #ffffff;
}

.picker-info {
  flex: 1;
}

.picker-name {
  font-size: 30rpx;
  color: #333333;
  display: block;
}

.picker-detail {
  font-size: 24rpx;
  color: #999999;
  margin-top: 4rpx;
  display: block;
}

.picker-empty {
  padding: 40rpx;
  text-align: center;
}
```

`indicator-picker.js`:

```javascript
// @author claudecode
// @generated

Component({
  properties: {
    category: { type: String, value: '' },
    selected: { type: Array, value: [] }
  },

  data: {
    indicators: [],
    selectedIds: {},
    loading: true
  },

  observers: {
    'category': function(category) {
      if (category) this.loadIndicators(category)
    },
    'selected': function(selected) {
      const selectedIds = {}
      selected.forEach(id => { selectedIds[id] = true })
      this.setData({ selectedIds })
    }
  },

  methods: {
    async loadIndicators(category) {
      this.setData({ loading: true })
      try {
        const res = await wx.cloud.callFunction({
          name: 'indicators',
          data: { category }
        })
        this.setData({ indicators: res.result.data, loading: false })
      } catch (e) {
        console.error('加载指标失败:', e)
        this.setData({ loading: false })
      }
    },

    toggle(e) {
      const id = e.currentTarget.dataset.id
      const selectedIds = { ...this.data.selectedIds }
      if (selectedIds[id]) {
        delete selectedIds[id]
      } else {
        selectedIds[id] = true
      }
      this.setData({ selectedIds })

      const selectedList = this.data.indicators.filter(i => selectedIds[i._id])
      this.triggerEvent('change', { selected: selectedList })
    }
  }
})
```

- [ ] **Step 2: 创建 value-input 组件**

`value-input.json`:

```json
{
  "component": true,
  "usingComponents": {}
}
```

`value-input.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="value-input">
  <view class="value-input__header">
    <text class="value-input__name">{{indicator.name}} ({{indicator.shortName}})</text>
    <text class="value-input__ref text-muted">参考: {{indicator.referenceRange.low}}-{{indicator.referenceRange.high}} {{indicator.unit}}</text>
  </view>
  <view class="value-input__row">
    <input
      class="form-input value-input__field {{error ? 'form-input-error' : ''}} {{outOfRange ? 'value-input__field--warn' : ''}}"
      type="digit"
      value="{{value}}"
      placeholder="请输入数值"
      bindinput="onInput"
      bindblur="onBlur"
    />
    <text class="value-input__unit">{{indicator.unit}}</text>
  </view>
  <text class="form-error-text" wx:if="{{error}}">{{error}}</text>
  <text class="text-warning value-input__warn-text" wx:if="{{outOfRange && !error}}">{{warnText}}</text>
</view>
```

`value-input.wxss`:

```css
/* @author claudecode */
/* @generated */

.value-input {
  margin-bottom: 24rpx;
  padding: 20rpx;
  background-color: #FAFAFA;
  border-radius: 12rpx;
}

.value-input__header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 12rpx;
}

.value-input__name {
  font-size: 28rpx;
  font-weight: 600;
  color: #333333;
}

.value-input__ref {
  font-size: 22rpx;
}

.value-input__row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.value-input__field {
  flex: 1;
}

.value-input__field--warn {
  border-color: #F39C12;
}

.value-input__unit {
  font-size: 26rpx;
  color: #666666;
  white-space: nowrap;
}

.value-input__warn-text {
  font-size: 24rpx;
  margin-top: 4rpx;
}
```

`value-input.js`:

```javascript
// @author claudecode
// @generated

const { validateIndicatorValue } = require('../../utils/validators')

Component({
  properties: {
    indicator: { type: Object, value: {} },
    value: { type: String, value: '' }
  },

  data: {
    error: '',
    outOfRange: false,
    warnText: ''
  },

  methods: {
    onInput(e) {
      const value = e.detail.value
      this.triggerEvent('input', {
        indicatorId: this.properties.indicator._id,
        value
      })
    },

    onBlur(e) {
      const value = e.detail.value
      const validation = validateIndicatorValue(value)

      if (!validation.valid) {
        this.setData({ error: validation.message, outOfRange: false })
        return
      }

      this.setData({ error: '' })

      const num = Number(value)
      const ref = this.properties.indicator.referenceRange
      if (num < ref.low) {
        this.setData({ outOfRange: true, warnText: `偏低（参考下限 ${ref.low}）` })
      } else if (num > ref.high) {
        this.setData({ outOfRange: true, warnText: `偏高（参考上限 ${ref.high}）` })
      } else {
        this.setData({ outOfRange: false, warnText: '' })
      }
    }
  }
})
```

- [ ] **Step 3: 提交**

```bash
git add miniprogram/components/indicator-picker/ miniprogram/components/value-input/
git commit -m "feat: indicator-picker 指标选择器 + value-input 带参考范围的数值输入组件"
```

---

### Task 12: 新增/编辑检查记录页

**Files:**
- Modify: `miniprogram/packageA/pages/record-add/` (4 files)

- [ ] **Step 1: 实现 record-add 页面**

`record-add.json`:

```json
{
  "usingComponents": {
    "indicator-picker": "/components/indicator-picker/indicator-picker",
    "value-input": "/components/value-input/value-input"
  },
  "navigationBarTitleText": "检查记录"
}
```

`record-add.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <!-- 步骤1：选择检查类型和日期 -->
  <view class="card" wx:if="{{step === 1}}">
    <view class="card-title">基本信息</view>

    <view class="form-group">
      <text class="form-label">检查类型</text>
      <picker mode="selector" range="{{checkTypes}}" range-key="label" value="{{checkTypeIndex}}" bindchange="onCheckTypeChange">
        <view class="form-input picker-value">{{checkTypes[checkTypeIndex].label}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">检查日期</text>
      <picker mode="date" value="{{checkDate}}" bindchange="onDateChange" start="{{minDate}}" end="{{today}}">
        <view class="form-input picker-value">{{checkDate || '请选择'}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">医院名称（选填）</text>
      <input class="form-input" value="{{hospitalName}}" bindinput="onHospitalInput" placeholder="请输入医院名称" maxlength="50" />
    </view>

    <button class="btn-primary" bindtap="nextStep" disabled="{{!checkDate}}">
      下一步：选择检查指标
    </button>
  </view>

  <!-- 步骤2：选择指标 -->
  <view class="card" wx:if="{{step === 2}}">
    <view class="card-title">选择本次检查的指标</view>
    <indicator-picker category="{{selectedCheckType}}" selected="{{selectedIndicatorIds}}" bind:change="onIndicatorChange"></indicator-picker>

    <view class="step-buttons">
      <button class="btn-secondary" bindtap="prevStep">上一步</button>
      <button class="btn-primary" bindtap="nextStep" disabled="{{selectedIndicators.length === 0}}">
        下一步：填写数值 ({{selectedIndicators.length}}项)
      </button>
    </view>
  </view>

  <!-- 步骤3：填写数值 -->
  <view class="card" wx:if="{{step === 3}}">
    <view class="card-title">填写检查数值</view>

    <value-input
      wx:for="{{selectedIndicators}}"
      wx:key="_id"
      indicator="{{item}}"
      value="{{values[item._id] || ''}}"
      bind:input="onValueInput">
    </value-input>

    <view class="form-group">
      <text class="form-label">备注（选填）</text>
      <textarea class="form-input form-textarea" value="{{note}}" bindinput="onNoteInput" placeholder="如：化疗第二周期后复查" maxlength="200"></textarea>
    </view>

    <view class="step-buttons">
      <button class="btn-secondary" bindtap="prevStep">上一步</button>
      <button class="btn-primary" bindtap="submit" disabled="{{submitting}}">
        {{submitting ? '保存中...' : (isEdit ? '更新' : '保存')}}
      </button>
    </view>
  </view>
</view>
```

`record-add.wxss`:

```css
/* @author claudecode */
/* @generated */

.picker-value {
  display: flex;
  align-items: center;
  height: 80rpx;
  line-height: 80rpx;
}

.step-buttons {
  display: flex;
  gap: 20rpx;
  margin-top: 32rpx;
}

.step-buttons button {
  flex: 1;
}

.btn-secondary {
  background-color: #F0F0F0;
  color: #666666;
  border-radius: 12rpx;
  font-size: 30rpx;
  padding: 20rpx 0;
  text-align: center;
  border: none;
}

.form-textarea {
  height: 160rpx;
  padding: 20rpx;
}
```

`record-add.js`:

```javascript
// @author claudecode
// @generated

const { CHECK_TYPES } = require('../../../utils/constants')
const { formatDate, getMinDate } = require('../../../utils/date')
const { validateIndicatorValue, validateCheckDate } = require('../../../utils/validators')

Page({
  data: {
    step: 1,
    isEdit: false,
    editId: '',
    checkTypes: CHECK_TYPES,
    checkTypeIndex: 0,
    selectedCheckType: CHECK_TYPES[0].value,
    checkDate: formatDate(new Date()),
    hospitalName: '',
    today: formatDate(new Date()),
    minDate: getMinDate(),
    selectedIndicators: [],
    selectedIndicatorIds: [],
    values: {},
    note: '',
    submitting: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadRecord(options.id)
    } else {
      // 新增模式：加载用户的常用指标组合
      this.loadFavoriteIndicators()
    }
  },

  loadFavoriteIndicators() {
    const app = getApp()
    const userInfo = app.globalData.userInfo
    if (userInfo && userInfo.favoriteIndicators) {
      const favorites = userInfo.favoriteIndicators[this.data.selectedCheckType] || []
      if (favorites.length > 0) {
        this.setData({ selectedIndicatorIds: favorites })
      }
    }
  },

  async loadRecord(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'get', id }
      })
      const record = res.result.data
      const typeIndex = CHECK_TYPES.findIndex(t => t.value === record.checkType)
      const values = {}
      const selectedIndicatorIds = []
      record.values.forEach(v => {
        values[v.indicatorId] = String(v.value)
        selectedIndicatorIds.push(v.indicatorId)
      })

      this.setData({
        checkTypeIndex: typeIndex >= 0 ? typeIndex : 0,
        selectedCheckType: record.checkType,
        checkDate: record.checkDate,
        hospitalName: record.hospitalName,
        selectedIndicatorIds,
        values,
        note: record.note
      })
    } catch (e) {
      console.error('加载记录失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  onCheckTypeChange(e) {
    const index = Number(e.detail.value)
    this.setData({
      checkTypeIndex: index,
      selectedCheckType: CHECK_TYPES[index].value,
      selectedIndicators: [],
      selectedIndicatorIds: [],
      values: {}
    })
  },

  onDateChange(e) {
    this.setData({ checkDate: e.detail.value })
  },

  onHospitalInput(e) {
    this.setData({ hospitalName: e.detail.value })
  },

  onIndicatorChange(e) {
    const selected = e.detail.selected
    this.setData({
      selectedIndicators: selected,
      selectedIndicatorIds: selected.map(i => i._id)
    })
  },

  onValueInput(e) {
    const { indicatorId, value } = e.detail
    this.setData({ [`values.${indicatorId}`]: value })
  },

  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  nextStep() {
    if (this.data.step === 1) {
      const dateValid = validateCheckDate(this.data.checkDate)
      if (!dateValid.valid) {
        wx.showToast({ title: dateValid.message, icon: 'none' })
        return
      }
    }
    this.setData({ step: this.data.step + 1 })
  },

  prevStep() {
    this.setData({ step: this.data.step - 1 })
  },

  async submit() {
    // 验证所有数值
    const { selectedIndicators, values } = this.data
    for (const indicator of selectedIndicators) {
      const val = values[indicator._id]
      const result = validateIndicatorValue(val)
      if (!result.valid) {
        wx.showToast({ title: `${indicator.name}: ${result.message}`, icon: 'none' })
        return
      }
    }

    this.setData({ submitting: true })

    const recordValues = selectedIndicators.map(i => ({
      indicatorId: i._id,
      value: Number(values[i._id])
    }))

    const data = {
      checkDate: this.data.checkDate,
      checkType: this.data.selectedCheckType,
      hospitalName: this.data.hospitalName,
      values: recordValues,
      note: this.data.note
    }

    try {
      if (this.data.isEdit) {
        await wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'update', id: this.data.editId, data }
        })
      } else {
        await wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'add', data }
        })
      }
      // 保存常用指标组合到用户档案
      const app = getApp()
      if (app.globalData.userInfo && app.globalData.userInfo._id) {
        const favoriteKey = `favoriteIndicators.${this.data.selectedCheckType}`
        const selectedIds = this.data.selectedIndicatorIds
        try {
          const { update: dbUpdate } = require('../../../utils/db')
          await dbUpdate('users', app.globalData.userInfo._id, {
            [favoriteKey]: selectedIds
          })
          app.globalData.userInfo.favoriteIndicators = {
            ...app.globalData.userInfo.favoriteIndicators,
            [this.data.selectedCheckType]: selectedIds
          }
        } catch (e) {
          console.error('保存常用指标失败:', e)
        }
      }

      wx.showToast({ title: this.data.isEdit ? '更新成功' : '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  }
})
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/packageA/pages/record-add/
git commit -m "feat: 新增/编辑检查记录页 - 三步录入（类型→指标选择→数值填写），支持编辑模式"
```

---

### Task 13: 检查记录详情页

**Files:**
- Modify: `miniprogram/packageA/pages/record-detail/` (4 files)

- [ ] **Step 1: 实现 record-detail 页面**

`record-detail.json`:

```json
{
  "usingComponents": {},
  "navigationBarTitleText": "检查详情"
}
```

`record-detail.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container" wx:if="{{record}}">
  <view class="card">
    <view class="detail-header">
      <text class="detail-type">{{record.checkType === 'blood_routine' ? '血常规' : '生化'}}</text>
      <text class="detail-date">{{record.checkDate}}</text>
    </view>
    <text class="detail-hospital text-muted" wx:if="{{record.hospitalName}}">{{record.hospitalName}}</text>
  </view>

  <view class="card">
    <view class="card-title">检查结果</view>
    <view class="result-item" wx:for="{{enrichedValues}}" wx:key="indicatorId" bindtap="goTrend" data-indicator="{{item.indicatorJson}}">
      <view class="result-left">
        <text class="result-name">{{item.name}} ({{item.indicatorId}})</text>
        <text class="result-ref text-muted">参考: {{item.refLow}}-{{item.refHigh}} {{item.unit}}</text>
      </view>
      <view class="result-right">
        <text class="result-value {{item.status}}">{{item.value}}</text>
        <text class="result-arrow {{item.status}}" wx:if="{{item.arrow}}">{{item.arrow}}</text>
        <text class="result-trend-icon">📈</text>
      </view>
    </view>
  </view>

  <view class="card" wx:if="{{record.note}}">
    <view class="card-title">备注</view>
    <text>{{record.note}}</text>
  </view>

  <view class="action-buttons">
    <button class="btn-primary" bindtap="goEdit">编辑</button>
    <button class="btn-danger" bindtap="confirmDelete">删除</button>
  </view>
</view>
```

`record-detail.wxss`:

```css
/* @author claudecode */
/* @generated */

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-type {
  font-size: 34rpx;
  font-weight: 600;
  color: #4A90D9;
}

.detail-date {
  font-size: 28rpx;
  color: #666666;
}

.detail-hospital {
  font-size: 26rpx;
  margin-top: 8rpx;
  display: block;
}

.result-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.result-item:last-child {
  border-bottom: none;
}

.result-name {
  font-size: 28rpx;
  color: #333333;
  display: block;
}

.result-ref {
  font-size: 22rpx;
  display: block;
  margin-top: 4rpx;
}

.result-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.result-value {
  font-size: 32rpx;
  font-weight: 600;
}

.result-value.text-danger {
  color: #E74C3C;
}

.result-value.text-warning {
  color: #F39C12;
}

.result-value.text-success {
  color: #27AE60;
}

.result-arrow {
  font-size: 24rpx;
}

.action-buttons {
  display: flex;
  gap: 20rpx;
  padding: 24rpx;
}

.action-buttons button {
  flex: 1;
}
```

`record-detail.js`:

```javascript
// @author claudecode
// @generated

Page({
  data: {
    record: null,
    enrichedValues: [],
    indicators: {}
  },

  onLoad(options) {
    if (options.id) {
      this.loadRecord(options.id)
    }
  },

  async loadRecord(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const [recordRes, indicatorsRes] = await Promise.all([
        wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'get', id }
        }),
        wx.cloud.callFunction({
          name: 'indicators',
          data: {}
        })
      ])

      const record = recordRes.result.data
      const indicatorMap = {}
      indicatorsRes.result.data.forEach(i => { indicatorMap[i._id] = i })

      const enrichedValues = record.values.map(v => {
        const ind = indicatorMap[v.indicatorId] || {}
        const ref = ind.referenceRange || {}
        let status = 'text-success'
        let arrow = ''
        if (v.value < ref.low) {
          status = 'text-warning'
          arrow = '↓'
        } else if (v.value > ref.high) {
          status = 'text-danger'
          arrow = '↑'
        }
        return {
          indicatorId: v.indicatorId,
          name: ind.name || v.indicatorId,
          indicatorJson: encodeURIComponent(JSON.stringify(ind)),
          value: v.value,
          unit: ind.unit || '',
          refLow: ref.low || '-',
          refHigh: ref.high || '-',
          status,
          arrow
        }
      })

      this.setData({ record, enrichedValues })
    } catch (e) {
      console.error('加载详情失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  goEdit() {
    wx.navigateTo({
      url: `/packageA/pages/record-add/record-add?id=${this.data.record._id}`
    })
  },

  confirmDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除这条检查记录吗？',
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) this.deleteRecord()
      }
    })
  },

  goTrend(e) {
    const indicator = e.currentTarget.dataset.indicator
    wx.navigateTo({ url: `/packageA/pages/trend/trend?indicator=${indicator}` })
  },

  async deleteRecord() {
    wx.showLoading({ title: '删除中...' })
    try {
      await wx.cloud.callFunction({
        name: 'checkRecords',
        data: { action: 'delete', id: this.data.record._id }
      })
      wx.showToast({ title: '已删除', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('删除失败:', e)
      wx.showToast({ title: '删除失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  }
})
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/packageA/pages/record-detail/
git commit -m "feat: 检查记录详情页 - 指标数值展示（含参考范围对比和异常标记）、编辑和删除操作"
```

---

### Task 14: 指标趋势图表页

**Files:**
- Modify: `miniprogram/packageA/pages/trend/` (4 files)
- Create: `miniprogram/components/trend-chart/` (4 files)

说明：需要先在小程序中引入 echarts-for-weixin 组件（通过 npm 安装或手动引入 `ec-canvas` 组件）。具体安装步骤参考 echarts-for-weixin 官方文档：将 `ec-canvas` 目录复制到 `miniprogram/components/ec-canvas/`。

- [ ] **Step 1: 引入 ec-canvas 组件**

从 echarts-for-weixin 仓库获取 `ec-canvas` 组件，放入 `miniprogram/components/ec-canvas/` 目录。此为第三方组件，不在此计划中编写代码，按官方文档操作。

- [ ] **Step 2: 创建 trend-chart 组件**

`trend-chart.json`:

```json
{
  "component": true,
  "usingComponents": {
    "ec-canvas": "/components/ec-canvas/ec-canvas"
  }
}
```

`trend-chart.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="trend-chart-wrap">
  <ec-canvas id="trendChart" canvas-id="trendChart" ec="{{ ec }}"></ec-canvas>
</view>
```

`trend-chart.wxss`:

```css
/* @author claudecode */
/* @generated */

.trend-chart-wrap {
  width: 100%;
  height: 500rpx;
}
```

`trend-chart.js`:

```javascript
// @author claudecode
// @generated

import * as echarts from '/components/ec-canvas/echarts'

Component({
  properties: {
    trendData: { type: Array, value: [] },
    indicator: { type: Object, value: {} }
  },

  data: {
    ec: { lazyLoad: true }
  },

  observers: {
    'trendData, indicator': function() {
      if (this.data.trendData.length >= 2) {
        this.initChart()
      }
    }
  },

  methods: {
    initChart() {
      const ecComponent = this.selectComponent('#trendChart')
      if (!ecComponent) return

      ecComponent.init((canvas, width, height, dpr) => {
        const chart = echarts.init(canvas, null, { width, height, devicePixelRatio: dpr })
        this.setChartOption(chart)
        return chart
      })
    },

    setChartOption(chart) {
      const { trendData, indicator } = this.data
      const ref = indicator.referenceRange || {}
      const dates = trendData.map(d => d.date)
      const values = trendData.map(d => d.value)

      const option = {
        grid: { left: 60, right: 20, top: 30, bottom: 40 },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: { fontSize: 10, rotate: 30 }
        },
        yAxis: {
          type: 'value',
          name: indicator.unit,
          axisLabel: { fontSize: 10 }
        },
        series: [
          {
            type: 'line',
            data: values,
            smooth: true,
            symbol: 'circle',
            symbolSize: 8,
            itemStyle: {
              color: (params) => {
                const v = params.value
                if (v < ref.low || v > ref.high) return '#E74C3C'
                return '#4A90D9'
              }
            },
            lineStyle: { color: '#4A90D9', width: 2 },
            markArea: {
              silent: true,
              data: ref.low !== undefined ? [[
                { yAxis: ref.low, itemStyle: { color: 'rgba(39, 174, 96, 0.1)' } },
                { yAxis: ref.high }
              ]] : []
            }
          }
        ],
        tooltip: {
          trigger: 'axis',
          formatter: '{b}\n{c} ' + (indicator.unit || '')
        }
      }

      chart.setOption(option)
    }
  }
})
```

- [ ] **Step 3: 实现 trend 页面**

`trend.json`:

```json
{
  "usingComponents": {
    "trend-chart": "/components/trend-chart/trend-chart"
  },
  "navigationBarTitleText": "指标趋势"
}
```

`trend.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <view class="card">
    <view class="card-title">{{indicator.name}} ({{indicator.shortName}})</view>
    <text class="text-muted">参考范围: {{indicator.referenceRange.low}}-{{indicator.referenceRange.high}} {{indicator.unit}}</text>
  </view>

  <view class="card range-selector">
    <view class="range-btn {{range === '1m' ? 'range-btn--active' : ''}}" bindtap="setRange" data-range="1m">近1月</view>
    <view class="range-btn {{range === '3m' ? 'range-btn--active' : ''}}" bindtap="setRange" data-range="3m">近3月</view>
    <view class="range-btn {{range === '6m' ? 'range-btn--active' : ''}}" bindtap="setRange" data-range="6m">近6月</view>
    <view class="range-btn {{range === 'all' ? 'range-btn--active' : ''}}" bindtap="setRange" data-range="all">全部</view>
  </view>

  <view class="card" wx:if="{{trendData.length >= 2}}">
    <trend-chart trendData="{{trendData}}" indicator="{{indicator}}"></trend-chart>
  </view>

  <view class="card" wx:if="{{trendData.length < 2 && trendData.length > 0}}">
    <text class="text-muted">再录入一次即可查看趋势</text>
    <view class="single-value" wx:for="{{trendData}}" wx:key="date">
      <text>{{item.date}}</text>
      <text class="single-value-num">{{item.value}} {{indicator.unit}}</text>
    </view>
  </view>

  <view class="card" wx:if="{{trendData.length === 0 && !loading}}">
    <text class="text-muted">暂无该指标的检查数据</text>
  </view>
</view>
```

`trend.wxss`:

```css
/* @author claudecode */
/* @generated */

.range-selector {
  display: flex;
  gap: 16rpx;
}

.range-btn {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 26rpx;
  color: #666666;
  background-color: #F5F5F5;
  border-radius: 8rpx;
}

.range-btn--active {
  background-color: #4A90D9;
  color: #ffffff;
}

.single-value {
  display: flex;
  justify-content: space-between;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.single-value-num {
  font-weight: 600;
}
```

`trend.js`:

```javascript
// @author claudecode
// @generated

const { getDateRange } = require('../../../utils/date')

Page({
  data: {
    indicator: {},
    trendData: [],
    range: '3m',
    loading: true
  },

  onLoad(options) {
    if (options.indicator) {
      const indicator = JSON.parse(decodeURIComponent(options.indicator))
      this.setData({ indicator })
      this.loadTrend()
    }
  },

  setRange(e) {
    const range = e.currentTarget.dataset.range
    this.setData({ range })
    this.loadTrend()
  },

  async loadTrend() {
    this.setData({ loading: true })
    const { start, end } = getDateRange(this.data.range)

    try {
      const res = await wx.cloud.callFunction({
        name: 'checkRecords',
        data: {
          action: 'trend',
          indicatorId: this.data.indicator._id,
          startDate: start,
          endDate: end
        }
      })
      this.setData({ trendData: res.result.data, loading: false })
    } catch (e) {
      console.error('加载趋势数据失败:', e)
      this.setData({ loading: false })
    }
  }
})
```

- [ ] **Step 4: 提交**

```bash
git add miniprogram/components/trend-chart/ miniprogram/packageA/pages/trend/
git commit -m "feat: 指标趋势图表 - echarts折线图、参考范围色带、异常点标红、时间范围切换"
```

---

## Phase 5: 前端页面 - 用药管理模块

### Task 15: 用药列表页

**Files:**
- Modify: `miniprogram/pages/medication/` (4 files)

- [ ] **Step 1: 实现 medication 页面**

`medication.json`:

```json
{
  "usingComponents": {
    "empty-state": "/components/empty-state/empty-state",
    "loading-skeleton": "/components/loading-skeleton/loading-skeleton"
  },
  "navigationBarTitleText": "用药管理"
}
```

`medication.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <view class="tab-bar">
    <view class="tab {{tab === 'active' ? 'tab--active' : ''}}" bindtap="switchTab" data-tab="active">当前用药</view>
    <view class="tab {{tab === 'history' ? 'tab--active' : ''}}" bindtap="switchTab" data-tab="history">历史用药</view>
  </view>

  <loading-skeleton loading="{{loading}}"></loading-skeleton>

  <empty-state
    wx:if="{{!loading && list.length === 0}}"
    text="{{tab === 'active' ? '还没有用药记录，点击添加当前用药' : '没有历史用药记录'}}"
    btnText="{{tab === 'active' ? '添加用药' : ''}}"
    bind:action="goAdd">
  </empty-state>

  <view wx:if="{{!loading && list.length > 0}}">
    <view class="card med-item" wx:for="{{list}}" wx:key="_id" bindtap="goDetail" data-id="{{item._id}}">
      <view class="med-header">
        <text class="med-name">{{item.drugName}}</text>
        <text class="med-status {{item.isActive ? 'text-success' : 'text-muted'}}">{{item.isActive ? '使用中' : '已停药'}}</text>
      </view>
      <view class="med-info">
        <text>{{item.dosage}} · {{item.frequencyText}} · {{item.route === 'oral' ? '口服' : item.route === 'injection_iv' ? '静脉注射' : item.route === 'injection_sc' ? '皮下注射' : item.route === 'injection_im' ? '肌肉注射' : item.route === 'topical' ? '外用' : '其他'}}</text>
      </view>
      <view class="med-dates text-muted">
        <text>{{item.startDate}} 开始</text>
        <text wx:if="{{item.endDate}}"> · {{item.endDate}} 停药</text>
      </view>
    </view>
  </view>

  <view class="fab" bindtap="goAdd">+</view>
</view>
```

`medication.wxss`:

```css
/* @author claudecode */
/* @generated */

.tab-bar {
  display: flex;
  background-color: #ffffff;
  border-radius: 12rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 24rpx 0;
  font-size: 28rpx;
  color: #666666;
}

.tab--active {
  color: #4A90D9;
  font-weight: 600;
  border-bottom: 4rpx solid #4A90D9;
}

.med-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.med-name {
  font-size: 32rpx;
  font-weight: 600;
}

.med-status {
  font-size: 24rpx;
}

.med-info {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 8rpx;
}

.med-dates {
  font-size: 24rpx;
}

.fab {
  position: fixed;
  right: 40rpx;
  bottom: 120rpx;
  width: 96rpx;
  height: 96rpx;
  background-color: #4A90D9;
  color: #ffffff;
  font-size: 48rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4rpx 16rpx rgba(74, 144, 217, 0.3);
}
```

`medication.js`:

```javascript
// @author claudecode
// @generated

Page({
  data: {
    tab: 'active',
    list: [],
    loading: true,
    hasMore: true,
    skip: 0
  },

  onShow() {
    this.resetAndLoad()
  },

  resetAndLoad() {
    this.setData({ list: [], skip: 0, hasMore: true })
    this.loadData()
  },

  async loadData() {
    if (!this.data.hasMore) return
    this.setData({ loading: this.data.list.length === 0 })

    try {
      const isActive = this.data.tab === 'active'
      const res = await wx.cloud.callFunction({
        name: 'medications',
        data: { action: 'list', isActive, skip: this.data.skip }
      })
      const data = res.result.data
      this.setData({
        list: [...this.data.list, ...data],
        skip: this.data.skip + data.length,
        hasMore: data.length === 20,
        loading: false
      })
    } catch (e) {
      console.error('加载用药列表失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
      this.setData({ loading: false })
    }
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab === this.data.tab) return
    this.setData({ tab })
    this.resetAndLoad()
  },

  onReachBottom() {
    this.loadData()
  },

  goAdd() {
    wx.navigateTo({ url: '/packageA/pages/medication-add/medication-add' })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({ url: `/packageA/pages/medication-add/medication-add?id=${id}` })
  }
})
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/pages/medication/
git commit -m "feat: 用药列表页 - 当前/历史Tab切换、无限滚动、空状态"
```

---

### Task 16: 添加/编辑用药页 + 提醒设置页

**Files:**
- Modify: `miniprogram/packageA/pages/medication-add/` (4 files)
- Modify: `miniprogram/packageA/pages/reminder/` (4 files)

- [ ] **Step 1: 实现 medication-add 页面**

`medication-add.json`:

```json
{
  "usingComponents": {},
  "navigationBarTitleText": "用药"
}
```

`medication-add.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <view class="card">
    <view class="form-group">
      <text class="form-label">药品名称 *</text>
      <input class="form-input {{errors.drugName ? 'form-input-error' : ''}}" value="{{form.drugName}}" bindinput="onInput" data-field="drugName" placeholder="请输入药品名称" maxlength="50" />
      <text class="form-error-text" wx:if="{{errors.drugName}}">{{errors.drugName}}</text>
    </view>

    <view class="form-group">
      <text class="form-label">剂量 *</text>
      <input class="form-input" value="{{form.dosage}}" bindinput="onInput" data-field="dosage" placeholder="如：75mg/m²" maxlength="30" />
    </view>

    <view class="form-group">
      <text class="form-label">频率</text>
      <picker mode="selector" range="{{frequencyOptions}}" range-key="label" value="{{frequencyIndex}}" bindchange="onFrequencyChange">
        <view class="form-input picker-value">{{frequencyOptions[frequencyIndex].label}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">给药途径</text>
      <picker mode="selector" range="{{routeOptions}}" range-key="label" value="{{routeIndex}}" bindchange="onRouteChange">
        <view class="form-input picker-value">{{routeOptions[routeIndex].label}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">开始日期 *</text>
      <picker mode="date" value="{{form.startDate}}" bindchange="onDateChange" data-field="startDate">
        <view class="form-input picker-value">{{form.startDate || '请选择'}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">停药日期（选填）</text>
      <picker mode="date" value="{{form.endDate}}" bindchange="onDateChange" data-field="endDate">
        <view class="form-input picker-value">{{form.endDate || '未停药'}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">备注（选填）</text>
      <textarea class="form-input form-textarea" value="{{form.note}}" bindinput="onInput" data-field="note" placeholder="补充说明" maxlength="200"></textarea>
    </view>

    <view class="form-group" wx:if="{{isEdit}}">
      <label class="checkbox-row">
        <switch checked="{{form.isActive}}" bindchange="onActiveChange" color="#4A90D9" />
        <text>当前正在使用</text>
      </label>
    </view>
  </view>

  <view class="card" wx:if="{{isEdit}}">
    <view class="card-title">用药提醒</view>
    <view class="reminder-list">
      <view class="reminder-item" wx:for="{{reminders}}" wx:key="_id">
        <text>{{item.time}} · {{item.repeatDays.length === 7 ? '每天' : '部分日期'}}</text>
        <switch checked="{{item.enabled}}" bindchange="toggleReminder" data-id="{{item._id}}" data-index="{{index}}" color="#4A90D9" />
      </view>
    </view>
    <button class="btn-secondary" bindtap="goReminder" style="margin-top: 16rpx;">添加提醒</button>
  </view>

  <view class="action-buttons">
    <button class="btn-primary" bindtap="submit" disabled="{{submitting}}">
      {{submitting ? '保存中...' : (isEdit ? '更新' : '保存')}}
    </button>
    <button class="btn-danger" wx:if="{{isEdit}}" bindtap="confirmDelete">删除用药</button>
  </view>
</view>
```

`medication-add.wxss`:

```css
/* @author claudecode */
/* @generated */

.picker-value {
  display: flex;
  align-items: center;
  height: 80rpx;
  line-height: 80rpx;
}

.form-textarea {
  height: 160rpx;
  padding: 20rpx;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.reminder-list {
  margin-bottom: 16rpx;
}

.reminder-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.btn-secondary {
  background-color: #F0F0F0;
  color: #666666;
  border-radius: 12rpx;
  font-size: 30rpx;
  padding: 20rpx 0;
  text-align: center;
  border: none;
}

.action-buttons {
  padding: 0 0 40rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
```

`medication-add.js`:

```javascript
// @author claudecode
// @generated

const { FREQUENCY_TYPES, ROUTE_TYPES } = require('../../../utils/constants')
const { formatDate } = require('../../../utils/date')
const { validateRequired, validateMaxLength } = require('../../../utils/validators')

Page({
  data: {
    isEdit: false,
    editId: '',
    form: {
      drugName: '',
      dosage: '',
      startDate: formatDate(new Date()),
      endDate: '',
      note: '',
      isActive: true
    },
    frequencyOptions: FREQUENCY_TYPES,
    frequencyIndex: 0,
    routeOptions: ROUTE_TYPES,
    routeIndex: 0,
    reminders: [],
    errors: {},
    submitting: false
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ isEdit: true, editId: options.id })
      this.loadMedication(options.id)
    }
  },

  onShow() {
    if (this.data.isEdit && this.data.editId) {
      this.loadReminders()
    }
  },

  async loadMedication(id) {
    wx.showLoading({ title: '加载中...' })
    try {
      const res = await wx.cloud.callFunction({
        name: 'medications',
        data: { action: 'get', id }
      })
      const med = res.result.data
      const freqIndex = FREQUENCY_TYPES.findIndex(f =>
        f.value === med.frequency.type && f.times === med.frequency.times
      )
      const routeIndex = ROUTE_TYPES.findIndex(r => r.value === med.route)

      this.setData({
        form: {
          drugName: med.drugName,
          dosage: med.dosage,
          startDate: med.startDate,
          endDate: med.endDate,
          note: med.note,
          isActive: med.isActive
        },
        frequencyIndex: freqIndex >= 0 ? freqIndex : 0,
        routeIndex: routeIndex >= 0 ? routeIndex : 0
      })
    } catch (e) {
      console.error('加载用药失败:', e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  async loadReminders() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'reminders',
        data: { action: 'list', medicationId: this.data.editId }
      })
      this.setData({ reminders: res.result.data })
    } catch (e) {
      console.error('加载提醒失败:', e)
    }
  },

  onInput(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({ [`form.${field}`]: e.detail.value })
  },

  onFrequencyChange(e) {
    this.setData({ frequencyIndex: Number(e.detail.value) })
  },

  onRouteChange(e) {
    this.setData({ routeIndex: Number(e.detail.value) })
  },

  onActiveChange(e) {
    this.setData({ 'form.isActive': e.detail.value })
  },

  async toggleReminder(e) {
    const id = e.currentTarget.dataset.id
    const index = e.currentTarget.dataset.index
    const enabled = e.detail.value
    try {
      await wx.cloud.callFunction({
        name: 'reminders',
        data: {
          action: 'update',
          id,
          data: { ...this.data.reminders[index], enabled }
        }
      })
      this.setData({ [`reminders[${index}].enabled`]: enabled })
    } catch (e) {
      console.error('更新提醒失败:', e)
    }
  },

  goReminder() {
    wx.navigateTo({
      url: `/packageA/pages/reminder/reminder?medicationId=${this.data.editId}&drugName=${encodeURIComponent(this.data.form.drugName)}`
    })
  },

  validate() {
    const { form } = this.data
    const errors = {}
    const nameCheck = validateRequired(form.drugName, '药品名称')
    if (!nameCheck.valid) errors.drugName = nameCheck.message
    const lenCheck = validateMaxLength(form.drugName, 50, '药品名称')
    if (!lenCheck.valid) errors.drugName = lenCheck.message
    const dosageCheck = validateRequired(form.dosage, '剂量')
    if (!dosageCheck.valid) errors.dosage = dosageCheck.message
    const dateCheck = validateRequired(form.startDate, '开始日期')
    if (!dateCheck.valid) errors.startDate = dateCheck.message
    this.setData({ errors })
    return Object.keys(errors).length === 0
  },

  async submit() {
    if (!this.validate()) return
    this.setData({ submitting: true })

    const freq = FREQUENCY_TYPES[this.data.frequencyIndex]
    const route = ROUTE_TYPES[this.data.routeIndex]

    const data = {
      drugName: this.data.form.drugName,
      dosage: this.data.form.dosage,
      frequency: { type: freq.value, times: freq.times },
      frequencyText: freq.label,
      route: route.value,
      startDate: this.data.form.startDate,
      endDate: this.data.form.endDate,
      isActive: this.data.form.isActive,
      note: this.data.form.note
    }

    try {
      if (this.data.isEdit) {
        await wx.cloud.callFunction({
          name: 'medications',
          data: { action: 'update', id: this.data.editId, data }
        })
      } else {
        await wx.cloud.callFunction({
          name: 'medications',
          data: { action: 'add', data }
        })
      }
      wx.showToast({ title: this.data.isEdit ? '更新成功' : '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('保存失败:', e)
      wx.showToast({ title: '保存失败，请重试', icon: 'none' })
    } finally {
      this.setData({ submitting: false })
    }
  },

  confirmDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后关联的提醒也会一并删除，确定吗？',
      confirmColor: '#E74C3C',
      success: (res) => {
        if (res.confirm) this.deleteMedication()
      }
    })
  },

  async deleteMedication() {
    try {
      await wx.cloud.callFunction({
        name: 'medications',
        data: { action: 'delete', id: this.data.editId }
      })
      wx.showToast({ title: '已删除', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('删除失败:', e)
      wx.showToast({ title: '删除失败', icon: 'none' })
    }
  }
})
```

- [ ] **Step 2: 实现 reminder 页面**

`reminder.json`:

```json
{
  "usingComponents": {},
  "navigationBarTitleText": "提醒设置"
}
```

`reminder.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <view class="card">
    <view class="card-title">{{drugName}} - 用药提醒</view>

    <view class="form-group">
      <text class="form-label">提醒时间</text>
      <picker mode="time" value="{{time}}" bindchange="onTimeChange">
        <view class="form-input picker-value">{{time}}</view>
      </picker>
    </view>

    <view class="form-group">
      <text class="form-label">重复</text>
      <view class="weekday-grid">
        <view class="weekday-btn {{selectedDays[item.value] ? 'weekday-btn--active' : ''}}"
          wx:for="{{weekdays}}" wx:key="value"
          bindtap="toggleDay" data-day="{{item.value}}">
          {{item.label}}
        </view>
      </view>
    </view>

    <button class="btn-primary" bindtap="save" disabled="{{saving}}">
      {{saving ? '保存中...' : '保存提醒'}}
    </button>
  </view>
</view>
```

`reminder.wxss`:

```css
/* @author claudecode */
/* @generated */

.picker-value {
  display: flex;
  align-items: center;
  height: 80rpx;
  line-height: 80rpx;
}

.weekday-grid {
  display: flex;
  gap: 12rpx;
  flex-wrap: wrap;
}

.weekday-btn {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #F0F0F0;
  font-size: 26rpx;
  color: #666666;
}

.weekday-btn--active {
  background-color: #4A90D9;
  color: #ffffff;
}
```

`reminder.js`:

```javascript
// @author claudecode
// @generated

const { WEEKDAYS } = require('../../../utils/constants')

Page({
  data: {
    medicationId: '',
    drugName: '',
    time: '08:00',
    weekdays: WEEKDAYS,
    selectedDays: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true },
    saving: false
  },

  onLoad(options) {
    this.setData({
      medicationId: options.medicationId || '',
      drugName: decodeURIComponent(options.drugName || '')
    })
  },

  onTimeChange(e) {
    this.setData({ time: e.detail.value })
  },

  toggleDay(e) {
    const day = e.currentTarget.dataset.day
    const selectedDays = { ...this.data.selectedDays }
    if (selectedDays[day]) {
      delete selectedDays[day]
    } else {
      selectedDays[day] = true
    }
    this.setData({ selectedDays })
  },

  async save() {
    const repeatDays = Object.keys(this.data.selectedDays).map(Number).sort()
    if (repeatDays.length === 0) {
      wx.showToast({ title: '请至少选择一天', icon: 'none' })
      return
    }

    this.setData({ saving: true })
    try {
      await wx.cloud.callFunction({
        name: 'reminders',
        data: {
          action: 'add',
          data: {
            medicationId: this.data.medicationId,
            drugName: this.data.drugName,
            time: this.data.time,
            repeatDays
          }
        }
      })
      wx.showToast({ title: '提醒已设置', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1500)
    } catch (e) {
      console.error('设置提醒失败:', e)
      wx.showToast({ title: '设置失败，请重试', icon: 'none' })
    } finally {
      this.setData({ saving: false })
    }
  }
})
```

- [ ] **Step 3: 提交**

```bash
git add miniprogram/packageA/pages/medication-add/ miniprogram/packageA/pages/reminder/
git commit -m "feat: 添加/编辑用药页 + 提醒设置页（时间选择、星期重复规则）"
```

---

## Phase 6: 首页

### Task 17: 首页健康概览

**Files:**
- Modify: `miniprogram/pages/home/` (4 files)

- [ ] **Step 1: 实现 home 页面**

`home.json`:

```json
{
  "usingComponents": {
    "loading-skeleton": "/components/loading-skeleton/loading-skeleton"
  },
  "navigationBarTitleText": "医疗小助手"
}
```

`home.wxml`:

```html
<!-- @author claudecode -->
<!-- @generated -->
<view class="container">
  <loading-skeleton loading="{{loading}}"></loading-skeleton>

  <!-- 欢迎/无数据引导 -->
  <view class="card welcome-card" wx:if="{{!loading && !hasData}}">
    <view class="card-title">欢迎使用医疗小助手</view>
    <text class="text-muted">开始记录你的健康数据吧</text>
    <view class="welcome-actions">
      <button class="btn-primary" bindtap="goRecordAdd">记录检查结果</button>
      <button class="btn-secondary" bindtap="goMedAdd">添加用药</button>
    </view>
  </view>

  <!-- 关键指标摘要 -->
  <view class="card" wx:if="{{!loading && latestIndicators.length > 0}}">
    <view class="card-title">最近检查指标</view>
    <text class="text-muted summary-date">{{latestCheckDate}}</text>
    <view class="indicator-grid">
      <view class="indicator-card" wx:for="{{latestIndicators}}" wx:key="indicatorId"
        bindtap="goTrend" data-indicator="{{item.indicatorJson}}">
        <text class="indicator-name">{{item.shortName}}</text>
        <text class="indicator-value {{item.status}}">{{item.value}}</text>
        <text class="indicator-unit text-muted">{{item.unit}}</text>
        <text class="indicator-arrow {{item.status}}" wx:if="{{item.arrow}}">{{item.arrow}}</text>
      </view>
    </view>
  </view>

  <!-- 今日用药提醒 -->
  <view class="card" wx:if="{{!loading && todayReminders.length > 0}}">
    <view class="card-title">今日用药</view>
    <view class="reminder-row" wx:for="{{todayReminders}}" wx:key="_id">
      <text class="reminder-time">{{item.time}}</text>
      <text class="reminder-drug">{{item.drugName}}</text>
    </view>
  </view>

  <!-- 快捷入口 -->
  <view class="quick-actions" wx:if="{{!loading && hasData}}">
    <view class="quick-btn" bindtap="goRecordAdd">
      <text class="quick-icon">+</text>
      <text class="quick-label">新增检查</text>
    </view>
    <view class="quick-btn" bindtap="goMedAdd">
      <text class="quick-icon">💊</text>
      <text class="quick-label">添加用药</text>
    </view>
  </view>
</view>
```

`home.wxss`:

```css
/* @author claudecode */
/* @generated */

.welcome-card {
  text-align: center;
  padding: 60rpx 24rpx;
}

.welcome-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 32rpx;
}

.btn-secondary {
  background-color: #F0F0F0;
  color: #666666;
  border-radius: 12rpx;
  font-size: 30rpx;
  padding: 20rpx 0;
  text-align: center;
  border: none;
}

.summary-date {
  font-size: 24rpx;
  display: block;
  margin-bottom: 16rpx;
}

.indicator-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.indicator-card {
  background-color: #F8FAFC;
  border-radius: 12rpx;
  padding: 20rpx;
  min-width: 180rpx;
  flex: 1;
  text-align: center;
}

.indicator-name {
  font-size: 24rpx;
  color: #999999;
  display: block;
  margin-bottom: 8rpx;
}

.indicator-value {
  font-size: 40rpx;
  font-weight: 700;
  display: block;
}

.indicator-unit {
  font-size: 22rpx;
  display: block;
}

.indicator-arrow {
  font-size: 24rpx;
}

.reminder-row {
  display: flex;
  gap: 20rpx;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
}

.reminder-row:last-child {
  border-bottom: none;
}

.reminder-time {
  font-size: 28rpx;
  color: #4A90D9;
  font-weight: 600;
  min-width: 100rpx;
}

.reminder-drug {
  font-size: 28rpx;
}

.quick-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 8rpx;
}

.quick-btn {
  flex: 1;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  text-align: center;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.quick-icon {
  font-size: 48rpx;
  display: block;
  margin-bottom: 8rpx;
}

.quick-label {
  font-size: 26rpx;
  color: #666666;
}
```

`home.js`:

```javascript
// @author claudecode
// @generated

const app = getApp()

Page({
  data: {
    loading: true,
    hasData: false,
    latestIndicators: [],
    latestCheckDate: '',
    todayReminders: []
  },

  onShow() {
    this.loadDashboard()
  },

  async loadDashboard() {
    this.setData({ loading: true })

    try {
      const [recordsRes, remindersRes, indicatorsRes] = await Promise.all([
        wx.cloud.callFunction({
          name: 'checkRecords',
          data: { action: 'list', skip: 0 }
        }),
        wx.cloud.callFunction({
          name: 'reminders',
          data: { action: 'list' }
        }),
        wx.cloud.callFunction({
          name: 'indicators',
          data: {}
        })
      ])

      const records = recordsRes.result.data
      const reminders = remindersRes.result.data
      const indicatorMap = {}
      indicatorsRes.result.data.forEach(i => { indicatorMap[i._id] = i })

      // 最近一次检查的指标
      let latestIndicators = []
      let latestCheckDate = ''
      if (records.length > 0) {
        const latest = records[0]
        latestCheckDate = latest.checkDate
        latestIndicators = latest.values.map(v => {
          const ind = indicatorMap[v.indicatorId] || {}
          const ref = ind.referenceRange || {}
          let status = 'text-success'
          let arrow = ''
          if (v.value < ref.low) { status = 'text-warning'; arrow = '↓' }
          else if (v.value > ref.high) { status = 'text-danger'; arrow = '↑' }
          return {
            indicatorId: v.indicatorId,
            shortName: ind.shortName || v.indicatorId,
            value: v.value,
            unit: ind.unit || '',
            status,
            arrow,
            indicatorJson: encodeURIComponent(JSON.stringify(ind))
          }
        })
      }

      // 今日提醒
      const now = new Date()
      const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()
      const todayReminders = reminders
        .filter(r => r.enabled && r.repeatDays.includes(dayOfWeek))
        .sort((a, b) => a.time.localeCompare(b.time))

      this.setData({
        loading: false,
        hasData: records.length > 0 || reminders.length > 0,
        latestIndicators,
        latestCheckDate,
        todayReminders
      })
    } catch (e) {
      console.error('加载首页失败:', e)
      this.setData({ loading: false })
    }
  },

  goRecordAdd() {
    wx.navigateTo({ url: '/packageA/pages/record-add/record-add' })
  },

  goMedAdd() {
    wx.navigateTo({ url: '/packageA/pages/medication-add/medication-add' })
  },

  goTrend(e) {
    const indicator = e.currentTarget.dataset.indicator
    wx.navigateTo({ url: `/packageA/pages/trend/trend?indicator=${indicator}` })
  }
})
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/pages/home/
git commit -m "feat: 首页健康概览 - 最近指标摘要（带异常标记）、今日用药提醒、快捷入口"
```

---

## Phase 7: 收尾

### Task 18: 订阅消息授权引导

**Files:**
- Modify: `miniprogram/app.js`

- [ ] **Step 1: 在 app.js 中添加订阅消息请求逻辑**

在 `onShow` 生命周期中请求订阅消息授权：

```javascript
onShow() {
  this.requestSubscribeMessage()
},

requestSubscribeMessage() {
  // 订阅消息模板 ID（需在微信公众平台申请后替换）
  const tmplIds = ['YOUR_TEMPLATE_ID']
  wx.requestSubscribeMessage({
    tmplIds,
    success(res) {
      console.log('订阅消息授权结果:', res)
    },
    fail(err) {
      console.log('订阅消息授权失败或拒绝:', err)
    }
  })
}
```

- [ ] **Step 2: 提交**

```bash
git add miniprogram/app.js
git commit -m "feat: 应用启动时引导用户授权订阅消息"
```

---

### Task 19: .gitignore + 最终清理

**Files:**
- Create: `.gitignore`

- [ ] **Step 1: 创建 .gitignore**

```
node_modules/
miniprogram_npm/
.superpowers/
cloudfunctions/*/node_modules/
*.swp
*.swo
.DS_Store
```

- [ ] **Step 2: 确认所有页面路径与 app.json 一致**

检查 app.json 中的 pages 和 subpackages 路径是否都对应了实际创建的文件。

- [ ] **Step 3: 最终提交**

```bash
git add .gitignore
git commit -m "chore: 添加 .gitignore，项目清理"
```

---

## 实现总结

| Phase | 内容 | Task 数 |
|-------|------|---------|
| Phase 1 | 项目脚手架、工具模块、通用组件 | 3 |
| Phase 2 | 云函数（login、indicators、checkRecords、medications、reminders、sendReminder）+ 安全规则 | 6 |
| Phase 3 | 登录流程 + 个人档案页面 | 1 |
| Phase 4 | 检查记录模块（列表、组件、录入、详情、趋势图） | 5 |
| Phase 5 | 用药管理模块（列表、添加/编辑、提醒设置） | 2 |
| Phase 6 | 首页健康概览 | 1 |
| Phase 7 | 订阅消息授权、项目清理 | 2 |
| **合计** | | **20 Tasks** |
