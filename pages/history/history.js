// pages/history/history.js v1.1
const app = getApp();

Page({
  data: {
    records: [],
    groupedRecords: [],
    totalSessions: 0,
    totalRecords: 0
  },

  onLoad()  { this.loadData(); },
  onShow()   { this.loadData(); },

  loadData() {
    try {
      const records = wx.getStorageSync('training_records') || [];
      // 按日期分组，最新的在前面
      const groups = {};
      records.forEach(r => {
        if (!groups[r.date]) groups[r.date] = [];
        groups[r.date].push(r);
      });
      const groupedRecords = Object.keys(groups)
        .sort((a,b) => b.localeCompare(a))
        .map(date => ({
          date,
          dateLabel: this.formatDate(date),
          records: groups[date].reverse()
        }));

      // 统计
      const dates = new Set(records.map(r => r.date));
      this.setData({
        records,
        groupedRecords,
        totalSessions: dates.size,
        totalRecords: records.length
      });
    } catch (e) {
      console.error('[History] 加载失败', e);
    }
  },

  formatDate(dateStr) {
    const today = new Date().toISOString().slice(0,10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0,10);
    if (dateStr === today) return '今天';
    if (dateStr === yesterday) return '昨天';
    const d = dateStr.split('-');
    return `${d[1]}月${d[2]}日`;
  },

  goCalculator() {
    wx.switchTab({ url: '/pages/calculator/calculator' });
  },

  clearAll() {
    wx.showModal({
      title: '确认清除',
      content: '将删除所有训练记录，此操作不可恢复！',
      confirmColor: '#e53e3e',
      success: (res) => {
        if (res.confirm) {
          try {
            wx.removeStorageSync('training_records');
            this.setData({ records: [], groupedRecords: [], totalSessions:0, totalRecords:0 });
            wx.showToast({ title: '已清除', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: '清除失败', icon: 'none' });
          }
        }
      }
    });
  },

  onShareAppMessage() {
    return { title: 'RM计算器 - 训练历史', path: '/pages/history/history' };
  }
});
