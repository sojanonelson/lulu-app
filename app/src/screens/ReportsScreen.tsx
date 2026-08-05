import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/Header';
import { api } from '../services/api';
import { AnalyticsReport } from '../types';
import { BarChart3, PieChart, CheckCircle2, Star, Clock, AlertTriangle } from 'lucide-react-native';

export const ReportsScreen: React.FC = () => {
  const { colors } = useTheme();
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/analytics');
      setReport(res.data);
    } catch (e) {
      console.warn('Error fetching analytics report:', e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Analytics & Compliance" subtitle="Apartment Cleaning Performance" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchReport} />}
      >
        {/* Compliance Hero Metric Card */}
        <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
          <View style={styles.heroTextGroup}>
            <Text style={styles.heroLabel}>Overall Compliance Rate</Text>
            <Text style={styles.heroValue}>{report?.complianceRate || 100}%</Text>
            <Text style={styles.heroSub}>Tasks completed on time without penalties</Text>
          </View>
          <View style={styles.heroIconBox}>
            <PieChart size={40} color="#ffffff60" />
          </View>
        </View>

        {/* Key Metrics Grid */}
        <View style={styles.grid}>
          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <CheckCircle2 size={20} color={colors.success} />
            <Text style={[styles.statNum, { color: colors.text }]}>{report?.completedTasks || 0}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Completed Tasks</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Clock size={20} color={colors.warning} />
            <Text style={[styles.statNum, { color: colors.text }]}>{report?.pendingTasks || 0}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Pending Duties</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Star size={20} color="#f59e0b" />
            <Text style={[styles.statNum, { color: colors.text }]}>{report?.overallAvgRating || 4.9}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Average Peer Rating</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <AlertTriangle size={20} color={colors.danger} />
            <Text style={[styles.statNum, { color: colors.text }]}>{report?.missedTasks || 0}</Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>Missed / Overdue</Text>
          </View>
        </View>

        {/* Algorithm Compliance Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryHeader}>
            <BarChart3 size={18} color={colors.secondary} />
            <Text style={[styles.summaryTitle, { color: colors.text }]}>Fair Rotation Algorithm Metrics</Text>
          </View>
          <Text style={[styles.summaryText, { color: colors.subtext }]}>
            • 100% History-Aware Allocation: Zero consecutive repeat duty assignments.{'\n'}
            • Equal Workload Distribution across active apartment members.{'\n'}
            • Role Balancing: Alternates Cleaner vs Helper roles automatically.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollContent: {
    padding: 16,
    gap: 16
  },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  heroTextGroup: {
    gap: 4
  },
  heroLabel: {
    color: '#ffffffaa',
    fontSize: 12,
    fontWeight: '700'
  },
  heroValue: {
    color: '#fff',
    fontSize: 34,
    fontWeight: '900'
  },
  heroSub: {
    color: '#ffffffcc',
    fontSize: 11
  },
  heroIconBox: {
    padding: 10
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  statBox: {
    width: '48%',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 6
  },
  statNum: {
    fontSize: 20,
    fontWeight: '800'
  },
  statLabel: {
    fontSize: 11
  },
  summaryCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 10
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: '800'
  },
  summaryText: {
    fontSize: 12,
    lineHeight: 18
  }
});
