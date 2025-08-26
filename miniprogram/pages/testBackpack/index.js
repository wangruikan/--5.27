// pages/testBackpack/index.js
Page({
  data: {
    backpackList: [],
    loading: false,
    envId: '',
    currentUser: ''
  },

  onLoad() {
    // 获取全局配置
    const app = getApp();
    this.setData({
      envId: app.globalData.env || '未配置',
      currentUser: app.globalData.openid ? app.globalData.openid.substring(0, 8) + '...' : '未获取'
    });
  },

  // 获取用户背包物品
  async getUserBackpack() {
    this.setData({ loading: true });
    
    try {
      console.log('开始获取用户背包物品');
      
      const result = await wx.cloud.callFunction({
        name: 'quickstartFunctions',
        data: {
          type: 'getUserBackpack'
        }
      });
      
      console.log('获取用户背包物品结果:', result);
      
      if (result.result && result.result.success) {
        const backpackList = result.result.data || [];
        
        this.setData({
          backpackList: backpackList
        });
        
        wx.showToast({
          title: `获取成功，共${result.result.total}个物品`,
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: result.result?.errMsg || '获取失败',
          icon: 'error'
        });
      }
    } catch (error) {
      console.error('获取用户背包物品失败:', error);
      wx.showToast({
        title: '网络错误',
        icon: 'error'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 复制背包物品信息到剪贴板
  copyBackpackInfo(e) {
    const { index } = e.currentTarget.dataset;
    const backpackItem = this.data.backpackList[index];
    
    const backpackInfo = JSON.stringify(backpackItem, null, 2);
    
    wx.setClipboardData({
      data: backpackInfo,
      success: () => {
        wx.showToast({
          title: '已复制到剪贴板',
          icon: 'success'
        });
      }
    });
  },

  // 返回首页
  goBack() {
    wx.navigateBack();
  }
});
