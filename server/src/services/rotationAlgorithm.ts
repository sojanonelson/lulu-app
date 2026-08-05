import mongoose from 'mongoose';
import User, { IUser } from '../models/User';
import CleaningArea, { ICleaningArea } from '../models/CleaningArea';
import TaskAssignment from '../models/TaskAssignment';

export interface GeneratedTask {
  areaId: mongoose.Types.ObjectId;
  assignedMembers: {
    userId: mongoose.Types.ObjectId;
    role: string;
  }[];
}

export class RotationService {
  /**
   * Generates fair schedule assignments for all active cleaning areas in an apartment.
   */
  public static async generateScheduleAssignments(apartmentId: string): Promise<GeneratedTask[]> {
    // 1. Fetch all active areas for the apartment
    const areas = await CleaningArea.find({ apartmentId });
    // 2. Fetch all active members in the apartment
    const activeMembers = await User.find({ apartmentId, role: 'Member', isActive: true });
    
    if (activeMembers.length === 0) {
      throw new Error('No active members available to generate a schedule.');
    }

    // 3. Fetch past task assignments to calculate historical workload
    const pastTasks = await TaskAssignment.find({ apartmentId })
      .sort({ createdAt: -1 })
      .lean();

    const generatedTasks: GeneratedTask[] = [];

    // Helper: Calculate assignment count for a user in a specific area
    const getAreaAssignmentCount = (userId: string, areaId: string): number => {
      return pastTasks.filter(task => 
        task.areaId.toString() === areaId &&
        task.assignedMembers.some(m => m.userId.toString() === userId)
      ).length;
    };

    // Helper: Check if a user was assigned to this area in the most recent schedule
    const wasAssignedInLastSchedule = (userId: string, areaId: string): boolean => {
      if (pastTasks.length === 0) return false;
      const recentTasks = pastTasks.slice(0, Math.min(20, pastTasks.length));
      return recentTasks.some(task => 
        task.areaId.toString() === areaId &&
        task.assignedMembers.some(m => m.userId.toString() === userId)
      );
    };

    // Process each cleaning area
    for (const area of areas) {
      // Determine candidate pool
      let candidatePool: IUser[] = [];
      if (area.type === 'RoomSpecific') {
        if (!area.targetRoomId) continue;
        candidatePool = activeMembers.filter(m => m.roomId && m.roomId.toString() === area.targetRoomId!.toString());
      } else {
        candidatePool = [...activeMembers];
      }

      if (candidatePool.length === 0) {
        continue;
      }

      const neededCount = Math.min(area.requiredMembersCount, candidatePool.length);
      const areaRoles = area.roles && area.roles.length > 0 ? area.roles : ['Cleaner'];

      // Sort candidate pool based on fair rotation criteria:
      // Priority 1: Lowest total historical count for this area
      // Priority 2: Penalize if assigned in recent schedule (avoid consecutive repeats)
      // Priority 3: Random jitter/tie-breaker to prevent deterministic lock
      candidatePool.sort((a, b) => {
        const countA = getAreaAssignmentCount(a._id.toString(), area._id.toString());
        const countB = getAreaAssignmentCount(b._id.toString(), area._id.toString());

        if (countA !== countB) {
          return countA - countB;
        }

        const recentA = wasAssignedInLastSchedule(a._id.toString(), area._id.toString()) ? 1 : 0;
        const recentB = wasAssignedInLastSchedule(b._id.toString(), area._id.toString()) ? 1 : 0;

        if (recentA !== recentB) {
          return recentA - recentB;
        }

        return Math.random() - 0.5;
      });

      // Select top candidates
      const selectedUsers = candidatePool.slice(0, neededCount);
      const assignedMembers = selectedUsers.map((user, index) => ({
        userId: user._id as mongoose.Types.ObjectId,
        role: areaRoles[index % areaRoles.length] || 'Cleaner'
      }));

      generatedTasks.push({
        areaId: area._id as mongoose.Types.ObjectId,
        assignedMembers
      });
    }

    return generatedTasks;
  }
}
