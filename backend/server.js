const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const morgan = require('morgan');
const cors = require('cors');
require('dotenv').config();
require('./config/passport');
const passportLib = require('passport');

const response = require('./middleware/response');

const app = express();


// 🔐 Security middleware
app.use(helmet());

// 📄 Logger
app.use(morgan('dev'));


// 🌐 CORS Fix (important)
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(s => s.trim())
  : '*';

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));


// 📦 Body parser (modern Express way)
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true, limit: "5mb" }));


// 🔁 Custom response middleware
app.use(response);


// 🔐 Initialize passport
app.use(passportLib.initialize());


// 🗄️ MongoDB connection (FIXED)
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB connected successfully'))
    .catch(err => console.error('❌ MongoDB connection error:', err));
} else {
  console.warn('⚠️ MONGO_URI is not set. Backend started without database connection.');
}


// 📌 Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doctor', require('./routes/doctor'));
app.use('/api/patient', require('./routes/patient'));
app.use('/api/appointment', require('./routes/appointment'));
app.use('/api/payment', require('./routes/payment'));
app.use('/api/chat', require('./routes/chat'));


// ❤️ Health check
app.get('/health', (req, res) => res.ok({ time: new Date().toISOString() }, 'OK'));


// 🚀 Start server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));