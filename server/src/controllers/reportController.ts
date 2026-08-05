import { Response } from 'express';
import User from '../models/User';
import TaskAssignment from '../models/TaskAssignment';
import Badge from '../models/Badge';
import { AuthRequest } from '../middleware/auth';
import { StarMemberService } from '../services/starMemberService';

export const getStarMember = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId || (req.query.apartmentId as string | undefined);
    const starMember = await StarMemberService.getCurrentStarMember(apartmentId);
    return res.json(starMember || {});
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching star member' });
  }
};

export const getLeaderboard = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const members = await User.find({ apartmentId, role: 'Member', isActive: true })
      .populate('roomId', 'name')
      .select('-passwordHash');

    const leaderboard = [];
    for (const member of members) {
      const tasks = await TaskAssignment.find({
        apartmentId,
        'assignedMembers.userId': member._id,
        status: 'Completed'
      });

      const avgRating = tasks.length > 0 
        ? tasks.reduce((sum, t) => sum + (t.averageRating || 0), 0) / tasks.length 
        : 5.0;

      const badges = await Badge.find({ userId: member._id });

      leaderboard.push({
        user: member,
        completedTasks: tasks.length,
        averageRating: parseFloat(avgRating.toFixed(1)),
        badgesCount: badges.length,
        badges
      });
    }

    // Sort by rating desc, then completed tasks desc
    leaderboard.sort((a, b) => b.averageRating - a.averageRating || b.completedTasks - a.completedTasks);

    return res.json(leaderboard);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching leaderboard' });
  }
};

export const getAnalyticsReport = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;

    const totalTasks = await TaskAssignment.countDocuments({ apartmentId });
    const completedTasks = await TaskAssignment.countDocuments({ apartmentId, status: 'Completed' });
    const pendingTasks = await TaskAssignment.countDocuments({ apartmentId, status: 'Pending' });
    const missedTasks = await TaskAssignment.countDocuments({ apartmentId, status: 'Missed' });

    const complianceRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

    const allCompleted = await TaskAssignment.find({ apartmentId, status: 'Completed' });
    const overallAvgRating = allCompleted.length > 0
      ? (allCompleted.reduce((sum, t) => sum + t.averageRating, 0) / allCompleted.length).toFixed(1)
      : '5.0';

    return res.json({
      totalTasks,
      completedTasks,
      pendingTasks,
      missedTasks,
      complianceRate,
      overallAvgRating: parseFloat(overallAvgRating)
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error generating reports' });
  }
};
