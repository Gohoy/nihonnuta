/**
 * 用户信息云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event) => {
  const { action } = event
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
      case 'getInfo':
        // 获取用户信息
        const userResult = await db.collection('users')
          .where({
            _openid: openid
          })
          .get()
        
        if (userResult.data.length > 0) {
          return {
            success: true,
            user: userResult.data[0]
          }
        } else {
          // 创建新用户
          const newUser = {
            nickname: '用户',
            avatar: '',
            level: 'N5',
            settings: {
              showFurigana: true,
              autoPlay: false
            },
            created_at: new Date()
          }
          
          await db.collection('users').add({
            data: newUser
          })
          
          return {
            success: true,
            user: newUser
          }
        }
      
      case 'update':
        // 更新用户信息
        const { userInfo } = event
        
        await db.collection('users')
          .where({
            _openid: openid
          })
          .update({
            data: {
              ...userInfo,
              updated_at: new Date()
            }
          })
        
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
    console.error('用户操作失败:', error)
    return {
      success: false,
      error: error.message || '操作失败'
    }
  }
}
