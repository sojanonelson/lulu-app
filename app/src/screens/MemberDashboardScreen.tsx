import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { Header } from '../components/Header';
import { OfflineBanner } from '../components/OfflineBanner';
import { TaskCard } from '../components/TaskCard';
import { TaskCompletionModal } from '../components/TaskCompletionModal';
import { FeedbackModal } from '../components/FeedbackModal';
import { api } from '../services/api';
import { OfflineQueueService } from '../services/offlineQueue';
import { useSync } from '../context/SyncContext';
import { TaskAssignment } from '../types';
import { Home, Calendar, CheckSquare, ListFilter } from 'lucide-react-native';

export const MemberDashboardScreen: React.FC = () => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { isOnline } = useSync();

  const [filter, setFilter] = useState<'my' | 'all'>('my');
  const [tasks, setTasks] = useState<TaskAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  const [completionModalTask, setCompletionModalTask] = useState<TaskAssignment | null>(null);
  const [feedbackModalTask, setFeedbackModalTask] = useState<TaskAssignment | null>(null);

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const endpoint = filter === 'my' ? '/tasks/my' : '/tasks/all';
      const res = await api.get(endpoint);
      setTasks(res.data);
    } catch (e) {
      console.warn('Error fetching tasks:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteSubmit = async (
    taskId: string,
    beforeUri?: string,
    afterUri?: string,
    notes?: string
  ) => {
    if (!isOnline) {
      await OfflineQueueService.enqueue({
        type: 'COMPLETE_TASK',
        payload: { taskId, beforePhotoUrl: beforeUri, afterPhotoUrl: afterUri, completionNotes: notes }
      });
      // Optimistic update
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, status: 'Completed', completionNotes: notes } : t))
      );
      alert('You are offline. Task completion queued locally!');
      return;
    }

    const formData = new FormData();
    if (notes) formData.append('completionNotes', notes);
    if (beforeUri) formData.append('beforePhotoUrl', beforeUri);
    if (afterUri) formData.append('afterPhotoUrl', afterUri);

    await api.post(`/tasks/${taskId}/complete`, {
      beforePhotoUrl: beforeUri,
      afterPhotoUrl: afterUri,
      completionNotes: notes
    });

    fetchTasks();
  };

  const handleFeedbackSubmit = async (taskId: string, rating: number, comment: string) => {
    if (!isOnline) {
      await OfflineQueueService.enqueue({
        type: 'SUBMIT_FEEDBACK',
        payload: { taskId, rating, comment }
      });
      alert('You are offline. Feedback queued locally!');
      return;
    }

    await api.post('/feedback', { taskId, rating, comment });
    fetchTasks();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Lulu Dashboard" subtitle={`Member: ${user?.name} (${user?.room || 'Room 101'})`} />
      <OfflineBanner />

      {/* Member Profile Banner */}
      <View style={[styles.memberBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.bannerInfo}>
          <Home size={18} color={colors.primary} />
          <Text style={[styles.bannerText, { color: colors.text }]}>Assigned Room: {user?.room || 'Room 101'}</Text>
        </View>
        <View style={[styles.activeBadge, { backgroundColor: colors.badge }]}>
          <Text style={[styles.activeBadgeText, { color: colors.primary }]}>Active Member</Text>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, filter === 'my' && { backgroundColor: colors.primary }]}
          onPress={() => setFilter('my')}
        >
          <CheckSquare size={14} color={filter === 'my' ? '#fff' : colors.subtext} />
          <Text style={[styles.tabText, { color: filter === 'my' ? '#fff' : colors.subtext }]}>My Assigned Duties</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, filter === 'all' && { backgroundColor: colors.primary }]}
          onPress={() => setFilter('all')}
        >
          <ListFilter size={14} color={filter === 'all' ? '#fff' : colors.subtext} />
          <Text style={[styles.tabText, { color: filter === 'all' ? '#fff' : colors.subtext }]}>All Tasks</Text>
        </TouchableOpacity>
      </View>

      {/* Tasks List */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchTasks} />}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onComplete={(t) => setCompletionModalTask(t)}
            onRate={(t) => setFeedbackModalTask(t)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Calendar size={32} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>No cleaning duties assigned for this view.</Text>
          </View>
        }
      />

      {/* Modals */}
      <TaskCompletionModal
        task={completionModalTask}
        visible={!!completionModalTask}
        onClose={() => setCompletionModalTask(null)}
        onSubmit={handleCompleteSubmit}
      />

      <FeedbackModal
        task={feedbackModalTask}
        visible={!!feedbackModalTask}
        onClose={() => setFeedbackModalTask(null)}
        onSubmit={handleFeedbackSubmit}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  memberBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1
  },
  bannerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  bannerText: {
    fontSize: 13,
    fontWeight: '700'
  },
  activeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12
  },
  activeBadgeText: {
    fontSize: 10,
    fontWeight: '800'
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 12,
    gap: 8
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#ffffff10'
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700'
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 10
  },
  emptyText: {
    fontSize: 13
  }
});
