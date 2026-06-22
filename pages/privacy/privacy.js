// pages/privacy/privacy.js - 隐私政策页逻辑
Page({
  data: {},

  onLoad() {
    console.log('[Privacy] 页面加载');
  },

  /**
   * 用户同意隐私政策
   */
  onAgree() {
    // 记录用户已同意隐私政策
    try {
      wx.setStorageSync('privacy_agreed', true);
      wx.setStorageSync('privacy_agreed_time', new Date().toISOString());
    } catch (e) {
      console.error('[Privacy] 存储同意状态失败', e);
    }

    wx.showToast({
      title: '感谢您的信任！',
      icon: 'success',
      duration: 1500
    });

    setTimeout(() => {
      wx.navigateBack({ delta: 1 });
    }, 1500);
  },

  /**
   * 分享设置
   */
  onShareAppMessage() {
    return {
      title: 'RM计算器 - 自重训练助手',
      path: '/pages/index/index'
    };
  }
});
