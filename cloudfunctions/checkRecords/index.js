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
