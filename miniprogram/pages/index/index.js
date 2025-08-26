//index.js
const app = getApp()

Page({
  data: {
    envId: '',
    currentUser: '',
    powerList: [{
      title: '云函数',
      tip: '安全、免鉴权、免部署的云函数',
      showItem: false,
      item: [{
        title: '快速开始',
        page: 'quickstart'
      }, {
        title: '云函数教程',
        page: 'tcb'
      }]
    }, {
      title: '数据库',
      tip: '一个既可在小程序前端操作，也能在云函数中读写的数据库',
      showItem: false,
      item: [{
        title: '快速开始',
        page: 'database'
      }]
    }, {
      title: '文件存储',
      tip: '自带CDN加速文件存储',
      showItem: false,
      item: [{
        title: '快速开始',
        page: 'storage'
      }]
    }]
  },

  onLoad() {
    this.setData({
      envId: app.globalData.env || '未配置'
    });
    
    // 获取当前用户信息
    this.getCurrentUser();
  },

  // 获取当前用户信息
  getCurrentUser() {
    wx.cloud.callFunction({
      name: 'quickstartFunctions',
      data: {
        type: 'getOpenId'
      }
    }).then(result => {
      if (result.result && result.result.openid) {
        this.setData({
          currentUser: result.result.openid.substring(0, 10) + '...'
        });
      }
    }).catch(err => {
      console.log('获取用户信息失败:', err);
    });
  },

  // 导航到用户信息测试页面
  navigateToTestUserInfo() {
    wx.navigateTo({
      url: '/pages/testUserInfo/index'
    });
  },

  // 导航到活动列表测试页面
  navigateToTestActivityList() {
    wx.navigateTo({
      url: '/pages/testActivityList/index'
    });
  },

  navigateToTestPointsShop() {
    wx.navigateTo({
      url: '/pages/testPointsShop/index'
    });
  },

  navigateToTestBackpack() {
    wx.navigateTo({
      url: '/pages/testBackpack/index'
    });
  },

  // 导航到测试数据管理页面
  navigateToTestData() {
    wx.navigateTo({
      url: '/pages/testData/index'
    });
  },

  // 导航到用户资料页面
  navigateToUserProfile() {
    wx.navigateTo({
      url: '/pages/userProfile/index'
    });
  },

  // 导航到示例页面
  navigateToExample() {
    wx.navigateTo({
      url: '/pages/example/index'
    });
  },

  onClickPowerInfo(e) {
    const index = e.currentTarget.dataset.index;
    const powerList = this.data.powerList;
    powerList[index].showItem = !powerList[index].showItem;
    if (powerList[index].title === '云函数') {
      wx.showModal({
        title: '开发提示',
        content: '云函数需要部署后才能使用，请先在云开发控制台部署云函数',
        showCancel: false,
        confirmText: '我知道了'
      })
    }
    this.setData({
      powerList
    })
  },

  jumpPage(e) {
    const type = e.currentTarget.dataset.type;
    const page = e.currentTarget.dataset.page;
    if (type === 'cloud') {
      wx.navigateTo({
        url: `/pages/${page}/index`
      })
    } else if (type === 'default') {
      wx.navigateTo({
        url: `/pages/${page}/index`
      })
    }
  }
})
