/**
 * 等级经验系统配置
 */

// 等级称号配置
export const LEVEL_TITLES = {
  1: {
    title: '德州萌新',
    description: '刚踏入牌桌的新手，仅掌握最基础的牌型规则，以熟悉对局流程、了解盲注机制为核心目标，无实战策略储备'
  },
  10: {
    title: '桌台熟手',
    description: '已完成新手过渡期，能熟练执行跟注、弃牌、加注等基础操作，可识别简单的诈唬行为，能稳定参与多人初级对局'
  },
  20: {
    title: '策略牌手',
    description: '具备初步的位置策略意识，会结合起手牌质量制定下注计划，诈唬成功率显著提升，可在中低盲注对局中稳定盈利'
  },
  30: {
    title: '竞技精英',
    description: '能掌控中高盲注对局节奏，精通底池赔率计算，可识别高阶诈唬，在锦标赛中常能闯入决赛圈，具备小范围赛事竞争力'
  },
  50: {
    title: '德州宗师',
    description: '形成成熟的个人打法体系（紧凶/松凶），能适配各类桌型（单挑/6人/9人），多次斩获锦标赛季军及以上荣誉，具备职业级基础'
  },
  70: {
    title: '底池之神',
    description: '拥有近乎精准的对手手牌范围预判能力，绝境翻盘率极高，能主导超大型底池博弈，是全服知名的技术型高玩'
  },
  90: {
    title: '德州天尊',
    description: '全服极少数玩家可达的高阶称号，赛事荣誉满贯，开创专属打法流派，常受邀参与官方赛事解说，对游戏生态有标杆性影响'
  },
  100: {
    title: '扑克之神',
    description: '游戏内等级天花板专属称号，代表德州扑克领域的终极实力，手握多项全服赛事纪录，是所有玩家的终极荣誉追求'
  }
}

// 积分经验封顶配置（1-29级）
export const POINTS_EXP_CAP = {
  1: 800, 2: 800, 3: 800, 4: 800, 5: 800,
  6: 1200, 7: 1200, 8: 1200, 9: 1200, 10: 1200,
  11: 2000, 12: 2000, 13: 2000, 14: 2000, 15: 2000,
  16: 3000, 17: 3000, 18: 3000, 19: 3000, 20: 3000,
  21: 4000, 22: 4000, 23: 4000, 24: 4000, 25: 4000,
  26: 5000, 27: 5000, 28: 5000, 29: 5000
  // 30级及以上无封顶
}

// 经验计算系数
export const EXP_COEFFICIENTS = {
  POSITIVE_POINTS: 0.8,  // 正积分系数
  NEGATIVE_POINTS: 0.4,  // 负积分系数
  KILL_BASE: 150,        // 基础淘汰经验
  DURATION_BASE: 450     // 基础时长经验（每分钟）
}

/**
 * 计算单局经验
 * @param {number} points - 本局积分
 * @param {number} kills - 猎杀数
 * @param {number} duration - 游戏时长（分钟）
 * @param {number} level - 当前等级
 * @returns {object} 经验详情
 */
export function calculateGameExp(points, kills, duration, level) {
  // 1. 积分转化经验
  const pointsCoef = points >= 0 ? EXP_COEFFICIENTS.POSITIVE_POINTS : EXP_COEFFICIENTS.NEGATIVE_POINTS
  let pointsExp = Math.abs(points) * pointsCoef
  
  // 应用积分经验封顶（30级以下）
  if (level < 30 && POINTS_EXP_CAP[level]) {
    pointsExp = Math.min(pointsExp, POINTS_EXP_CAP[level])
  }
  
  // 2. 淘汰经验
  const killsExp = EXP_COEFFICIENTS.KILL_BASE * kills
  
  // 3. 时长经验
  const durationExp = EXP_COEFFICIENTS.DURATION_BASE * duration
  
  // 总经验
  const totalExp = Math.floor(pointsExp + killsExp + durationExp)
  
  return {
    pointsExp: Math.floor(pointsExp),
    killsExp,
    durationExp,
    totalExp
  }
}

/**
 * 计算等级所需经验
 * @param {number} level - 等级
 * @returns {number} 升级所需经验
 */
export function getLevelRequiredExp(level) {
  if (level < 1) return 0
  if (level > 100) return Infinity
  
  // 1-10级：新手探索期
  if (level <= 10) {
    return 500 * level
  }
  
  // 11-20级：进阶成长区
  if (level <= 20) {
    let exp = 5000 // 10级的经验
    for (let i = 11; i <= level; i++) {
      exp = Math.floor(exp * 1.2 + 2000)
    }
    return exp
  }
  
  // 21-30级：精英竞技区
  if (level <= 30) {
    let exp = getLevelRequiredExp(20)
    for (let i = 21; i <= level; i++) {
      exp = Math.floor(exp * 1.4 + 5000)
    }
    return exp
  }
  
  // 31-50级：大师攻坚区
  if (level <= 50) {
    let exp = getLevelRequiredExp(30)
    for (let i = 31; i <= level; i++) {
      exp = Math.floor(exp * 1.6 + 10000)
    }
    return exp
  }
  
  // 51-70级：宗师殿堂区
  if (level <= 70) {
    let exp = getLevelRequiredExp(50)
    for (let i = 51; i <= level; i++) {
      exp = Math.floor(exp * 1.8 + 20000)
    }
    return exp
  }
  
  // 71-90级：传奇封神区
  if (level <= 90) {
    let exp = getLevelRequiredExp(70)
    for (let i = 71; i <= level; i++) {
      exp = Math.floor(exp * 2.0 + 50000)
    }
    return exp
  }
  
  // 91-100级：神话创世区
  let exp = getLevelRequiredExp(90)
  for (let i = 91; i <= level; i++) {
    exp = Math.floor(exp * 2.2 + 100000)
  }
  return exp
}

/**
 * 获取当前等级对应的称号
 * @param {number} level - 等级
 * @returns {object} 称号信息
 */
export function getLevelTitle(level) {
  // 找到小于等于当前等级的最大称号节点
  const titleLevels = Object.keys(LEVEL_TITLES).map(Number).sort((a, b) => a - b)
  
  let currentTitleLevel = 1
  for (const titleLevel of titleLevels) {
    if (level >= titleLevel) {
      currentTitleLevel = titleLevel
    } else {
      break
    }
  }
  
  return {
    level: currentTitleLevel,
    ...LEVEL_TITLES[currentTitleLevel]
  }
}

/**
 * 计算经验增加后的等级变化
 * @param {number} currentLevel - 当前等级
 * @param {number} currentExp - 当前经验
 * @param {number} addExp - 增加的经验
 * @returns {object} 升级结果
 */
export function calculateLevelUp(currentLevel, currentExp, addExp) {
  let level = currentLevel
  let exp = currentExp + addExp
  const levelUps = []
  
  while (level < 100) {
    const requiredExp = getLevelRequiredExp(level)
    
    if (exp >= requiredExp) {
      exp -= requiredExp
      level++
      levelUps.push({
        level,
        title: getLevelTitle(level).title
      })
    } else {
      break
    }
  }
  
  return {
    newLevel: level,
    newExp: exp,
    levelUps,
    isLevelUp: levelUps.length > 0
  }
}
