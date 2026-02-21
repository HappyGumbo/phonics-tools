# 🌈 快乐拼读 - 儿童自然拼读练习工具

一个专为儿童设计的自然拼读练习工具，帮助 6 岁左右的孩子学习和练习英语单词拼写。

## ✨ 功能特性

### 🎯 三种练习模式
1. **听音拼写** - 听单词发音，拼写出正确答案
2. **听音选择** - 听单词发音，从选项中选择正确答案
3. **看词拼写** - 看单词和音标，练习拼写

### 📚 单词管理
- 家长可自定义添加/删除单词
- 默认包含 5 个基础单词
- 支持英文单词自动音标生成
- 每个单词朗读功能

### 📊 学习进度追踪
- 练习次数统计
- 正确率计算
- 已学单词数量
- 连续学习天数（连胜记录）

### 🎮 儿童友好设计
- 色彩鲜艳、界面简洁
- 大按钮、易点击
- 即时语音反馈
- 答对后有庆祝动画
- 支持 Web Speech API 语音合成

## 🚀 快速开始

### 方式一：直接在浏览器打开
1. 下载本项目所有文件
2. 用浏览器打开 `index.html`
3. 开始练习！

### 方式二：本地服务器（推荐）
```bash
# 进入项目目录
cd memory/projects/phonics-tool/code

# 使用 Python 启动简单服务器
python3 -m http.server 8080

# 或使用 Node.js
npx serve .

# 然后访问 http://localhost:8080
```

## 📁 文件结构

```
memory/projects/phonics-tool/code/
├── index.html      # 主页面结构
├── styles.css      # 样式文件
├── app.js          # 应用逻辑
└── README.md       # 项目说明
```

## 🎯 使用指南

### 家长操作
1. **添加单词** - 进入"单词管理"，输入英文单词后点击添加
2. **删除单词** - 点击单词右侧的删除按钮
3. **查看进度** - 进入"学习进度"查看孩子的学习情况

### 孩子操作
1. **开始练习** - 点击"开始练习"选择喜欢的模式
2. **听发音** - 点击大喇叭按钮听单词发音
3. **输入答案** - 拼写单词或选择正确答案
4. **查看结果** - 练习结束后查看成绩和动画奖励

## 🔧 技术说明

### 浏览器兼容性
- Chrome 60+
- Firefox 60+
- Safari 14+
- Edge 79+

### 依赖
- 纯原生 JavaScript，无外部依赖
- 使用 Web Speech API 进行语音合成
- 使用 LocalStorage 存储数据

### 数据存储
- 所有数据存储在浏览器本地
- 单词列表、学习进度、统计数据均保存在 LocalStorage
- 清除浏览器数据会导致学习记录丢失

## 🎨 自定义配置

如需修改默认单词，可编辑 `app.js` 中的 `getDefaultWords()` 方法：

```javascript
getDefaultWords() {
    return [
        { id: 1, word: 'cat', phonetic: '/kæt/', addedAt: Date.now() },
        { id: 2, word: 'dog', phonetic: '/dɒg/', addedAt: Date.now() },
        { id: 3, word: 'sun', phonetic: '/sʌn/', addedAt: Date.now() },
        // 添加你的自定义单词...
    ];
}
```

## 🔊 语音功能配置

应用使用 Web Speech API 进行语音合成。语音设置：
- 语速：0.8x（适合儿童学习）
- 音调：1.1x（更友好）
- 自动选择英语语音（优先女性声音）

## 🐛 故障排除

### 语音不播放
1. 检查浏览器是否支持 Web Speech API
2. 确保设备音量已开启
3. 尝试刷新页面
4. Chrome 浏览器兼容性最佳

### 数据丢失
- 学习数据存储在浏览器 LocalStorage 中
- 清除浏览器缓存/数据会导致进度丢失
- 建议定期备份重要学习记录

### 页面显示异常
1. 检查是否使用现代浏览器（Chrome/Firefox/Safari/Edge）
2. 清除浏览器缓存后刷新
3. 检查控制台是否有错误信息

## 🛠️ 开发指南

### 本地开发
```bash
# 进入项目目录
cd memory/projects/phonics-tool/code

# 启动本地服务器
python3 -m http.server 8080

# 或使用 Node.js
npx serve . -p 8080

# 访问 http://localhost:8080 进行开发测试
```

### 项目结构
```
├── index.html      # 主页面结构和 DOM
├── styles.css      # 样式、主题、动画
├── app.js          # 核心逻辑、数据管理、练习模式
└── README.md       # 项目文档
```

### 添加新练习模式
1. 在 `app.js` 的 `startPractice()` 中添加新模式类型
2. 在 `showNextQuestion()` 中实现该模式的 UI
3. 添加对应的答案检查逻辑

## 📄 开源许可

本项目采用 MIT 许可证。

## 🤝 贡献

欢迎提交 Issue 和 Pull Request 来改进这个项目！

---

**让学习变得有趣！🌈**