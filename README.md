# RM计算器 v1.1.0 - 优化版

> 由 WorkBuddy 产品通优化，2026-06-22

## 项目结构

```
rm-calculator-optimized/
├── app.js                    # 全局逻辑（含隐私检查）
├── app.json                  # 页面路由 + tabBar 配置
├── app.wxss                 # 全局样式（深蓝主题）
├── project.config.json       # ⚠️ 需填入真实 AppID
├── project.private.config.json
├── sitemap.json
├── images/                  # tabBar 图标（10个）
│   ├── home_active.png / home_inactive.png
│   ├── calculator_active.png / calculator_inactive.png
│   ├── record_active.png / record_inactive.png
│   ├── history_active.png / history_inactive.png
│   └── profile_active.png / profile_inactive.png
└── pages/
    ├── index/               # 首页（功能介绍 + CTA）
    ├── calculator/           # 计算器（已修复 isNaN bug）
    ├── record/               # 训练记录（手动 + 计算器导入）
    ├── history/              # 历史记录（按日期分组）
    ├── profile/              # 我的（体重设置 + 数据管理）
    └── privacy/             # 隐私政策页（发审必需）
```

## 本次优化内容

### 🔴 发审必须修复
| 问题 | 处理 |
|------|------|
| tabBar 无图标 | ✅ 生成 10 个 81×81 PNG 图标 |
| 无隐私政策页 | ✅ 新增 `pages/privacy/` 完整页面 |
| `isNaN` bug | ✅ 修复为 `Number.isNaN()`（calculator.js） |
| project.config.json AppID 是测试值 | ⚠️ 已留 `YOUR_APPID_HERE` 占位符 |

### 🟢 UI 升级
- 全局主题改为深蓝色（`#1e3a5f`）
- 卡片统一圆角 + 阴影风格
- 计算结果面板增加渐变 + 动画
- 首页增加 Hero 区域和功能说明

### 🟡 功能增强
- 首页：新增 Landing Page，介绍 RM 概念
- 记录页：支持手动录入 + 计算器结果一键保存
- 历史页：按日期分组展示 + 统计数据
- 我的页：数据导出（CSV 到剪贴板）+ 清除数据
- 首次使用：自动弹出隐私提示

## 下一步操作

1. **填入 AppID**：打开 `project.config.json`，将 `YOUR_APPID_HERE` 替换为你的真实 AppID
2. **微信开发者工具导入**：选择 `rm-calculator-optimized` 目录
3. **预览调试**：用手机扫码预览，检查各页面
4. **提交审核**：在开发者工具中点击「上传」，然后在 mp.weixin.qq.com 提交审核

## 原仓库
https://github.com/Andrewxu92/RMcalculator.git
