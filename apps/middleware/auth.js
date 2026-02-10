const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

// Middleware xác thực người dùng
const authMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).render('login', { 
                title: 'Đăng Nhập',
                error: 'Vui lòng đăng nhập để tiếp tục',
                user: req.user || null
            });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.error('Auth error:', error);
        res.clearCookie('token');
        return res.status(401).render('login', { 
            title: 'Đăng Nhập',
            error: 'Session hết hạn. Vui lòng đăng nhập lại',
            user: req.user || null
        });
    }
};

// Middleware kiểm tra admin
const adminMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(403).render('error', { 
                title: 'Lỗi',
                message: 'Bạn không có quyền truy cập',
                user: req.user || null
            });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        
        if (decoded.role !== 'admin') {
            return res.status(403).render('error', { 
                title: 'Lỗi',
                message: 'Chỉ admin mới có quyền truy cập',
                user: req.user || null
            });
        }

        req.user = decoded;
        next();
    } catch (error) {
        console.error('Admin auth error:', error);
        res.clearCookie('token');
        return res.status(403).render('error', { 
            title: 'Lỗi',
            message: 'Bạn không có quyền truy cập',
            user: req.user || null
        });
    }
};

// Middleware kiểm tra user (có thể là user hoặc admin)
const userMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            return res.status(401).redirect('/auth/login');
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        console.error('User auth error:', error);
        res.clearCookie('token');
        return res.status(401).redirect('/auth/login');
    }
};

// Middleware tùy chọn - kiểm tra user nhưng không yêu cầu
const optionalAuthMiddleware = (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        
        if (token) {
            const decoded = jwt.verify(token, JWT_SECRET);
            req.user = decoded;
        }
    } catch (error) {
        // Không xác thực được, nhưng vẫn cho phép tiếp tục
    }
    
    next();
};

module.exports = {
    authMiddleware,
    adminMiddleware,
    userMiddleware,
    optionalAuthMiddleware,
    JWT_SECRET
};
