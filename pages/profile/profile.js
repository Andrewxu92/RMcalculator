// pages/profile/profile.js v1.1
const app = getApp();

Page({
  data: {
    userInfo: {},
    version: '1.1.0'
  },

  onLoad()  { this.load(); },
  onShow()   { this.load(); },

  load() {
    this.setData({ userInfo: app.globalData.userInfo });
  },

  updateWeight() {
    wx.showModal({
      title: '修改体重',
      editable: true,
      placeholderText: `当前 ${app.globalData.userInfo.weight} kg`,
      success: (res) => {
        if (res.confirm && res.content) {
          const w = parseFloat(res.content);
          if (!Number.isNaN(w) && w > 20 && w < 300) {
            app.updateUserInfo({ weight: Math.round(w) });
            this.setData({ userInfo: app.globalData.userInfo });
            wx.showToast({ title: '体重已更新', icon: 'success' });
          } else {
            wx.showToast({ title: '请输入有效体重', icon: 'none' });
          }
        }
      }
    });
  },

  viewPrivacy() {
    wx.navigateTo({ url: '/pages/privacy/privacy' });
  },

  exportData() {
    try {
      const records = wx.getStorageSync('training_records') || [];
      if (records.length === 0) {
        return wx.showToast({ title: '暂无数据可导出', icon: 'none' });
      }
      // 生成 CSV 内容
      let csv = '日期,动作,负重(kg),次数,备注,来源\n';
      records.forEach(r => {
        csv += `${r.date},${r.exercise},${r.weight},${r.reps},"${(r.note||'').replace(/"/g,'""')}",${r.source||''}\n`;
      });
      // 复制到剪贴板
      wx.setClipboardData({
        data: csv,
        success: () => wx.showToast({ title: '数据已复制到剪贴板', icon: 'success' })
      });
    } catch (e) {
      wx.showToast({ title: '导出失败', icon: 'none' });
    }
  },

  clearData() {
    wx.showModal({
      title: '确认清除',
      content: '将清除所有本地数据（体重设置 + 训练记录），不可恢复！',
      confirmColor: '#e53e3e',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('training_records');
            wx.removeStorageSync('user_info');
            wx.removeStorageSync('privacy_agreed');
            app.globalData.userInfo = { weight:70, height:170, age:25 };
            this.setData({ userInfo: app.globalData.userInfo });
            wx.showToast({ title: '已清除所有数据', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: '清除失败', icon: 'none' });
          }
        }
      }
    });
  },

  onShareAppMessage() {
    return { title: 'RM计算器 - 自重训练必备', path: '/pages/index/index' };
  }
});
