# API接口请求封装使用说明

这是一个为uni-app项目封装的完整接口请求工具，包含请求拦截器、响应拦截器、错误处理、loading显示等功能。

## 文件结构

```
utils/
├── request.js              # 核心请求封装
├── api-usage-example.js    # 使用示例
└── README.md              # 说明文档

api/
└── index.js               # API服务层
```

## 快速开始

### 1. 配置API基础地址

在 `utils/request.js` 中修改配置：

```javascript
const config = {
  baseURL: 'https://your-api-domain.com/api', // 替换为您的API域名
  timeout: 10000,
  showLoading: true,
  loadingText: '加载中...',
  showErrorToast: true
}
```

### 2. 在组件中导入使用

```javascript
// 方式一：导入API服务层（推荐）
import api from '@/api/index.js'

// 方式二：直接导入request工具
import request from '@/utils/request.js'
```

## 基本用法

### GET请求

```javascript
// 使用API服务层
const userInfo = await api.user.getUserInfo()

// 直接使用request
const userInfo = await request.get('/user/info')

// 带参数的GET请求
const gameList = await request.get('/game/list', {
  page: 1,
  limit: 20
})
```

### POST请求

```javascript
// 用户登录
const result = await api.user.login({
  username: 'testuser',
  password: '123456'
})

// 直接使用request
const result = await request.post('/user/login', {
  username: 'testuser',
  password: '123456'
})
```

### PUT/DELETE请求

```javascript
// 更新用户信息
await request.put('/user/info', userData)

// 删除数据
await request.delete('/user/123')
```

### 文件上传

```javascript
// 上传头像
const result = await request.upload('/user/avatar', filePath, {
  name: 'avatar',
  formData: {
    userId: '123'
  }
})
```

## 高级用法

### 自定义请求配置

```javascript
const result = await request.post('/api/test', data, {
  timeout: 5000,           // 自定义超时时间
  loadingText: '处理中...', // 自定义loading文字
  header: {                // 自定义请求头
    'Custom-Header': 'value'
  }
})
```

### 修改全局配置

```javascript
import request from '@/utils/request.js'

// 动态修改配置
request.setConfig({
  baseURL: 'https://new-api.example.com',
  timeout: 15000,
  showLoading: false
})
```

### 并发请求

```javascript
// 同时请求多个接口
const [userInfo, gameList, balance] = await Promise.all([
  api.user.getUserInfo(),
  api.game.getGameList(),
  api.gold.getBalance()
])
```

## 功能特性

### 1. 自动Token管理
- 自动从本地存储读取token
- 自动添加到请求头
- token过期自动跳转登录页

### 2. Loading管理
- 自动显示/隐藏loading
- 可自定义loading文字
- 支持全局开关

### 3. 错误处理
- 统一错误提示
- HTTP状态码处理
- 业务状态码处理
- 网络错误处理

### 4. 响应拦截
- 自动解析响应数据
- 统一数据格式处理
- 错误状态自动处理

## 错误处理

封装会自动处理以下错误情况：

- 网络连接失败
- 请求超时
- HTTP状态码错误（400、401、403、404、500等）
- 业务状态码错误
- Token过期自动跳转登录

## API服务层

在 `api/index.js` 中按业务模块组织API：

```javascript
// 用户相关
export const userApi = {
  login: (data) => request.post('/user/login', data),
  getUserInfo: () => request.get('/user/info')
}

// 游戏相关
export const gameApi = {
  getGameList: (params) => request.get('/game/list', params),
  startGame: (data) => request.post('/game/start', data)
}
```

## 在Vue组件中使用

```vue
<template>
  <view>
    <button @click="handleLogin">登录</button>
    <button @click="loadUserInfo">获取用户信息</button>
    <button @click="uploadFile">上传文件</button>
  </view>
</template>

<script>
import api from '@/api/index.js'

export default {
  data() {
    return {
      userInfo: {}
    }
  },
  
  methods: {
    async handleLogin() {
      try {
        const result = await api.user.login({
          username: 'test',
          password: '123456'
        })
        uni.setStorageSync('token', result.token)
        uni.showToast({ title: '登录成功' })
      } catch (error) {
        // 错误已自动处理，可在此做额外处理
        console.error('登录失败:', error.message)
      }
    },
    
    async loadUserInfo() {
      try {
        this.userInfo = await api.user.getUserInfo()
      } catch (error) {
        console.error('获取用户信息失败:', error.message)
      }
    },
    
    async uploadFile() {
      try {
        // 选择文件
        const res = await uni.chooseImage({ count: 1 })
        const filePath = res.tempFilePaths[0]
        
        // 上传文件
        const result = await api.user.uploadAvatar(filePath)
        uni.showToast({ title: '上传成功' })
      } catch (error) {
        console.error('上传失败:', error.message)
      }
    }
  }
}
</script>
```

## 注意事项

1. **替换API地址**：使用前请修改 `utils/request.js` 中的 `baseURL`
2. **Token管理**：确保登录成功后将token保存到本地存储
3. **登录页面路径**：根据项目实际情况修改登录页面路径
4. **错误处理**：可根据业务需求自定义错误处理逻辑
5. **Loading控制**：可通过配置控制是否显示loading

## 自定义扩展

如需扩展功能，可在 `utils/request.js` 中：

1. 修改请求拦截器添加自定义逻辑
2. 修改响应拦截器处理特殊业务场景
3. 添加新的请求方法
4. 扩展配置选项

这个封装提供了完整的API请求解决方案，支持各种使用场景，可以直接在您的uni-app项目中使用！