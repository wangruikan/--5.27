const cloud = require("wx-server-sdk");
cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV,
});

const db = cloud.database();
// 获取openid
const getOpenId = async () => {
  // 获取基础信息
  const wxContext = cloud.getWXContext();
  return {
    openid: wxContext.OPENID,
    appid: wxContext.APPID,
    unionid: wxContext.UNIONID,
  };
};

// 获取小程序二维码
const getMiniProgramCode = async () => {
  // 获取小程序二维码的buffer
  const resp = await cloud.openapi.wxacode.get({
    path: "pages/index/index",
  });
  const { buffer } = resp;
  // 将图片上传云存储空间
  const upload = await cloud.uploadFile({
    cloudPath: "code.png",
    fileContent: buffer,
  });
  return upload.fileID;
};

// 创建集合
const createCollection = async () => {
  try {
    // 创建集合
    await db.createCollection("sales");
    await db.collection("sales").add({
      // data 字段表示需新增的 JSON 数据
      data: {
        region: "华东",
        city: "上海",
        sales: 11,
      },
    });
    await db.collection("sales").add({
      // data 字段表示需新增的 JSON 数据
      data: {
        region: "华东",
        city: "南京",
        sales: 11,
      },
    });
    await db.collection("sales").add({
      // data 字段表示需新增的 JSON 数据
      data: {
        region: "华南",
        city: "广州",
        sales: 22,
      },
    });
    await db.collection("sales").add({
      // data 字段表示需新增的 JSON 数据
      data: {
        region: "华南",
        city: "深圳",
        sales: 22,
      },
    });
    return {
      success: true,
    };
  } catch (e) {
    // 这里catch到的是该collection已经存在，从业务逻辑上来说是运行成功的，所以catch返回success给前端，避免工具在前端抛出异常
    return {
      success: true,
      data: "create collection success",
    };
  }
};

// 查询数据
const selectRecord = async () => {
  // 返回数据库查询结果
  return await db.collection("sales").get();
};

// 更新数据
const updateRecord = async (event) => {
  try {
    // 遍历修改数据库信息
    for (let i = 0; i < event.data.length; i++) {
      await db
        .collection("sales")
        .where({
          _id: event.data[i]._id,
        })
        .update({
          data: {
            sales: event.data[i].sales,
          },
        });
    }
    return {
      success: true,
      data: event.data,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 新增数据
const insertRecord = async (event) => {
  try {
    const insertRecord = event.data;
    // 插入数据
    await db.collection("sales").add({
      data: {
        region: insertRecord.region,
        city: insertRecord.city,
        sales: Number(insertRecord.sales),
      },
    });
    return {
      success: true,
      data: event.data,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 删除数据
const deleteRecord = async (event) => {
  try {
    await db
      .collection("sales")
      .where({
        _id: event.data._id,
      })
      .remove();
    return {
      success: true,
    };
  } catch (e) {
    return {
      success: false,
      errMsg: e,
    };
  }
};

// 一键领取活动奖励
const claimActivityReward = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    
    console.log('一键领取活动奖励，openid:', openid);
    console.log('领取参数:', event);
    
    const { activityIds } = event; // 活动ID列表
    
    if (!activityIds || !Array.isArray(activityIds) || activityIds.length === 0) {
      return {
        success: false,
        errMsg: "请提供有效的活动ID列表"
      };
    }
    
    // 查询games集合
    const gamesResult = await db.collection("games").get();
    
    if (gamesResult.data.length === 0) {
      return {
        success: false,
        errMsg: "数据库中没有游戏数据"
      };
    }
    
    const gamesData = gamesResult.data[0];
    const activities = gamesData.dailyActivities || [];
    const goods = gamesData.goods || [];
    const users = gamesData.users || [];
    const backpacks = gamesData.backpacks || [];
    
    // 查找当前用户
    const currentUser = users.find(u => u._openid === openid && !u.isDeleted);
    if (!currentUser) {
      return {
        success: false,
        errMsg: "用户不存在，请先创建用户信息"
      };
    }
    
    const userId = currentUser._id;
    const claimedActivities = []; // 成功领取的活动
    const failedActivities = []; // 领取失败的活动
    const addedItems = []; // 添加的物品记录
    
    // 处理每个活动
    for (const activityId of activityIds) {
      const activity = activities.find(a => a._id === activityId && !a.isDeleted);
      
      if (!activity) {
        failedActivities.push({
          activityId,
          reason: "活动不存在或已删除"
        });
        continue;
      }
      
      // 检查用户是否已领取过（简单检查，可以根据需要扩展）
      const claimedUsers = activity.claimedUsers || [];
      const hasClaimed = claimedUsers.some(record => record.userId === userId);
      
      if (hasClaimed) {
        failedActivities.push({
          activityId,
          reason: "已领取过此活动奖励"
        });
        continue;
      }
      
      // 解析物品奖励
      const goodsIds = activity.goodsList ? activity.goodsList.split(',') : [];
      const goodsSizes = activity.goodsSizeList ? activity.goodsSizeList.split(',') : [];
      
      const activityItems = []; // 当前活动的物品
      
      // 处理每个物品
      for (let i = 0; i < goodsIds.length; i++) {
        const goodsId = goodsIds[i].trim();
        const size = goodsSizes[i] ? parseInt(goodsSizes[i].trim()) : 1;
        
        // 查找物品信息
        const goodsItem = goods.find(g => g._id === goodsId && !g.isDeleted);
        if (!goodsItem) {
          console.log(`物品不存在: ${goodsId}`);
          continue;
        }
        
        // 查找用户背包中是否已有此物品
        const existingBackpackItem = backpacks.find(b => 
          b.userId === userId && 
          b.goodsId === goodsId && 
          !b.isDeleted
        );
        
        if (existingBackpackItem) {
          // 更新数量
          existingBackpackItem.quantity += size;
          existingBackpackItem.updatedAt = new Date();
          console.log(`更新物品数量: ${goodsItem.itemName}, 新数量: ${existingBackpackItem.quantity}`);
        } else {
          // 新增物品到背包
          const newBackpackItem = {
            _id: "backpack_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9),
            userId: userId,
            goodsId: goodsId,
            quantity: size,
            source: "活动奖励",
            sourceId: activityId,
            storedAt: new Date(),
            usedAt: null,
            isDeleted: false
          };
          backpacks.push(newBackpackItem);
          console.log(`新增物品到背包: ${goodsItem.itemName}, 数量: ${size}`);
        }
        
        activityItems.push({
          goodsId: goodsId,
          itemName: goodsItem.itemName,
          quantity: size
        });
      }
      
      // 记录用户领取信息
      const claimRecord = {
        userId: userId,
        lastClaimTime: new Date(),
        claimCount: 1
      };
      
      claimedUsers.push(claimRecord);
      
      // 更新活动数据
      const activityIndex = activities.findIndex(a => a._id === activityId);
      if (activityIndex !== -1) {
        activities[activityIndex].claimedUsers = claimedUsers;
      }
      
      claimedActivities.push({
        activityId: activityId,
        activityName: activity.tag,
        items: activityItems
      });
      
      addedItems.push(...activityItems);
    }
    
    // 更新数据库
    await db.collection("games").doc(gamesData._id).update({
      data: {
        dailyActivities: activities,
        backpacks: backpacks
      }
    });
    
    console.log('领取结果:', {
      claimedActivities,
      failedActivities,
      addedItems
    });
    
    return {
      success: true,
      data: {
        claimedActivities: claimedActivities,
        failedActivities: failedActivities,
        addedItems: addedItems,
        totalClaimed: claimedActivities.length,
        totalFailed: failedActivities.length
      },
      message: `成功领取 ${claimedActivities.length} 个活动，失败 ${failedActivities.length} 个`
    };
    
  } catch (error) {
    console.error('一键领取活动奖励错误:', error);
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 获取积分商城列表
const getPointsShopList = async (event) => {
  try {
    console.log('获取积分商城列表');
    
    // 查询games集合中的商城信息
    const gamesResult = await db.collection("games").get();
    
    if (gamesResult.data.length > 0) {
      const gamesData = gamesResult.data[0];
      const pointsShop = gamesData.pointsShop || [];
      const goods = gamesData.goods || [];
      
      console.log('商城商品数量:', pointsShop.length);
      console.log('物品数量:', goods.length);
      
      // 处理商城列表，关联物品信息
      const shopList = pointsShop
        .filter(item => !item.isDeleted)
        .map(shopItem => {
          // 查找对应的物品信息
          const goodsItem = goods.find(g => g._id === shopItem.goodsId && !g.isDeleted);
          
          if (goodsItem) {
            return {
              _id: shopItem._id,
              goodsId: shopItem.goodsId,
              itemName: goodsItem.itemName,
              itemImage: goodsItem.itemImage,
              goodsType: goodsItem.goodsType,
              oldPrice: shopItem.oldPrice || 0,
              price: shopItem.price || 0,
              createdAt: shopItem.createdAt
            };
          }
          return null;
        })
        .filter(item => item !== null); // 过滤掉没有对应物品的商品
      
      console.log('处理后的商城列表:', shopList);
      
      return {
        success: true,
        data: shopList,
        total: shopList.length
      };
    } else {
      console.log('games集合不存在');
      return {
        success: true,
        data: [],
        total: 0
      };
    }
  } catch (error) {
    console.error('获取积分商城列表错误:', error);
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 获取用户背包物品
const getUserBackpack = async (event) => {
  try {
    console.log('获取用户背包物品');
    
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    
    // 查询games集合中的背包信息
    const gamesResult = await db.collection("games").get();
    
    if (gamesResult.data.length > 0) {
      const gamesData = gamesResult.data[0];
      const backpacks = gamesData.backpacks || [];
      const goods = gamesData.goods || [];
      const users = gamesData.users || [];
      
      // 查找当前用户
      const currentUser = users.find(u => u._openid === openid && !u.isDeleted);
      const userId = currentUser ? currentUser._id : null;
      
      console.log('背包物品数量:', backpacks.length);
      console.log('物品数量:', goods.length);
      console.log('当前用户ID:', userId);
      
      if (!userId) {
        return {
          success: false,
          errMsg: "用户不存在，请先创建用户信息"
        };
      }
      
      // 处理背包物品，关联物品信息
      const backpackList = backpacks
        .filter(item => item.userId === userId && !item.isDeleted && item.quantity > 0)
        .map(backpackItem => {
          // 查找对应的物品信息
          const goodsItem = goods.find(g => g._id === backpackItem.goodsId && !g.isDeleted);
          
          if (goodsItem) {
            return {
              _id: backpackItem._id,
              goodsId: backpackItem.goodsId,
              itemName: goodsItem.itemName,
              itemImage: goodsItem.itemImage,
              goodsType: goodsItem.goodsType,
              quantity: backpackItem.quantity,
              source: backpackItem.source,
              sourceId: backpackItem.sourceId,
              storedAt: backpackItem.storedAt,
              usedAt: backpackItem.usedAt
            };
          }
          return null;
        })
        .filter(item => item !== null); // 过滤掉没有对应物品的背包项
      
      console.log('处理后的背包列表:', backpackList);
      
      return {
        success: true,
        data: backpackList,
        total: backpackList.length,
        currentUserId: userId
      };
    } else {
      console.log('games集合不存在');
      return {
        success: true,
        data: [],
        total: 0,
        currentUserId: null
      };
    }
  } catch (error) {
    console.error('获取用户背包物品错误:', error);
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 获取活动列表
const getActivityList = async (event) => {
  try {
    console.log('获取活动列表');
    
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    
    // 查询games集合中的活动信息
    const gamesResult = await db.collection("games").get();
    
    if (gamesResult.data.length > 0) {
      const gamesData = gamesResult.data[0];
      const activities = gamesData.dailyActivities || [];
      const goods = gamesData.goods || [];
      const users = gamesData.users || [];
      
      // 查找当前用户
      const currentUser = users.find(u => u._openid === openid && !u.isDeleted);
      const userId = currentUser ? currentUser._id : null;
      
      console.log('活动数量:', activities.length);
      console.log('物品数量:', goods.length);
      console.log('当前用户ID:', userId);
      
      // 直接过滤掉已领取的活动，然后处理物品信息
      const activityList = activities
        .filter(activity => !activity.isDeleted)
        .filter(activity => {
          // 检查当前用户是否已领取
          const claimedUsers = activity.claimedUsers || [];
          const hasClaimed = userId ? claimedUsers.some(record => record.userId === userId) : false;
          return !hasClaimed; // 只返回未领取的活动
        })
        .map(activity => {
          // 解析物品ID列表和数量列表
          const goodsIds = activity.goodsList ? activity.goodsList.split(',') : [];
          const goodsSizes = activity.goodsSizeList ? activity.goodsSizeList.split(',') : [];
          
          // 构建物品信息数组
          const goodsInfo = [];
          
          for (let i = 0; i < goodsIds.length; i++) {
            const goodsId = goodsIds[i].trim();
            const size = goodsSizes[i] ? goodsSizes[i].trim() : "1";
            
            // 查找对应的物品信息
            const goodsItem = goods.find(g => g._id === goodsId && !g.isDeleted);
            
            if (goodsItem) {
              goodsInfo.push({
                size: size,
                name: goodsItem.itemName
              });
            }
          }
          
          return {
            _id: activity._id,
            tag: activity.tag,
            content: activity.content,
            reward: activity.reward,
            goodsList: goodsInfo, // 返回物品信息数组
            claimedUsers: activity.claimedUsers || [], // 已领取用户列表
            createdAt: activity.createdAt
          };
        });
      
      console.log('处理后的活动列表:', activityList);
      
      return {
        success: true,
        data: activityList,
        total: activityList.length,
        currentUserId: userId
      };
    } else {
      console.log('games集合不存在');
      return {
        success: true,
        data: [],
        total: 0,
        currentUserId: null
      };
    }
  } catch (error) {
    console.error('获取活动列表错误:', error);
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 获取用户信息
const getUserInfo = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    
    console.log('获取用户信息，openid:', openid);
    
    // 查询games集合中的用户信息
    const gamesResult = await db.collection("games").get();
    console.log('games集合查询结果:', gamesResult.data.length, '条记录');
    
    if (gamesResult.data.length > 0) {
      const gamesData = gamesResult.data[0];
      const users = gamesData.users || [];
      const characters = gamesData.characters || [];
      
      console.log('用户数量:', users.length);
      console.log('角色数量:', characters.length);
      console.log('所有用户openid:', users.map(u => u._openid));
      console.log('所有角色userId:', characters.map(c => c.userId));
      
      // 根据openid查找用户
      const user = users.find(u => u._openid === openid && !u.isDeleted);
      console.log('找到用户:', user ? '是' : '否');
      
      if (user) {
        // 用户存在，查找对应的角色信息
        // 使用用户的_id来查找角色，而不是openid
        const character = characters.find(c => c.userId === user._id && !c.isDeleted);
        console.log('找到角色:', character ? '是' : '否');
        
        if (character) {
          console.log('角色信息:', character.name, character.description);
        }
        
        // 返回用户信息和角色信息
        return {
          success: true,
          data: {
            user: user,
            character: character || null
          },
          isNewUser: false
        };
      } else {
        // 用户不存在，返回需要创建用户的信息
        console.log('用户不存在，需要创建');
        return {
          success: true,
          data: null,
          isNewUser: true,
          openid: openid
        };
      }
    } else {
      // games集合不存在，返回需要创建用户的信息
      console.log('games集合不存在');
      return {
        success: true,
        data: null,
        isNewUser: true,
        openid: openid
      };
    }
  } catch (error) {
    console.error('获取用户信息错误:', error);
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 根据性别和阵营创建角色
const createCharacterByGenderAndFaction = (gender, faction) => {
  const characterConfigs = {
    // 男性角色配置
    "1_黑桃": {
      name: "黑桃骑士",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "黑桃阵营的男性骑士，擅长近战攻击"
    },
    "1_红桃": {
      name: "红桃战士",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "红桃阵营的男性战士，拥有强大的防御力"
    },
    "1_梅花": {
      name: "梅花射手",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "梅花阵营的男性射手，远程攻击专家"
    },
    "1_方片": {
      name: "方片法师",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "方片阵营的男性法师，掌握强大的魔法"
    },
    // 女性角色配置
    "2_黑桃": {
      name: "黑桃女巫",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "黑桃阵营的女性巫师，精通黑魔法"
    },
    "2_红桃": {
      name: "红桃公主",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "红桃阵营的女性公主，拥有治愈能力"
    },
    "2_梅花": {
      name: "梅花刺客",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "梅花阵营的女性刺客，擅长潜行暗杀"
    },
    "2_方片": {
      name: "方片祭司",
      imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
      description: "方片阵营的女性祭司，掌握神圣魔法"
    }
  };
  
  const key = `${gender}_${faction}`;
  return characterConfigs[key] || {
    name: "神秘角色",
    imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
    description: "未知的神秘角色"
  };
};

// 创建用户信息
const createUser = async (event) => {
  try {
    const wxContext = cloud.getWXContext();
    const openid = wxContext.OPENID;
    
    // 获取前端传递的用户信息
    const { username, avatarUrl, gender, faction } = event;
    
    // 验证必填字段
    if (!username || !avatarUrl) {
      return {
        success: false,
        errMsg: "用户名和头像为必填项"
      };
    }
    
    // 创建用户数据
    const userData = {
      _openid: openid,
      username: username,
      avatarUrl: avatarUrl,
      gender: gender || 0, // 0=未知,1=男,2=女
      faction: faction || "",
      address: "",
      level: 1,
      exp: 0,
      title: "",
      matchesPlayed: 0,
      matchesWon: 0,
      playTime: 0,
      kills: 0,
      points: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      isDeleted: false
    };
    
    // 根据性别和阵营创建角色
    const characterConfig = createCharacterByGenderAndFaction(gender, faction);
    const characterData = {
      _id: "char_" + Date.now(),
      userId: userData._id, // 使用用户的_id作为关联
      name: characterConfig.name,
      imageUrl: characterConfig.imageUrl,
      description: characterConfig.description,
      isDeleted: false,
      createdAt: new Date()
    };
    
    // 查询games集合
    const gamesResult = await db.collection("games").get();
    
    if (gamesResult.data.length > 0) {
      // games集合存在，更新users和characters数组
      const gamesData = gamesResult.data[0];
      const users = gamesData.users || [];
      const characters = gamesData.characters || [];
      
      // 检查用户是否已存在
      const existingUser = users.find(u => u._openid === openid && !u.isDeleted);
      if (existingUser) {
        return {
          success: false,
          errMsg: "用户已存在"
        };
      }
      
      // 添加新用户到users数组
      users.push(userData);
      // 添加新角色到characters数组
      characters.push(characterData);
      
      // 更新games集合
      await db.collection("games").doc(gamesData._id).update({
        data: {
          users: users,
          characters: characters
        }
      });
    } else {
      // games集合不存在，创建新的games文档
      await db.collection("games").add({
        data: {
          users: [userData],
          characters: [characterData]
        }
      });
    }
    
    // 返回创建成功的用户信息和角色信息
    return {
      success: true,
      data: {
        user: userData,
        character: characterData
      }
    };
    
  } catch (error) {
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// 插入测试数据
const insertTestData = async (event) => {
  try {
    const openid = "oUYLV5ajLuBplJ5b1mMh-zv3T1Hg";
    const userId = "user_" + Date.now();
    
    // 查询games集合
    const gamesResult = await db.collection("games").get();
    
    // 创建物品数据
    const goodsData = [
      {
        _id: "goods_001",
        itemName: "治疗药水",
        itemImage: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
        goodsType: 0, // 普通物品
        storedAt: new Date("2024-01-01"),
        usedAt: null,
        isDeleted: false
      },
      {
        _id: "goods_002",
        itemName: "魔法卷轴",
        itemImage: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
        goodsType: 0, // 普通物品
        storedAt: new Date("2024-01-01"),
        usedAt: null,
        isDeleted: false
      },
      {
        _id: "goods_003",
        itemName: "可乐券",
        itemImage: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
        goodsType: 1, // 饮品券
        storedAt: new Date("2024-01-01"),
        usedAt: null,
        isDeleted: false
      },
      {
        _id: "goods_004",
        itemName: "游戏门票",
        itemImage: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
        goodsType: 2, // 门票
        storedAt: new Date("2024-01-01"),
        usedAt: null,
        isDeleted: false
      },
      {
        _id: "goods_005",
        itemName: "高级武器",
        itemImage: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
        goodsType: 0, // 普通物品
        storedAt: new Date("2024-01-01"),
        usedAt: null,
        isDeleted: false
      }
    ];
    
    // 创建测试数据
    const testData = {
      users: [
        {
          _id: userId,
          _openid: openid,
          username: "游戏玩家小王",
          avatarUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          gender: 1, // 男
          faction: "黑桃",
          address: "北京市朝阳区",
          level: 15,
          exp: 2500,
          title: "高级玩家",
          matchesPlayed: 45,
          matchesWon: 32,
          playTime: 120,
          kills: 156,
          points: 2800,
          createdAt: new Date("2024-01-01"),
          updatedAt: new Date(),
          isDeleted: false
        }
      ],
      
      characters: [
        {
          _id: "char_" + Date.now(),
          userId: userId, // 使用用户的_id作为关联
          name: "黑桃骑士",
          imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          description: "黑桃阵营的男性骑士，擅长近战攻击",
          isDeleted: false,
          createdAt: new Date("2024-01-01")
        }
      ],
      
      goods: goodsData,
      
      dailyActivities: [
        {
          _id: "activity_" + Date.now(),
          tag: "每日签到",
          content: "完成每日签到获得奖励",
          reward: "积分+50",
          goodsList: "goods_001,goods_003", // 奖励治疗药水和可乐券
          goodsSizeList: "2,1", // 对应数量：治疗药水2个，可乐券1个
          claimedUsers: [], // 用户领取记录数组
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "activity_" + (Date.now() + 1),
          tag: "游戏对战",
          content: "参与3场游戏对战",
          reward: "经验+100",
          goodsList: "goods_002", // 奖励魔法卷轴
          goodsSizeList: "1", // 对应数量：魔法卷轴1个
          claimedUsers: [], // 用户领取记录数组
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "activity_" + (Date.now() + 2),
          tag: "击杀任务",
          content: "击杀10个敌人",
          reward: "金币+200",
          goodsList: "goods_005", // 奖励高级武器
          goodsSizeList: "1", // 对应数量：高级武器1个
          claimedUsers: [], // 用户领取记录数组
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "activity_" + (Date.now() + 3),
          tag: "连续登录",
          content: "连续登录7天",
          reward: "积分+200",
          goodsList: "goods_001,goods_002,goods_004", // 奖励多种物品
          goodsSizeList: "3,2,1", // 对应数量：治疗药水3个，魔法卷轴2个，游戏门票1个
          claimedUsers: [], // 用户领取记录数组
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "activity_" + (Date.now() + 4),
          tag: "团队合作",
          content: "完成团队任务",
          reward: "经验+150",
          goodsList: "goods_003,goods_005", // 奖励饮品券和高级武器
          goodsSizeList: "2,1", // 对应数量：可乐券2个，高级武器1个
          claimedUsers: [], // 用户领取记录数组
          createdAt: new Date(),
          isDeleted: false
        }
      ],
      
      pointsLogs: [
        {
          _id: "log_" + Date.now(),
          userId: userId,
          changeType: "存入",
          amount: 1000,
          createdAt: new Date("2024-01-01"),
          isDeleted: false
        },
        {
          _id: "log_" + (Date.now() + 1),
          userId: userId,
          changeType: "存入",
          amount: 500,
          createdAt: new Date("2024-01-05"),
          isDeleted: false
        },
        {
          _id: "log_" + (Date.now() + 2),
          userId: userId,
          changeType: "取出",
          amount: 200,
          createdAt: new Date("2024-01-10"),
          isDeleted: false
        }
      ],
      
      pointsShop: [
        {
          _id: "shop_" + Date.now(),
          goodsId: "goods_005", // 高级武器
          oldPrice: 1000,
          price: 800,
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "shop_" + (Date.now() + 1),
          goodsId: "goods_001", // 治疗药水
          oldPrice: 300,
          price: 250,
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "shop_" + (Date.now() + 2),
          goodsId: "goods_002", // 魔法卷轴
          oldPrice: 500,
          price: 400,
          createdAt: new Date(),
          isDeleted: false
        }
      ],
      
      backpacks: [
        {
          _id: "backpack_" + Date.now(),
          userId: userId,
          goodsId: "goods_001", // 治疗药水
          quantity: 5,
          storedAt: new Date("2024-01-01"),
          usedAt: null,
          isDeleted: false
        },
        {
          _id: "backpack_" + (Date.now() + 1),
          userId: userId,
          goodsId: "goods_002", // 魔法卷轴
          quantity: 2,
          storedAt: new Date("2024-01-03"),
          usedAt: null,
          isDeleted: false
        },
        {
          _id: "backpack_" + (Date.now() + 2),
          userId: userId,
          goodsId: "goods_003", // 可乐券
          quantity: 3,
          storedAt: new Date("2024-01-05"),
          usedAt: null,
          isDeleted: false
        },
        {
          _id: "backpack_" + (Date.now() + 3),
          userId: userId,
          goodsId: "goods_004", // 游戏门票
          quantity: 1,
          storedAt: new Date("2024-01-07"),
          usedAt: null,
          isDeleted: false
        }
      ],
      
      drinks: [
        {
          _id: "drink_" + Date.now(),
          name: "可乐",
          imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          description: "冰镇可乐，清爽解渴",
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "drink_" + (Date.now() + 1),
          name: "奶茶",
          imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          description: "香浓奶茶，口感顺滑",
          createdAt: new Date(),
          isDeleted: false
        },
        {
          _id: "drink_" + (Date.now() + 2),
          name: "咖啡",
          imageUrl: "https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0",
          description: "现磨咖啡，提神醒脑",
          createdAt: new Date(),
          isDeleted: false
        }
      ],
      
      bookings: [
        {
          _id: "booking_" + Date.now(),
          userId: userId,
          time: new Date("2024-01-15 14:00:00"),
          session: "下午场",
          createdAt: new Date("2024-01-10"),
          isDeleted: false
        },
        {
          _id: "booking_" + (Date.now() + 1),
          userId: userId,
          time: new Date("2024-01-16 19:00:00"),
          session: "晚场",
          createdAt: new Date("2024-01-12"),
          isDeleted: false
        }
      ],
      
      recharges: [
        {
          _id: "recharge_" + Date.now(),
          userId: userId,
          itemName: "游戏币充值",
          price: 100,
          createdAt: new Date("2024-01-01"),
          isDeleted: false
        },
        {
          _id: "recharge_" + (Date.now() + 1),
          userId: userId,
          itemName: "会员充值",
          price: 50,
          createdAt: new Date("2024-01-08"),
          isDeleted: false
        }
      ]
    };
    
    if (gamesResult.data.length > 0) {
      // 更新现有的games文档
      await db.collection("games").doc(gamesResult.data[0]._id).update({
        data: testData
      });
    } else {
      // 创建新的games文档
      await db.collection("games").add({
        data: testData
      });
    }
    
    return {
      success: true,
      message: "测试数据插入成功",
      data: testData
    };
    
  } catch (error) {
    return {
      success: false,
      errMsg: error.message
    };
  }
};

// const getOpenId = require('./getOpenId/index');
// const getMiniProgramCode = require('./getMiniProgramCode/index');
// const createCollection = require('./createCollection/index');
// const selectRecord = require('./selectRecord/index');
// const updateRecord = require('./updateRecord/index');
// const sumRecord = require('./sumRecord/index');
// const fetchGoodsList = require('./fetchGoodsList/index');
// const genMpQrcode = require('./genMpQrcode/index');
// 云函数入口函数
exports.main = async (event, context) => {
  switch (event.type) {
    case "getOpenId":
      return await getOpenId();
    case "getMiniProgramCode":
      return await getMiniProgramCode();
    case "createCollection":
      return await createCollection();
    case "selectRecord":
      return await selectRecord();
    case "updateRecord":
      return await updateRecord(event);
    case "insertRecord":
      return await insertRecord(event);
    case "deleteRecord":
      return await deleteRecord(event);
    case "getUserInfo":
      return await getUserInfo(event);
    case "getActivityList":
      return await getActivityList(event);
    case "getPointsShopList":
      return await getPointsShopList(event);
    case "getUserBackpack":
      return await getUserBackpack(event);
    case "claimActivityReward":
      return await claimActivityReward(event);
    case "createUser":
      return await createUser(event);
    case "insertTestData":
      return await insertTestData(event);
  }
};
