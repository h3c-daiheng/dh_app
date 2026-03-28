# 个人医疗小助手 - 微信小程序设计文档

## 概述

面向病友群体的微信小程序，帮助用户记录检查结果和用药情况，提供用药提醒、指标趋势展示等功能。首批预设血液病相关指标，但指标体系设计为可扩展，后续可覆盖更多病种。

## 用户画像

- **目标用户：** 血液病及其他疾病的病友
- **登录方式：** 微信号登录
- **使用场景：** 日常用药管理、检查结果记录与趋势追踪

## MVP 功能范围

### 第一版（MVP）

1. 微信登录 + 个人健康档案
2. 手动录入检查结果（从标准指标库选择）
3. 指标趋势图表展示
4. 用药记录管理
5. 简单用药提醒（订阅消息）
6. 检查结果历史查看

### 后续迭代

- OCR 拍照识别检查报告
- AI 综合分析（接入国内大模型，如通义千问、文心一言、DeepSeek）
- 化疗周期化用药管理
- 更多病种指标扩展

## 技术选型

- **前端：** 原生微信小程序（WXML + WXSS + JS）
- **后端：** 微信云开发（云函数 + 云数据库）
- **图表：** echarts-for-weixin（功能丰富，支持参考范围色带等特性，通过分包加载控制主包大小）
- **状态管理：** 小程序自带 globalData + 页面 data

## 数据模型

### 1. users（用户档案）

```json
{
  "_id": "auto",
  "_openid": "用户openid",
  "nickName": "用户昵称",
  "avatarUrl": "头像",
  "gender": 0,
  "birthDate": "1990-01-01",
  "diagnosisType": "acute_myeloid_leukemia",
  "diagnosisTypeName": "急性髓系白血病",
  "diagnosisDate": "2024-06-01",
  "favoriteIndicators": {
    "blood_routine": ["WBC", "HGB", "PLT", "ANC"],
    "biochemistry": ["ALT", "AST", "LDH"]
  },
  "createdAt": "2026-03-28T00:00:00Z",
  "updatedAt": "2026-03-28T00:00:00Z"
}
```

### 2. indicators（标准指标库）

```json
{
  "_id": "WBC",
  "name": "白细胞计数",
  "shortName": "WBC",
  "unit": "×10⁹/L",
  "category": "blood_routine",
  "categoryName": "血常规",
  "referenceRange": { "low": 3.5, "high": 9.5 },
  "aliases": ["白细胞", "WBC", "白细胞计数"],
  "sortOrder": 1,
  "enabled": true
}
```

**首批指标分类：**

- `blood_routine`（血常规）：WBC、HGB、PLT、ANC、RBC、HCT 等
- `biochemistry`（生化）：ALT、AST、TBIL、DBIL、Cr、BUN、LDH、β2-MG、白蛋白等

**扩展方式：** 新增指标分类和指标记录即可支持新病种，无需修改代码逻辑。

### 3. check_records（检查记录）

```json
{
  "_id": "auto",
  "_openid": "用户openid",
  "checkDate": "2026-03-20",
  "checkType": "blood_routine",
  "hospitalName": "北京协和医院",
  "values": [
    { "indicatorId": "WBC", "value": 4.2 },
    { "indicatorId": "HGB", "value": 110 },
    { "indicatorId": "PLT", "value": 85 }
  ],
  "note": "化疗第二周期后复查",
  "createdAt": "2026-03-28T00:00:00Z",
  "updatedAt": "2026-03-28T00:00:00Z"
}
```

### 4. medications（用药记录）

```json
{
  "_id": "auto",
  "_openid": "用户openid",
  "drugName": "阿扎胞苷",
  "dosage": "75mg/m²",
  "frequency": { "type": "daily", "times": 1 },
  "frequencyText": "每日一次",
  "route": "皮下注射",
  "startDate": "2026-03-01",
  "endDate": "2026-03-07",
  "isActive": true,
  "note": "",
  "createdAt": "2026-03-28T00:00:00Z",
  "updatedAt": "2026-03-28T00:00:00Z"
}
```

### 5. reminders（用药提醒）

```json
{
  "_id": "auto",
  "_openid": "用户openid",
  "medicationId": "关联用药记录ID",
  "drugName": "阿扎胞苷",
  "time": "08:00",
  "repeatDays": [1, 2, 3, 4, 5, 6, 7],
  "enabled": true,
  "lastSentAt": "2026-03-28T08:00:00Z",
  "createdAt": "2026-03-28T00:00:00Z"
}
```

## 页面结构

### 底部 Tab 导航（4个）

| Tab | 页面 | 说明 |
|-----|------|------|
| 首页 | home | 健康概览仪表盘：最近关键指标摘要、今日用药提醒状态、快捷录入入口 |
| 检查记录 | records | 检查历史列表 → 新增记录 → 记录详情 → 指标趋势图表 |
| 用药管理 | medication | 当前用药列表 → 添加/编辑用药 → 提醒设置 |
| 我的 | profile | 个人健康档案、诊断信息、设置 |

### 页面清单

| 页面 | 路径 | 功能 |
|------|------|------|
| 首页概览 | pages/home/ | 最近一次检查的 WBC/HGB/PLT 摘要（用户可自定义关注指标）、今日待服药提醒状态、快捷录入和添加用药入口 |
| 检查记录列表 | pages/records/ | 按时间倒序展示检查记录 |
| 新增检查记录 | pages/record-add/ | 选择分类→勾选指标→填写数值 |
| 编辑检查记录 | pages/record-add/ | 复用新增页面，编辑模式加载已有数据 |
| 记录详情 | pages/record-detail/ | 单次检查的完整数据，支持编辑和删除操作 |
| 指标趋势 | pages/trend/ | 折线图展示单指标历史趋势 |
| 用药列表 | pages/medication/ | 当前用药 / 历史用药 |
| 添加/编辑用药 | pages/medication-add/ | 药名、剂量、频率、给药途径、起止日期 |
| 提醒设置 | pages/reminder/ | 设置提醒时间和重复规则 |
| 个人档案 | pages/profile/ | 编辑个人信息和诊断信息 |

## 核心交互流程

### 检查记录录入

1. 选择检查类型（血常规/生化/...）
2. 选择检查日期
3. 从该分类的标准指标库中勾选本次检查的指标
4. 逐项填写数值（显示指标名、单位、参考范围）
5. 可选填医院名称、备注
6. 提交保存

**关键细节：**
- 指标选择界面按分类展示，用户勾选后只需填写选中的指标
- 每个输入框旁显示单位和参考范围，超出范围的值用红色/黄色高亮提示
- 支持保存"常用指标组合"，下次录入同类检查时自动勾选上次的指标

### 指标趋势图表

1. 选择一个指标（如 WBC）
2. 展示折线图，X轴为时间，Y轴为数值
3. 参考范围显示为背景色带（绿色区域）
4. 超出范围的点高亮标记
5. 支持切换时间范围（近1月/3月/6月/全部）

### 用药管理

- **添加用药：** 药名 → 剂量 → 频率 → 给药途径 → 起止日期 → 是否设置提醒
- **用药列表：** 分"当前用药"和"历史用药"两个 Tab 展示

### 用药提醒机制

- 使用微信小程序**订阅消息**推送提醒
- **授权策略：** 微信一次性订阅消息每次授权仅发送一条。采用以下策略缓解：
  - 用户每次打开小程序时，引导批量授权（勾选"总是允许"）
  - 如能申请到医疗类目的长期订阅消息资质，优先使用长期订阅
  - 若授权不足，在小程序内用本地通知（wx.setInnerAudioContext 或振动）作为降级方案
- **定时触发策略：** 云函数定时触发器每 5 分钟执行一次，提醒时间精度对齐到 5 分钟窗口
- 发送前检查关联 medication 的 `isActive` 状态，已停药则跳过
- 记录已发送状态（`lastSentAt` 字段），防止重复发送
- 匹配当前时间窗口 + 星期的提醒，调用 `subscribeMessage.send` 发送

## 技术架构

### 云函数

| 云函数 | 功能 |
|--------|------|
| login | 微信登录，获取 openid，初始化用户档案 |
| indicators | 查询标准指标库（按分类） |
| checkRecords | 检查记录 CRUD |
| medications | 用药记录 CRUD |
| reminders | 提醒配置 CRUD |
| sendReminder | 定时触发器（每5分钟），检查并发送订阅消息 |

### 错误处理与异常场景

- **网络异常：** 云函数调用失败时，显示友好提示并提供重试按钮；表单数据在提交失败后保留在页面中，不丢失用户输入
- **接口超时：** 云函数超时设为 10 秒，超时后提示用户检查网络
- **数据校验失败：** 前端校验不通过时，高亮对应输入框并显示错误原因
- **加载状态：** 列表页使用骨架屏，操作按钮在请求中显示 loading 状态并禁用防重复提交

### 空状态设计

- **检查记录列表为空：** 显示引导文案"还没有检查记录，点击记录第一次检查结果"+ 新增按钮
- **用药列表为空：** 显示引导文案"还没有用药记录，点击添加当前用药"+ 新增按钮
- **趋势图表数据不足：** 少于 2 个数据点时显示数值列表而非折线图，提示"再录入一次即可查看趋势"
- **首页无数据：** 显示欢迎信息和功能引导卡片

### 输入验证规则

| 字段 | 规则 |
|------|------|
| 指标数值 | 必填，正数，最大 99999，小数点后最多 2 位 |
| 检查日期 | 必填，不允许选择未来日期，最早可选 5 年前 |
| 药名 | 必填，最长 50 字符 |
| 剂量 | 必填，最长 30 字符 |
| 备注 | 选填，最长 200 字符 |
| 医院名称 | 选填，最长 50 字符 |
| 同类型同日期检查 | 允许重复（同一天可能做多次检查） |

### 列表分页

- 检查记录列表和用药列表采用下拉加载更多（无限滚动）
- 每次加载 20 条，按时间倒序排列
- 云数据库查询使用 `skip` + `limit` 分页

### 权限与安全

- 云数据库安全规则：每个用户只能读写自己的数据（`_openid` 字段）
- 指标库（indicators）所有用户只读，管理员通过云开发控制台维护
- 敏感健康数据不在客户端缓存，每次从云端拉取

### 项目目录结构

```
weixin_app/
├── miniprogram/
│   ├── app.js / app.json / app.wxss
│   ├── pages/
│   │   ├── home/
│   │   ├── records/
│   │   ├── record-add/
│   │   ├── record-detail/
│   │   ├── trend/
│   │   ├── medication/
│   │   ├── medication-add/
│   │   ├── reminder/
│   │   └── profile/
│   ├── components/
│   │   ├── indicator-picker/
│   │   ├── value-input/
│   │   └── trend-chart/
│   ├── utils/
│   │   ├── db.js
│   │   ├── date.js
│   │   └── constants.js
│   └── static/
├── cloudfunctions/
│   ├── login/
│   ├── indicators/
│   ├── checkRecords/
│   ├── medications/
│   ├── reminders/
│   └── sendReminder/
└── project.config.json
```

### 分包策略

- **主包：** 首页（home）、检查记录列表（records）、用药列表（medication）、个人档案（profile）—— 4 个 Tab 页
- **子包 `packageA`：** record-add、record-detail、trend（含 echarts 组件）、medication-add、reminder
- 趋势图表页面和 echarts 库放入子包，控制主包大小在 2MB 以内
