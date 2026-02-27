import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// 1. Initialize Configuration
dotenv.config();

// 2. Connect to Infrastructure (MongoDB)
connectDB();

const app = express();

// 3. Global Middleware (The Pipeline)

// Professional CORS: Allows your local machine AND your future hosted URL
const allowedOrigins = [
  'http://localhost:5173', // Your local Vite dev server
  'http://localhost:3000', // Alternative local port
  process.env.FRONTEND_URL  // This will be your Netlify/Vercel link later
];

app.use(cors({
  origin: function (origin, callback) {
    // allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) === -1) {
      const msg = 'The CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
    return callback(null, true);
  },
  credentials: true
}));

app.use(express.json()); // Body parser: converts JSON strings to JS objects

// 4. Health Check (Infrastructure Monitoring)
app.get('/', (req, res) => {
  res.status(200).json({ status: 'healthy', message: 'API is running...' });
});

// 5. Functional Routes (Application Logic)
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);

// 6. Error Handling Layer (Catch-all)
// These MUST be at the bottom to catch errors from the routes above
app.use(notFound);
app.use(errorHandler);

// 7. Process Execution
const PORT = process.env.PORT || 5001;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

// 8. Graceful Shutdown & Error Autopsy
// Prevents the server from hanging if the database or code crashes
process.on('unhandledRejection', (err) => {
  console.error(`🔴 Unhandled Rejection: ${err.message}`);
  // Close server & exit process with failure code (1)
  server.close(() => process.exit(1));
});