# 游戏管理系统 API 接口文档

## 基础信息

- **环境ID**: `cloud1-7g99gvjq5b86fa16`
- **云函数名**: `quickstartFunctions`
- **数据库**: 云开发数据库，使用 `games` 集合
- **调用方式**: `wx.cloud.callFunction`

## 通用响应格式

```json
{
  "success": true/false,
  "data": {}, // 成功时返回数据
  "errMsg": "错误信息" // 失败时返回错误信息
}
```

## 1. 用户相关接口

### 1.1 获取用户信息
**接口名称**: `getUserInfo`

**请求参数**:
```json
{
  "type": "getUserInfo",
  "code": "string" // 微信登录code
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "123456",
      "_openid": "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg",
      "username": "张三",
      "avatarUrl": "https://...",
      "gender": 1,
      "faction": "黑桃",
      "address": "北京市",
      "level": 1,
      "exp": 0,
      "title": "新手",
      "matchesPlayed": 0,
      "matchesWon": 0,
      "playTime": 0,
      "kills": 0,
      "points": 1000,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    },
    "character": {
      "_id": "789",
      "userId": "123456",
      "name": "黑桃战士",
      "imageUrl": "https://..."
    }
  }
}
```

### 1.2 创建用户
**接口名称**: `createUser`

**请求参数**:
```json
{
  "type": "createUser",
  "username": "string",
  "avatarUrl": "string",
  "gender": 1, // 0=未知,1=男,2=女
  "faction": "string", // 阵营
  "address": "string"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "用户创建成功",
    "user": {...},
    "character": {...}
  }
}
```

## 2. 活动相关接口

### 2.1 获取活动列表
**接口名称**: `getActivityList`

**请求参数**:
```json
{
  "type": "getActivityList"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "1001",
      "tag": "每日签到",
      "content": "每日签到可获得积分奖励",
      "reward": "积分 x100",
      "goodsList": ["1001"],
      "goodsSizeList": ["100"],
      "claimedUsers": [],
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2.2 领取活动奖励
**接口名称**: `claimActivityReward`

**请求参数**:
```json
{
  "type": "claimActivityReward",
  "activityIds": ["1001", "1002"] // 活动ID数组
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "领取成功",
    "totalClaimed": 2,
    "totalFailed": 0,
    "addedItems": [
      {
        "goodsId": "1001",
        "name": "积分",
        "size": "100",
        "quantity": 100
      }
    ],
    "pointsChange": 100,
    "killsChange": 0
  }
}
```

## 3. 积分商城相关接口

### 3.1 获取积分商城列表
**接口名称**: `getPointsShopList`

**请求参数**:
```json
{
  "type": "getPointsShopList"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "2001",
      "goodsId": "1001",
      "oldPrice": 200,
      "price": 150,
      "goodsInfo": {
        "_id": "1001",
        "itemName": "高级装备",
        "itemImage": "https://...",
        "goodsType": 0
      }
    }
  ]
}
```

### 3.2 购买商城商品
**接口名称**: `purchaseShopItem`

**请求参数**:
```json
{
  "type": "purchaseShopItem",
  "goodsId": "1001"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "购买成功",
    "pointsCost": 150,
    "remainingPoints": 850
  }
}
```

## 4. 背包相关接口

### 4.1 获取用户背包
**接口名称**: `getUserBackpack`

**请求参数**:
```json
{
  "type": "getUserBackpack",
  "goodsType": 0 // 可选，物品类型筛选：0=普通物品,1=饮品券,2=门票,3=充值兑换券,4=积分,5=猎杀数
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "3001",
      "userId": "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg",
      "goodsId": "1001",
      "quantity": 5,
      "goodsInfo": {
        "_id": "1001",
        "itemName": "高级装备",
        "itemImage": "https://...",
        "goodsType": 0
      }
    }
  ]
}
```

## 5. 饮品相关接口

### 5.1 获取饮品列表
**接口名称**: `getDrinksList`

**请求参数**:
```json
{
  "type": "getDrinksList"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "4001",
      "name": "可乐",
      "imageUrl": "https://...",
      "price": 5,
      "description": "冰镇可乐"
    }
  ]
}
```

### 5.2 购买饮品
**接口名称**: `purchaseDrink`

**请求参数**:
```json
{
  "type": "purchaseDrink",
  "drinkId": "4001",
  "paymentType": "points" // points=积分支付, coupon=饮品券支付
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "购买成功",
    "drinkName": "可乐",
    "cost": 5
  }
}
```

## 6. 门票相关接口

### 6.1 购买门票
**接口名称**: `purchaseTicket`

**请求参数**:
```json
{
  "type": "purchaseTicket",
  "usePoints": true,  // true=积分购买, false=微信支付
  "value": 5000       // 积分数或金额（根据usePoints决定）
}
```

**响应数据**:
```json
{
  "success": true,
  "data": {
    "message": "门票购买成功",
    "ticketName": "门票",
    "paymentType": "积分支付",
    "cost": "5000积分",
    "remainingPoints": 15000,
    "remainingTickets": 3
  }
}
```

### 6.2 门票预约
**接口名称**: `bookWithTicket`

**请求参数**:
```json
{
  "type": "bookWithTicket",
  "date": "2024-01-15", // 预约日期
  "session": "14:00" // 场次：14:00 或 21:00
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "预约成功",
    "bookingId": "5001",
    "rewards": {
      "drinkCoupon": 1,
      "rechargeCoupon": 1
    }
  }
}
```

## 7. 预约相关接口

## 8. 积分存取相关接口

### 8.1 积分存放申请
**接口名称**: `depositPoints`

**请求参数**:
```json
{
  "type": "depositPoints",
  "points": 100, // 积分数
  "kills": 50 // 猎杀数（可选）
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "存放申请已提交，等待审核",
    "depositId": "6001"
  }
}
```

### 8.2 积分取出
**接口名称**: `withdrawPoints`

**请求参数**:
```json
{
  "type": "withdrawPoints",
  "points": 50 // 取出积分数
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "取出成功",
    "withdrawnPoints": 50,
    "remainingPoints": 950
  }
}
```

### 8.3 获取审核记录
**接口名称**: `getDepositRecords`

**请求参数**:
```json
{
  "type": "getDepositRecords"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "6001",
      "userId": "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg",
      "username": "张三",
      "points": 100,
      "kills": 50,
      "status": "pending", // pending, approved, rejected
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### 8.4 审核积分申请
**接口名称**: `reviewDeposit`

**请求参数**:
```json
{
  "type": "reviewDeposit",
  "depositId": "6001",
  "action": "approve", // approve=通过, reject=拒绝
  "approvedPoints": 120, // 可选，审核后的积分数
  "approvedKills": 60, // 可选，审核后的猎杀数
  "playTime": 2.5 // 可选，添加的游戏时长
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "审核通过",
    "originalPoints": 100,
    "originalKills": 50,
    "approvedPoints": 120,
    "approvedKills": 60,
    "playTime": 2.5
  }
}
```

### 8.5 检查审核员权限
**接口名称**: `checkIsReviewer`

**请求参数**:
```json
{
  "type": "checkIsReviewer"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "isReviewer": true,
    "currentOpenid": "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg"
  }
}
```

## 9. 充值规格相关接口

### 9.1 获取充值规格列表
**接口名称**: `getRechargeSpecs`

**请求参数**:
```json
{
  "type": "getRechargeSpecs",
  "filterType": "recharge" // 可选：recharge=充值类型, ticket=门票类型
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "type": 1, // 1=充值类型, 2=门票类型
      "name": "1000积分",
      "price": 128,
      "points": 1000,
      "originalPrice": 150,
      "sort": 1,
      "status": "active",
      "createTime": "2024-01-01T00:00:00.000Z"
    },
    {
      "id": 6,
      "type": 2,
      "name": "门票",
      "price": 58,
      "points": 5000,
      "originalPrice": 80,
      "description": "可参加线下活动",
      "sort": 6,
      "status": "active",
      "createTime": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## 10. 充值相关接口

### 10.1 创建充值订单
**接口名称**: `createRechargeOrder`

**请求参数**:
```json
{
  "type": "createRechargeOrder",
  "amount": 10.00, // 充值金额（元）
  "points": 1000 // 充值积分
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "orderNo": "RECHARGE_1704067200000_abc123",
    "payParams": {
      "timeStamp": "1704067200",
      "nonceStr": "abc123def456",
      "package": "prepay_id=wx123456789",
      "signType": "MD5",
      "paySign": "ABCDEF123456789"
    },
    "amount": 10.00,
    "points": 1000
  }
}
```

### 10.2 查询充值订单状态
**接口名称**: `queryRechargeOrder`

**请求参数**:
```json
{
  "type": "queryRechargeOrder",
  "orderNo": "RECHARGE_1704067200000_abc123"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "orderNo": "RECHARGE_1704067200000_abc123",
    "status": "success", // pending, success, failed
    "amount": 10.00,
    "points": 1000
  }
}
```

### 10.3 获取充值记录
**接口名称**: `getRechargeRecords`

**请求参数**:
```json
{
  "type": "getRechargeRecords"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "_id": 1704067200000,
      "userId": "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg",
      "orderNo": "RECHARGE_1704067200000_abc123",
      "amount": 10.00,
      "points": 1000,
      "status": "success",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

## 11. 数据管理接口

### 11.1 插入测试数据
**接口名称**: `insertTestData`

**请求参数**:
```json
{
  "type": "insertTestData"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "测试数据插入成功",
    "insertedItems": 8
  }
}
```

### 11.2 清空数据库
**接口名称**: `clearGamesDatabase`

**请求参数**:
```json
{
  "type": "clearGamesDatabase"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "数据库清空成功"
  }
}
```

## 12. 定时任务接口

### 12.1 检查过期券
**接口名称**: `checkExpiredCoupons`

**请求参数**:
```json
{
  "type": "checkExpiredCoupons"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "message": "过期券检查完成",
    "expiredCount": 2
  }
}
```

## 错误码说明

| 错误码 | 说明 |
|--------|------|
| `USER_NOT_FOUND` | 用户不存在 |
| `INSUFFICIENT_POINTS` | 积分不足 |
| `INSUFFICIENT_ITEMS` | 物品数量不足 |
| `ALREADY_CLAIMED` | 已领取过 |
| `INVALID_PARAMS` | 参数错误 |
| `DATABASE_ERROR` | 数据库错误 |
| `PAYMENT_FAILED` | 支付失败 |
| `ORDER_NOT_FOUND` | 订单不存在 |
| `NOT_REVIEWER` | 无审核权限 |
| `ALREADY_SIGNED_IN` | 今日已签到 |

## 数据库结构

### games 集合结构
```json
{
  "_id": "games_collection_id",
  "users": [
    {
      "_id": "user_id",
      "_openid": "openid",
      "username": "用户名",
      "avatarUrl": "头像URL",
      "gender": 1,
      "faction": "阵营",
      "address": "地址",
      "level": 1,
      "exp": 0,
      "title": "头衔",
      "matchesPlayed": 0,
      "matchesWon": 0,
      "playTime": 0,
      "kills": 0,
      "points": 1000,
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "characters": [...],
  "dailyActivities": [...],
  "goods": [...],
  "backpacks": [...],
  "drinks": [...],
  "bookings": [...],
  "recharges": [...],
  "rechargeSpecs": [...],
  "depositRecords": [...],
  "pointsLogs": [...],
  "pointsShop": [...],
  "signInRecords": [...],
  "qrCodes": [...]
}
```

## 调用示例

### JavaScript 调用示例
```javascript
// 获取用户信息
const result = await wx.cloud.callFunction({
  name: 'quickstartFunctions',
  data: {
    type: 'getUserInfo',
    code: 'wx_login_code'
  }
});

if (result.result.success) {
  console.log('用户信息:', result.result.data);
} else {
  console.error('错误:', result.result.errMsg);
}
```

### 小程序端调用
```javascript
// 在页面中调用
Page({
  async getUserInfo() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'quickstartFunctions',
        data: {
          type: 'getUserInfo'
        }
      });
      
      if (result.result.success) {
        this.setData({
          userInfo: result.result.data.user
        });
      }
    } catch (error) {
      console.error('调用失败:', error);
    }
  }
});
```

## 注意事项

1. **环境配置**: 确保小程序已配置正确的云开发环境ID
2. **权限设置**: 部分接口需要用户登录后才能调用
3. **数据格式**: 所有时间字段使用ISO 8601格式
4. **错误处理**: 建议对所有接口调用进行错误处理
5. **沙箱环境**: 充值功能使用微信支付沙箱环境，仅用于测试
6. **审核权限**: 积分审核功能仅限指定openid用户使用

## 更新日志

- **v1.0.0** (2024-01-01): 初始版本，包含基础功能
- **v1.1.0** (2024-01-15): 新增充值功能
- **v1.2.0** (2024-01-30): 优化审核流程
- **v1.3.0** (2024-01-31): 新增每日签到功能
- **v1.4.0** (2024-08-31): 新增门票购买功能，简化参数传递
