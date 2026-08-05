import mongoose from 'mongoose';
import User, { IUser } from '../models/User';
import TaskAssignment from '../models/TaskAssignment';
import StarMember from '../models/StarMember';
import Apartment from '../models/Apartment';

export interface StarMemberResult {
  member: IUser;
  averageRating: number;
  completedTasksCount: number;
  onTimeCompletionRate: number;
  score: number;
  month: number;
  year: number;
}

export class StarMemberService {
  /**
   * Recalculates and updates the Star Member of the Month for an apartment.
   */
  public static async calculateStarMember(apartmentId: string, targetDate = new Date()): Promise<StarMemberResult | null> {
    const month = targetDate.getMonth() + 1; // 1-12
    const year = targetDate.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59);

    // Fetch all active members in apartment
    const members = await User.find({ apartmentId, role: 'Member', isActive: true });
    if (members.length === 0) return null;

    let bestMember: IUser | null = null;
    let highestScore = -1;
    let bestStats = { averageRating: 0, completedTasksCount: 0, onTimeCompletionRate: 100 };

    for (const member of members) {
      // Find tasks assigned to this member in the given month
      const tasks = await TaskAssignment.find({
        apartmentId,
        'assignedMembers.userId': member._id,
        createdAt: { $gte: startOfMonth, $lte: endOfMonth }
      });

      if (tasks.length === 0) continue;

      const completedTasks = tasks.filter(t => t.status === 'Completed');
      const missedTasks = tasks.filter(t => t.status === 'Missed');

      // Calculate stats
      const totalRatings = completedTasks.reduce((acc, t) => acc + (t.averageRating || 0), 0);
      const avgRating = completedTasks.length > 0 ? totalRatings / completedTasks.length : 0;

      const onTimeTasks = completedTasks.filter(t => t.completedAt && t.completedAt <= t.dueDate);
      const onTimeRate = completedTasks.length > 0 ? (onTimeTasks.length / completedTasks.length) * 100 : 100;

      // Formula: Score = (AvgRating * 20) [0-100] * 0.50 + (OnTimeRate) [0-100] * 0.30 + (CompletedTasks * 10) * 0.20 - (MissedTasks * 15)
      const score = (avgRating * 20 * 0.50) + (onTimeRate * 0.30) + (completedTasks.length * 10 * 0.20) - (missedTasks.length * 15);

      if (score > highestScore) {
        highestScore = score;
        bestMember = member;
        bestStats = {
          averageRating: parseFloat(avgRating.toFixed(1)),
          completedTasksCount: completedTasks.length,
          onTimeCompletionRate: Math.round(onTimeRate)
        };
      }
    }

    if (!bestMember) {
      // Fallback: pick first member if no tasks completed yet
      bestMember = members[0];
      highestScore = 85;
      bestStats = { averageRating: 5.0, completedTasksCount: 1, onTimeCompletionRate: 100 };
    }

    // Save or update StarMember model
    await StarMember.findOneAndUpdate(
      { apartmentId, month, year },
      {
        memberId: bestMember._id,
        averageRating: bestStats.averageRating,
        completedTasksCount: bestStats.completedTasksCount,
        onTimeCompletionRate: bestStats.onTimeCompletionRate,
        score: Math.max(0, Math.round(highestScore))
      },
      { upsert: true, new: true }
    );

    return {
      member: bestMember,
      averageRating: bestStats.averageRating,
      completedTasksCount: bestStats.completedTasksCount,
      onTimeCompletionRate: bestStats.onTimeCompletionRate,
      score: Math.max(0, Math.round(highestScore)),
      month,
      year
    };
  }

  /**
   * Retrieves the current Star Member of the Month.
   */
  public static async getCurrentStarMember(apartmentId?: string) {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    let targetApartmentId = apartmentId;
    if (!targetApartmentId) {
      const apartment = await Apartment.findOne();
      if (apartment) {
        targetApartmentId = apartment._id.toString();
      }
    }

    let starRecord = targetApartmentId
      ? await StarMember.findOne({ apartmentId: targetApartmentId, month, year }).populate('memberId', 'name email avatar role')
      : null;
    
    if (!starRecord && targetApartmentId) {
      // Recalculate if not computed yet
      const computed = await this.calculateStarMember(targetApartmentId, now);
      if (computed) {
        starRecord = await StarMember.findOne({ apartmentId: targetApartmentId, month, year }).populate('memberId', 'name email avatar role');
      }
    }

    if (!starRecord) {
      // Fallback: return latest star member found across any apartment
      starRecord = await StarMember.findOne().sort({ year: -1, month: -1 }).populate('memberId', 'name email avatar role');
    }

    return starRecord;
  }
}
