// Xóa cache
delete require.cache[require.resolve('./apps/model/user')];
delete require.cache[require.resolve('./apps/config/db')];

const User = require('./apps/model/user');
const db = require('./apps/config/db');

// Kết nối MongoDB
db.connect();

const createAdmin = async () => {
    try {
        // Xóa admin cũ nếu tồn tại
        await User.deleteOne({ email: 'admin@example.com' });
        console.log('🗑️  Đã xóa admin cũ');

        // Tạo admin mới
        const admin = new User({
            name: 'Admin',
            email: 'admin@example.com',
            password: 'admin123',  // Sẽ được hash tự động
            role: 'admin'
        });
        
        await admin.save();
        console.log('✅ Admin tạo thành công!');
        console.log('📧 Email: admin@example.com');
        console.log('🔐 Mật khẩu: admin123');
        console.log('🔒 Hash password:', admin.password);
        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        process.exit(1);
    }
};

createAdmin();
