const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Multer setup
const uploadsDir = path.join(__dirname, '../../public/uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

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

// Get all pawns
router.get('/', async (req, res) => {
  try {
    const pawns = await db.all(`
      SELECT p.*, u.username FROM pawns p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);
    res.json(pawns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get pawn by id
router.get('/:id', async (req, res) => {
  try {
    const pawn = await db.get(`
      SELECT p.*, u.username FROM pawns p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `, [req.params.id]);
    res.json(pawn);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Post pawn (create)
router.post('/', verifyToken, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No image provided' });
    }

    const { name, job_class, level, description } = req.body;
    const image_url = `/uploads/${req.file.filename}`;

    const result = await db.run(
      'INSERT INTO pawns (user_id, name, job_class, level, image_url, description) VALUES (?, ?, ?, ?, ?, ?)',
      [req.userId, name || 'Unnamed Pawn', job_class, level || 0, image_url, description || '']
    );

    const pawn = await db.get('SELECT * FROM pawns WHERE id = ?', [result.id]);
    res.json(pawn);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete pawn
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const pawn = await db.get('SELECT * FROM pawns WHERE id = ? AND user_id = ?', [req.params.id, req.userId]);
    if (!pawn) return res.status(404).json({ error: 'Pawn not found' });

    // Delete image
    const imagePath = path.join(__dirname, '../../public', pawn.image_url);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    await db.run('DELETE FROM pawns WHERE id = ?', [req.params.id]);
    res.json({ message: 'Pawn deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
