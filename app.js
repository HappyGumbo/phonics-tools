/**
 * 🌈 快乐拼读 - 儿童自然拼读练习工具
 * 
 * 功能模块：
 * 1. 单词管理 (Word Management)
 * 2. 三种练习模式 (Practice Modes)
 * 3. 进度追踪 (Progress Tracking)
 * 4. 语音播放 (Text-to-Speech)
 */

// ========== 数据存储管理 ==========
const Storage = {
    KEYS: {
        WORDS: 'phonics_words',
        PROGRESS: 'phonics_progress',
        STATS: 'phonics_stats',
        SETTINGS: 'phonics_settings'
    },

    // 默认单词列表
    getDefaultWords() {
        return [
            { id: 1, word: 'cat', phonetic: '/kæt/', addedAt: Date.now() },
            { id: 2, word: 'dog', phonetic: '/dɒg/', addedAt: Date.now() },
            { id: 3, word: 'sun', phonetic: '/sʌn/', addedAt: Date.now() },
            { id: 4, word: 'hat', phonetic: '/hæt/', addedAt: Date.now() },
            { id: 5, word: 'bed', phonetic: '/bed/', addedAt: Date.now() }
        ];
    },

    // 获取单词列表
    getWords() {
        try {
            const data = localStorage.getItem(this.KEYS.WORDS);
            if (!data) {
                const defaults = this.getDefaultWords();
                this.saveWords(defaults);
                return defaults;
            }
            return JSON.parse(data);
        } catch (e) {
            console.error('Error loading words:', e);
            return this.getDefaultWords();
        }
    },

    // 保存单词列表
    saveWords(words) {
        try {
            localStorage.setItem(this.KEYS.WORDS, JSON.stringify(words));
        } catch (e) {
            console.error('Error saving words:', e);
        }
    },

    // 获取统计数据
    getStats() {
        try {
            const data = localStorage.getItem(this.KEYS.STATS);
            if (!data) {
                return {
                    totalSessions: 0,
                    totalWordsLearned: 0,
                    totalCorrect: 0,
                    totalAttempts: 0,
                    streakDays: 0,
                    lastPracticeDate: null
                };
            }
            return JSON.parse(data);
        } catch (e) {
            console.error('Error loading stats:', e);
            return {};
        }
    },

    // 保存统计数据
    saveStats(stats) {
        try {
            localStorage.setItem(this.KEYS.STATS, JSON.stringify(stats));
        } catch (e) {
            console.error('Error saving stats:', e);
        }
    },

    // 获取学习进度
    getProgress() {
        try {
            const data = localStorage.getItem(this.KEYS.PROGRESS);
            if (!data) {
                return {};
            }
            return JSON.parse(data);
        } catch (e) {
            console.error('Error loading progress:', e);
            return {};
        }
    },

    // 保存学习进度
    saveProgress(progress) {
        try {
            localStorage.setItem(this.KEYS.PROGRESS, JSON.stringify(progress));
        } catch (e) {
            console.error('Error saving progress:', e);
        }
    }
};

// ========== 语音合成 ==========
const Speech = {
    synth: window.speechSynthesis,
    voices: [],
    currentVoice: null,
    isSpeaking: false,

    // 初始化
    init() {
        if (!this.synth) {
            console.warn('Speech synthesis not supported');
            return false;
        }

        // 加载语音列表
        this.loadVoices();
        
        // Chrome 需要异步加载
        if (this.synth.onvoiceschanged !== undefined) {
            this.synth.onvoiceschanged = () => this.loadVoices();
        }

        return true;
    },

    // 加载可用语音
    loadVoices() {
        this.voices = this.synth.getVoices();
        
        // 优先选择英语语音
        this.currentVoice = this.voices.find(v => 
            v.lang.startsWith('en') && v.name.includes('Female')
        ) || this.voices.find(v => v.lang.startsWith('en'))
          || this.voices[0];
    },

    // 播放文本
    speak(text, onEnd) {
        if (!this.synth || !this.currentVoice) {
            console.warn('Speech not available');
            if (onEnd) setTimeout(onEnd, 1000);
            return;
        }

        // 取消之前的语音
        this.synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = this.currentVoice;
        utterance.rate = 0.8;  // 稍慢，适合儿童
        utterance.pitch = 1.1; // 稍高，更友好
        utterance.volume = 1;

        this.isSpeaking = true;

        utterance.onend = () => {
            this.isSpeaking = false;
            if (onEnd) onEnd();
        };

        utterance.onerror = (e) => {
            console.error('Speech error:', e);
            this.isSpeaking = false;
            if (onEnd) onEnd();
        };

        this.synth.speak(utterance);
    },

    // 停止播放
    stop() {
        if (this.synth) {
            this.synth.cancel();
            this.isSpeaking = false;
        }
    }
};

// ========== 应用逻辑 ==========
const App = {
    currentPage: 'home-page',
    currentPractice: null,
    sessionData: {
        mode: null,
        words: [],
        currentIndex: 0,
        correct: 0,
        wrong: 0,
        answers: []
    },

    // 初始化
    init() {
        // 初始化语音
        Speech.init();

        // 确保有默认单词
        Storage.getWords();

        // 更新进度页面
        this.updateProgressPage();

        console.log('🌈 快乐拼读 已加载');
    },

    // 页面导航
    showPage(pageId) {
        // 隐藏当前页面
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        // 显示新页面
        const newPage = document.getElementById(pageId);
        if (newPage) {
            newPage.classList.add('active');
            this.currentPage = pageId;

            // 页面特定初始化
            if (pageId === 'words-page') {
                this.renderWordList();
            } else if (pageId === 'progress-page') {
                this.updateProgressPage();
            } else if (pageId === 'practice-page') {
                this.initPractice();
            }
        }
    },

    // ========== 单词管理 ==========
    renderWordList() {
        const wordList = document.getElementById('word-list');
        const words = Storage.getWords();

        if (words.length === 0) {
            wordList.innerHTML = `
                <div class="empty-state">
                    <div class="icon">📚</div>
                    <p>还没有单词，添加一些开始练习吧！</p>
                </div>
            `;
            return;
        }

        wordList.innerHTML = words.map(word => `
            <div class="word-item">
                <div class="word-info">
                    <span class="word-text">${word.word}</span>
                    <span class="word-phonetic">${word.phonetic || ''}</span>
                </div>
                <div class="word-actions">
                    <button class="icon-btn" onclick="App.speakWord('${word.word}')" title="朗读">🔊</button>
                    <button class="icon-btn delete" onclick="App.deleteWord(${word.id})" title="删除">🗑️</button>
                </div>
            </div>
        `).join('');
    },

    addWord() {
        const input = document.getElementById('new-word');
        const word = input.value.trim().toLowerCase();

        if (!word) {
            this.showFeedback('请输入单词', 'error');
            return;
        }

        if (!/^[a-z]+$/.test(word)) {
            this.showFeedback('只能输入英文字母', 'error');
            return;
        }

        const words = Storage.getWords();
        
        // 检查重复
        if (words.some(w => w.word === word)) {
            this.showFeedback('这个单词已经存在', 'error');
            return;
        }

        // 添加新单词
        const newWord = {
            id: Date.now(),
            word: word,
            phonetic: this.generatePhonetic(word),
            addedAt: Date.now()
        };

        words.push(newWord);
        Storage.saveWords(words);

        input.value = '';
        this.renderWordList();
        this.showFeedback('添加成功！', 'success');

        // 播放添加成功的音效（朗读单词）
        setTimeout(() => this.speakWord(word), 300);
    },

    deleteWord(id) {
        if (!confirm('确定要删除这个单词吗？')) {
            return;
        }

        const words = Storage.getWords();
        const filtered = words.filter(w => w.id !== id);
        Storage.saveWords(filtered);

        this.renderWordList();
        this.showFeedback('删除成功', 'success');
    },

    speakWord(word) {
        Speech.speak(word);
    },

    // 生成音标（简化版本）
    generatePhonetic(word) {
        // 简化的音标映射
        const phoneticMap = {
            'a': 'æ', 'e': 'e', 'i': 'ɪ', 'o': 'ɒ', 'u': 'ʌ',
            'ai': 'eɪ', 'ee': 'iː', 'oa': 'əʊ', 'sh': 'ʃ', 'ch': 'tʃ',
            'th': 'θ', 'ng': 'ŋ', 'ph': 'f'
        };
        return '/' + word + '/';
    },

    // ========== 练习模式 ==========
    initPractice() {
        const container = document.getElementById('practice-content');
        const words = Storage.getWords();

        if (words.length < 4) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="icon">📚</div>
                    <p>需要至少 4 个单词才能开始练习</p>
                    <button class="btn btn-primary" onclick="showPage('words-page')">去添加单词</button>
                </div>
            `;
            return;
        }

        // 显示模式选择
        container.innerHTML = `
            <div class="practice-mode-selector">
                <div class="mode-card" onclick="App.startPractice('listen-type')">
                    <div class="mode-icon">👂</div>
                    <div class="mode-title">听音拼写</div>
                    <div class="mode-desc">听单词发音，拼写出正确答案</div>
                </div>
                <div class="mode-card" onclick="App.startPractice('listen-select')">
                    <div class="mode-icon">🎯</div>
                    <div class="mode-title">听音选择</div>
                    <div class="mode-desc">听单词发音，从选项中选择</div>
                </div>
                <div class="mode-card" onclick="App.startPractice('read-type')">
                    <div class="mode-icon">👀</div>
                    <div class="mode-title">看词拼写</div>
                    <div class="mode-desc">看单词和音标，拼写出答案</div>
                </div>
            </div>
        `;
    },

    startPractice(mode) {
        const words = Storage.getWords();
        const shuffled = [...words].sort(() => Math.random() - 0.5);
        
        // 重置会话数据
        this.sessionData = {
            mode: mode,
            words: shuffled.slice(0, Math.min(10, shuffled.length)),
            currentIndex: 0,
            correct: 0,
            wrong: 0,
            answers: [],
            startTime: Date.now()
        };

        this.showNextQuestion();
    },

    showNextQuestion() {
        const { mode, words, currentIndex } = this.sessionData;
        
        if (currentIndex >= words.length) {
            this.showSessionResult();
            return;
        }

        const currentWord = words[currentIndex];
        const container = document.getElementById('practice-content');
        const progress = ((currentIndex / words.length) * 100).toFixed(0);

        let questionHTML = `
            <div class="practice-session">
                <div class="session-progress">
                    <div class="progress-info">
                        <span>进度</span>
                        <span>${currentIndex + 1}/${words.length}</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                </div>
        `;

        if (mode === 'listen-type') {
            questionHTML += `
                <div class="listen-type-section">
                    <button class="listen-btn" onclick="App.speakCurrentWord()">🔊</button>
                    <p class="listen-hint">点击听发音，然后拼写出单词</p>
                    <div class="answer-section">
                        <input type="text" class="answer-input" id="answer-input" 
                               placeholder="输入单词" autocomplete="off" 
                               onkeypress="if(event.key==='Enter')App.checkAnswer()">
                        <button class="btn btn-primary" onclick="App.checkAnswer()">提交答案</button>
                    </div>
                </div>
            `;
        } else if (mode === 'listen-select') {
            // 生成选项（正确答案 + 3个干扰项）
            const options = this.generateOptions(currentWord);
            questionHTML += `
                <div class="listen-select-section">
                    <button class="listen-btn" onclick="App.speakCurrentWord()">🔊</button>
                    <p class="listen-hint">点击听发音，选择正确的单词</p>
                    <div class="options-grid">
                        ${options.map(opt => `
                            <button class="option-btn" onclick="App.checkSelectAnswer('${opt.word}')">
                                ${opt.word}
                            </button>
                        `).join('')}
                    </div>
                </div>
            `;
        } else if (mode === 'read-type') {
            questionHTML += `
                <div class="read-type-section">
                    <div class="word-card">
                        <div class="word-display-large">${currentWord.word}</div>
                        <div class="phonetic-display">${currentWord.phonetic || this.generatePhonetic(currentWord.word)}</div>
                    </div>
                    <button class="listen-btn" onclick="App.speakCurrentWord()">🔊</button>
                    <p class="listen-hint">看音标读单词，然后输入拼写</p>
                    <div class="answer-section">
                        <input type="text" class="answer-input" id="answer-input" 
                               placeholder="输入单词" autocomplete="off"
                               onkeypress="if(event.key==='Enter')App.checkAnswer()">
                        <button class="btn btn-primary" onclick="App.checkAnswer()">提交答案</button>
                    </div>
                </div>
            `;
        }

        questionHTML += `</div>`;
        container.innerHTML = questionHTML;

        // 自动播放（如果是听音模式）
        if (mode === 'listen-type' || mode === 'listen-select') {
            setTimeout(() => this.speakCurrentWord(), 500);
        }

        // 输入框聚焦
        const input = document.getElementById('answer-input');
        if (input) {
            setTimeout(() => input.focus(), 100);
        }
    },

    // 生成选项（1个正确答案 + 3个干扰项）
    generateOptions(currentWord) {
        const words = Storage.getWords();
        const otherWords = words.filter(w => w.id !== currentWord.id);
        
        // 随机选择3个干扰项
        const distractors = otherWords
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
        
        // 组合并打乱
        const options = [
            currentWord,
            ...distractors
        ].sort(() => Math.random() - 0.5);
        
        return options;
    },

    // 朗读当前单词
    speakCurrentWord() {
        const { words, currentIndex } = this.sessionData;
        const word = words[currentIndex];
        
        // 添加视觉反馈
        const btn = document.querySelector('.listen-btn');
        if (btn) {
            btn.classList.add('speaking');
            setTimeout(() => btn.classList.remove('speaking'), 1500);
        }
        
        Speech.speak(word.word);
    },

    // 检查答案（输入模式）
    checkAnswer() {
        const input = document.getElementById('answer-input');
        if (!input) return;
        
        const answer = input.value.trim().toLowerCase();
        const { words, currentIndex } = this.sessionData;
        const currentWord = words[currentIndex];
        
        if (!answer) {
            this.showFeedback('请输入答案', 'error');
            return;
        }
        
        const isCorrect = answer === currentWord.word;
        
        // 记录答案
        this.sessionData.answers.push({
            word: currentWord.word,
            answer: answer,
            correct: isCorrect
        });
        
        if (isCorrect) {
            this.sessionData.correct++;
            input.classList.add('correct');
            this.showFeedback('🎉 正确！太棒了！', 'success');
            this.playSuccessSound();
        } else {
            this.sessionData.wrong++;
            input.classList.add('wrong');
            this.showFeedback(`❌ 不对哦，正确答案是 "${currentWord.word}"`, 'error');
        }
        
        // 禁用输入
        input.disabled = true;
        
        // 延迟后进入下一题
        setTimeout(() => {
            this.sessionData.currentIndex++;
            this.showNextQuestion();
        }, isCorrect ? 1500 : 2500);
    },

    // 检查答案（选择模式）
    checkSelectAnswer(selectedWord) {
        const { words, currentIndex } = this.sessionData;
        const currentWord = words[currentIndex];
        const isCorrect = selectedWord === currentWord.word;
        
        // 记录答案
        this.sessionData.answers.push({
            word: currentWord.word,
            answer: selectedWord,
            correct: isCorrect
        });
        
        // 视觉反馈
        const buttons = document.querySelectorAll('.option-btn');
        buttons.forEach(btn => {
            if (btn.textContent.trim() === currentWord.word) {
                btn.classList.add('correct');
            } else if (btn.textContent.trim() === selectedWord && !isCorrect) {
                btn.classList.add('wrong');
            }
            btn.disabled = true;
        });
        
        if (isCorrect) {
            this.sessionData.correct++;
            this.showFeedback('🎉 正确！太棒了！', 'success');
            this.playSuccessSound();
        } else {
            this.sessionData.wrong++;
            this.showFeedback(`❌ 不对哦，正确答案是 "${currentWord.word}"`, 'error');
        }
        
        // 延迟后进入下一题
        setTimeout(() => {
            this.sessionData.currentIndex++;
            this.showNextQuestion();
        }, isCorrect ? 1500 : 2500);
    },

    // 播放成功音效
    playSuccessSound() {
        // 简单的成功音效（使用 Web Audio API）
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
            oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
            oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            console.log('Audio not supported');
        }
    },

    // 显示反馈消息
    showFeedback(message, type) {
        // 移除之前的反馈
        const existing = document.querySelector('.feedback');
        if (existing) existing.remove();

        // 创建新反馈
        const feedback = document.createElement('div');
        feedback.className = `feedback ${type}`;
        feedback.textContent = message;

        // 插入到页面
        const practiceContent = document.getElementById('practice-content');
        if (practiceContent) {
            practiceContent.appendChild(feedback);
        }

        // 自动移除
        setTimeout(() => feedback.remove(), 3000);
    },

    // 显示练习结果
    showSessionResult() {
        const { mode, correct, wrong, answers, startTime } = this.sessionData;
        const total = answers.length;
        const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
        const duration = Math.round((Date.now() - startTime) / 1000);

        // 更新统计数据
        this.updateStats(correct, wrong, accuracy);

        const container = document.getElementById('practice-content');
        
        let title, icon, message;
        if (accuracy >= 90) {
            title = '太棒了！';
            icon = '🏆';
            message = '你简直是个小天才！';
        } else if (accuracy >= 70) {
            title = '做得好！';
            icon = '🌟';
            message = '继续加油，你会越来越棒的！';
        } else {
            title = '完成练习！';
            icon = '👍';
            message = '没关系，多练习就会进步的！';
        }

        container.innerHTML = `
            <div class="session-result">
                <div class="result-icon">${icon}</div>
                <h2 class="result-title">${title}</h2>
                <p class="result-message">${message}</p>
                
                <div class="result-stats">
                    <div class="result-stat">
                        <span class="number">${correct}</span>
                        <span class="label">正确</span>
                    </div>
                    <div class="result-stat">
                        <span class="number">${wrong}</span>
                        <span class="label">错误</span>
                    </div>
                    <div class="result-stat">
                        <span class="number">${accuracy}%</span>
                        <span class="label">正确率</span>
                    </div>
                </div>

                <div class="action-buttons">
                    <button class="btn btn-primary" onclick="App.startPractice('${mode}')">再练一次</button>
                    <button class="btn btn-secondary" onclick="App.initPractice()">换种模式</button>
                    <button class="btn btn-accent" onclick="showPage('home-page')">返回主页</button>
                </div>
            </div>
        `;

        // 庆祝动画
        if (accuracy >= 70) {
            this.showCelebration();
        }
    },

    // 更新统计数据
    updateStats(correct, wrong, accuracy) {
        const stats = Storage.getStats();
        
        stats.totalSessions++;
        stats.totalCorrect += correct;
        stats.totalAttempts += (correct + wrong);
        
        // 更新连续学习天数
        const today = new Date().toDateString();
        const lastDate = stats.lastPracticeDate ? new Date(stats.lastPracticeDate).toDateString() : null;
        
        if (lastDate !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDate === yesterday.toDateString()) {
                stats.streakDays++;
            } else {
                stats.streakDays = 1;
            }
            
            stats.lastPracticeDate = Date.now();
        }

        // 更新已学单词数
        const progress = Storage.getProgress();
        let learnedCount = 0;
        for (const wordId in progress) {
            if (progress[wordId].correctCount >= 3) {
                learnedCount++;
            }
        }
        stats.totalWordsLearned = learnedCount;

        Storage.saveStats(stats);

        // 更新当前会话中每个单词的学习进度
        const sessionProgress = Storage.getProgress();
        this.sessionData.answers.forEach(answer => {
            const word = this.sessionData.words.find(w => w.word === answer.word);
            if (word) {
                if (!sessionProgress[word.id]) {
                    sessionProgress[word.id] = { correctCount: 0, wrongCount: 0 };
                }
                if (answer.correct) {
                    sessionProgress[word.id].correctCount++;
                } else {
                    sessionProgress[word.id].wrongCount++;
                }
            }
        });
        Storage.saveProgress(sessionProgress);
    },

    // 更新进度页面
    updateProgressPage() {
        const stats = Storage.getStats();
        const accuracy = stats.totalAttempts > 0 
            ? Math.round((stats.totalCorrect / stats.totalAttempts) * 100) 
            : 0;

        document.getElementById('total-sessions').textContent = stats.totalSessions || 0;
        document.getElementById('total-words').textContent = stats.totalWordsLearned || 0;
        document.getElementById('correct-rate').textContent = accuracy + '%';
        document.getElementById('streak-days').textContent = stats.streakDays || 0;
    },

    // 显示庆祝动画
    showCelebration() {
        const celebration = document.getElementById('celebration');
        celebration.classList.remove('hidden');
        
        // 播放庆祝音效
        this.playCelebrationSound();

        setTimeout(() => {
            celebration.classList.add('hidden');
        }, 3000);
    },

    // 播放庆祝音效
    playCelebrationSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // 播放胜利音符序列
            const notes = [
                { freq: 523.25, time: 0 },    // C5
                { freq: 659.25, time: 0.1 },  // E5
                { freq: 783.99, time: 0.2 },  // G5
                { freq: 1046.5, time: 0.3 },  // C6
            ];

            notes.forEach(note => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.setValueAtTime(note.freq, audioContext.currentTime + note.time);
                
                gainNode.gain.setValueAtTime(0, audioContext.currentTime + note.time);
                gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + note.time + 0.05);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + note.time + 0.3);
                
                oscillator.start(audioContext.currentTime + note.time);
                oscillator.stop(audioContext.currentTime + note.time + 0.3);
            });
        } catch (e) {
            console.log('Celebration audio not supported');
        }
    },

    // 显示反馈消息
    showFeedback(message, type) {
        // 移除之前的反馈
        const existing = document.querySelector('.feedback');
        if (existing) existing.remove();

        // 创建新反馈
        const feedback = document.createElement('div');
        feedback.className = `feedback ${type}`;
        feedback.textContent = message;

        // 插入到页面
        const practiceContent = document.getElementById('practice-content');
        if (practiceContent) {
            practiceContent.appendChild(feedback);
        }

        // 自动移除
        setTimeout(() => feedback.remove(), 3000);
    }
};

// ========== 页面加载时初始化 ==========
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// 全局函数供 HTML 调用
function showPage(pageId) {
    App.showPage(pageId);
}
