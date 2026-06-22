// app.js - RM计算器全局逻辑
App({
  onLaunch() {
    console.log('[App] RM计算器启动');
    this.initUserInfo();
    this.checkPrivacyAgreement();
  },

  globalData: {
    userInfo: {
      weight: 70,      // 默认体重 70kg
      height: 170,      // 预留：身高
      age: 25            // 预留：年龄
    },
    // 动作库：自重训练动作
    exerciseLibrary: [
      { id: 'pushup',    name: '俯卧撑',     bodyWeightRatio: 0.64, category: '推力' },
      { id: 'pullup',    name: '引体向上',   bodyWeightRatio: 1.00, category: '拉力' },
      { id: 'dip',       name: '双杠臂屈伸', bodyWeightRatio: 0.75, category: '推力' },
      { id: 'squat',     name: '自重深蹲',   bodyWeightRatio: 1.00, category: '腿部' },
      { id: 'lunge',     name: '弓步蹲',     bodyWeightRatio: 1.00, category: '腿部' },
      { id: 'handstand', name: '倒立撑',     bodyWeightRatio: 1.00, category: '推力' },
      { id: 'row',       name: '澳式引体',   bodyWeightRatio: 0.80, category: '拉力' },
      { id: 'plank',     name: '平板支撑',   bodyWeightRatio: 0.65, category: '核心' }
    ],
    calculatorResult: null,  // 计算器结果（跨页面传递）
    version: '1.2.0'
  },

  /**
   * 初始化用户信息（从本地存储读取）
   */
  initUserInfo() {
    try {
      const saved = wx.getStorageSync('user_info');
      if (saved && saved.weight) {
        this.globalData.userInfo = { ...this.globalData.userInfo, ...saved };
        console.log('[App] 已加载本地用户信息', this.globalData.userInfo);
      }
    } catch (e) {
      console.error('[App] 读取用户信息失败', e);
    }
  },

  /**
   * 检查隐私协议同意状态
   */
  checkPrivacyAgreement() {
    try {
      const agreed = wx.getStorageSync('privacy_agreed');
      if (!agreed) {
        // 首次使用，延迟弹出隐私提示
        setTimeout(() => {
          wx.showModal({
            title: '隐私保护提示',
            content: '本小程序仅将您的数据存储于本地设备，不会收集或上传任何个人信息。请查看隐私保护指引。',
            confirmText: '查看详情',
            cancelText: '同意并继续',
            success: (res) => {
              if (res.confirm) {
                wx.navigateTo({ url: '/pages/privacy/privacy' });
              } else {
                wx.setStorageSync('privacy_agreed', true);
              }
            }
          });
        }, 1500);
      }
    } catch (e) {
      console.error('[App] 隐私检查失败', e);
    }
  },

  /**
   * 保存用户的 1RM 值（按动作）
   * @param {string} exerciseId - 动作ID
   * @param {number} oneRmWeight - 1RM负重
   */
  saveOneRmWeight(exerciseId, oneRmWeight) {
    try {
      let oneRmRecords = wx.getStorageSync('one_rm_records') || {};
      oneRmRecords[exerciseId] = {
        weight: oneRmWeight,
        updatedAt: new Date().toISOString()
      };
      wx.setStorageSync('one_rm_records', oneRmRecords);
      console.log('[App] 1RM 已保存', exerciseId, oneRmWeight);
    } catch (e) {
      console.error('[App] 保存 1RM 失败', e);
    }
  },

  /**
   * 获取用户的 1RM 值（按动作）
   * @param {string} exerciseId - 动作ID
   * @returns {number|null} 1RM负重或null
   */
  getOneRmWeight(exerciseId) {
    try {
      const oneRmRecords = wx.getStorageSync('one_rm_records') || {};
      return oneRmRecords[exerciseId] ? oneRmRecords[exerciseId].weight : null;
    } catch (e) {
      console.error('[App] 读取 1RM 失败', e);
      return null;
    }
  },

  /**
   * 更新用户信息并持久化
   * @param {Object} info - 要更新的用户信息
   */
  updateUserInfo(info) {
    this.globalData.userInfo = { ...this.globalData.userInfo, ...info };
    try {
      wx.setStorageSync('user_info', this.globalData.userInfo);
      console.log('[App] 用户信息已更新并保存', this.globalData.userInfo);
    } catch (e) {
      console.error('[App] 保存用户信息失败', e);
    }
  }
});
