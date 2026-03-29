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
