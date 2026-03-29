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
