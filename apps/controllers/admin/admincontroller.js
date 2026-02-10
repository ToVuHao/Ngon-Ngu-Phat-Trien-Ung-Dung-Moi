const express = require('express');
const router = express.Router();
const Movie = require('../../model/movie');
const Genre = require('../../model/genre');
const Country = require('../../model/country');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ensure upload directory exists
const uploadDir = path.join(__dirname, '../../../public/uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '_'))
});
const upload = multer({ storage });

// Trang quản lý phim
router.get('/', async (req, res) => {
    try {
        const movies = await Movie.find().sort({ createdAt: -1 });
        res.render('admin/dashboard', {
            title: 'Quản Lý Phim',
            movies: movies,
            user: req.user
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Trang quản lý user (legacy)
router.get('/user-manage', (req, res) => {
    const users = [
        { id: 1, name: 'Nguyễn Văn A', email: 'a@gmail.com' },
        { id: 2, name: 'Trần Thị B', email: 'b@gmail.com' }
    ];
    res.render('admin/userManage', { users: users, user: req.user });
});

// Trang thêm phim (hỗ trợ preset genre/country via query)
router.get('/add', async (req, res) => {
    try {
        const genres = await Genre.find().sort({ name: 1 });
        const countries = await Country.find().sort({ name: 1 });
        const presetGenre = req.query.genre || null;
        const presetCountry = req.query.country || null;
        res.render('admin/add-movie', { title: 'Thêm Phim Mới', user: req.user, genres, countries, presetGenre, presetCountry });
    } catch (err) {
        console.error(err);
        res.render('admin/add-movie', { title: 'Thêm Phim Mới', user: req.user, genres: [], countries: [], presetGenre: null, presetCountry: null });
    }
});

// Xử lý thêm phim
router.post('/add', upload.single('poster'), async (req, res) => {
    try {
        const { title, description, director, actors, releaseYear, duration, genre, rating, videoUrl, poster, type, country } = req.body;

        const posterPath = req.file ? `/uploads/${req.file.filename}` : (poster || '/images/default-poster.jpg');

        const newMovie = new Movie({
            title,
            description,
            director,
            actors: actors ? actors.split(',').map(a => a.trim()) : [],
            releaseYear,
            duration,
            genre: Array.isArray(genre) ? genre.map(g=>g.trim()) : (genre ? genre.split(',').map(g => g.trim()) : []),
            type: type || 'phim_le',
            country: country || 'Việt Nam',
            rating: rating || 0,
            videoUrl,
            poster: posterPath
        });

        await newMovie.save();
        res.json({ success: true, message: 'Thêm phim thành công!', movieId: newMovie._id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra!' });
    }
});

// Trang sửa phim
router.get('/edit/:id', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            return res.status(404).render('404', { title: 'Phim không tìm thấy', user: req.user || null });
        }
        const genres = await Genre.find().sort({ name: 1 });
        const countries = await Country.find().sort({ name: 1 });
        res.render('admin/edit-movie', { title: 'Chỉnh Sửa Phim', movie: movie, user: req.user, genres, countries });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Genre management
router.get('/genres', async (req, res) => {
    try {
        const genres = await Genre.find().sort({ name: 1 });
        res.render('admin/genres', { title: 'Quản Lý Thể Loại', user: req.user, genres });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

router.post('/genres', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name || !name.trim()) return res.json({ success: false, message: 'Tên không hợp lệ' });
        const existing = await Genre.findOne({ name: name.trim() });
        if (existing) return res.json({ success: false, message: 'Thể loại đã tồn tại' });
        const g = new Genre({ name: name.trim() });
        await g.save();
        res.json({ success: true, genre: g });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

router.delete('/genres/:id', async (req, res) => {
    try {
        const r = await Genre.findByIdAndDelete(req.params.id);
        if (!r) return res.status(404).json({ success: false, message: 'Không tìm thấy thể loại' });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

// Country management
router.get('/countries', async (req, res) => {
    try {
        const countries = await Country.find().sort({ name: 1 });
        res.render('admin/countries', { title: 'Quản Lý Quốc Gia', user: req.user, countries });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

router.post('/countries', async (req, res) => {
    try {
        const { name } = req.body;
        if (!name || !name.trim()) return res.json({ success: false, message: 'Tên không hợp lệ' });
        const existing = await Country.findOne({ name: name.trim() });
        if (existing) return res.json({ success: false, message: 'Quốc gia đã tồn tại' });
        const c = new Country({ name: name.trim() });
        await c.save();
        res.json({ success: true, country: c });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

router.delete('/countries/:id', async (req, res) => {
    try {
        const r = await Country.findByIdAndDelete(req.params.id);
        if (!r) return res.status(404).json({ success: false, message: 'Không tìm thấy quốc gia' });
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

// Episodes for series
router.get('/episodes/:movieId', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.movieId);
        if (!movie) return res.status(404).render('404', { title: 'Phim không tìm thấy', user: req.user || null });
        res.render('admin/episodes', { title: 'Tập phim', user: req.user, movie });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

router.post('/episodes/:movieId', async (req, res) => {
    try {
        const { episodeNumber, title, videoUrl } = req.body;
        const movie = await Movie.findById(req.params.movieId);
        if (!movie) return res.status(404).json({ success: false, message: 'Phim không tìm thấy' });
        movie.episodes.push({ episodeNumber: Number(episodeNumber), title, videoUrl });
        await movie.save();
        res.json({ success: true, episodes: movie.episodes });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

router.delete('/episodes/:movieId/:epId', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.movieId);
        if (!movie) return res.status(404).json({ success: false, message: 'Phim không tìm thấy' });
        movie.episodes.id(req.params.epId).remove();
        await movie.save();
        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra' });
    }
});

// Xử lý sửa phim
router.post('/edit/:id', upload.single('poster'), async (req, res) => {
    try {
        const { title, description, director, actors, releaseYear, duration, genre, rating, videoUrl, poster, type, country } = req.body;

        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            return res.status(404).json({ success: false, message: 'Phim không tìm thấy!' });
        }

        movie.title = title;
        movie.description = description;
        movie.director = director;
        movie.actors = actors ? actors.split(',').map(a => a.trim()) : [];
        movie.releaseYear = releaseYear;
        movie.duration = duration;
        movie.genre = Array.isArray(genre) ? genre.map(g=>g.trim()) : (genre ? genre.split(',').map(g => g.trim()) : []);
        movie.type = type || movie.type || 'phim_le';
        movie.country = country || movie.country || 'Việt Nam';
        movie.rating = rating || 0;
        movie.videoUrl = videoUrl;
        if (req.file) {
            movie.poster = `/uploads/${req.file.filename}`;
        } else if (poster) {
            movie.poster = poster;
        }
        movie.updatedAt = Date.now();

        await movie.save();
        res.json({ success: true, message: 'Cập nhật phim thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra!' });
    }
});

// Xóa phim
router.delete('/delete/:id', async (req, res) => {
    try {
        const result = await Movie.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Phim không tìm thấy!' });
        }
        res.json({ success: true, message: 'Xóa phim thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra!' });
    }
});

module.exports = router;