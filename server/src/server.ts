import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDB } from './config/db';
import apiRouter from './routes/api';
import User from './models/User';
import { seedDatabase } from './seed/seedData';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api', apiRouter);

// Root Status Health Check
app.get('/', (req, res) => {
  res.json({
    status: 'OK',
    app: 'Lulu Apartment Cleaning Management API',
    version: '1.0.0',
    adminLogin: 'Email: c1@luluapartment.com | Password: c123'
  });
});

// Start Server and connect DB
const startServer = async () => {
  await connectDB();

  // Check if DB needs initial seed
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('[Server] Database is empty. Running initial seeder...');
      await seedDatabase();
    }
  } catch (err) {
    console.log('[Server] Note: DB auto-check skipped.');
  }

  app.listen(PORT, () => {
    console.log(`=================================================`);
    console.log(` 🧹 Lulu Server running on http://localhost:${PORT}`);
    console.log(` 🔑 Admin Default: c1@luluapartment.com / c123`);
    console.log(`=================================================`);
  });
};

startServer();
