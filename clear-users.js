const User = require('./apps/model/user');
const db = require('./apps/config/db');

db.connect();

const clearAll = async () => {
    try {
        await User.deleteMany({});
        console.log('✅ Đã xóa tất cả users');
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        process.exit(1);
    }
};

clearAll();
