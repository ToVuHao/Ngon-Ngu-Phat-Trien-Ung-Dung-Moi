const mongoose = require('mongoose');

async function connect() {
    try {
        // Thay 'XemPhimDB' bằng tên database của bạn
        await mongoose.connect('mongodb://127.0.0.1:27017/XemPhimDB');
        console.log('✅ Kết nối MongoDB thành công!');
    } catch (error) {
        console.log('❌ Kết nối MongoDB thất bại:', error);
    }
}

module.exports = { connect };