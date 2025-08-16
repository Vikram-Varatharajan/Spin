const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
require('dotenv').config();   // ✅ Load environment variables

const app = express();
const PORT = process.env.PORT || 5000;

// Import routes
const billRoutes = require('./routes/billRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB Atlas successfully!');
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.log('\n🔧 Quick Fix:');
    console.log('1. Go to: https://cloud.mongodb.com/');
    console.log('2. Click "Network Access" → "Add IP Address"');
    console.log('3. Select "Allow access from anywhere" (0.0.0.0/0)');
  });

// Routes
app.use('/api', billRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    message: 'Server is running',
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Test route
app.get('/api/test', (req, res) => {
  res.json({
    message: 'API is working!',
    mongoStatus: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});

// Create HTTP server
const server = http.createServer(app);

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📍 Server URL: http://localhost:${PORT}`);
  console.log(`🧪 Test URL: http://localhost:${PORT}/api/test`);
});

module.exports = app;
