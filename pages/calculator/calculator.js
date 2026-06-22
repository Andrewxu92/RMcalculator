// pages/calculator/calculator.js v1.1 - RM计算器页面逻辑（已修复 isNaN bug）
const app = getApp();

Page({
  data: {
    userInfo: {},
    exerciseOptions: [],
    rmOptions: [],
    selectedExerciseIndex: 0,
    selectedRmIndex: 0,
    selectedExercise: null,
    selectedRm: null,
    oneRmWeight: '',           // 用户输入的 1RM 负重
    savedOneRmWeight: null,    // 本地存储的 1RM 负重（用于提示）
    calculationResult: null,
    canCalculate: false
  },

  onLoad() {
    console.log('[Calc] 页面加载');
    this.initData();
  },

  onShow() {
    this.loadUserData();
    // 自动填充当前动作的 1RM 值
    this.autoFillOneRm();
  },

  /**
   * 自动填充 1RM 值（从本地存储）
   */
  autoFillOneRm() {
    const exerciseId = this.data.selectedExercise ? this.data.selectedExercise.id : null;
    if (!exerciseId) return;

    const savedWeight = app.getOneRmWeight(exerciseId);
    if (savedWeight && !this.data.oneRmWeight) {
      this.setData({
        oneRmWeight: String(savedWeight),
        savedOneRmWeight: savedWeight,
        canCalculate: true
      });
      console.log('[Calc] 已自动填充 1RM', exerciseId, savedWeight);
    }
  },

  initData() {
    const exerciseOptions = app.globalData.exerciseLibrary;
    const rmOptions = [
      { value: 1,  label: '1RM（100%）',  percent: 100 },
      { value: 2,  label: '2RM（95%）',   percent: 95  },
      { value: 4,  label: '4RM（90%）',   percent: 90  },
      { value: 6,  label: '6RM（85%）',   percent: 85  },
      { value: 8,  label: '8RM（80%）',   percent: 80  },
      { value: 10, label: '10RM（75%）',  percent: 75  },
      { value: 12, label: '12RM（70%）',  percent: 70  },
      { value: 15, label: '15RM（65%）',  percent: 65  },
      { value: 20, label: '20RM（60%）',  percent: 60  }
    ];

    this.setData({
      exerciseOptions,
      rmOptions,
      selectedExercise: exerciseOptions[0],
      selectedRm: rmOptions[0],
      canCalculate: false
    });
  },

  loadUserData() {
    this.setData({ userInfo: app.globalData.userInfo });
  },

  onExerciseChange(e) {
    const index = parseInt(e.detail.value);
    const newExercise = this.data.exerciseOptions[index];
    
    // 切换动作时，尝试自动填充该动作的 1RM
    const savedWeight = app.getOneRmWeight(newExercise.id);
    
    this.setData({
      selectedExerciseIndex: index,
      selectedExercise: newExercise,
      savedOneRmWeight: savedWeight,
      // 如果有保存的值且用户没有手动输入，则自动填充
      oneRmWeight: savedWeight ? String(savedWeight) : '',
      canCalculate: savedWeight ? true : false
    });
  },

  /**
   * 1RM负重输入 — 修复：使用 Number.isNaN 替代全局 isNaN
   */
  onOneRmWeightInput(e) {
    const value = e.detail.value;
    const weight = parseFloat(value);

    this.setData({
      oneRmWeight: value,
      // 修复：Number.isNaN 不强制类型转换，更安全
      canCalculate: !Number.isNaN(weight) && weight > 0 && weight <= 1000
    });
  },

  onRmChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      selectedRmIndex: index,
      selectedRm: this.data.rmOptions[index]
    });
  },

  /**
   * 核心计算逻辑
   * 公式：(1RM负重 + 体重) × 目标百分比 − 体重 = 需额外负重
   */
  calculateRM() {
    const { userInfo, oneRmWeight, selectedRm, selectedExercise } = this.data;

    if (!userInfo.weight || !oneRmWeight || !selectedRm) {
      wx.showToast({ title: '请完善所有信息', icon: 'none' });
      return;
    }

    const oneRm = parseFloat(oneRmWeight);
    if (Number.isNaN(oneRm) || oneRm <= 0) {
      wx.showToast({ title: '请输入有效的1RM负重', icon: 'none' });
      return;
    }

    try {
      const totalOneRm = oneRm + userInfo.weight;
      const targetWeight = Math.round(totalOneRm * (selectedRm.percent / 100));
      const additionalWeight = Math.max(0, targetWeight - userInfo.weight);

      // 保存 1RM 值到本地存储（按动作）
      if (selectedExercise && selectedExercise.id) {
        app.saveOneRmWeight(selectedExercise.id, oneRm);
      }

      this.setData({
        calculationResult: {
          oneRm,
          targetRmPercent: selectedRm.percent,
          targetWeight,
          additionalWeight,
          targetReps: selectedRm.value
        }
      });

      wx.showToast({ title: '计算完成', icon: 'success' });
    } catch (err) {
      console.error('[Calc] 计算错误', err);
      wx.showToast({ title: '计算出错，请重试', icon: 'none' });
    }
  },

  resetCalculator() {
    this.setData({
      calculationResult: null,
      selectedExerciseIndex: 0,
      selectedRmIndex: 0,
      selectedExercise: this.data.exerciseOptions[0],
      selectedRm: this.data.rmOptions[0],
      oneRmWeight: '',
      canCalculate: false
    });
  },

  addToRecord() {
    const { calculationResult, selectedExercise, selectedRm } = this.data;
    if (!calculationResult) {
      wx.showToast({ title: '请先进行计算', icon: 'none' });
      return;
    }

    // 直接保存记录（不跳转 tab）
    this.saveRecordToStorage(calculationResult, selectedExercise, selectedRm);
    
    wx.showToast({ title: '已保存到记录', icon: 'success' });
    
    // 重置计算器，准备下一次计算
    this.resetCalculator();
  },

  /**
   * 查看历史记录
   */
  viewRecords() {
    wx.switchTab({ url: '/pages/history/history' });
  },

  /**
   * 保存记录到本地存储（不跳转页面）
   */
  saveRecordToStorage(result, exercise, rm) {
    try {
      const records = wx.getStorageSync('training_records') || [];
      const record = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        exercise: exercise.name,
        exerciseId: exercise.id,
        weight: result.additionalWeight,
        reps: rm.value,
        note: `${rm.label}`,
        source: 'calculator',
        date: new Date().toISOString().slice(0, 10),
        createdAt: new Date().toISOString()
      };
      records.push(record);
      wx.setStorageSync('training_records', records);
      console.log('[Calc] 记录已保存', record);
    } catch (e) {
      console.error('[Calc] 保存记录失败', e);
      wx.showToast({ title: '保存失败', icon: 'none' });
    }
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
            wx.showToast({ title: '请输入有效体重（21-299kg）', icon: 'none' });
          }
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: 'RM计算器 - 自重训练必备',
      path: '/pages/calculator/calculator'
    };
  }
});
