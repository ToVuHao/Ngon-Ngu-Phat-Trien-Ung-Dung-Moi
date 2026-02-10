const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const db = require('./apps/config/db');
const { optionalAuthMiddleware, adminMiddleware } = require('./apps/middleware/auth');

// Cấu hình view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'apps/views'));

// Middleware
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware xác thực tùy chọn (cho phép request có hoặc không có token)
app.use(optionalAuthMiddleware);

// Kết nối Database
db.connect();

// Import routes
const authRoute = require('./apps/controllers/authcontroller');
const homeRoute = require('./apps/controllers/index');
const movieRoute = require('./apps/controllers/productcontroller');
const adminRoute = require('./apps/controllers/admin/admincontroller');

// Sử dụng routes
app.use('/auth', authRoute);
app.use('/', homeRoute);
app.use('/movie', movieRoute);
app.use('/admin', adminMiddleware, adminRoute);

// Error handling
app.use((req, res) => {
    res.status(404).render('404', { title: 'Trang không tìm thấy', user: req.user || null });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});