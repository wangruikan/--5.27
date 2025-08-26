// pages/testActivityList/index.js
Page({
  data: {
    activityList: [],
    loading: false,
    claiming: false,
    envId: '',
    currentUser: '',
    selectedActivities: [], // 选中的活动ID列表
    availableCount: 0 // 可领取活动数量
  },

  onLoad() {
    // 获取全局配置
    const app = getApp();
    this.setData({
      envId: app.globalData.env || '未配置',
      currentUser: app.globalData.openid ? app.globalData.openid.substring(0, 8) + '...' : '未获取'
    });
  },

  // 获取活动列表
  async getActivityList() {
    this.setData({ loading: true });
    
    try {
      console.log('开始获取活动列表');
      
      const result = await wx.cloud.callFunction({
        name: 'quickstartFunctions',
        data: {
          type: 'getActivityList'
        }
      });
      
      console.log('获取活动列表结果:', result);
      
             if (result.result && result.result.success) {
         const activityList = result.result.data || [];
         
         this.setData({
           activityList: activityList,
           availableCount: activityList.length // 后端只返回未领取的活动
         });
        
        wx.showToast({
          title: `获取成功，共${result.result.total}个活动`,
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: result.result?.errMsg || '获取失败',
          icon: 'error'
        });
      }
    } catch (error) {
      console.error('获取活动列表失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'error'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 复制活动信息到剪贴板
  copyActivityInfo(e) {
    const { index } = e.currentTarget.dataset;
    const activity = this.data.activityList[index];
    
    const activityInfo = JSON.stringify(activity, null, 2);
    
    wx.setClipboardData({
      data: activityInfo,
      success: () => {
        wx.showToast({
          title: '已复制到剪贴板',
          icon: 'success'
        });
      }
    });
  },

  // 选择活动
  selectActivity(e) {
    const { index } = e.currentTarget.dataset;
    const activity = this.data.activityList[index];
    
    const selectedActivities = [...this.data.selectedActivities];
    
    const activityIndex = selectedActivities.indexOf(activity._id);
    if (activityIndex > -1) {
      // 取消选择
      selectedActivities.splice(activityIndex, 1);
    } else {
      // 添加选择
      selectedActivities.push(activity._id);
    }
    
    this.setData({ selectedActivities });
  },

  // 全选可领取活动
  selectAllAvailable() {
    const availableActivities = this.data.activityList
      .map(activity => activity._id);
    
    this.setData({ selectedActivities: availableActivities });
    
    wx.showToast({
      title: `已选择 ${availableActivities.length} 个可领取活动`,
      icon: 'success'
    });
  },

  // 一键领取奖励
  async claimAllRewards() {
    if (this.data.selectedActivities.length === 0) {
      wx.showToast({
        title: '请先选择要领取的活动',
        icon: 'none'
      });
      return;
    }

    this.setData({ claiming: true });
    
    try {
      console.log('开始一键领取，活动ID:', this.data.selectedActivities);
      
      const result = await wx.cloud.callFunction({
        name: 'quickstartFunctions',
        data: {
          type: 'claimActivityReward',
          activityIds: this.data.selectedActivities
        }
      });
      
      console.log('一键领取结果:', result);
      
      if (result.result && result.result.success) {
        const { data } = result.result;
        
        wx.showModal({
          title: '领取成功',
          content: `${data.message}\n\n成功领取: ${data.totalClaimed}个\n失败: ${data.totalFailed}个\n\n是否查看详细结果？`,
          confirmText: '查看详情',
          cancelText: '确定',
          success: (res) => {
            if (res.confirm) {
              // 显示详细结果
              let detailContent = '';
              
              if (data.claimedActivities.length > 0) {
                detailContent += '✅ 成功领取:\n';
                data.claimedActivities.forEach(activity => {
                  detailContent += `• ${activity.activityName}\n`;
                  activity.items.forEach(item => {
                    detailContent += `  - ${item.itemName} x${item.quantity}\n`;
                  });
                });
              }
              
              if (data.failedActivities.length > 0) {
                detailContent += '\n❌ 领取失败:\n';
                data.failedActivities.forEach(activity => {
                  detailContent += `• ${activity.activityId}: ${activity.reason}\n`;
                });
              }
              
              wx.showModal({
                title: '详细结果',
                content: detailContent,
                showCancel: false
              });
            }
          }
        });
        
                 // 重新获取活动列表以更新状态
         this.getActivityList();
         this.setData({ 
           selectedActivities: [],
           availableCount: 0
         });
        
      } else {
        wx.showToast({
          title: result.result?.errMsg || '领取失败',
          icon: 'error'
        });
      }
    } catch (error) {
      console.error('一键领取失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'error'
      });
    } finally {
      this.setData({ claiming: false });
    }
  },

  // 返回首页
  goBack() {
    wx.navigateBack();
  }
}); 