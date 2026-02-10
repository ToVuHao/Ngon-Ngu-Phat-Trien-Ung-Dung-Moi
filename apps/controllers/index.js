const express = require('express');
const router = express.Router();
const Movie = require('../model/movie');
const Genre = require('../model/genre');
const Country = require('../model/country');

// Trang chủ - Danh sách phim
router.get('/', async (req, res) => {
    try {
        const page = req.query.page || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const movies = await Movie.find()
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });

        const totalMovies = await Movie.countDocuments();
        const totalPages = Math.ceil(totalMovies / limit);

        res.render('home', {
            title: 'Trang Chủ',
            movies: movies,
            currentPage: page,
            totalPages: totalPages,
            user: req.user || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Danh sách phim bộ
router.get('/phim-bo', async (req, res) => {
    try {
        const page = req.query.page || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const movies = await Movie.find({ type: 'phim_bo' }).limit(limit).skip(skip).sort({ createdAt: -1 });
        const totalMovies = await Movie.countDocuments({ type: 'phim_bo' });
        const totalPages = Math.ceil(totalMovies / limit);

        res.render('home', { title: 'Phim Bộ', movies, currentPage: page, totalPages, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Danh sách phim lẻ
router.get('/phim-le', async (req, res) => {
    try {
        const page = req.query.page || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const movies = await Movie.find({ type: 'phim_le' }).limit(limit).skip(skip).sort({ createdAt: -1 });
        const totalMovies = await Movie.countDocuments({ type: 'phim_le' });
        const totalPages = Math.ceil(totalMovies / limit);

        res.render('home', { title: 'Phim Lẻ', movies, currentPage: page, totalPages, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Danh sách thể loại (public)
router.get('/the-loai', async (req, res) => {
    try {
        const genres = await Genre.find().sort({ name: 1 });
        const popularMovies = await Movie.find().sort({ views: -1 }).limit(6);
        const newMovies = await Movie.find().sort({ releaseYear: -1, createdAt: -1 }).limit(6);
        const topSearchedMovies = await Movie.find().sort({ views: -1 }).limit(6);
        res.render('genres-list', { title: 'Thể Loại', genres, popularMovies, newMovies, topSearchedMovies, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Danh sách quốc gia (public)
router.get('/quoc-gia', async (req, res) => {
    try {
        const countries = await Country.find().sort({ name: 1 });
        res.render('countries-list', { title: 'Quốc Gia', countries, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Lọc phim theo quốc gia public
router.get('/quoc-gia/:name', async (req, res) => {
    try {
        const country = req.params.name;
        const page = req.query.page || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const movies = await Movie.find({ country: country }).limit(limit).skip(skip).sort({ createdAt: -1 });
        const totalMovies = await Movie.countDocuments({ country: country });
        const totalPages = Math.ceil(totalMovies / limit);

        res.render('home', { title: `Quốc Gia: ${country}`, movies, currentPage: page, totalPages, user: req.user || null });
    } catch (err) {
        console.error(err);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Tìm kiếm phim
router.get('/search', async (req, res) => {
    try {
        const keyword = req.query.keyword || '';
        const movies = await Movie.find({
            $or: [
                { title: { $regex: keyword, $options: 'i' } },
                { description: { $regex: keyword, $options: 'i' } },
                { actor: { $regex: keyword, $options: 'i' } }
            ]
        }).sort({ createdAt: -1 });

        res.render('search-results', {
            title: 'Kết quả tìm kiếm',
            keyword: keyword,
            movies: movies,
            user: req.user || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

module.exports = router;
