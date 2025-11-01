const express = require('express');
const router = express.Router();
const { register, login, me } = require('../controllers/authController');
const auth = require('../middleware/authMiddleware');

router.post('/register', register);
console.log('Register fn:', register);
router.post('/login', login);
router.post('/me', auth, me);

module.exports = router;