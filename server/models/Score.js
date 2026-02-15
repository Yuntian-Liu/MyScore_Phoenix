// server/models/Score.js
const { DataTypes } = require('sequelize');
const sequelize = require('../db'); // 👈 引入刚才写的连接器

// 定义表结构
const Score = sequelize.define('Score', {
    // 1. 考试类型 (如: ielts, cet4)
    examType: {
        type: DataTypes.STRING,
        allowNull: false
    },
    // 2. 总分 (如: 7.5)
    scoreValue: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    // 3. 详细分 (存JSON，比如 {listening: 8, reading: 7})
    // 这样不管以后有什么奇怪的科目，都能塞进去
    details: {
        type: DataTypes.JSON,
        allowNull: true
    },
    // 4. 考试日期
    examDate: {
        type: DataTypes.DATEONLY,
        defaultValue: DataTypes.NOW
    },
    // 5. AI 的毒舌评价
    aiComment: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = Score;