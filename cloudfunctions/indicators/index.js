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
