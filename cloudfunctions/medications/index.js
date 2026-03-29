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
