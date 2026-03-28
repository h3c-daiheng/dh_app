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
