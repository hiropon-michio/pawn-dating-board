const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./server/db');
const authRoutes = require('./server/routes/auth');
const pawnRoutes = require('./server/routes/pawns');
const favoriteRoutes = require('./server/routes/favorites');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('public/uploads'));

// Initialize Database
db.init();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/pawns', pawnRoutes);
app.use('/api/favorites', favoriteRoutes);

// Serve React app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
