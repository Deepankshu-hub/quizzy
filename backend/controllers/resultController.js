const db = require('../config/db');

exports.submitQuiz = (req, res) => {
    const { quizId, answers } = req.body;
    const userId = req.user.id;

    if (!quizId || !answers || answers.length === 0) {
        return res.status(400).json({ message: 'quizId and answers are required' });
    }

    //checking previous attempt
    db.query('SELECT id FROM results WHERE user_id = ? AND quiz_id = ?', 
        [userId, quizId],
        (err, attempt) => {
            if(err) return res.status(500).json({ message: 'Database error' });
            if(attempt.length>0) {
                return res.status(400).json({ message: 'You have already attemped this quiz' });
            }

            db.query('SELECT id, correct_option FROM questions WHERE quiz_id = ?', [quizId],
                (err2, correctAnswers) => {
                    if(err2 ) return res.status(500).json({ message: 'Error fetching questions'});
                    
                    let score = 0;
                    answers.forEach(ans => {
                        const correct = correctAnswers.find(q => q.id === ans.questionId);
                        if(correct && correct.correct_option === ans.selectedOption) {
                            score++;
                        }
                    });

                    db.query('INSERT INTO results (user_id, quiz_id, score) VALUES (?, ?, ?)',[userId, quizId, score],
                        (err3) => {
                            if(err3) {
                                
                                if(err3.code === 'ER_DUP_ENTRY') {
                                    return res.status(400).json({ message: 'Your have already attempted this quiz' });
                                }
                                return res.status(500).json({ message: 'Error saving result' });
                            }
                            res.status(201).json( {
                                message: 'Quiz submitted sucessfully',
                                score,
                                total: correctAnswers.length,
                                percentage: ((score/correctAnswers.length) * 100).toFixed(2)
                            });
                        }
                    );
                }
            );
        }
    );
};

// student's result for them
exports.getMyResult = (req, res) => {
    const quizId = req.params.quizId;
    const userId = req.user.id;

    db.query('SELECT score FROM results WHERE user_id = ? AND quiz_id = ?', [userId, quizId], 
    (err, result) => {
        if(err) return res.status(500).json({ message: 'Database error'});
        if(result.length === 0) return res.status(404).json({ message: 'Result not found' });
        
        res.status(200).json({
            quizId,
            score: result[0].score,
            takenAt: result[0].taken_at
        });
    });
};

// Leaderboard (admin only)
exports.getLeaderboard = (req, res) => {
    const quizId = req.params.quizId;

    db.query('SELECT created_by FROM quizzes WHERE id = ?', [quizId], (err, rows) => {
        if(err) return res.status(500).json({ message: 'Database error'});
        if(rows.length === 0) return res.status(404).json({ message: 'Quiz not found' });
        const creatorId = rows[0].created_by;
        if (creatorId !== req.user.id) {
            return res.status(403).json({ message: 'Not authorizes to view leaderboard'});
        }
        db.query(`SELECT u.id as studentId, u.name, r.score,
            FROM results r
            JOIN users u ON r.user_id = u.id
            WHERE r.quiz_id = ?
            ORDER BY r.score DESC`, [quizId],
        (err, results) => {
            if(err) return res.status(500).json({ message: 'Database error' });
            res.status(200).json({
                quizId,
                leaderboard: results
            });
        });
    });
};