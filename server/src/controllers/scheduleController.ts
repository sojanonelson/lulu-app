import { Response } from 'express';
import Schedule from '../models/Schedule';
import TaskAssignment from '../models/TaskAssignment';
import { AuthRequest } from '../middleware/auth';
import { RotationService } from '../services/rotationAlgorithm';

export const generateSchedule = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const { title, startDate, endDate } = req.body;

    const start = startDate ? new Date(startDate) : new Date();
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    const scheduleTitle = title || `Weekly Schedule: ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`;

    // 1. Run rotation algorithm
    const generatedTasks = await RotationService.generateScheduleAssignments(apartmentId!);

    // 2. Create Schedule record
    const schedule = await Schedule.create({
      apartmentId,
      title: scheduleTitle,
      startDate: start,
      endDate: end,
      status: 'Published'
    });

    // 3. Create TaskAssignment records
    const createdTasks = [];
    for (const item of generatedTasks) {
      const task = await TaskAssignment.create({
        apartmentId,
        scheduleId: schedule._id,
        areaId: item.areaId,
        assignedMembers: item.assignedMembers,
        dueDate: end,
        status: 'Pending'
      });
      createdTasks.push(task);
    }

    return res.status(201).json({
      message: 'Weekly cleaning schedule generated successfully!',
      schedule,
      tasksCount: createdTasks.length
    });
  } catch (error: any) {
    console.error('Error generating schedule:', error);
    return res.status(500).json({ message: error.message || 'Failed to generate schedule' });
  }
};

export const getSchedules = async (req: AuthRequest, res: Response) => {
  try {
    const apartmentId = req.user?.apartmentId;
    const schedules = await Schedule.find({ apartmentId }).sort({ startDate: -1 });
    return res.json(schedules);
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching schedules' });
  }
};

export const getScheduleDetails = async (req: AuthRequest, res: Response) => {
  try {
    const { scheduleId } = req.params;
    const schedule = await Schedule.findById(scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    const tasks = await TaskAssignment.find({ scheduleId })
      .populate('areaId')
      .populate('assignedMembers.userId', 'name email avatar phone')
      .populate('completedBy', 'name');

    return res.json({ schedule, tasks });
  } catch (error: any) {
    return res.status(500).json({ message: error.message || 'Error fetching schedule details' });
  }
};
