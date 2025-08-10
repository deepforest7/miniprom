const cloud = require('wx-server-sdk')
cloud.init()
const db = cloud.database()
const tickets = db.collection('tickets')

exports.main = async (event, context) => {
  const { action, data, id } = event
  if (action === 'add' && data) {
    return await tickets.add({ data })
  }
  if (action === 'list') {
    return await tickets.get()
  }
  if (action === 'delete' && id) {
    return await tickets.doc(id).remove()
  }
  if (action === 'update' && id && data) {
    return await tickets.doc(id).update({ data })
  }
  return { errMsg: 'invalid action' }
}
