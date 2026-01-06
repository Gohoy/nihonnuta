/**
 * 音频上传云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event) => {
  const { action, songId, filePath } = event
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
      case 'upload':
        // 上传音频文件
        if (!songId || !filePath) {
          return {
            success: false,
            error: '请提供歌曲ID和文件路径'
          }
        }
        
        // 上传到云存储
        const cloudPath = `audio/${songId}/${Date.now()}.mp3`
        const uploadResult = await cloud.uploadFile({
          cloudPath,
          filePath
        })
        
        // 更新歌曲信息
        const songResult = await db.collection('songs')
          .where({
            netease_id: songId
          })
          .get()
        
        if (songResult.data.length > 0) {
          await db.collection('songs')
            .doc(songResult.data[0]._id)
            .update({
              data: {
                audio_url: uploadResult.fileID,
                updated_at: new Date()
              }
            })
        } else {
          // 如果歌曲不存在，创建记录
          await db.collection('songs').add({
            data: {
              netease_id: songId,
              audio_url: uploadResult.fileID,
              created_at: new Date(),
              updated_at: new Date()
            }
          })
        }
        
        // 获取公开 URL
        const fileList = await cloud.getTempFileURL({
          fileList: [uploadResult.fileID]
        })
        
        return {
          success: true,
          url: fileList.fileList[0].tempFileURL || uploadResult.fileID
        }
      
      case 'get':
        // 获取音频 URL
        if (!songId) {
          return {
            success: false,
            error: '请提供歌曲ID'
          }
        }
        
        const audioResult = await db.collection('songs')
          .where({
            netease_id: songId
          })
          .get()
        
        if (audioResult.data.length === 0 || !audioResult.data[0].audio_url) {
          return {
            success: false,
            error: '未找到音频文件'
          }
        }
        
        const audioFileList = await cloud.getTempFileURL({
          fileList: [audioResult.data[0].audio_url]
        })
        
        return {
          success: true,
          url: audioFileList.fileList[0].tempFileURL || audioResult.data[0].audio_url
        }
      
      default:
        return {
          success: false,
          error: '未知操作'
        }
    }
  } catch (error) {
    console.error('音频操作失败:', error)
    return {
      success: false,
      error: error.message || '操作失败'
    }
  }
}
