import { Response } from 'express';
import TaskAssignment from '../models/TaskAssignment';
import Feedback from '../models/Feedback';
import { AuthRequest } from '../middleware/auth';
import { StarMemberService } from '../services/starMemberService';

export const getMyTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const apartmentId = req.user?.apartmentId;

    const tasks = await TaskAssignment.find({
      apartmentId,
      'assignedMembers.userId': userId
    })
      .populate('areaId')
      .populate('scheduleId')
      .populate('assignedMembers.userId', 'name email avatar')
      .sort({ dueDate: 1 });

    return res.json(tasks);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching your tasks' });
  }
};

export const getAllTasks = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const tasks = await TaskAssignment.find({ apartmentId })
      .populate('areaId')
      .populate('scheduleId')
      .populate('assignedMembers.userId', 'name email avatar')
      .populate('completedBy', 'name')
      .sort({ createdAt: -1 });

    return res.json(tasks);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching all tasks' });
  }
};

export const completeTask = async (req: AuthRequest, res: Response) => {
  try {
    const { taskId } = req.params;
    const userId = req.user?.id;
    const { completionNotes } = req.body;

    const task = await TaskAssignment.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Process file uploads if attached
    const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
    if (files) {
      if (files.beforePhoto && files.beforePhoto.length > 0) {
        task.beforePhotoUrl = `/uploads/${files.beforePhoto[0].filename}`;
      }
      if (files.afterPhoto && files.afterPhoto.length > 0) {
        task.afterPhotoUrl = `/uploads/${files.afterPhoto[0].filename}`;
      }
    }

    // Direct base64 / URL body parameters support as fallback
    if (req.body.beforePhotoUrl) task.beforePhotoUrl = req.body.beforePhotoUrl;
    if (req.body.afterPhotoUrl) task.afterPhotoUrl = req.body.afterPhotoUrl;
    if (completionNotes) task.completionNotes = completionNotes;

    task.status = 'Completed';
    task.completedAt = new Date();
    task.completedBy = userId as any;

    await task.save();

    // Trigger asynchronous Star Member recalculation
    StarMemberService.calculateStarMember(task.apartmentId.toString()).catch(console.error);

    const updatedTask = await TaskAssignment.findById(taskId)
      .populate('areaId')
      .populate('assignedMembers.userId', 'name email avatar');

    return res.json({
      message: 'Task marked as completed!',
      task: updatedTask
    });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error completing task' });
  }
};
