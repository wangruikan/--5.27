<template>
  <view>
    <!-- 每日活动按钮 -->
    <view class="button" @click="openPanel">
      <image :src="activityCenterImage" class="activity-center" />
      <text class="activity-center-text">每日活动</text>
    </view>

    <!-- 邮箱面板 -->
    <view v-if="showMailPanel" class="overlay" @click="closePanel">
     
      <view class="mail-panel" @click.stop>
		<!--  <view style="
		        width: 30px;
		  		right: 0px;
		        position: absolute;
		        top:-20px;
		        z-index: 999;
		        height: 30px;
		      " >
		    <image
		      src="/static/close.png"
		      alt="" style="width: 30px;"
		      mode="widthFix"
		      />
		  </view> -->
        <!-- 顶部标题 -->
        <view class="mail-header">
          <text class="mail-title">每日活动</text>
        </view>

        <!-- 邮件列表 -->
        <scroll-view class="mail-list" scroll-y>
          <view
            v-for="mail in mails"
            :key="mail._id"
            class="mail-item"
            :class="{ read: mail.hasClaimed }"
            @click="openDetail(mail)">
            <view class="mail-icon">
              <text style="font-size: 48rpx;">📬</text>
            </view>
            <view class="mail-content">
              <text class="mail-title-text">{{ mail.tag }}</text>
              <text class="mail-time">发布时间：{{ mail.createdAt }}</text>
            </view>
            <!-- <view class="mail-reward">
              <image
                v-for="(reward, index) in mail.rewards"
                :key="index"
                :src="reward.icon"
                mode="aspectFit"
                class="reward-icon"
                :class="{ claimed: reward.claimed }" />
            </view> -->
          </view>
        </scroll-view>

        <!-- 底部按钮 -->
        <view class="mail-footer">
          <button class="btn-delete" @click="deleteRead">删除已读</button>
          <button class="btn-claim" @click="claimAll">一键领取</button>
        </view>

        <!-- 卷轴详情 -->
        <view v-if="showDetail" class="scroll-overlay" @click="closeDetail">
          <view class="scroll-panel" @click.stop>
            <view class="scroll-content">
              <text class="scroll-title">{{ selectedMail.title }}</text>
              <scroll-view scroll-y class="scroll-text">
                <text>{{ selectedMail.content || "暂无内容" }}</text>
              </scroll-view>

              <!-- 奖励展示 -->
              <view
                v-if="selectedMail.rewards && selectedMail.rewards.length"
                class="reward-list">
                <view class="reward-grid">
                  <view
                    v-for="(reward, index) in selectedMail.rewards"
                    :key="index"
                    class="reward-card">
                    <image :src="reward.icon" class="reward-icon-lg" mode="aspectFit" />
                    <text class="reward-name">{{ reward.name }}</text>
                    <text class="reward-amount">x{{ reward.amount }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { gameApi } from "../../api/index.js";
import { CLOUD_IMAGES } from "../../config/index.js";

const activityCenterImage = CLOUD_IMAGES.ACTIVITY_CENTER;
const scrollBgImage = CLOUD_IMAGES.SCROLL_BG;
const showMailPanel = ref(false);

const mails = ref([
  {
    id: 1,
    title: "欢迎来到辛格瑞塔大陆",
    time: "2025-08-01",
    read: false,
    rewards: [],
    content: "欢迎来到游戏世界！这是你的第一封信。",
  },
  {
    id: 2,
    title: "每日奖励",
    time: "2025-08-12",
    read: false,
    rewards: [
      { icon: "/static/筹码.png", name: "筹码", amount: 100, claimed: false },
      { icon: "/static/优惠卷.png", name: "兑换劵", amount: 5, claimed: false },
    ],
    content: "今日的每日奖励已发放，请查收。",
  },
  {
    id: 3,
    title: "特别活动",
    time: "2025-08-10",
    read: false,
    rewards: [
      { icon: "/static/优惠卷.png", name: "兑换劵", amount: 1, claimed: false },
    ],
    content: "参与特别活动即可获得丰厚奖励！",
  },
  {
    id: 4,
    title: "系统公告",
    time: "2025-08-10",
    read: false,
    rewards: [],
    content: "服务器将在今晚维护，敬请谅解。",
  },
]);

const showDetail = ref(false);
const selectedMail = ref({});
const isLoaded = ref(false);

// 打开面板时加载数据（每次都重新加载）
const openPanel = () => {
  showMailPanel.value = true;
  getActivityData();
};

// 活动列表数据
const getActivityData = ()=>{
	gameApi.getActivityList().then((data) => {
    console.log("活动接口返回:", data);
    
    // 检查数据是否为数组
    if (!Array.isArray(data)) {
      console.error('活动数据格式错误，期望数组，实际:', typeof data, data);
      uni.showToast({
        title: '活动数据格式错误',
        icon: 'none'
      });
      return;
    }
    
    // 格式化活动数据，确保字段匹配
    mails.value = data.map(activity => {
      // 安全处理 goodsList，确保每个字段都有默认值
      const rewards = Array.isArray(activity.goodsList) 
        ? activity.goodsList
            .filter(goods => goods && (goods.name || goods.size)) // 过滤掉空对象
            .map(goods => ({
              icon: '/static/筹码.png', // 默认图标
              name: goods.name || '未知物品',
              amount: goods.size || '0',
              claimed: activity.hasClaimed || false
            }))
        : [];
      
      return {
        _id: activity._id || '',
        tag: activity.tag || '未命名活动',
        title: activity.tag || '未命名活动',
        content: activity.content || '暂无活动内容',
        createdAt: formatDate(activity.createdAt),
        hasClaimed: activity.hasClaimed || false,
        read: activity.hasClaimed || false,
        rewards: rewards,
        shopName: activity.shopName || '未知店铺',
        isDailyActivity: activity.isDailyActivity || false
      };
    });
    
    console.log("格式化后的活动列表:", mails.value);
    isLoaded.value = true;
	}).catch(error => {
    console.error('获取活动列表失败:', error);
    uni.showToast({
      title: '获取活动失败',
      icon: 'none'
    });
  });
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '未知时间';
  try {
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).replace(/\//g, '-');
  } catch (error) {
    return dateStr;
  }
}

// 点击活动项：未领取则先领取再打开详情，已领取则直接打开详情
const openDetail = async (mail) => {
  // 如果活动未领取，先领取
  if (!mail.hasClaimed) {
    if (!mail._id) {
      uni.showToast({
        title: '活动ID无效',
        icon: 'none'
      });
      return;
    }
    
    const mailId = mail._id; // 保存活动ID
    
    try {
      uni.showLoading({ title: '领取中...' });
      await gameApi.claimActivityReward([mailId]);
      uni.hideLoading();
      
      // 刷新活动列表
      await getActivityData();
      // 触发首页积分刷新
      uni.$emit('refreshPoints');
      
      // 刷新后重新找到该活动对象
      const updatedMail = mails.value.find(m => m._id === mailId);
      if (updatedMail) {
        if (!updatedMail.read) updatedMail.read = true;
        selectedMail.value = updatedMail;
        showDetail.value = true;
        
        // 延迟显示领取成功提示
        setTimeout(() => {
          uni.showToast({
            title: '领取成功',
            icon: 'success'
          });
        }, 300);
      }
    } catch (error) {
      uni.hideLoading();
      console.error('领取活动失败:', error);
      uni.showToast({
        title: error.message || '领取失败',
        icon: 'none'
      });
    }
  } else {
    // 如果已领取，直接打开详情查看
    if (!mail.read) mail.read = true;
    selectedMail.value = mail;
    showDetail.value = true;
  }
};

const closeDetail = () => {
  showDetail.value = false;
};

const deleteRead = async () => {
  // 检查是否有已读的活动
  const readMails = mails.value.filter(mail => mail.hasClaimed || mail.read);
  
  if (readMails.length === 0) {
    uni.showToast({
      title: '没有已读活动可删除',
      icon: 'none'
    });
    return;
  }
  
  try {
    // 调用后端接口删除已读活动
    const result = await gameApi.deleteClaimedActivities();
    console.log('删除已读活动结果:', result);
    
    uni.showToast({
      title: result.message || '删除成功',
      icon: 'success'
    });
    
    // 刷新活动列表
    await getActivityData();
  } catch (error) {
    console.error('删除已读活动失败:', error);
    uni.showToast({
      title: error.message || '删除失败',
      icon: 'none'
    });
  }
};

const closePanel = () => {
  showMailPanel.value = false;
};

// 一键领取所有邮件奖励
const claimAll = () => {
  // 过滤出未领取的活动
  const unclaimedActivities = mails.value.filter(mail => !mail.hasClaimed);
  
  if (unclaimedActivities.length === 0) {
    uni.showToast({
      title: '没有可领取的活动',
      icon: 'none'
    });
    return;
  }
  
  // 提取活动ID数组，过滤掉空值
  const activityIds = unclaimedActivities
    .map(item => item._id)
    .filter(id => id); // 过滤掉 undefined、null、空字符串
  
  if (activityIds.length === 0) {
    uni.showToast({
      title: '活动ID无效',
      icon: 'none'
    });
    return;
  }
  
  console.log("准备领取的活动ID:", activityIds);
  
  // 直接传递数组，不要包装成对象
  gameApi.claimActivityReward(activityIds).then((data) => {
    console.log("一键领取活动接口返回:", data);
    uni.showToast({
      title: '领取成功',
      icon: 'success'
    });
    // 刷新活动列表
    getActivityData();
    // 触发首页积分刷新
    uni.$emit('refreshPoints');
  }).catch(error => {
    console.error('领取活动失败:', error);
    uni.showToast({
      title: error.message || '领取失败',
      icon: 'none'
    });
  });
};
</script>

<style lang="scss" scoped>
.button {
  width: 90px;
  height: 100px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  border-radius: 50px;
  cursor: pointer;
  z-index: 0;

  .activity-center {
    width: 90px;
    height: 90px;
    position: absolute;
    z-index: 1;
  }

  .activity-center-text {
    position: absolute;
    z-index: 2;
    top: 75px;
    color: #f9f9f7;
  }
}

.overlay {
  position: fixed;
  top: 20px;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.mail-panel {
  position: relative;
  width: 650rpx;
  height: 80vh;
  background: linear-gradient(180deg, #1c2a4a, #1c2a4a);
  padding: 24rpx;
  box-sizing: border-box;
  border-radius: 20rpx;
  display: flex;
  flex-direction: column;
  border: 2rpx solid rgba(245, 226, 179, 0.8);
}

.mail-header {
  background: linear-gradient(to right, #f5e2b3, #d4a84e);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 16rpx;
  padding: 20rpx;
  text-align: center;
  margin-bottom: 24rpx;
}

.mail-title {
  font-size: 36rpx;
  font-weight: bold;
  color: #f9f9f7;
  text-shadow: 0 0 10rpx #000;
}

.mail-list {
  flex: 1;
  overflow: hidden;
}

.mail-item {
  display: flex;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 24rpx;
  padding: 16rpx;
  margin-bottom: 20rpx;
  transition: opacity 0.3s ease;
}

.mail-item.read {
  opacity: 0.5;
}

.mail-icon image {
  width: 64rpx;
  height: 64rpx;
}

.mail-content {
  flex: 1;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.mail-title-text {
  font-size: 28rpx;
  font-weight: bold;
  color: #f5e2b3;
}

.mail-time {
  font-size: 22rpx;
  color: #f9f9f7;
  opacity: 0.8;
}

.mail-reward {
  display: flex;
  gap: 8rpx;
  margin-right: 16rpx;
}

.reward-icon {
  width: 48rpx;
  height: 48rpx;
}

.reward-icon.claimed {
  filter: grayscale(100%);
  opacity: 0.6;
}

.mail-footer {
  display: flex;
  justify-content: space-between;
  padding-top: 20rpx;
}

.mail-footer button {
  flex: 1;
  margin: 0 8rpx;
  padding: 16rpx 32rpx;
  border: none;
  border-radius: 50rpx;
  background: linear-gradient(to bottom, #f5e2b3, #d4a84e);
  color: #f9f9f7;
  font-weight: bold;
  font-size: 28rpx;
  box-shadow: 0 8rpx 12rpx rgba(0, 0, 0, 0.5);
}

.scroll-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1000;
}

.scroll-panel {
  position: relative;
  width: 650rpx;
  height: 80vh;
  background: linear-gradient(180deg, #1c2a4a, #1c2a4a);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 20rpx;
  padding: 24rpx;
  box-sizing: border-box;
  margin-top:70rpx;
}

.scroll-content {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.scroll-title {
  background: linear-gradient(to right, #f5e2b3, #d4a84e);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 16rpx;
  padding: 20rpx;
  text-align: center;
  width: 90%;
  font-size: 32rpx;
  font-weight: bold;
  color: #f9f9f7;
  text-shadow: 0 0 10rpx #000;
  margin-bottom: 24rpx;
}

.scroll-text {
  flex: 1;
  width: 90%;
  color: #f9f9f7;
  font-size: 26rpx;
  line-height: 1.8;
  margin-bottom: 24rpx;
  padding: 24rpx;
  background: rgba(255, 255, 255, 0.05);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 16rpx;
}

.reward-list {
  width: 100%;
  margin-top: 0;
  padding: 0;
}

.reward-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 20rpx;
  padding-bottom: 20rpx;
}

.reward-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: rgba(255, 255, 255, 0.05);
  border: 2rpx solid rgba(245, 226, 179, 0.8);
  border-radius: 16rpx;
  padding: 24rpx 28rpx;
  min-width: 150rpx;
}

.reward-icon-lg {
  width: 80rpx;
  height: 80rpx;
  margin-bottom: 12rpx;
}

.reward-name {
  font-size: 24rpx;
  color: #f5e2b3;
  text-align: center;
  margin-bottom: 6rpx;
}

.reward-amount {
  font-size: 28rpx;
  font-weight: bold;
  color: #ffd700;
}
</style>
