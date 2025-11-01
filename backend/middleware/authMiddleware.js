const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];
    if(!token) return res.status(401).josn({message: 'No token, authorization denied' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        // {id, name, email }
        req.user = decoded; 
        next();
    } catch {
        res.status(401).json({message: 'Invalid token'});
    }
};