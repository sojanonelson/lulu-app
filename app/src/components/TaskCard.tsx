import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { TaskAssignment } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StarRating } from './StarRating';
import { CheckCircle2, Clock, Sparkles, User, MessageSquare, Camera, ChevronDown, ChevronUp } from 'lucide-react-native';

interface TaskCardProps {
  task: TaskAssignment;
  onComplete?: (task: TaskAssignment) => void;
  onRate?: (task: TaskAssignment) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onComplete, onRate }) => {
  const { colors } = useTheme();
  const { user } = useAuth();

  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [showFeedbacks, setShowFeedbacks] = useState(false);

  const fetchFeedback = async () => {
    if (showFeedbacks) {
      setShowFeedbacks(false);
      return;
    }
    try {
      const res = await api.get(`/feedback/task/${task._id}`);
      setFeedbacks(res.data);
      setShowFeedbacks(true);
    } catch (e) {
      console.warn('Error fetching task feedback:', e);
    }
  };

  const isAssignedToMe = task.assignedMembers.some(
    (m) => (m.userId as any)?._id === user?.id || (m.userId as any)?.id === user?.id
  );

  const isCompleted = task.status === 'Completed';

  const getStatusColor = () => {
    switch (task.status) {
      case 'Completed':
        return colors.success;
      case 'Missed':
        return colors.danger;
      default:
        return colors.warning;
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* Header Row */}
      <View style={styles.cardHeader}>
        <View style={styles.areaInfo}>
          <View style={[styles.iconBox, { backgroundColor: colors.badge }]}>
            <Sparkles size={16} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.areaName, { color: colors.text }]}>{task.areaId?.name || 'Cleaning Area'}</Text>
            <Text style={[styles.areaType, { color: colors.subtext }]}>
              {task.areaId?.type === 'RoomSpecific' ? 'Room Task' : 'Common Area Task'}
            </Text>
          </View>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor()}20` }]}>
          {isCompleted ? <CheckCircle2 size={12} color={colors.success} /> : <Clock size={12} color={getStatusColor()} />}
          <Text style={[styles.statusText, { color: getStatusColor() }]}>{task.status}</Text>
        </View>
      </View>

      {/* Description */}
      {task.areaId?.description ? (
        <Text style={[styles.description, { color: colors.subtext }]}>{task.areaId.description}</Text>
      ) : null}

      {/* Assigned Members */}
      <View style={[styles.assigneesBox, { backgroundColor: colors.background }]}>
        <Text style={[styles.assigneeTitle, { color: colors.subtext }]}>Assigned Cleaners:</Text>
        <View style={styles.assigneesList}>
          {task.assignedMembers.map((m, idx) => {
            const memberName = (m.userId as any)?.name || 'Member';
            return (
              <View key={idx} style={[styles.memberChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <User size={12} color={colors.primary} />
                <Text style={[styles.memberName, { color: colors.text }]}>{memberName}</Text>
                <Text style={[styles.roleBadge, { color: colors.secondary }]}>({m.role})</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Completion Photos & Notes */}
      {isCompleted && (
        <View style={styles.completionDetails}>
          {task.completionNotes ? (
            <View style={styles.notesBox}>
              <MessageSquare size={12} color={colors.subtext} />
              <Text style={[styles.notesText, { color: colors.text }]}>{task.completionNotes}</Text>
            </View>
          ) : null}

          {(task.beforePhotoUrl || task.afterPhotoUrl) && (
            <View style={styles.photosRow}>
              {task.beforePhotoUrl && (
                <View style={styles.photoContainer}>
                  <Text style={[styles.photoLabel, { color: colors.subtext }]}>Before</Text>
                  <Image source={{ uri: task.beforePhotoUrl }} style={styles.photo} />
                </View>
              )}
              {task.afterPhotoUrl && (
                <View style={styles.photoContainer}>
                  <Text style={[styles.photoLabel, { color: colors.subtext }]}>After</Text>
                  <Image source={{ uri: task.afterPhotoUrl }} style={styles.photo} />
                </View>
              )}
            </View>
          )}

          {/* Average Rating Display & Toggle */}
          <TouchableOpacity style={styles.ratingRow} onPress={fetchFeedback} activeOpacity={0.7}>
            <Text style={[styles.ratingLabel, { color: colors.subtext }]}>Peer Rating:</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <StarRating rating={task.averageRating || 5.0} showCount count={task.totalRatingsCount || 0} />
              {showFeedbacks ? <ChevronUp size={14} color={colors.subtext} /> : <ChevronDown size={14} color={colors.subtext} />}
            </View>
          </TouchableOpacity>

          {/* Expanded Feedback Comments */}
          {showFeedbacks && (
            <View style={[styles.feedbacksList, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Text style={[styles.feedbacksHeader, { color: colors.text }]}>Housemate Feedback ({feedbacks.length})</Text>
              {feedbacks.length === 0 ? (
                <Text style={[styles.noFeedbackText, { color: colors.subtext }]}>No feedback comments yet.</Text>
              ) : (
                feedbacks.map((f: any, fIdx: number) => (
                  <View key={f._id || fIdx} style={styles.feedbackItem}>
                    <View style={styles.feedbackMeta}>
                      <Text style={[styles.reviewerName, { color: colors.text }]}>{f.reviewerId?.name || 'Housemate'}</Text>
                      <StarRating rating={f.rating} size={10} />
                    </View>
                    {f.comment ? <Text style={[styles.commentText, { color: colors.subtext }]}>{f.comment}</Text> : null}
                  </View>
                ))
              )}
            </View>
          )}
        </View>
      )}

      {/* Card Action Buttons */}
      <View style={styles.cardActions}>
        {!isCompleted && isAssignedToMe && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.primary }]}
            onPress={() => onComplete && onComplete(task)}
          >
            <Camera size={14} color="#fff" />
            <Text style={styles.actionBtnText}>Mark Completed</Text>
          </TouchableOpacity>
        )}

        {isCompleted && !isAssignedToMe && (
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
            onPress={() => onRate && onRate(task)}
          >
            <StarRating rating={5} size={12} />
            <Text style={styles.actionBtnText}>Rate Cleaning</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
    gap: 10
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  areaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  areaName: {
    fontSize: 15,
    fontWeight: '700'
  },
  areaType: {
    fontSize: 11
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700'
  },
  description: {
    fontSize: 12,
    lineHeight: 16
  },
  assigneesBox: {
    padding: 10,
    borderRadius: 8,
    gap: 6
  },
  assigneeTitle: {
    fontSize: 11,
    fontWeight: '600'
  },
  assigneesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1
  },
  memberName: {
    fontSize: 11,
    fontWeight: '600'
  },
  roleBadge: {
    fontSize: 10,
    fontWeight: '700'
  },
  completionDetails: {
    gap: 8,
    paddingTop: 4
  },
  notesBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#3b82f615',
    padding: 8,
    borderRadius: 6
  },
  notesText: {
    fontSize: 12,
    fontStyle: 'italic',
    flex: 1
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8
  },
  photoContainer: {
    flex: 1,
    gap: 2
  },
  photoLabel: {
    fontSize: 10,
    fontWeight: '700'
  },
  photo: {
    width: '100%',
    height: 80,
    borderRadius: 6,
    backgroundColor: '#334155'
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4
  },
  ratingLabel: {
    fontSize: 11,
    fontWeight: '600'
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700'
  },
  feedbacksList: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
    marginTop: 4
  },
  feedbacksHeader: {
    fontSize: 11,
    fontWeight: '700'
  },
  noFeedbackText: {
    fontSize: 11,
    fontStyle: 'italic'
  },
  feedbackItem: {
    gap: 2,
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#ffffff15'
  },
  feedbackMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  reviewerName: {
    fontSize: 11,
    fontWeight: '600'
  },
  commentText: {
    fontSize: 11
  }
});
