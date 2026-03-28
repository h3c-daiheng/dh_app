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
