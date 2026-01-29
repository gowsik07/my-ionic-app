// Main Routes
import express from 'express';

const router = express.Router();

// Route groups
// import authRoutes from './auth.routes';
// import attendanceRoutes from './attendance.routes';
// import userRoutes from './user.routes';

// router.use('/auth', authRoutes);
// router.use('/attendance', attendanceRoutes);
// router.use('/users', userRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'Backend is running' });
});

export default router;
