// pages/record/record.js v1.1
const app = getApp();

Page({
  data: {
    exerciseOptions: [],
    pendingResult: null,
    todayRecords: [],
    newRecord: {
      exerciseIndex: 0,
      weight: '',
      reps: '',
      note: ''
    }
  },

  onLoad() { this.init(); },
  onShow()  { this.init(); },

  init() {
    const options = app.globalData.exerciseLibrary;
    const pending = app.globalData.calculatorResult;
    const today = this.getTodayRecords();
    this.setData({
      exerciseOptions: options,
      pendingResult: pending || null,
      todayRecords: today
    });
  },

  getTodayRecords() {
    try {
      const all = wx.getStorageSync('training_records') || [];
      const today = new Date().toISOString().slice(0, 10);
      return all.filter(r => r.date === today);
    } catch (e) { return []; }
  },

  onExerciseChange(e) {
    this.setData({ 'newRecord.exerciseIndex': parseInt(e.detail.value) });
  },

  onWeightInput(e) {
    this.setData({ 'newRecord.weight': e.detail.value });
  },

  onRepsInput(e) {
    this.setData({ 'newRecord.reps': e.detail.value });
  },

  onNoteInput(e) {
    this.setData({ 'newRecord.note': e.detail.value });
  },

  /**
   * 保存计算器结果到记录
   */
  savePending() {
    const { pendingResult } = this.data;
    if (!pendingResult) return;
    this.saveRecord({
      exercise: pendingResult.exercise,
      exerciseId: pendingResult.exerciseId || '',
      weight: pendingResult.additionalWeight,
      reps: pendingResult.targetReps,
      note: `${pendingResult.percent}%强度`,
      source: 'calculator'
    });
    app.globalData.calculatorResult = null;
    this.setData({ pendingResult: null });
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  /**
   * 手动保存记录
   */
  saveManual() {
    const { newRecord, exerciseOptions } = this.data;
    const w = parseFloat(newRecord.weight);
    const r = parseInt(newRecord.reps);
    if (Number.isNaN(w) || w < 0) return wx.showToast({ title: '请输入有效负重', icon: 'none' });
    if (Number.isNaN(r) || r <= 0) return wx.showToast({ title: '请输入有效次数', icon: 'none' });

    this.saveRecord({
      exercise: exerciseOptions[newRecord.exerciseIndex].name,
      exerciseId: exerciseOptions[newRecord.exerciseIndex].id,
      weight: w,
      reps: r,
      note: newRecord.note || '',
      source: 'manual'
    });

    this.setData({
      newRecord: { exerciseIndex: 0, weight: '', reps: '', note: '' }
    });
    wx.showToast({ title: '已保存', icon: 'success' });
  },

  saveRecord(record) {
    try {
      const all = wx.getStorageSync('training_records') || [];
      record.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      record.date = new Date().toISOString().slice(0, 10);
      record.createdAt = new Date().toISOString();
      all.push(record);
      wx.setStorageSync('training_records', all);
      this.setData({ todayRecords: this.getTodayRecords() });
    } catch (e) {
      console.error('[Record] 保存失败', e);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复',
      success: (res) => {
        if (res.confirm) {
          try {
            let all = wx.getStorageSync('training_records') || [];
            all = all.filter(r => r.id !== id);
            wx.setStorageSync('training_records', all);
            this.setData({ todayRecords: this.getTodayRecords() });
            wx.showToast({ title: '已删除', icon: 'success' });
          } catch (e) {
            wx.showToast({ title: '删除失败', icon: 'none' });
          }
        }
      }
    });
  },

  onShareAppMessage() {
    return { title: 'RM计算器 - 训练记录', path: '/pages/record/record' };
  }
});
