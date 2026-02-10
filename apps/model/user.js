const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /.+\@.+\..+/
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    },
    role: {
        type: String,
        enum: ['user', 'admin'],
        default: 'user'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Hash password trước khi lưu
UserSchema.pre('save', function() {
    const user = this;
    
    // Không hash nếu password chưa được thay đổi
    if (!user.isModified('password')) {
        return Promise.resolve();
    }
    
    // Return Promise trực tiếp - Mongoose sẽ chờ nó
    return bcrypt.hash(user.password, 10)
        .then(hash => {
            user.password = hash;
        });
});

// So sánh password
UserSchema.methods.comparePassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);