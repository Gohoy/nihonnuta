/**
 * LLM 分词分析云函数
 */

const cloud = require('wx-server-sdk')
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

exports.main = async (event) => {
  const { songId, lyrics } = event
  
  if (!songId || !lyrics) {
    return {
      success: false,
      error: '请提供歌曲ID和歌词'
    }
  }

  try {
    // 检查缓存
    const cacheResult = await db.collection('songs')
      .where({
        netease_id: songId
      })
      .get()
    
    if (cacheResult.data.length > 0 && cacheResult.data[0].analysis) {
      return {
        success: true,
        analysis: cacheResult.data[0].analysis,
        cached: true
      }
    }
    
    // 调用 LLM API 进行分析
    // 这里需要配置你的 LLM API（如智谱 AI、OpenAI 等）
    const LLM_API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions' // 智谱 AI
    const LLM_API_KEY = 'your-api-key' // 从环境变量获取
    
    const prompt = `请分析以下日语歌词，对每一行进行分词，并标注每个词的：
1. 假名读音（reading）
2. 中文释义（meaning）
3. 难度等级（level: N5/N4/N3/N2/N1/unknown）
4. 词性（pos）

请以 JSON 格式返回，格式如下：
{
  "analysis": [
    {
      "lineIndex": 0,
      "tokens": [
        {
          "word": "沈む",
          "reading": "しずむ",
          "meaning": "下沉、沉没",
          "level": "N3",
          "pos": "动词"
        }
      ],
      "newWords": [
        {
          "word": "沈む",
          "reading": "しずむ",
          "meaning": "下沉、沉没",
          "level": "N3",
          "pos": "动词"
        }
      ]
    }
  ]
}

歌词：
${lyrics}`
    
    const response = await cloud.callFunction({
      name: 'http',
      data: {
        url: LLM_API_URL,
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${LLM_API_KEY}`,
          'Content-Type': 'application/json'
        },
        data: {
          model: 'glm-4',
          messages: [
            {
              role: 'user',
              content: prompt
            }
          ]
        }
      }
    })
    
    const analysisText = response.result.choices[0].message.content
    const analysis = JSON.parse(analysisText)
    
    // 保存到缓存
    if (cacheResult.data.length > 0) {
      await db.collection('songs')
        .doc(cacheResult.data[0]._id)
        .update({
          data: {
            analysis: analysis.analysis || [],
            updated_at: new Date()
          }
        })
    }
    
    return {
      success: true,
      analysis: analysis.analysis || [],
      cached: false
    }
  } catch (error) {
    console.error('分析失败:', error)
    return {
      success: false,
      error: error.message || '分析失败'
    }
  }
}
