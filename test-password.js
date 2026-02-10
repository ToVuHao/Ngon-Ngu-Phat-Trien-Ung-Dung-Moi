const User = require('./apps/model/user');
const db = require('./apps/config/db');
const bcrypt = require('bcryptjs');

db.connect();

const testPassword = async () => {
    try {
        // Tìm admin
        const admin = await User.findOne({ email: 'admin@example.com' });
        
        if (!admin) {
            console.log('❌ Không tìm thấy admin!');
            process.exit(1);
        }

        console.log('✅ Tìm thấy admin');
        console.log('📧 Email:', admin.email);
        console.log('🔐 Password hash:', admin.password);
        console.log('👤 Role:', admin.role);

        // Test comparePassword
        const testPassword1 = 'admin123';
        const result1 = await admin.comparePassword(testPassword1);
        console.log('\n🔑 Test với "admin123":', result1);

        const testPassword2 = 'wrongpassword';
        const result2 = await admin.comparePassword(testPassword2);
        console.log('🔑 Test với "wrongpassword":', result2);

        // Test bcrypt trực tiếp
        console.log('\n🧪 Test bcrypt trực tiếp:');
        const directCompare = await bcrypt.compare(testPassword1, admin.password);
        console.log('Direct compare "admin123":', directCompare);

        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi:', error.message);
        process.exit(1);
    }
};

testPassword();
