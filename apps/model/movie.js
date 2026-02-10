const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        required: true
    },
    poster: {
        type: String,
        default: '/images/default-poster.jpg'
    },
    director: {
        type: String,
        required: true
    },
    actors: [String],
    releaseYear: {
        type: Number,
        required: true
    },
    duration: {
        type: Number, // phút
        required: true
    },
    genre: [String],
    type: {
        type: String,
        enum: ['phim_bo', 'phim_le'],
        default: 'phim_le'
    },
    country: {
        type: String,
        default: 'Việt Nam'
    },
    episodes: [
        {
            episodeNumber: Number,
            title: String,
            videoUrl: String,
            createdAt: { type: Date, default: Date.now }
        }
    ],
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 10
    },
    views: {
        type: Number,
        default: 0
    },
    videoUrl: {
        type: String,
        required: true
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

module.exports = mongoose.model('Movie', movieSchema);
