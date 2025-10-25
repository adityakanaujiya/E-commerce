const jwt = require('jsonwebtoken');
require('dotenv').config();

module.exports = function(req, res, next){
  const header = req.headers.authorization || req.headers.Authorization;
  if(!header || !header.startsWith('Bearer ')) return res.status(401).json({ message: 'Auth token missing' });

  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, email, iat, exp }
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
