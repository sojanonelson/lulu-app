import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/Header';
import { TaskCard } from '../components/TaskCard';
import { api } from '../services/api';
import { TaskAssignment } from '../types';
import { History as HistoryIcon } from 'lucide-react-native';

export const HistoryScreen: React.FC = () => {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<TaskAssignment[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/tasks/all');
      // Filter past/completed/missed tasks
      setTasks(res.data);
    } catch (e) {
      console.warn('Error fetching history:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Assignment History" subtitle="Past Cleaning Records & Proofs" />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchHistory} />}
        renderItem={({ item }) => <TaskCard task={item} />}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <HistoryIcon size={32} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.subtext }]}>No past cleaning history records found.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  listContent: {
    padding: 16
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
    gap: 10
  },
  emptyText: {
    fontSize: 13
  }
});
