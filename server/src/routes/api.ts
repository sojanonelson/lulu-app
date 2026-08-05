import { Router } from 'express';
import * as authController from '../controllers/authController';
import * as userController from '../controllers/userController';
import * as roomController from '../controllers/roomController';
import * as areaController from '../controllers/areaController';
import * as scheduleController from '../controllers/scheduleController';
import * as taskController from '../controllers/taskController';
import * as feedbackController from '../controllers/feedbackController';
import * as reportController from '../controllers/reportController';
import { authenticateJWT, requireAdmin } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

// --- Auth Routes ---
router.post('/auth/login', authController.login);
router.get('/auth/me', authenticateJWT, authController.getMe);

// --- User Management (Admin Only) ---
router.get('/users', authenticateJWT, requireAdmin, userController.getUsers);
router.post('/users', authenticateJWT, requireAdmin, userController.createUser);
router.put('/users/:userId', authenticateJWT, requireAdmin, userController.updateUser);
router.patch('/users/:userId/status', authenticateJWT, requireAdmin, userController.toggleUserStatus);

// --- Room & Area Management ---
router.get('/rooms', authenticateJWT, roomController.getRooms);
router.post('/rooms', authenticateJWT, requireAdmin, roomController.createRoom);

router.get('/areas', authenticateJWT, areaController.getAreas);
router.post('/areas', authenticateJWT, requireAdmin, areaController.createArea);

// --- Schedule Management ---
router.post('/schedules/generate', authenticateJWT, requireAdmin, scheduleController.generateSchedule);
router.get('/schedules', authenticateJWT, scheduleController.getSchedules);
router.get('/schedules/:scheduleId', authenticateJWT, scheduleController.getScheduleDetails);

// --- Tasks & Completion ---
router.get('/tasks/my', authenticateJWT, taskController.getMyTasks);
router.get('/tasks/all', authenticateJWT, taskController.getAllTasks);
router.post(
  '/tasks/:taskId/complete',
  authenticateJWT,
  upload.fields([
    { name: 'beforePhoto', maxCount: 1 },
    { name: 'afterPhoto', maxCount: 1 }
  ]),
  taskController.completeTask
);

// --- Peer Ratings & Feedback ---
router.post('/feedback', authenticateJWT, feedbackController.submitFeedback);
router.get('/feedback/task/:taskId', authenticateJWT, feedbackController.getTaskFeedback);

// --- Reports & Leaderboard ---
router.get('/reports/star-member', reportController.getStarMember);
router.get('/reports/leaderboard', authenticateJWT, reportController.getLeaderboard);
router.get('/reports/analytics', authenticateJWT, reportController.getAnalyticsReport);

export default router;
