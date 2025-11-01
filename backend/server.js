const express = require('express');
const cors= require('cors');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/authRoutes');
const quizRoutes = require('./routes/quizRoutes');
const resultRoutes = require('./routes/resultRoutes');
require('dotenv').config();
console.log('DB_USER:', process.env.DB_USER);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

app.use('/api/auth', authRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/results', resultRoutes);

app.get('/', (req, res) => {
    res.send('Quiz App API is running');
});

app.listen(PORT, ()=>console.log(`Server started at ${PORT}`));