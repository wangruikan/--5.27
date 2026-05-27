# 游戏管理系统 API 接口文档 - 完整版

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

**请求参数：**
```javascript
{
  type: "getUserInfo"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    user: {
      _id: "用户ID", // 数据库中的唯一标识符
      _openid: "微信openid", // 微信用户的唯一标识
      username: "用户名", // 用户显示名称
      avatarUrl: "头像URL", // 用户头像图片链接
      gender: 1, // 性别：0-未知，1-男，2-女
      faction: "阵营", // 用户所属阵营（黑桃、红桃、梅花、方片）
      level: 15, // 用户等级
      exp: 2500, // 用户经验值
      title: "称号", // 用户称号
      matchesPlayed: 45, // 总游戏场次
      matchesWon: 32, // 胜利场次
      playTime: 120, // 游戏时长（小时）
      kills: 156, // 总击杀数
      points: 2800, // 用户积分
      shopId: 1, // 绑定的店铺ID
      permission: 3, // 用户权限：1-超级管理员，2-管理员，3-普通用户
      rank: 5, // 用户排名
      rankUpdatedAt: "排名更新时间", // 排名最后更新时间
      createdAt: "创建时间", // 账户创建时间
      updatedAt: "更新时间" // 最后更新时间
    }
  }
}
```

### 1.2 创建用户
**接口名称：** `createUser`

**描述：** 创建新用户（角色创建），新用户将自动绑定到第一个店铺（shopId: 1）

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

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    user: {
      _id: "用户ID", // 新创建用户的唯一标识符
      _openid: "微信openid", // 微信用户的唯一标识
      username: "用户名", // 用户显示名称
      avatarUrl: "头像URL", // 用户头像图片链接
      gender: 1, // 性别：0-未知，1-男，2-女
      faction: "黑桃", // 用户所属阵营
      level: 1, // 初始等级
      exp: 0, // 初始经验值
      title: "", // 初始称号
      matchesPlayed: 0, // 初始游戏场次
      matchesWon: 0, // 初始胜利场次
      playTime: 0, // 初始游戏时长（小时）
      kills: 0, // 初始击杀数
      points: 0, // 初始积分
      shopId: 1, // 初始店铺ID（默认绑定第一个店铺）
      permission: 3, // 用户权限：3-普通用户
      rank: 0, // 初始排名
      rankUpdatedAt: "创建时间", // 排名更新时间
      createdAt: "创建时间", // 账户创建时间
      updatedAt: "创建时间" // 最后更新时间
    }
  }
}
```


### 1.5 管理员更新用户（管理员）
**接口名称：** `updateUserByAdmin`

**描述：** 管理员更新用户信息

**请求参数：**
```javascript
{
  type: "updateUserByAdmin",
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

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    user: {
      _id: "用户ID", // 用户的唯一标识符
      _openid: "微信openid", // 微信用户的唯一标识
      username: "用户名", // 更新后的用户显示名称
      avatarUrl: "头像URL", // 更新后的用户头像图片链接
      gender: 1, // 更新后的性别：0-未知，1-男，2-女
      faction: "黑桃", // 更新后的用户所属阵营
      level: 15, // 用户等级
      exp: 2500, // 用户经验值
      title: "称号", // 更新后的用户称号
      matchesPlayed: 10, // 更新后的总游戏场次
      matchesWon: 8, // 更新后的胜利场次
      playTime: 50, // 更新后的游戏时长（小时）
      kills: 25, // 更新后的总击杀数
      points: 1000, // 更新后的用户积分
      shopId: 1, // 绑定的店铺ID
      permission: 3, // 用户权限：1-超级管理员，2-管理员，3-普通用户
      rank: "排名", // 更新后的用户排名
      rankUpdatedAt: "排名更新时间", // 排名最后更新时间
      createdAt: "创建时间", // 账户创建时间
      updatedAt: "更新时间" // 最后更新时间
    }
  },
  message: "用户信息更新成功" // 操作结果消息
}
```

### 1.6 管理员删除用户（管理员）
**接口名称：** `deleteUserByAdmin`

**描述：** 管理员删除用户

**请求参数：**
```javascript
{
  type: "deleteUserByAdmin",
  userId: "用户ID"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    deletedUser: {
      _id: "用户ID", // 被删除用户的唯一标识符
      username: "用户名", // 被删除用户的显示名称
      _openid: "微信openid" // 被删除用户的微信openid
    }
  },
  message: "用户删除成功" // 操作结果消息
}
```

### 1.7 获取用户列表（管理员）
**接口名称：** `getUserList`

**描述：** 获取用户列表（管理员功能）

**请求参数：**
```javascript
{
  type: "getUserList",
  shopId: 1 // 可选，店铺ID
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "用户ID", // 用户的唯一标识符
      _openid: "微信openid", // 微信用户的唯一标识
      username: "用户名", // 用户显示名称
      avatarUrl: "头像URL", // 用户头像图片链接
      gender: 1, // 性别：0-未知，1-男，2-女
      faction: "阵营", // 用户所属阵营
      level: 15, // 用户等级
      exp: 2500, // 用户经验值
      title: "称号", // 用户称号
      matchesPlayed: 45, // 总游戏场次
      matchesWon: 32, // 胜利场次
      playTime: 120, // 游戏时长（小时）
      kills: 156, // 总击杀数
      points: 2800, // 用户积分
      shopId: 1, // 绑定的店铺ID
      permission: 3, // 用户权限：1-超级管理员，2-管理员，3-普通用户
      rank: 5, // 用户排名
      rankUpdatedAt: "排名更新时间", // 排名最后更新时间
      createdAt: "创建时间", // 账户创建时间
      updatedAt: "更新时间" // 最后更新时间
    }
  ]
}
```

---

## 2. 活动管理接口

### 2.1 获取活动列表
**接口名称：** `getActivityList`

**描述：** 获取用户可参与的活动列表

**请求参数：**
```javascript
{
  type: "getActivityList"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "活动ID", // 活动的唯一标识符
      shopId: "店铺ID", // 活动所属店铺ID
      shopName: "店铺名称", // 活动所属店铺名称
      tag: "活动标签", // 活动分类标签
      content: "活动内容", // 活动详细描述
      reward: "奖励描述", // 奖励内容说明
      goodsList: [ // 奖励物品列表
        {
          size: "数量", // 物品数量
          name: "物品名称" // 物品名称
        }
      ],
      claimedUsers: ["已领取用户ID列表"], // 已领取该活动的用户ID数组
      hasClaimed: false, // 当前用户是否已领取
      userStatus: "normal", // 用户状态：normal-正常，banned-封禁
      createdAt: "创建时间", // 活动创建时间
      isDailyActivity: true // 是否为每日活动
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
  type: "claimActivityReward",
  activityIds: ["活动ID1", "活动ID2"] // 活动ID数组
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    claimedActivities: ["成功领取的活动ID"], // 成功领取的活动ID数组
    failedActivities: [ // 领取失败的活动列表
      {
        activityId: "活动ID", // 失败的活动ID
        reason: "失败原因" // 失败原因说明
      }
    ],
    addedItems: ["添加的物品记录"], // 添加到用户背包的物品记录
    totalClaimed: 2, // 成功领取的活动数量
    totalFailed: 0 // 领取失败的活动数量
  },
  message: "成功领取 2 个活动，失败 0 个" // 操作结果消息
}
```

### 2.3 获取每日活动列表（管理员）
**接口名称：** `getDailyActivities`

**描述：** 管理员获取每日活动列表（支持智能权限处理：超级管理员需指定店铺，店铺管理员自动使用本店）

**请求参数：**
```javascript
{
  type: "getDailyActivities",
  shopId: 1 // 店铺ID（可选：超级管理员传入指定店铺，店铺管理员不传则自动使用当前用户店铺）
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    activities: [
      {
        _id: "活动ID", // 活动的唯一标识符
        shopId: "店铺ID", // 活动所属店铺ID
        shopName: "店铺名称", // 活动所属店铺名称
        tag: "活动标签", // 活动分类标签
        content: "活动内容", // 活动详细描述
        reward: "奖励描述", // 奖励内容说明
        goodsList: [ // 奖励物品列表
          {
            size: "数量", // 物品数量
            name: "物品名称" // 物品名称
          }
        ],
        claimedUsers: ["已领取用户ID列表"], // 已领取该活动的用户ID数组
        targetUsers: ["目标用户ID列表"], // 活动目标用户ID数组
        createdAt: "创建时间", // 活动创建时间
        isDailyActivity: true // 是否为每日活动（此接口固定为true）
      }
    ],
    userPermission: 2, // 当前用户权限：1-超级管理员，2-管理员，3-普通用户
    currentShopId: 1, // 当前查询的店铺ID
    isSuperAdmin: false // 是否为超级管理员
  }
}
```

### 2.4 创建每日活动（管理员）
**接口名称：** `addDailyActivity`

**描述：** 管理员创建每日活动

**请求参数：**
```javascript
{
  type: "addDailyActivity",
  shopId: 1,
  tag: "活动标签",
  content: "活动内容",
  reward: "奖励描述",
  goodsList: "1001,1003", // 物品ID，逗号分隔
  goodsSizeList: "2,1", // 对应数量，逗号分隔
  targetUsers: ["用户ID1", "用户ID2"] // 目标用户ID数组
}
```



---

## 3. 积分系统接口

### 3.1 获取积分商城列表
**接口名称：** `getPointsShopList`

**描述：** 获取积分商城商品列表

**请求参数：**
```javascript
{
  type: "getPointsShopList"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "商品ID", // 商品的唯一标识符
      name: "商品名称", // 商品名称
      description: "商品描述", // 商品详细描述
      price: 100, // 商品价格（积分）
      imageUrl: "商品图片URL", // 商品图片链接
      category: "分类", // 商品分类
      shopId: 1, // 所属店铺ID
      isDeleted: false // 是否已删除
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
  type: "purchaseShopItem",
  itemId: "商品ID",
  quantity: 1 // 购买数量
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    purchaseRecord: {
      _id: "购买记录ID", // 购买记录的唯一标识符
      userId: "用户ID", // 购买用户ID
      itemId: "商品ID", // 购买的商品ID
      itemName: "商品名称", // 购买的商品名称
      quantity: 1, // 购买数量
      totalPrice: 100, // 总价格（积分）
      purchaseTime: "购买时间", // 购买时间
      status: "completed" // 购买状态：completed-完成，failed-失败
    },
    updatedUser: {
      points: 2700 // 购买后用户的剩余积分
    },
    addedToBackpack: {
      _id: "背包物品ID", // 添加到背包的物品ID
      userId: "用户ID", // 用户ID
      itemId: "商品ID", // 物品ID
      itemName: "商品名称", // 物品名称
      quantity: 1, // 物品数量
      addedAt: "添加时间" // 添加到背包的时间
    }
  },
  message: "购买成功，商品已添加到背包" // 操作结果消息
}
```

### 3.3 获取用户背包
**接口名称：** `getUserBackpack`

**描述：** 获取用户背包物品

**请求参数：**
```javascript
{
  type: "getUserBackpack"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "背包物品ID", // 背包物品的唯一标识符
      userId: "用户ID", // 用户ID
      goodsId: "物品ID", // 物品ID
      quantity: 5, // 物品数量
      source: "来源", // 物品来源（如：活动奖励、商城购买等）
      sourceId: "来源ID", // 来源记录ID
      storedAt: "存储时间", // 存储到背包的时间
      usedAt: null, // 使用时间，null表示未使用
      isDeleted: false, // 是否已删除
      goodsInfo: { // 物品详细信息
        itemName: "物品名称", // 物品名称
        itemImage: "物品图片", // 物品图片链接
        goodsType: 0 // 物品类型：0-普通物品，1-饮品券，2-门票，3-充值兑换券，4-积分，5-猎杀数，6-背包积分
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
  type: "useBackpackPoints",
  quantity: 100 // 使用数量
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    usedPoints: {
      quantity: 100, // 使用的积分数量
      usedAt: "使用时间" // 使用时间
    },
    updatedUser: {
      points: 2900 // 使用后用户的总积分
    },
    updatedBackpack: {
      remainingQuantity: 400 // 背包中剩余的积分数量
    }
  },
  message: "成功使用100积分，已添加到用户账户" // 操作结果消息
}
```

### 3.5 获取背包积分
**接口名称：** `getBackpackPoints`

**描述：** 获取用户背包中的积分数量

**请求参数：**
```javascript
{
  type: "getBackpackPoints"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    totalBackpackPoints: 500, // 背包中总积分数量
    backpackItems: [ // 背包中的积分物品列表
      {
        _id: "背包物品ID", // 背包物品的唯一标识符
        goodsId: "积分物品ID", // 积分物品ID
        quantity: 500, // 积分数量
        source: "活动奖励", // 来源
        sourceId: "活动ID", // 来源记录ID
        storedAt: "存储时间", // 存储到背包的时间
        usedAt: null, // 使用时间，null表示未使用
        isDeleted: false // 是否已删除
      }
    ]
  }
}
```

---

## 4. 积分审核系统

### 4.1 存入积分申请
**接口名称：** `depositPoints`

**描述：** 用户申请存入积分（用户只能申请积分和猎杀数，游戏时长由管理员审批时添加）

**请求参数：**
```javascript
{
  type: "depositPoints",
  points: 1000, // 存入积分
  kills: 50 // 存入猎杀数
}
```

### 4.2 获取存入记录
**接口名称：** `getDepositRecords`

**描述：** 获取积分存入记录

**请求参数：**
```javascript
{
  type: "getDepositRecords",
  status: "pending" // 可选：pending-待审核，approved-已通过，rejected-已拒绝
}
```

### 4.3 审核存入申请（管理员）
**接口名称：** `reviewDeposit`

**描述：** 管理员审核积分存入申请。除action和depositId外，其他参数均为可选，不传则使用用户原始申请值

**请求参数：**
```javascript
{
  type: "reviewDeposit",
  depositId: "存入记录ID", // 必需：要审核的存入记录ID
  action: "approve", // 必需：approve-通过，reject-拒绝
  approvedPoints: 1000, // 可选：审核通过的积分（不传则使用用户申请的积分）
  approvedKills: 50, // 可选：审核通过的猎杀数（不传则使用用户申请的猎杀数）
  approvedPlayTime: 120, // 可选：审核通过的游戏时长（分钟，不传则使用用户申请的时长）
  note: "审核备注" // 可选：审核备注信息
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    depositRecord: {
      _id: "存入记录ID", // 存入记录的唯一标识符
      userId: "用户ID", // 申请用户ID
      originalPoints: 1000, // 原始申请积分
      originalKills: 50, // 原始申请猎杀数
      originalPlayTime: 10, // 原始申请游戏时长
      approvedPoints: 1000, // 审核通过的积分
      approvedKills: 50, // 审核通过的猎杀数
      approvedPlayTime: 10, // 审核通过的游戏时长
      status: "approved", // 审核状态：pending-待审核，approved-已通过，rejected-已拒绝
      reviewTime: "审核时间", // 审核时间
      reviewerId: "审核员ID", // 审核员ID
      note: "审核备注" // 审核备注
    },
    updatedUser: {
      points: 3800, // 审核后用户积分
      kills: 206, // 审核后用户猎杀数
      playTime: 130 // 审核后用户游戏时长
    },
    createdActivity: {
      _id: "活动ID", // 创建的积分奖励活动ID（仅积分审核通过时）
      rewardType: "积分存放", // 奖励类型
      targetUsers: ["用户ID"] // 目标用户ID数组
    }
  },
  message: "审核完成，积分已通过活动发放，猎杀数和游戏时长已直接添加到用户账户" // 操作结果消息
}
```

### 4.4 检查审核权限
**接口名称：** `checkIsReviewer`

**描述：** 检查当前用户是否有审核权限

**请求参数：**
```javascript
{
  type: "checkIsReviewer"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    isReviewer: true, // 是否有审核权限
    userPermission: 2, // 用户权限级别：1-超级管理员，2-管理员，3-普通用户
    shopId: 1, // 用户所属店铺ID（管理员用户）
    canReview: true // 是否可以审核（基于权限和店铺）
  }
}
```

---

## 5. 排行榜系统

### 5.1 获取排行榜
**接口名称：** `getLeaderboard`

**描述：** 获取用户排行榜

**请求参数：**
```javascript
{
  type: "getLeaderboard",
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
  success: true, // 请求是否成功
  data: {
    rankingData: [ // 排行榜数据数组
      {
        rank: 1, // 排名
        userId: "用户ID", // 用户唯一标识
        username: "用户名", // 用户显示名称
        avatarUrl: "头像URL", // 用户头像链接
        points: 5000, // 用户积分
        kills: 200, // 用户猎杀数
        playTime: 100, // 游戏时长（小时）
        formattedPlayTime: "100.0小时" // 格式化的游戏时长显示
      }
    ],
    pagination: { // 分页信息
      currentPage: 1, // 当前页码
      totalPages: 5, // 总页数
      totalItems: 50, // 总记录数
      pageSize: 10 // 每页数量
    },
    currentUserRank: { // 当前用户排名信息
      rank: 15, // 当前用户排名
      points: 3000, // 当前用户积分
      kills: 150, // 当前用户猎杀数
      playTime: 80 // 当前用户游戏时长
    }
  }
}
```

---

## 6. 店铺管理接口

### 6.1 获取店铺列表
**接口名称：** `getShopList`

**描述：** 获取所有店铺列表

**请求参数：**
```javascript
{
  type: "getShopList"
}
```

### 6.2 获取用户店铺
**接口名称：** `getUserShop`

**描述：** 获取用户绑定的店铺信息

**请求参数：**
```javascript
{
  type: "getUserShop"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    shopId: 1, // 用户绑定的店铺ID
    shopName: "店铺名称", // 店铺名称
    shopInfo: {
      _id: "店铺ID", // 店铺唯一标识符
      name: "店铺名称", // 店铺名称
      description: "店铺描述", // 店铺描述
      address: "店铺地址", // 店铺地址
      phone: "联系电话", // 联系电话
      isActive: true // 店铺是否激活
    },
    userInfo: {
      _id: "用户ID", // 用户唯一标识符
      username: "用户名", // 用户名称
      permission: 2 // 用户权限：1-超级管理员，2-管理员，3-普通用户
    }
  }
}
```

### 6.3 绑定用户到店铺
**接口名称：** `bindUserToShop`

**描述：** 将用户绑定到指定店铺

**请求参数：**
```javascript
{
  type: "bindUserToShop",
  shopId: 1 // 店铺ID
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    user: {
      _id: "用户ID", // 用户的唯一标识符
      username: "用户名", // 用户显示名称
      shopId: 1, // 绑定后的店铺ID
      shopName: "店铺名称" // 绑定店铺的名称
    },
    previousShopId: null, // 之前绑定的店铺ID（如果之前没有绑定则为null）
    newShopId: 1 // 新绑定的店铺ID
  },
  message: "用户已成功绑定到店铺" // 操作结果消息
}
```

### 6.4 创建店铺（管理员）
**接口名称：** `createShop`

**描述：** 创建新店铺

**请求参数：**
```javascript
{
  type: "createShop",
  name: "店铺名称",
  description: "店铺描述",
  phone: "联系电话"
}
```

### 6.5 删除店铺（管理员）
**接口名称：** `deleteShop`

**描述：** 删除店铺

**请求参数：**
```javascript
{
  type: "deleteShop",
  shopId: 1 // 店铺ID
}
```

### 6.6 设置店铺管理员（管理员）
**接口名称：** `setShopAdmin`

**描述：** 设置用户为店铺管理员

**请求参数：**
```javascript
{
  type: "setShopAdmin",
  shopId: 1,
  userId: "用户ID"
}
```

### 6.7 移除店铺管理员（管理员）
**接口名称：** `removeShopAdmin`

**描述：** 移除店铺管理员权限

**请求参数：**
```javascript
{
  type: "removeShopAdmin",
  shopId: 1,
  userId: "用户ID"
}
```

### 6.8 获取店铺管理员列表（管理员）
**接口名称：** `getShopAdmins`

**描述：** 获取指定店铺的管理员列表

**请求参数：**
```javascript
{
  type: "getShopAdmins",
  shopId: 1 // 店铺ID
}
```

---

## 7. 权限管理接口

### 7.1 获取用户权限
**接口名称：** `getUserPermission`

**描述：** 获取用户权限信息

**请求参数：**
```javascript
{
  type: "getUserPermission"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    userId: "用户ID", // 用户唯一标识符
    username: "用户名", // 用户名称
    permission: 2, // 用户权限：1-超级管理员，2-管理员，3-普通用户
    permissionName: "管理员", // 权限名称
    shopId: 1, // 所属店铺ID（管理员用户）
    shopName: "店铺名称", // 所属店铺名称（管理员用户）
    canManageUsers: true, // 是否可以管理用户
    canManageActivities: true, // 是否可以管理活动
    canManageShops: false, // 是否可以管理店铺
    canReviewPoints: true // 是否可以审核积分
  }
}
```

### 7.2 更新用户权限（管理员）
**接口名称：** `updateUserPermission`

**描述：** 更新用户权限

**请求参数：**
```javascript
{
  type: "updateUserPermission",
  userId: "用户ID",
  permission: 2 // 1-超级管理员，2-管理员，3-普通用户
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    updatedUser: {
      _id: "用户ID", // 用户唯一标识符
      username: "用户名", // 用户名称
      permission: 2, // 更新后的权限级别
      permissionName: "管理员", // 权限名称
      shopId: 1, // 所属店铺ID
      shopName: "店铺名称", // 所属店铺名称
      updatedAt: "更新时间" // 权限更新时间
    },
    previousPermission: 3, // 之前的权限级别
    newPermission: 2, // 新的权限级别
    updatedBy: "操作者用户ID" // 执行权限更新的用户ID
  },
  message: "用户权限已成功更新" // 操作结果消息
}
```

---

## 8. 饮品管理接口

### 8.1 获取饮品列表
**接口名称：** `getDrinksList`

**描述：** 获取饮品列表（根据用户权限返回不同字段：普通用户返回基础信息，管理员返回完整信息）

**请求参数：**
```javascript
{
  type: "getDrinksList"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "饮品ID", // 饮品的唯一标识符
      name: "饮品名称", // 饮品名称
      description: "饮品描述", // 饮品描述
      price: 15, // 价格
      imageUrl: "图片URL", // 饮品图片
      category: "分类", // 饮品分类
      isAvailable: true, // 是否可购买
      stock: 100, // 库存数量
      totalSold: 50, // 总销量（仅管理员可见）
      createdAt: "创建时间", // 创建时间（仅管理员可见）
      updatedAt: "更新时间" // 更新时间（仅管理员可见）
    }
  ]
}
```

### 8.2 购买饮品
**接口名称：** `purchaseDrink`

**描述：** 购买饮品

**请求参数：**
```javascript
{
  type: "purchaseDrink",
  drinkId: "饮品ID",
  quantity: 1 // 购买数量
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    purchaseRecord: {
      _id: "购买记录ID", // 购买记录唯一标识符
      userId: "用户ID", // 购买用户ID
      drinkId: "饮品ID", // 饮品ID
      drinkName: "饮品名称", // 饮品名称
      quantity: 1, // 购买数量
      totalPrice: 15, // 总价格
      purchaseTime: "购买时间", // 购买时间
      status: "completed" // 购买状态
    },
    updatedUser: {
      _id: "用户ID", // 用户ID
      points: 485 // 购买后剩余积分
    },
    message: "饮品购买成功" // 操作结果消息
  }
}
```

### 8.3 添加饮品（管理员）
**接口名称：** `addDrink`

**描述：** 管理员添加饮品

**请求参数：**
```javascript
{
  type: "addDrink",
  name: "饮品名称",
  description: "饮品描述",
  price: 15, // 价格
  imageUrl: "图片URL",
  category: "分类"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    newDrink: {
      _id: "饮品ID", // 新创建的饮品ID
      name: "饮品名称", // 饮品名称
      description: "饮品描述", // 饮品描述
      price: 15, // 价格
      imageUrl: "图片URL", // 图片URL
      category: "分类", // 分类
      isAvailable: true, // 是否可用
      stock: 0, // 初始库存
      createdAt: "创建时间" // 创建时间
    },
    message: "饮品添加成功" // 操作结果消息
  }
}
```

### 8.4 更新饮品（管理员）
**接口名称：** `updateDrink`

**描述：** 管理员更新饮品信息

**请求参数：**
```javascript
{
  type: "updateDrink",
  drinkId: "饮品ID",
  name: "新饮品名称",
  description: "新描述",
  price: 20,
  imageUrl: "新图片URL",
  category: "新分类"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    updatedDrink: {
      _id: "饮品ID", // 饮品ID
      name: "新饮品名称", // 更新后的名称
      description: "新描述", // 更新后的描述
      price: 20, // 更新后的价格
      imageUrl: "新图片URL", // 更新后的图片
      category: "新分类", // 更新后的分类
      updatedAt: "更新时间" // 更新时间
    },
    message: "饮品信息更新成功" // 操作结果消息
  }
}
```

### 8.5 删除饮品（管理员）
**接口名称：** `deleteDrink`

**描述：** 管理员删除饮品

**请求参数：**
```javascript
{
  type: "deleteDrink",
  drinkId: "饮品ID"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    deletedDrink: {
      _id: "饮品ID", // 被删除的饮品ID
      name: "饮品名称", // 饮品名称
      deletedAt: "删除时间" // 删除时间
    },
    message: "饮品删除成功" // 操作结果消息
  }
}
```


---

## 9. 积分商城管理接口

### 9.1 添加积分商城商品（管理员）
**接口名称：** `addPointsShopItem`

**描述：** 管理员添加积分商城商品

**请求参数：**
```javascript
{
  name: "商品名称",
  description: "商品描述",
  price: 100, // 积分价格
  imageUrl: "商品图片URL",
  category: "分类"
}
```

### 9.2 更新积分商城商品（管理员）
**接口名称：** `updatePointsShopItem`

**描述：** 管理员更新积分商城商品

**请求参数：**
```javascript
{
  itemId: "商品ID",
  name: "新商品名称",
  description: "新描述",
  price: 150,
  imageUrl: "新图片URL",
  category: "新分类"
}
```

### 9.3 删除积分商城商品（管理员）
**接口名称：** `deletePointsShopItem`

**描述：** 管理员删除积分商城商品

**请求参数：**
```javascript
{
  itemId: "商品ID"
}
```

### 9.4 获取积分商城管理列表（管理员）
**接口名称：** `getPointsShopItemsForAdmin`

**描述：** 管理员获取积分商城管理列表

**请求参数：**
```javascript
{
  type: "getPointsShopItemsForAdmin",
  shopId: 1 // 可选：店铺ID（超级管理员可指定，管理员自动使用本店）
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: [
    {
      _id: "商品ID", // 商品的唯一标识符
      goodsId: "物品ID", // 关联的物品ID
      shopId: 1, // 所属店铺ID
      shopName: "店铺名称", // 店铺名称
      itemName: "物品名称", // 物品名称
      itemImage: "物品图片URL", // 物品图片链接
      goodsType: 0, // 物品类型：0-普通物品，1-饮品券，2-门票，3-充值兑换券，4-积分，5-猎杀数，6-背包积分
      oldPrice: 0, // 原价
      price: 100, // 商品价格（积分）
      createdAt: "创建时间" // 创建时间
    }
  ],
  total: 5 // 商品总数
}
```

---

## 10. 物品管理接口

### 10.1 获取物品列表
**接口名称：** `getGoodsList`

**描述：** 获取物品列表

**请求参数：**
```javascript
{
  type: "getGoodsList"
}
```

**返回数据：**
```javascript
{
  success: true,
  data: [
    {
      _id: "物品ID",
      itemName: "物品名称",
      itemImage: "物品图片URL",
      goodsType: 0, // 0-普通物品，1-饮品券，2-门票，3-充值兑换券，4-积分，5-猎杀数，6-背包积分
      isDeleted: false
    }
  ]
}
```

---

## 11. 充值系统接口

### 11.1 创建充值订单
**接口名称：** `createRechargeOrder`

**描述：** 创建充值订单

**请求参数：**
```javascript
{
  amount: 100, // 充值金额
  specId: "充值规格ID"
}
```

### 11.2 获取充值记录
**接口名称：** `getRechargeRecords`

**描述：** 获取用户充值记录

**请求参数：**
```javascript
{
  type: "getRechargeRecords"
}
```

### 11.3 获取充值规格
**接口名称：** `getRechargeSpecs`

**描述：** 获取充值规格列表

**请求参数：**
```javascript
{
  type: "getRechargeSpecs"
}
```

### 11.4 添加充值规格（管理员）
**接口名称：** `addRechargeSpec`

**描述：** 管理员添加充值规格（支持两种类型：金额充值积分、积分/金额购买门票）

**请求参数：**
```javascript
{
  type: "addRechargeSpec",
  specType: 1, // 规格类型：1-金额充值积分，2-积分/金额购买门票
  name: "规格名称", // 规格名称
  price: 100, // 价格（类型1：充值金额，类型2：积分购买价格）
  points: 120, // 获得的积分数量（类型1时必需，类型2时不需要传）
  moneyPrice: 10, // 金额购买价格（类型2时必需，类型1时不需要传）
  originalPrice: 100, // 原价（可选，用于显示折扣）
  description: "规格描述" // 规格描述
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    message: "充值规格添加成功", // 操作结果消息
    spec: {
      id: 1, // 规格ID
      type: 1, // 规格类型：1-金额充值积分，2-积分/金额购买门票
      name: "规格名称", // 规格名称
      price: 100, // 价格
      points: 120, // 积分数量（类型1时），门票固定为1张（类型2时）
      moneyPrice: 20, // 金额购买价格（类型2时），类型1时为空
      originalPrice: 100, // 原价
      description: "规格描述", // 规格描述
      sort: 1, // 排序
      status: "active", // 状态
      createTime: "创建时间" // 创建时间
    }
  }
}
```

### 11.5 更新充值规格（管理员）
**接口名称：** `updateRechargeSpec`

**描述：** 管理员更新充值规格

**请求参数：**
```javascript
{
  type: "updateRechargeSpec",
  specId: "规格ID", // 要更新的规格ID
  specType: 1, // 规格类型：1-金额充值积分，2-积分/金额购买门票
  name: "新规格名称", // 规格名称
  price: 200, // 价格（类型1：充值金额，类型2：积分购买价格）
  points: 250, // 获得的积分数量（类型1时必需，类型2时不需要传）
  moneyPrice: 20, // 金额购买价格（类型2时必需，类型1时不需要传）
  originalPrice: 200, // 原价（可选，用于显示折扣）
  description: "新描述" // 规格描述
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    message: "充值规格更新成功", // 操作结果消息
    spec: {
      id: 1, // 规格ID
      type: 1, // 规格类型：1-金额充值积分，2-积分/金额购买门票
      name: "新规格名称", // 规格名称
      price: 200, // 价格
      points: 250, // 积分数量（类型1时），门票固定为1张（类型2时）
      originalPrice: 200, // 原价
      description: "新描述", // 规格描述
      sort: 1, // 排序
      status: "active", // 状态
      createTime: "创建时间", // 创建时间
      updateTime: "更新时间" // 更新时间
    }
  }
}
```

### 11.6 删除充值规格（管理员）
**接口名称：** `deleteRechargeSpec`

**描述：** 管理员删除充值规格

**请求参数：**
```javascript
{
  type: "deleteRechargeSpec",
  specId: "规格ID" // 要删除的规格ID
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    message: "充值规格删除成功" // 操作结果消息
  }
}
```

---

## 12. 门票系统接口

### 12.1 购买门票
**接口名称：** `purchaseTicket`

**描述：** 购买游戏门票（支持积分购买和微信支付）

**请求参数：**

```javascript
{
  type: "purchaseTicket",
  usePoints: true, // true-积分购买，false-微信支付
  value: 100 // 积分数或金额
}
```

**返回数据：**

```javascript
{
  success: true, // 请求是否成功
  data: {
    purchaseRecord: {
      _id: "购买记录ID", // 购买记录的唯一标识符
      userId: "用户ID", // 购买用户ID
      ticketId: 1004, // 门票物品ID
      quantity: 1, // 购买数量
      paymentMethod: "积分", // 支付方式：积分/微信支付
      amount: 100, // 支付金额或积分
      purchasedAt: "购买时间" // 购买时间
    },
    updatedUser: {
      _id: "用户ID", // 用户唯一标识符
      username: "用户名", // 用户名称
      points: 900 // 购买后的积分余额
    },
    addedToBackpack: {
      _id: "背包物品ID", // 背包物品的唯一标识符
      userId: "用户ID", // 用户ID
      goodsId: 1004, // 门票物品ID
      quantity: 1, // 门票数量
      source: "购买门票", // 来源
      storedAt: "存储时间" // 存储时间
    },
    message: "门票购买成功" // 操作结果消息
  }
}
```

### 12.2 使用门票预约
**接口名称：** `bookWithTicket`

**描述：** 使用门票进行预约

**请求参数：**
```javascript
{
  type: "bookWithTicket",
  bookingTime: "2024-01-20 14:00:00", // 预约时间，格式：YYYY-MM-DD HH:mm:ss
  session: "下午场" // 场次信息
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    message: "预约成功", // 操作结果消息
    bookingId: "预约记录ID", // 预约记录的唯一标识符
    bookingTime: "2024-01-20 14:00:00", // 预约时间
    session: "下午场", // 场次信息
    remainingTickets: 0, // 剩余门票数量
    rewards: {
      drinkCoupons: 1, // 获得的饮品券数量
      rechargeCoupon: 1 // 获得的充值兑换券数量
    }
  }
}
```

### 12.3 获取我的预约记录
**接口名称：** `getUserBookings`

**描述：** 获取当前用户的预约记录列表

**请求参数：**
```javascript
{
  type: "getUserBookings"
}
```

**返回数据：**
```javascript
{
  success: true, // 请求是否成功
  data: {
    bookings: [
      {
        _id: "预约记录ID", // 预约记录的唯一标识符
        time: "2024-01-20T14:00:00.000Z", // 预约时间
        session: "下午场", // 场次信息
        createdAt: "2024-01-19T10:30:00.000Z", // 创建时间
        status: "upcoming" // 状态：upcoming-即将到来，completed-已完成
      }
    ],
    total: 1 // 预约记录总数
  }
}
```

---

## 13. 签到系统接口

### 13.1 用户签到
**接口名称：** `userSignIn`

**描述：** 用户每日签到

**请求参数：**
```javascript
{
  type: "userSignIn"
}
```

### 13.2 获取签到记录
**接口名称：** `getUserSignInRecords`

**描述：** 获取用户签到记录

**请求参数：**
```javascript
{
  type: "getUserSignInRecords"
}
```

---

## 14. 数据管理接口

### 14.1 插入测试数据（管理员）
**接口名称：** `insertTestData`

**描述：** 插入系统测试数据

**请求参数：**
```javascript
{
  type: "insertTestData"
}
```

**返回数据：**
```javascript
{
  success: true,
  message: "测试数据插入成功",
  data: {
    summary: {
      users: 1,
      characters: 1,
      shops: 2,
      goods: 9,
      dailyActivities: 6,
      pointsLogs: 0,
      pointsShop: 0,
      backpacks: 0,
      userActivityStates: 1
    }
  }
}
```

### 14.2 清空游戏数据库（管理员）
**接口名称：** `clearGamesDatabase`

**描述：** 清空游戏数据库（危险操作）

**请求参数：**
```javascript
{
  type: "clearGamesDatabase"
}
```

---

## 15. 用户行为记录接口

> **注意：** 用户行为记录由后端自动执行，前端无需调用相关接口。当用户执行各种操作时（如购买、签到、充值等），系统会自动记录相应的行为日志。

### 15.2 获取用户行为记录（管理员）
**接口名称：** `getUserActionRecords`

**描述：** 获取用户行为记录

**请求参数：**
```javascript
{
  type: "getUserActionRecords"
}
```

### 15.3 获取用户行为统计（管理员）
**接口名称：** `getUserActions`

**描述：** 获取用户行为统计

**请求参数：**
```javascript
{
  type: "getUserActions"
}
```

---

## 16. 二维码生成接口

### 16.1 生成服务号二维码（管理员）
**接口名称：** `generateServiceAccountQRCode`

**描述：** 生成服务号二维码

**请求参数：**
```javascript
{
  scene: "场景值",
  page: "页面路径"
}
```

### 16.2 获取用户二维码（管理员）
**接口名称：** `getUserQRCodes`

**描述：** 获取用户二维码列表

**请求参数：**
```javascript
{
  type: "getUserQRCodes"
}
```

---

## 17. 系统工具接口

### 17.1 获取OpenID（管理员）
**接口名称：** `getOpenId`

**描述：** 获取当前用户的OpenID

**请求参数：**
```javascript
{
  type: "getOpenId"
}
```

### 17.2 获取小程序码（管理员）
**接口名称：** `getMiniProgramCode`

**描述：** 获取小程序码

**请求参数：**
```javascript
{
  type: "getMiniProgramCode"
}
```

### 17.3 创建集合（管理员）
**接口名称：** `createCollection`

**描述：** 创建数据库集合

**请求参数：**
```javascript
{
  type: "createCollection"
}
```

---

## 18. 活动管理工具接口

### 18.1 删除已领取活动
**接口名称：** `deleteClaimedActivities`

**描述：** 用户一键删除自己已领取的活动

**请求参数：**
```javascript
{
  type: "deleteClaimedActivities"
}
```

### 18.2 恢复已删除活动（管理员）
**接口名称：** `restoreDeletedActivities`

**描述：** 恢复已删除的活动

**请求参数：**
```javascript
{
  type: "restoreDeletedActivities"
}
```

### 18.3 测试过期兑换券（管理员）
**接口名称：** `testExpiredCoupons`

**描述：** 测试过期兑换券处理

**请求参数：**
```javascript
{
  type: "testExpiredCoupons"
}
```

### 18.4 检查过期兑换券（管理员）
**接口名称：** `checkExpiredCoupons`

**描述：** 检查并处理过期兑换券

**请求参数：**
```javascript
{
  type: "checkExpiredCoupons"
}
```

---

## 19. 基础数据操作接口

### 19.1 查询记录
**接口名称：** `selectRecord`

**描述：** 查询销售记录

**请求参数：**
```javascript
{
  type: "selectRecord"
}
```

### 19.2 更新记录
**接口名称：** `updateRecord`

**描述：** 更新销售记录

**请求参数：**
```javascript
{
  data: [
    {
      _id: "记录ID",
      sales: 100 // 新的销售数据
    }
  ]
}
```

### 19.3 插入记录
**接口名称：** `insertRecord`

**描述：** 插入新的销售记录

**请求参数：**
```javascript
{
  data: {
    region: "地区",
    city: "城市",
    sales: 100 // 销售数据
  }
}
```

### 19.4 删除记录
**接口名称：** `deleteRecord`

**描述：** 删除销售记录

**请求参数：**
```javascript
{
  data: {
    _id: "记录ID"
  }
}
```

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

## 数据字段说明

### 用户权限级别
- `1`: 超级管理员 - 可以管理所有店铺和用户
- `2`: 管理员 - 可以管理自己店铺的用户和活动
- `3`: 普通用户 - 只能查看和参与活动

### 物品类型
- `0`: 普通物品
- `1`: 饮品券
- `2`: 门票
- `3`: 充值兑换券
- `4`: 积分
- `5`: 猎杀数
- `6`: 背包积分

### 活动状态
- `normal`: 正常状态
- `claimed`: 已领取
- `deleted`: 已删除

### 审核状态
- `pending`: 待审核
- `approved`: 已通过
- `rejected`: 已拒绝

## 注意事项

1. 所有接口都需要用户登录后才能调用
2. 管理员接口需要相应的权限才能访问
3. 时间格式统一使用ISO 8601格式
4. 积分、猎杀数、游戏时长等数值类型为number
5. 用户ID、活动ID等标识符类型为string或number
6. 分页参数从1开始计数
7. 删除操作通常为软删除（设置isDeleted为true）
8. 积分奖励通过活动形式发放，需要用户手动领取
9. 猎杀数和游戏时长审核通过后直接添加到用户账户
10. 排行榜只显示普通用户，不包含管理员

---

**文档版本：** v1.0  
**最后更新：** 2024年9月8日  
**维护者：** 开发团队
