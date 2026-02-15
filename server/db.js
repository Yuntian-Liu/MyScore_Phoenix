// server/db.js
const { Sequelize } = require('sequelize');

// 初始化数据库连接
// 这里的 logging: false 是为了不让终端刷屏显示 SQL 语句
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite', // 数据库文件存放在当前目录
    logging: false 
});

module.exports = sequelize;