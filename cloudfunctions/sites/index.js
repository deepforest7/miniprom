// 云函数入口文件
const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const sites = db.collection('sites')

exports.main = async (event, context) => {
  const { action, name, id } = event
  if (action === 'list') {
    return await sites.get()
  }
  if (action === 'add' && name) {
    return await sites.add({ data: { name } })
  }
  if (action === 'delete' && id) {
    return await sites.doc(id).remove()
  }
  return { errMsg: 'invalid action' }
}
