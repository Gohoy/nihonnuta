/**
 * 搜索歌曲云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event) => {
  const { keywords, limit = 20 } = event
  
  if (!keywords) {
    return {
      success: false,
      error: '请提供搜索关键词'
    }
  }

  try {
    // 这里需要调用你的网易云 API 服务
    // 如果使用外部 API，需要配置 HTTP 请求
    const API_BASE_URL = 'https://your-api-domain.com' // 替换为你的 API 地址
    
    // 使用云函数 HTTP 请求（需要配置）
    // 或者使用云开发 HTTP API
    const result = await cloud.callFunction({
      name: 'http',
      data: {
        url: `${API_BASE_URL}/api/search`,
        method: 'GET',
        data: {
          keywords,
          limit
        }
      }
    })
    
    if (result.result.code !== 200) {
      return {
        success: false,
        error: result.result.msg || '搜索失败'
      }
    }
    
    const searchResult = result.result.result || {}
    const songs = (searchResult.songs || []).map(song => ({
      id: song.id,
      name: song.name,
      artist: song.ar?.map(ar => ar.name).join(', ') || '未知',
      album: song.al?.name,
      duration: song.dt
    }))
    
    return {
      success: true,
      songs,
      songCount: searchResult.songCount || 0
    }
  } catch (error) {
    console.error('搜索失败:', error)
    return {
      success: false,
      error: error.message || '搜索失败'
    }
  }
}
