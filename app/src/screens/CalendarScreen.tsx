import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/Header';
import { api } from '../services/api';
import { Schedule, TaskAssignment } from '../types';
import { Calendar as CalendarIcon, CheckCircle2, Clock, ChevronRight } from 'lucide-react-native';

export const CalendarScreen: React.FC = () => {
  const { colors } = useTheme();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(null);
  const [tasks, setTasks] = useState<TaskAssignment[]>([]);

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    try {
      const res = await api.get('/schedules');
      setSchedules(res.data);
      if (res.data.length > 0) {
        selectSchedule(res.data[0]);
      }
    } catch (e) {
      console.warn('Error fetching schedules:', e);
    }
  };

  const selectSchedule = async (s: Schedule) => {
    setSelectedSchedule(s);
    try {
      const res = await api.get(`/schedules/${s._id}`);
      setTasks(res.data.tasks);
    } catch (e) {
      console.warn('Error fetching schedule details:', e);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Schedule Calendar" subtitle="Weekly Cleaning Roster" />

      {/* Week Schedule Selector Chips */}
      <View style={styles.scheduleSelectorRow}>
        <FlatList
          horizontal
          data={schedules}
          keyExtractor={(item) => item._id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.scheduleChip,
                { backgroundColor: colors.card, borderColor: colors.border },
                selectedSchedule?._id === item._id && { backgroundColor: colors.primary, borderColor: colors.primary }
              ]}
              onPress={() => selectSchedule(item)}
            >
              <CalendarIcon size={14} color={selectedSchedule?._id === item._id ? '#fff' : colors.subtext} />
              <Text
                style={[
                  styles.scheduleChipText,
                  { color: selectedSchedule?._id === item._id ? '#fff' : colors.text }
                ]}
              >
                {item.title}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Selected Week Tasks List */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.taskRowCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.taskLeft}>
              <Text style={[styles.areaName, { color: colors.text }]}>{item.areaId?.name || 'Area'}</Text>
              <View style={styles.assigneesRow}>
                {item.assignedMembers?.map((m, idx) => (
                  <Text key={idx} style={[styles.assigneeText, { color: colors.subtext }]}>
                    {(m.userId as any)?.name} ({m.role}){idx < item.assignedMembers.length - 1 ? ' • ' : ''}
                  </Text>
                ))}
              </View>
            </View>

            <View style={styles.taskRight}>
              {item.status === 'Completed' ? (
                <CheckCircle2 size={18} color={colors.success} />
              ) : (
                <Clock size={18} color={colors.warning} />
              )}
            </View>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scheduleSelectorRow: {
    paddingVertical: 12,
    paddingLeft: 16
  },
  scheduleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8
  },
  scheduleChipText: {
    fontSize: 12,
    fontWeight: '700'
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20
  },
  taskRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8
  },
  taskLeft: {
    flex: 1,
    gap: 4
  },
  areaName: {
    fontSize: 14,
    fontWeight: '700'
  },
  assigneesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  assigneeText: {
    fontSize: 11
  },
  taskRight: {
    marginLeft: 8
  }
});
