const bcrypt = require('bcryptjs');

const testBcrypt = async () => {
    try {
        console.log('🧪 Test bcryptjs trực tiếp:');
        const password = 'admin123';
        const hash = await bcrypt.hash(password, 10);
        console.log('✅ Hash tạo:', hash);
        
        const isMatch = await bcrypt.compare(password, hash);
        console.log('✅ Compare result:', isMatch);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

testBcrypt();
