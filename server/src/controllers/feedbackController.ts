import { Response } from 'express';
import Feedback from '../models/Feedback';
import TaskAssignment from '../models/TaskAssignment';
import { AuthRequest } from '../middleware/auth';
import { StarMemberService } from '../services/starMemberService';

export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId, rating, comment } = req.body;
    const reviewerId = req.user?.id;

    if (!taskId || !rating) {
      return res.status(400).json({ message: 'TaskId and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5 stars' });
    }

    const task = await TaskAssignment.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.status !== 'Completed') {
      return res.status(400).json({ message: 'You can only rate tasks that have been marked as completed.' });
    }

    // Check if reviewer is one of the assignees (cannot rate own work)
    const isAssignee = task.assignedMembers.some(m => m.userId.toString() === reviewerId);
    if (isAssignee) {
      return res.status(403).json({ message: 'You cannot rate a cleaning task that was assigned to you.' });
    }

    // Check if user already submitted feedback for this task
    const existing = await Feedback.findOne({ taskId, reviewerId });
    if (existing) {
      return res.status(400).json({ message: 'You have already submitted feedback for this task.' });
    }

    // Create feedback
    const feedback = await Feedback.create({
      taskId,
      reviewerId,
      rating: Number(rating),
      comment: comment || ''
    });

    // Update Task aggregate ratings
    const allFeedbacks = await Feedback.find({ taskId });
    const totalRating = allFeedbacks.reduce((sum, f) => sum + f.rating, 0);
    const avgRating = totalRating / allFeedbacks.length;

    task.averageRating = parseFloat(avgRating.toFixed(1));
    task.totalRatingsCount = allFeedbacks.length;
    await task.save();

    // Recalculate Star Member
    StarMemberService.calculateStarMember(task.apartmentId.toString()).catch(console.error);

    return res.status(201).json({
      message: 'Feedback submitted successfully!',
      feedback,
      updatedTaskRating: task.averageRating
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted feedback for this task.' });
    }
    return res.status(500).json({ message: error.message || 'Error submitting feedback' });
  }
};

export const getTaskFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const feedbacks = await Feedback.find({ taskId })
      .populate('reviewerId', 'name avatar')
      .sort({ createdAt: -1 });

    return res.json(feedbacks);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching task feedback' });
  }
};
