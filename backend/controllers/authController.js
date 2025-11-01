const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const signToken = (payload) => {
    return jwt.sign(payload, process.env.JWT_SECRET, {expiresIn: process.env.JWT_EXPIRES_IN || '2h'});
};
    // Register user
exports.register = (req, res) => {
    const { name, email, password } = req.body;
    if(!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });

    db.query('SELECT id FROM users WHERE email = ?', [email], 
        async(err, rows) => {
            if(err) return res.status(500).json({ message: 'Database error ' + err.message});
            if(rows.length>0) return res.status(409).json({ message:' Email already registered'});
        
            try {
                const hash = await bcrypt.hash(password, 10);
                db.query('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash],
                    (err2, result) => {
                        if(err2) return res.status(500).json({ message: 'Failed to create user' });
                        
                        const user = { id:result.insertId, name, email};
                        const token = signToken(user);

                        res.status(201).json({ message: 'User registered successfully', user, token});
                    }
                );
            } catch (error) {
                res.status(500).json({ message: 'Failed to hash password' });
            }
        }
    );
};

// Login user
exports.login = (req, res) => {
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json( {message: 'Email and password are required' });

    db.query('SELECT id, name, email, password_hash FROM users WHERE email = ? LIMIT 1', [email],
        async (err, rows) => {
            if(err) return res.status(500).json({ message: 'Database error ' + err.message });
            if(rows.length === 0) return res.status(401).json({ message: 'Invalid credentials'});

            const user = rows[0];
            const ok = await bcrypt.compare(password, user.password_hash);
            if(!ok) return res.status(401).json({ message: 'Invalid credentials' });

            const token = signToken({ id: user.id, name: user.name, email: user.email });
            res.status(200).json({
                message: 'Login successful',
                user: {id: user.id, name: user.name, email: user.email },
                token
            });
        }
    );
};

// My profile
exports.me = (req, res) => {
    db.query('SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1', [req.user.id],
        (err, rows) => {
            if(err) return res.status(500).json({ message: 'Database error ' + err.message});
            if (rows.length === 0) return res.status(404).json({ message: 'User not found' });
            res.status(200).json(rows[0]);
        }
    );
};