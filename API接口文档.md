# 游戏管理系统 API 接口文档

## 概述

本文档描述了游戏管理系统的所有API接口，包括用户管理、活动管理、积分系统、店铺管理等功能。

**基础信息：**
- 云函数名称：`quickstartFunctions`
- 调用方式：`wx.cloud.callFunction({ name: 'quickstartFunctions', data: { type: '接口名称', ... } })`
- 返回格式：`{ success: boolean, data?: any, errMsg?: string }`

**重要说明：**
- 所有接口调用都必须在 `data` 中包含 `type` 参数，值为接口名称
- `type` 参数用于云函数内部路由到对应的处理函数
- 示例：`{ type: "getUserInfo" }` 或 `{ type: "createUser", username: "用户名", ... }`

---

## 1. 用户管理接口

### 1.1 获取用户信息
**接口名称：** `getUserInfo`

**描述：** 获取当前登录用户的基本信息

**请求参数：** 无

**返回数据：**
```javascript
{
  success: true,
  data: {
    user: {
      _id: "用户ID",
      _openid: "微信openid",
      username: "用户名",
      avatarUrl: "头像URL",
      gender: 1, // 1-男，2-女
      faction: "阵营",
      level: 15,
      exp: 2500,
      title: "称号",
      matchesPlayed: 45,
      matchesWon: 32,
      playTime: 120, // 游戏时长（小时）
      kills: 156,
      points: 2800,
      shopId: 1,
      permission: 3, // 1-超级管理员，2-管理员，3-普通用户
      createdAt: "创建时间",
      updatedAt: "更新时间"
    }
  }
}
```

### 1.2 创建用户
**接口名称：** `createUser`

**描述：** 创建新用户（角色创建）

**请求参数：**
```javascript
{
  type: "createUser",
  username: "用户名",
  gender: 1, // 0-未知，1-男，2-女
  faction: "黑桃", // 黑桃、红桃、梅花、方片
  avatarUrl: "头像URL",
  address: "地址" // 可选
}
```

### 1.3 更新用户信息
**接口名称：** `updateUser`

**描述：** 更新用户基本信息

**请求参数：**
```javascript
{
  type: "updateUser",
  username: "新用户名",
  gender: 1,
  faction: "红桃",
  avatarUrl: "新头像URL"
}
```

### 1.4 管理员创建用户
**接口名称：** `createUserByAdmin`

**描述：** 管理员创建用户

**请求参数：**
```javascript
{
  username: "用户名",
  gender: 1,
  faction: "黑桃",
  avatarUrl: "头像URL",
  title: "称号",
  rank: "排名",
  account: "账号",
  totalGames: 0,
  wins: 0,
  playTime: 0,
  kills: 0,
  points: 0,
  shopId: 1
}
```

### 1.5 管理员更新用户
**接口名称：** `updateUserByAdmin`

**描述：** 管理员更新用户信息

**请求参数：**
```javascript
{
  userId: "用户ID",
  username: "用户名",
  gender: 1,
  faction: "黑桃",
  avatarUrl: "头像URL",
  title: "称号",
  rank: "排名",
  account: "账号",
  totalGames: 10,
  wins: 8,
  playTime: 50,
  kills: 25,
  points: 1000
}
```

### 1.6 管理员删除用户
**接口名称：** `deleteUserByAdmin`

**描述：** 管理员删除用户

**请求参数：**
```javascript
{
  userId: "用户ID"
}
```

### 1.7 获取用户列表
**接口名称：** `getUserList`

**描述：** 获取用户列表（管理员功能）

**请求参数：**
```javascript
{
  shopId: 1 // 可选，店铺ID
}
```

---

## 2. 活动管理接口

### 2.1 获取活动列表
**接口名称：** `getActivityList`

**描述：** 获取用户可参与的活动列表

**请求参数：** 无

**返回数据：**
```javascript
{
  success: true,
  data: [
    {
      _id: "活动ID",
      shopId: "店铺ID",
      shopName: "店铺名称",
      tag: "活动标签",
      content: "活动内容",
      reward: "奖励描述",
      goodsList: [
        {
          size: "数量",
          name: "物品名称"
        }
      ],
      claimedUsers: ["已领取用户ID列表"],
      hasClaimed: false,
      userStatus: "normal",
      createdAt: "创建时间",
      isDailyActivity: true
    }
  ]
}
```

### 2.2 领取活动奖励
**接口名称：** `claimActivityReward`

**描述：** 一键领取活动奖励

**请求参数：**
```javascript
{
  activityIds: ["活动ID1", "活动ID2"] // 活动ID数组
}
```

**返回数据：**
```javascript
{
  success: true,
  data: {
    claimedActivities: ["成功领取的活动ID"],
    failedActivities: [
      {
        activityId: "活动ID",
        reason: "失败原因"
      }
    ],
    addedItems: ["添加的物品记录"],
    totalClaimed: 2,
    totalFailed: 0
  },
  message: "成功领取 2 个活动，失败 0 个"
}
```

### 2.3 获取每日活动列表（管理员）
**接口名称：** `getDailyActivities`

**描述：** 管理员获取每日活动列表

**请求参数：**
```javascript
{
  shopId: 1 // 店铺ID
}
```

### 2.4 创建每日活动（管理员）
**接口名称：** `addDailyActivity`

**描述：** 管理员创建每日活动

**请求参数：**
```javascript
{
  shopId: 1,
  tag: "活动标签",
  content: "活动内容",
  reward: "奖励描述",
  goodsList: "1001,1003", // 物品ID，逗号分隔
  goodsSizeList: "2,1", // 对应数量，逗号分隔
  targetUsers: ["用户ID1", "用户ID2"] // 目标用户ID数组
}
```

### 2.5 更新每日活动（管理员）
**接口名称：** `updateDailyActivity`

**描述：** 管理员更新每日活动

**请求参数：**
```javascript
{
  activityId: "活动ID",
  shopId: 1,
  tag: "新活动标签",
  content: "新活动内容",
  reward: "新奖励描述",
  goodsList: "1001,1003",
  goodsSizeList: "2,1",
  targetUsers: ["用户ID1", "用户ID2"]
}
```

### 2.6 删除每日活动（管理员）
**接口名称：** `deleteDailyActivity`

**描述：** 管理员删除每日活动

**请求参数：**
```javascript
{
  activityId: "活动ID"
}
```

---

## 3. 积分系统接口

### 3.1 获取积分商城列表
**接口名称：** `getPointsShopList`

**描述：** 获取积分商城商品列表

**请求参数：** 无

**返回数据：**
```javascript
{
  success: true,
  data: [
    {
      _id: "商品ID",
      name: "商品名称",
      description: "商品描述",
      price: 100, // 积分价格
      imageUrl: "商品图片URL",
      stock: 50, // 库存
      category: "分类",
      shopId: 1,
      isDeleted: false
    }
  ]
}
```

### 3.2 购买商城商品
**接口名称：** `purchaseShopItem`

**描述：** 使用积分购买商城商品

**请求参数：**
```javascript
{
  itemId: "商品ID",
  quantity: 1 // 购买数量
}
```

### 3.3 获取用户背包
**接口名称：** `getUserBackpack`

**描述：** 获取用户背包物品

**请求参数：** 无

**返回数据：**
```javascript
{
  success: true,
  data: [
    {
      _id: "背包物品ID",
      userId: "用户ID",
      goodsId: "物品ID",
      quantity: 5, // 数量
      source: "来源",
      sourceId: "来源ID",
      storedAt: "存储时间",
      usedAt: null,
      isDeleted: false,
      goodsInfo: {
        itemName: "物品名称",
        itemImage: "物品图片",
        goodsType: 0 // 物品类型
      }
    }
  ]
}
```

### 3.4 使用背包积分
**接口名称：** `useBackpackPoints`

**描述：** 使用背包中的积分

**请求参数：**
```javascript
{
  quantity: 100 // 使用数量
}
```

### 3.5 获取背包积分
**接口名称：** `getBackpackPoints`

**描述：** 获取用户背包中的积分数量

**请求参数：** 无

---

## 4. 积分审核系统

### 4.1 存入积分申请
**接口名称：** `depositPoints`

**描述：** 用户申请存入积分

**请求参数：**
```javascript
{
  points: 1000, // 存入积分
  kills: 50, // 存入猎杀数
  playTime: 10 // 存入游戏时长（小时）
}
```

### 4.2 获取存入记录
**接口名称：** `getDepositRecords`

**描述：** 获取积分存入记录

**请求参数：**
```javascript
{
  status: "pending" // 可选：pending-待审核，approved-已通过，rejected-已拒绝
}
```

### 4.3 审核存入申请
**接口名称：** `reviewDeposit`

**描述：** 管理员审核积分存入申请

**请求参数：**
```javascript
{
  depositId: "存入记录ID",
  action: "approve", // approve-通过，reject-拒绝
  approvedPoints: 1000, // 审核通过的积分
  approvedKills: 50, // 审核通过的猎杀数
  approvedPlayTime: 10 // 审核通过的游戏时长
}
```

### 4.4 检查审核权限
**接口名称：** `checkIsReviewer`

**描述：** 检查当前用户是否有审核权限

**请求参数：** 无

---

## 5. 排行榜系统

### 5.1 获取排行榜
**接口名称：** `getLeaderboard`

**描述：** 获取用户排行榜

**请求参数：**
```javascript
{
  rankingType: "total", // total-总榜，monthly-月榜，weekly-周榜，daily-日榜
  dimension: "points", // points-积分，kills-猎杀数，playTime-游戏时长
  page: 1, // 页码
  pageSize: 10, // 每页数量
  startDate: "2024-01-01", // 可选，自定义开始日期
  endDate: "2024-01-31" // 可选，自定义结束日期
}
```

**返回数据：**
```javascript
{
  success: true,
  data: {
    rankingData: [
      {
        rank: 1,
        userId: "用户ID",
        username: "用户名",
        avatarUrl: "头像URL",
        points: 5000,
        kills: 200,
        playTime: 100,
        formattedPlayTime: "100.0小时"
      }
    ],
    pagination: {
      currentPage: 1,
      totalPages: 5,
      totalItems: 50,
      pageSize: 10
    },
    currentUserRank: {
      rank: 15,
      points: 3000,
      kills: 150,
      playTime: 80
    }
  }
}
```

### 5.2 更新用户排名
**接口名称：** `updateUserRankings`

**描述：** 自动更新用户排名（定时任务）

**请求参数：** 无

---

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| 400 | 请求参数错误 |
| 401 | 用户未登录或权限不足 |
| 403 | 操作被禁止 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 通用返回格式

### 成功响应
```javascript
{
  success: true,
  data: {
    // 具体数据
  },
  message: "操作成功" // 可选
}
```

### 失败响应
```javascript
{
  success: false,
  errMsg: "错误信息"
}
```

## 注意事项

1. 所有接口都需要用户登录后才能调用
2. 管理员接口需要相应的权限才能访问
3. 时间格式统一使用ISO 8601格式
4. 积分、猎杀数、游戏时长等数值类型为number
5. 用户ID、活动ID等标识符类型为string或number
6. 分页参数从1开始计数
7. 删除操作通常为软删除（设置isDeleted为true）

---

**文档版本：** v1.0  
**最后更新：** 2024年9月8日  
**维护者：** 开发团队