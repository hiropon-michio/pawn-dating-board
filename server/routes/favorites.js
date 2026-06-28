const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Middleware to verify token
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Get user's favorites
router.get('/', verifyToken, async (req, res) => {
  try {
    const favorites = await db.all(`
      SELECT p.*, u.username FROM favorites f
      JOIN pawns p ON f.pawn_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `, [req.userId]);
    res.json(favorites);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add favorite
router.post('/', verifyToken, async (req, res) => {
  try {
    const { pawn_id } = req.body;
    
    const result = await db.run(
      'INSERT INTO favorites (user_id, pawn_id) VALUES (?, ?)',
      [req.userId, pawn_id]
    );

    res.json({ id: result.id, user_id: req.userId, pawn_id });
  } catch (error) {
    if (error.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Already favorited' });
    }
    res.status(500).json({ error: error.message });
  }
});

// Remove favorite
router.delete('/:pawn_id', verifyToken, async (req, res) => {
  try {
    await db.run(
      'DELETE FROM favorites WHERE user_id = ? AND pawn_id = ?',
      [req.userId, req.params.pawn_id]
    );
    res.json({ message: 'Removed from favorites' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
