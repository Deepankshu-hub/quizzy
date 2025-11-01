const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');
const authMiddleware = require('../middleware/authMiddleware');

// submit quiz result
router.post('/submit', authMiddleware, resultController.submitQuiz);

// get student's result
router.get('/my/:quizId', authMiddleware, resultController.getMyResult);

// get leaderboard
router.get('/leaderboard/:quizId', authMiddleware, resultController.getLeaderboard);

module.exports = router;