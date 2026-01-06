/**
 * 获取歌词云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event) => {
  const { songId } = event
  
  if (!songId) {
    return {
      success: false,
      error: '请提供歌曲ID'
    }
  }

  try {
    // 先检查缓存
    const cacheResult = await db.collection('songs')
      .where({
        netease_id: songId
      })
      .get()
    
    if (cacheResult.data.length > 0 && cacheResult.data[0].lyric) {
      const cached = cacheResult.data[0]
      return {
        success: true,
        song: {
          id: cached.netease_id,
          name: cached.name,
          artist: cached.artist,
          album: cached.album,
          duration: cached.duration,
          audioUrl: cached.audio_url
        },
        lyric: cached.lyric || '',
        tlyric: cached.tlyric || '',
        klyric: cached.klyric || '',
        cached: true
      }
    }
    
    // 从 API 获取
    const API_BASE_URL = 'https://your-api-domain.com' // 替换为你的 API 地址
    
    // 获取歌词
    const lyricResponse = await cloud.callFunction({
      name: 'http',
      data: {
        url: `${API_BASE_URL}/api/lyrics`,
        method: 'GET',
        data: {
          songId: songId.toString()
        }
      }
    })
    
    if (lyricResponse.result.code !== 200) {
      return {
        success: false,
        error: lyricResponse.result.msg || '获取歌词失败'
      }
    }
    
    const lyricData = lyricResponse.result
    
    // 保存到缓存
    await db.collection('songs').add({
      data: {
        netease_id: songId,
        name: lyricData.song.name,
        artist: lyricData.song.artist,
        album: lyricData.song.album,
        duration: lyricData.song.duration,
        lyric: lyricData.lyric || '',
        tlyric: lyricData.tlyric || '',
        klyric: lyricData.klyric || '',
        audio_url: lyricData.audioUrl || '',
        created_at: new Date(),
        updated_at: new Date()
      }
    })
    
    return {
      success: true,
      song: lyricData.song,
      lyric: lyricData.lyric || '',
      tlyric: lyricData.tlyric || '',
      klyric: lyricData.klyric || '',
      cached: false
    }
  } catch (error) {
    console.error('获取歌词失败:', error)
    return {
      success: false,
      error: error.message || '获取歌词失败'
    }
  }
}
