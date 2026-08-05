export type UserRole = 'Admin' | 'Member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  apartmentId: string;
  room?: string | null;
  roomId?: string | null;
  avatar?: string;
  phone?: string;
  isActive?: boolean;
}

export interface Room {
  _id: string;
  name: string;
  bedroomsCount: number;
  bathroomsCount: number;
}

export interface CleaningArea {
  _id: string;
  name: string;
  type: 'RoomSpecific' | 'CommonArea';
  targetRoomId?: Room | string;
  requiredMembersCount: number;
  roles: string[];
  icon?: string;
  description?: string;
}

export interface Schedule {
  _id: string;
  title: string;
  startDate: string;
  endDate: string;
  status: 'Draft' | 'Published' | 'Completed';
}

export interface AssignedMember {
  userId: User;
  role: string;
}

export interface TaskAssignment {
  _id: string;
  apartmentId: string;
  scheduleId: Schedule | string;
  areaId: CleaningArea;
  assignedMembers: AssignedMember[];
  status: 'Pending' | 'Completed' | 'Missed';
  dueDate: string;
  completedAt?: string;
  completedBy?: User;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  completionNotes?: string;
  averageRating: number;
  totalRatingsCount: number;
}

export interface Feedback {
  _id: string;
  taskId: string;
  reviewerId: User;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface StarMember {
  _id: string;
  apartmentId: string;
  month: number;
  year: number;
  memberId: User;
  averageRating: number;
  completedTasksCount: number;
  onTimeCompletionRate: number;
  score: number;
}

export interface LeaderboardItem {
  user: User;
  completedTasks: number;
  averageRating: number;
  badgesCount: number;
  badges: any[];
}

export interface AnalyticsReport {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  missedTasks: number;
  complianceRate: number;
  overallAvgRating: number;
}

export interface OfflineAction {
  id: string;
  type: 'COMPLETE_TASK' | 'SUBMIT_FEEDBACK';
  payload: any;
  createdAt: string;
}
