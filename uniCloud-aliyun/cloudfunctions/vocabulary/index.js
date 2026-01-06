/**
 * 生词本云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { action, word, wordId, mastery } = event
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID
  
  if (!openid) {
    return {
      success: false,
      error: '请先登录'
    }
  }

  try {
    switch (action) {
      case 'list':
        // 获取生词列表
        const listResult = await db.collection('vocabulary')
          .where({
            _openid: openid
          })
          .orderBy('created_at', 'desc')
          .get()
        
        return {
          success: true,
          vocabulary: listResult.data
        }
      
      case 'add':
        // 添加生词
        if (!word) {
          return {
            success: false,
            error: '请提供单词信息'
          }
        }
        
        // 检查是否已存在
        const existResult = await db.collection('vocabulary')
          .where({
            _openid: openid,
            word: word.word
          })
          .get()
        
        if (existResult.data.length > 0) {
          return {
            success: false,
            error: '该单词已存在'
          }
        }
        
        await db.collection('vocabulary').add({
          data: {
            ...word,
            mastery: word.mastery || 0,
            reviewCount: word.reviewCount || 0,
            created_at: new Date(),
            last_review_at: null
          }
        })
        
        return {
          success: true
        }
      
      case 'update':
        // 更新掌握度
        if (!wordId || mastery === undefined) {
          return {
            success: false,
            error: '请提供单词ID和掌握度'
          }
        }
        
        await db.collection('vocabulary')
          .doc(wordId)
          .update({
            data: {
              mastery: mastery,
              reviewCount: _.inc(1),
              last_review_at: new Date()
            }
          })
        
        return {
          success: true
        }
      
      case 'remove':
        // 删除生词
        if (!wordId) {
          return {
            success: false,
            error: '请提供单词ID'
          }
        }
        
        await db.collection('vocabulary')
          .doc(wordId)
          .remove()
        
        return {
          success: true
        }
      
      default:
        return {
          success: false,
          error: '未知操作'
        }
    }
  } catch (error) {
    console.error('生词本操作失败:', error)
    return {
      success: false,
      error: error.message || '操作失败'
    }
  }
}
