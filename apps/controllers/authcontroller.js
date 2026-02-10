const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../model/user');
const { JWT_SECRET } = require('../middleware/auth');

const JWT_EXPIRE = '7d';

// Trang đăng ký
router.get('/register', (req, res) => {
    res.render('register', { 
        title: 'Đăng Ký',
        error: null,
        success: null,
        user: req.user || null
    });
});

// Xử lý đăng ký
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, confirmPassword } = req.body;

        // Kiểm tra validation
        if (!name || !email || !password || !confirmPassword) {
            return res.render('register', { 
                title: 'Đăng Ký',
                error: 'Vui lòng điền tất cả các trường',
                success: null,
                user: req.user || null
            });
        }

        if (password !== confirmPassword) {
            return res.render('register', { 
                title: 'Đăng Ký',
                error: 'Mật khẩu không khớp',
                success: null,
                user: req.user || null
            });
        }

        if (password.length < 6) {
            return res.render('register', { 
                title: 'Đăng Ký',
                error: 'Mật khẩu phải có ít nhất 6 ký tự',
                success: null,
                user: req.user || null
            });
        }

        // Kiểm tra email đã tồn tại
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.render('register', { 
                title: 'Đăng Ký',
                error: 'Email đã được sử dụng',
                success: null,
                user: req.user || null
            });
        }

        // Tạo user mới
        const newUser = new User({
            name,
            email: email.toLowerCase(),
            password,
            role: 'user'
        });

        await newUser.save();

        // Tạo JWT token
        const token = jwt.sign(
            { id: newUser._id, email: newUser.email, role: newUser.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRE }
        );

        // Lưu token vào cookie
        res.cookie('token', token, { 
            httpOnly: true, 
            secure: false, // Đặt true nếu dùng HTTPS
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 ngày
        });

        res.render('register', { 
            title: 'Đăng Ký',
            error: null,
            success: 'Đăng ký thành công! Hệ thống sẽ chuyển hướng...',
            user: req.user || null
        });

        // Redirect sau 2 giây
        setTimeout(() => {
            // Không thể redirect sau khi response đã gửi, nên dùng JavaScript redirect
        }, 2000);

    } catch (error) {
        console.error('Register error:', error);
        res.render('register', { 
            title: 'Đăng Ký',
            error: 'Có lỗi xảy ra: ' + error.message,
            success: null,
            user: req.user || null
        });
    }
});

// Trang đăng nhập
router.get('/login', (req, res) => {
    res.render('login', { 
        title: 'Đăng Nhập',
        error: null,
        success: null,
        user: req.user || null
    });
});

// Xử lý đăng nhập
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Kiểm tra validation
        if (!email || !password) {
            return res.status(400).json({ 
                success: false,
                message: 'Vui lòng điền email và mật khẩu'
            });
        }

        // Tìm user
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(401).json({ 
                success: false,
                message: 'Email hoặc mật khẩu không chính xác'
            });
        }

        // So sánh password
        const isPasswordValid = await user.comparePassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false,
                message: 'Email hoặc mật khẩu không chính xác'
            });
        }

        // Tạo JWT token
        const token = jwt.sign(
            { id: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRE }
        );

        // Lưu token vào cookie
        res.cookie('token', token, { 
            httpOnly: true, 
            secure: false,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        res.json({ 
            success: true, 
            message: 'Đăng nhập thành công!',
            role: user.role
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false,
            message: 'Có lỗi xảy ra: ' + error.message
        });
    }
});

// Đăng xuất
router.get('/logout', (req, res) => {
    res.clearCookie('token');
    res.redirect('/');
});

// Kiểm tra token hợp lệ
router.get('/check', (req, res) => {
    try {
        const token = req.cookies.token;
        
        if (!token) {
            return res.json({ authenticated: false });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ 
            authenticated: true,
            user: decoded
        });
    } catch (error) {
        res.clearCookie('token');
        res.json({ authenticated: false });
    }
});

module.exports = router;
