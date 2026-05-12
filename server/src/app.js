const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

// Security middleware
app.use(helmet());

// Logger
app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use(limiter);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../../client')));
app.use(express.static(path.join(__dirname, '../../client/public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Define Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));

// Serve the index.html for any other GET route not starting with /api (SPA like behavior)
app.use((req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/api/')) {
    res.sendFile(path.join(__dirname, '../../client/public', 'index.html'));
  } else {
    next();
  }
});

const errorHandler = require('./middleware/errorMiddleware');

app.use(errorHandler);

module.exports = app;
