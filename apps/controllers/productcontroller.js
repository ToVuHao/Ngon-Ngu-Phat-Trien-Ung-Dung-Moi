const express = require('express');
const router = express.Router();
const Movie = require('../model/movie');
const Comment = require('../model/comment');

// Chi tiết phim
router.get('/:id', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            return res.status(404).render('404', { title: 'Phim không tìm thấy', user: req.user || null });
        }

        // Tăng lượt xem
        movie.views += 1;
        await movie.save();

        // Lấy bình luận
        const comments = await Comment.find({ movie_id: req.params.id })
            .sort({ createdAt: -1 });

        // Lấy phim liên quan
        const relatedMovies = await Movie.find({
            genre: { $in: movie.genre },
            _id: { $ne: req.params.id }
        }).limit(6);

        res.render('movie-detail', {
            title: movie.title,
            movie: movie,
            comments: comments,
            relatedMovies: relatedMovies,
            user: req.user || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Xem phim (video player)
router.get('/:id/watch', async (req, res) => {
    try {
        const movie = await Movie.findById(req.params.id);
        if (!movie) {
            return res.status(404).render('404', { title: 'Phim không tìm thấy', user: req.user || null });
        }

        res.render('watch', {
            title: 'Đang xem: ' + movie.title,
            movie: movie,
            user: req.user || null
        });
    } catch (error) {
        console.error(error);
        res.status(500).render('error', { title: 'Lỗi', message: 'Có lỗi xảy ra!', user: req.user || null });
    }
});

// Thêm bình luận
router.post('/:id/comment', async (req, res) => {
    try {
        const { userName, content, rating } = req.body;

        const newComment = new Comment({
            movie_id: req.params.id,
            userName: userName,
            content: content,
            rating: rating || 5
        });

        await newComment.save();

        res.json({ success: true, message: 'Bình luận thành công!' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: 'Có lỗi xảy ra!' });
    }
});

// Lấy phim theo thể loại
router.get('/genre/:genre', async (req, res) => {
    try {
        const genre = req.params.genre;
        const page = req.query.page || 1;
        const limit = 12;
        const skip = (page - 1) * limit;

        const movies = await Movie.find({ genre: genre })
            .limit(limit)
            .skip(skip)
            .sort({ createdAt: -1 });

        const totalMovies = await Movie.countDocuments({ genre: genre });
        const totalPages = Math.ceil(totalMovies / limit);

        res.render('genre', {
            title: 'Thể loại: ' + genre,
            genre: genre,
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

module.exports = router;
