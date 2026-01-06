# 日语歌学习小程序 (uniapp-x)

通过日语歌曲学习日语词汇的智能学习工具

## 项目结构

```
nihonnuta/
├── pages/                    # 页面
│   ├── index/               # 搜索页面
│   ├── song/                # 歌词学习页面
│   ├── vocabulary/          # 生词本
│   ├── study/               # 背词页面
│   └── profile/             # 个人中心
│
├── components/              # 组件（待创建）
│   ├── audio-player/       # 音频播放器
│   ├── word-card/          # 单词卡片
│   ├── lyric-line/         # 歌词行
│   └── word-detail-popup/  # 单词详情弹窗
│
├── composables/             # 组合式函数
│   ├── useLyrics.uts      # 歌词相关
│   └── useVocabulary.uts  # 生词本相关
│
├── utils/                   # 工具函数
│   ├── lyric-parser.uts    # 歌词解析
│   └── cloud.uts           # 云开发封装
│
├── types/                   # 类型定义
│   └── index.uts
│
├── uniCloud-aliyun/         # 云函数
│   └── cloudfunctions/
│       ├── search/         # 搜索歌曲
│       ├── lyrics/          # 获取歌词
│       ├── analyze/         # LLM 分词分析
│       ├── vocabulary/     # 生词本操作
│       └── audio/           # 音频上传
│
├── App.uvue                 # 应用入口
├── main.uts                 # 主入口
├── pages.json               # 页面配置
└── manifest.json            # 应用配置
```

## 功能特性

- ✅ 歌曲搜索（通过网易云 API）
- ✅ 歌词展示（原文 + 翻译）
- ✅ LLM 分词分析
- ✅ 难度级别标注（N5-N1）
- ✅ 生词本管理
- ✅ 背词功能（待完善）

## 开发环境设置

### 1. 在 HBuilderX 中打开项目

1. 打开 HBuilderX
2. 文件 → 打开目录
3. 选择本项目目录

### 2. 配置云开发

1. 在微信开发者工具中创建云开发环境
2. 修改 `App.uvue` 中的云开发环境ID：
   ```uts
   uni.cloud.init({
     env: 'your-cloud-env-id', // 替换为你的云开发环境ID
     traceUser: true
   })
   ```

### 3. 配置 API

修改云函数中的 API 地址：
- `uniCloud-aliyun/cloudfunctions/search/index.js` - 搜索 API
- `uniCloud-aliyun/cloudfunctions/lyrics/index.js` - 歌词 API
- `uniCloud-aliyun/cloudfunctions/analyze/index.js` - LLM API 密钥

### 4. 创建数据库集合

在云开发控制台中创建以下集合：

1. **songs** - 歌曲表（缓存）
   - netease_id (Number)
   - name (String)
   - artist (String)
   - lyric (String)
   - tlyric (String)
   - analysis (Array)
   - audio_url (String)

2. **vocabulary** - 生词本
   - word (String)
   - reading (String)
   - meaning (String)
   - level (String)
   - mastery (Number)
   - reviewCount (Number)
   - last_review_at (Date)

3. **users** - 用户表
   - nickname (String)
   - avatar (String)
   - level (String)
   - settings (Object)

### 5. 运行项目

1. 在 HBuilderX 中点击"运行"
2. 选择"运行到小程序模拟器" → "微信开发者工具"
3. 在微信开发者工具中配置云开发环境

## 已完成功能

- ✅ 所有页面文件（index, song, vocabulary, study, profile）
- ✅ 所有组件（audio-player, word-card, word-detail-popup）
- ✅ Composables（useLyrics, useVocabulary）
- ✅ 工具函数（lyric-parser, cloud）
- ✅ 类型定义
- ✅ 云函数（search, lyrics, analyze, vocabulary, audio, user）

## 待完善功能

- [ ] 完善音频播放功能（需要配置云存储）
- [ ] 添加学习统计功能（学习记录表）
- [ ] 优化 UI 和用户体验
- [ ] 添加分词注音显示（ruby 标签）
- [ ] 完善 LLM 分析逻辑

## 注意事项

1. **版权问题**：本应用是歌词学习工具，不提供音乐播放服务。用户需要自行获取合法的音乐播放渠道。

2. **API 配置**：需要配置网易云 API 和 LLM API（如智谱 AI）的访问密钥。

3. **云函数 HTTP 请求**：如果云函数需要调用外部 HTTP API，需要在云开发控制台中配置 HTTP API 功能。

## 许可证

MIT
