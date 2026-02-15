// server/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config(); // 读取 .env

// 引入刚才写的模块
const sequelize = require('./db');       // 引入数据库连接
const Score = require('./models/score'); // 引入成绩模型

const app = express();
const PORT = 3000;

app.use(cors()); // 允许跨域
app.use(express.json()); // 允许解析 JSON 请求

// --- 接口 1: 添加成绩 (存入数据库) ---
app.post('/add-score', async (req, res) => {
    try {
        // req.body 是前端发来的数据
        const newScore = await Score.create(req.body);
        res.json({ success: true, data: newScore });
    } catch (error) {
        console.error('保存失败:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// --- 接口 2: 获取所有成绩 ---
app.get('/scores', async (req, res) => {
    try {
        // 按时间倒序查出所有成绩
        const scores = await Score.findAll({ order: [['createdAt', 'DESC']] });
        res.json(scores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 接口 3: AI 评价 (毒舌 + 伴学) ---
app.post('/api/comment', async (req, res) => {
    const { mode, examType, currentScore, historyScores, userRebuttal, previousComment, userMessage, conversationHistory } = req.body;
    const apiKey = process.env.AI_API_KEY;

    if (!apiKey) return res.status(500).json({ error: "API Key 未配置" });

    // 1. 构造 Prompt
    let messages = [];
    if (mode === 'companion') {
        // 突突er 模式
        messages.push({ role: "system", content: "你叫突突er，是高情商、幽默的学习搭子，不讲大道理，提供情绪价值。100字以内。" });
        if (conversationHistory) messages = messages.concat(conversationHistory);
        messages.push({ role: "user", content: userMessage });
    } else {
        // 毒舌老师模式
        const systemPrompt = `你是一个犀利、阴阳怪气但核心是为了学生好的毒舌老师。
        学生考了 ${examType}: ${currentScore}分。历史成绩: ${historyScores || '无'}。
        请进行点评。退步要嘲讽，进步要敲打。100字左右。`;
        
        messages.push({ role: "system", content: systemPrompt });
        if (userRebuttal) {
            messages.push({ role: "assistant", content: previousComment });
            messages.push({ role: "user", content: `学生回嘴: ${userRebuttal}。怼回去！` });
        } else {
            messages.push({ role: "user", content: "请批改我的成绩。" });
        }
    }

    // 2. 调用 DeepSeek
    try {
        // Node.js 18+ 自带 fetch
        const response = await fetch('https://api.deepseek.com/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "deepseek-chat",
                messages: messages,
                temperature: 1.3
            })
        });

        const data = await response.json();
        if (data.choices && data.choices.length > 0) {
            res.json({ comment: data.choices[0].message.content });
        } else {
            res.status(500).json({ error: "AI 没有返回结果" });
        }
    } catch (error) {
        console.error("AI 报错:", error);
        res.status(500).json({ error: "服务器连接 AI 超时" });
    }
});

// --- 启动服务 ---
const startServer = async () => {
    try {
        await sequelize.authenticate(); // 测试连接
        await sequelize.sync({ alter: true }); // 同步表结构 (如果Score.js改了，这里自动更新数据库)
        console.log('✅ 数据库连接成功 & 表结构已同步');
        
        app.listen(PORT, () => {
            console.log(`🚀 MyScore V8.0 后端运行中: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ 启动失败:', error);
    }
};

startServer();