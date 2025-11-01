const db = require('../config/db');
const generateAccessCode = require('../utils/generateCode');

exports.createQuiz = (req, res) => {
    const {title, description, questions } = req.body;
    if (!title || !questions || questions.length === 0) {
        return res.status(400).json({ message: 'Title and questions are required' });
    }

    const createdBy = req.user.id;
    let accessCode = generateAccessCode();

    const checkCodeAndInsert = () => {
        db.query('SELECT id FROM quizzes WHERE access_code = ?', [accessCode], (err, results) => {
            if(err) return res.status(500).json({ message: 'Database error'});
            if(results.length > 0) {
                accessCode = generateAccessCode();
                return checkCodeAndInsert();
            }

            db.query('INSERT INTO quizzes (title, description, access_code, created_by) VALUES (?, ?, ?, ?)', 
                [title, description, accessCode, createdBy], 
                (err, result) => {
                if(err) return res.status(500).json({message: 'Failed to create quiz'});
                const quizId = result.insertId;
                const values = questions.map(q => [
                    quizId,
                    q.question_text,
                    q.option_a, q.option_b, q.option_c, q.option_d,
                    q.correct_option
                ]);
                db.query(`INSERT INTO questions (quiz_id, question_text, option_a, option_b, option_c, option_d, correct_option) VALUES ?`, 
                    [values], (err2) => {
                        if(err2) return res.status(500).json({message: 'Failed to insert questions' });
                        res.status(201).json({
                        message: 'Quiz created successfully',
                        quizId: result.insertId,
                        accessCode
                    });
                });
            });
        });
    };
    checkCodeAndInsert();
};

// Join by access code
exports.joinQuiz = (req, res) => {
    const {accessCode} = req.body;

    db.query('SELECT id,  title, description FROM quizzes WHERE access_code = ? LIMIT 1', [accessCode], 
        (err, results) => {
            if (err) return res.status(500).json({message: 'Database error' });
            if(results.length === 0) {
                return res.status(404).json({ message: 'Invalid or expired access'})
            }
            const quiz = results[0];

            db.query('SELECT id, question_text, option_a, option_b, option_c, option_d FROM questions WHERE quiz_id = ?',
                [quiz.id], (err2, questionResults) => {
                    if(err2) return res.status(500).json({ message: 'Failed to fetch questions' });
                    res.status(200).json({
                        quizId: quiz.id,
                        title: quiz.title,
                        description: quiz.description,
                        questions: questionResults
                    });
                }
            );
        }
    );
};

// All quizzes created by logged-in user
exports.getMyQuizzes = (req, res) => {
  db.query(
    'SELECT id, title, access_code, created_at FROM quizzes WHERE created_by = ?',
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      res.status(200).json(rows);
    }
  );
};

// Delete a quiz (only creator)
exports.deleteQuiz = (req, res) => {
  const { quizId } = req.params;

  db.query(
    'DELETE FROM quizzes WHERE id = ? AND created_by = ?',
    [quizId, req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (result.affectedRows === 0) return res.status(403).json({ message: 'Not authorized to delete this quiz' });

      res.status(200).json({ message: 'Quiz deleted successfully' });
    }
  );
};
