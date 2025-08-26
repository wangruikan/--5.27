// pages/testData/index.js
Page({
  data: {
    loading: false
  },

  // 插入测试数据
  async insertTestData() {
    this.setData({ loading: true });
    
    try {
      const result = await wx.cloud.callFunction({
        name: 'quickstartFunctions',
        data: {
          type: 'insertTestData'
        }
      });

      if (result.result.success) {
        wx.showToast({
          title: '测试数据插入成功',
          icon: 'success'
        });
        console.log('插入的数据:', result.result.data);
      } else {
        wx.showToast({
          title: result.result.errMsg || '插入失败',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('插入测试数据失败:', error);
      wx.showToast({
        title: '插入失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 查看数据
  async viewData() {
    try {
      const db = wx.cloud.database();
      const result = await db.collection('games').get();
      
      if (result.data.length > 0) {
        console.log('当前数据:', result.data[0]);
        wx.showToast({
          title: '数据已打印到控制台',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: '暂无数据',
          icon: 'none'
        });
      }
    } catch (error) {
      console.error('查看数据失败:', error);
      wx.showToast({
        title: '查看失败',
        icon: 'none'
      });
    }
  }
});
