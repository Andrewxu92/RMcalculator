// pages/index/index.js v1.1 - 首页逻辑
const app = getApp();

Page({
  data: {
    exerciseOptions: [],
    version: '1.1.0'
  },

  onLoad() {
    this.setData({
      exerciseOptions: app.globalData.exerciseLibrary
    });
  },

  onShow() {
    // 每次显示时刷新（防止动作库更新）
    this.setData({
      exerciseOptions: app.globalData.exerciseLibrary
    });
  },

  goCalculator() {
    wx.switchTab({ url: '/pages/calculator/calculator' });
  },

  goRecord() {
    wx.switchTab({ url: '/pages/record/record' });
  },

  onShareAppMessage() {
    return {
      title: 'RM计算器 - 自重训练必备工具',
      path: '/pages/index/index'
    };
  }
});
