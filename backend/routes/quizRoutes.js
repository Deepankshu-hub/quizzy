const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const authMiddleware = require('../middleware/authMiddleware');

// Create new quiz
router.post('/create', authMiddleware, quizController.createQuiz);

// Join by code(Admin and student only)
router.post('/join', authMiddleware, quizController.joinQuiz);

// Get all quizzes created by user
router.get('/my', authMiddleware, quizController.getMyQuizzes);

// Delete a quiz (creator)
router.delete('/:quizId', authMiddleware, quizController.deleteQuiz);

module.exports = router;