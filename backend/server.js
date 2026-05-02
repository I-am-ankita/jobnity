require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const connectDB = require('./config/db');

const app = express();
connectDB();

app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => res.json({ status: 'OK' }));
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/jobs',    require('./routes/jobs'));
app.use('/api/resume',  require('./routes/resume'));
app.use('/api/posts',   require('./routes/posts'));
app.use('/api/payment', require('./routes/payment'));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  const status = err.statusCode || 500;
  let message  = err.message || 'Server error';
  if (err.name === 'ValidationError')
    message = Object.values(err.errors).map(e => e.message).join(', ');
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }
  if (err.name === 'JsonWebTokenError') return res.status(401).json({ success: false, message: 'Invalid token' });
  if (err.name === 'TokenExpiredError') return res.status(401).json({ success: false, message: 'Token expired' });
  res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀  Jobnity backend running → http://localhost:${PORT}`));
