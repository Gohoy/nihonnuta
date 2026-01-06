# 代码 Review 和优化总结

## 优化内容

### 1. 云开发 API 优化 (`utils/cloud.uts`)

**问题**：使用了错误的 `uni.cloud` API  
**修复**：改为使用正确的 `uniCloud` API

```typescript
// 错误写法
uni.cloud.callFunction({ ... })

// 正确写法
uniCloud.callFunction<T>({
  name: name,
  data: data
} as UniCloudCallFunctionOptions)
```

**主要改动**：
- `callCloudFunction` 函数改用 `uniCloud.callFunction<T>()`
- `uploadFile` 函数改用 `uniCloud.uploadFile()`
- `downloadFile` 函数改用 `uniCloud.downloadFile()`
- 添加正确的类型转换 `as UTSJSONObject` 和 `as UniCloudCallFunctionOptions`

### 2. 类型定义优化 (`types/index.uts`)

**问题**：使用 TypeScript 的可选属性语法 `?:`  
**修复**：改为使用 UTS 的联合类型 `| null`

```typescript
// TypeScript 写法（不推荐在 UTS 中使用）
interface Song {
  album?: string
  duration?: number
}

// UTS 推荐写法
type Song = {
  album: string | null
  duration: number | null
}
```

**主要改动**：
- 将 `interface` 改为 `type`
- 将可选属性 `?:` 改为联合类型 `| null`
- 拆分嵌套类型为独立类型（如 `VocabularySource`、`UserSettings`）

### 3. Composables 优化

**问题**：使用 `async/await` 和 `try/catch`  
**修复**：改为使用 `.then().catch().finally()` 链式调用

```typescript
// 错误写法
const loadLyrics = async (songId: number) => {
  try {
    const result = await callCloudFunction<T>('lyrics', data)
    // ...
  } catch (err) {
    // ...
  }
}

// 正确写法
const loadLyrics = (songId: number): void => {
  callCloudFunction<T>('lyrics', data).then((result: T) => {
    // ...
  }).catch((err: any | null) => {
    // ...
  }).finally(() => {
    // ...
  })
}
```

**主要改动**：
- 将 `async/await` 改为 Promise 链式调用
- 为所有函数添加明确的返回类型
- 为 `computed` 添加泛型类型参数
- 使用 `??` 替代 `||` 进行空值合并

### 4. 页面组件优化

**问题**：使用箭头函数定义方法  
**修复**：改为使用普通函数定义

```typescript
// 不推荐
const handleSearch = async () => { ... }

// 推荐
function handleSearch(): void { ... }
```

**主要改动**：
- 将箭头函数改为普通函数
- 为所有函数添加返回类型注解
- 使用 `withDefaults` 定义带默认值的 props
- 使用正确的事件类型（如 `UniSwitchChangeEvent`）

### 5. Props 和 Emits 定义优化

**问题**：Props 定义方式不符合 UTS 规范  
**修复**：使用 `type` 定义 Props 类型，使用 `withDefaults` 设置默认值

```typescript
// 定义 props 类型
type Props = {
  songId: string | null
  showMastery: boolean
}

// 使用 withDefaults
const props = withDefaults(defineProps<Props>(), {
  songId: null,
  showMastery: false
})

// 定义 emits
const emit = defineEmits<{
  click: [word: Vocabulary]
}>()
```

### 6. 歌词解析优化 (`utils/lyric-parser.uts`)

**问题**：使用正则表达式的高级特性  
**修复**：改为使用字符串操作

**主要改动**：
- 将正则表达式匹配改为字符串操作
- 添加 `parseTimeToSeconds` 辅助函数
- 使用 `??` 替代 `||` 进行空值合并
- 为排序函数添加明确的返回类型

### 7. App.uvue 云开发初始化优化

**问题**：使用了微信云开发的初始化方式  
**修复**：改为使用 uniCloud 的初始化方式

```typescript
// 错误写法
uni.cloud.init({
  env: 'your-cloud-env-id',
  traceUser: true
})

// 正确写法
uniCloud.init({
  provider: 'aliyun',
  spaceId: '',
  clientSecret: ''
})
```

## UTS 语法要点总结

### 1. 类型定义
- 使用 `type` 替代 `interface`
- 使用 `| null` 替代 `?:`
- 为所有变量和函数添加类型注解

### 2. 函数定义
- 使用普通函数替代箭头函数
- 明确标注返回类型
- 使用 Promise 链式调用替代 async/await

### 3. 空值处理
- 使用 `??` 替代 `||` 进行空值合并
- 使用 `!= null` 替代 `!== undefined && !== null`
- 使用 `!` 进行非空断言

### 4. 云开发
- 使用 `uniCloud` 替代 `uni.cloud`
- 使用类型断言 `as UTSJSONObject`
- 使用正确的选项类型 `as UniCloudCallFunctionOptions`

### 5. Vue 3 Composition API
- 为 `ref` 添加泛型类型 `ref<T>()`
- 为 `computed` 添加泛型类型 `computed<T>()`
- 使用 `withDefaults` 定义带默认值的 props

## 后续建议

1. **测试运行**：在 HBuilderX 中运行项目，检查是否有运行时错误
2. **云函数配置**：配置正确的 spaceId 和 clientSecret
3. **数据库创建**：在云开发控制台创建所需的数据库集合
4. **API 配置**：配置网易云 API 和 LLM API 地址

## 参考文档

- [uni-app-x 官方文档](https://doc.dcloud.net.cn/uni-app-x/)
- [UTS 语法文档](https://doc.dcloud.net.cn/uni-app-x/uts/)
- [uniCloud 文档](https://doc.dcloud.net.cn/uniCloud/)
