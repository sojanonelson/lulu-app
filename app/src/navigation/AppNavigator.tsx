import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { SplashScreen } from '../screens/SplashScreen';
import { MemberLoginScreen } from '../screens/MemberLoginScreen';
import { MemberDashboardScreen } from '../screens/MemberDashboardScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { LeaderboardScreen } from '../screens/LeaderboardScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { ReportsScreen } from '../screens/ReportsScreen';
import { LayoutDashboard, Calendar, Trophy, History, BarChart2, Shield } from 'lucide-react-native';

export const AppNavigator: React.FC = () => {
  const { user } = useAuth();
  const { colors } = useTheme();

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'calendar' | 'leaderboard' | 'history' | 'reports'>('dashboard');

  if (showSplash) {
    return <SplashScreen onContinue={() => setShowSplash(false)} />;
  }

  if (!user) {
    return <MemberLoginScreen />;
  }

  const renderActiveScreen = () => {
    switch (activeTab) {
      case 'dashboard':
        return user.role === 'Admin' ? <AdminDashboardScreen /> : <MemberDashboardScreen />;
      case 'calendar':
        return <CalendarScreen />;
      case 'leaderboard':
        return <LeaderboardScreen />;
      case 'history':
        return <HistoryScreen />;
      case 'reports':
        return <ReportsScreen />;
      default:
        return <MemberDashboardScreen />;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Active Screen View */}
      <View style={styles.screenContainer}>{renderActiveScreen()}</View>

      {/* Bottom Navigation Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('dashboard')}
        >
          {user.role === 'Admin' ? (
            <Shield size={20} color={activeTab === 'dashboard' ? colors.primary : colors.subtext} />
          ) : (
            <LayoutDashboard size={20} color={activeTab === 'dashboard' ? colors.primary : colors.subtext} />
          )}
          <Text style={[styles.tabLabel, { color: activeTab === 'dashboard' ? colors.primary : colors.subtext }]}>
            {user.role === 'Admin' ? 'Admin' : 'Duties'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('calendar')}
        >
          <Calendar size={20} color={activeTab === 'calendar' ? colors.primary : colors.subtext} />
          <Text style={[styles.tabLabel, { color: activeTab === 'calendar' ? colors.primary : colors.subtext }]}>
            Calendar
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('leaderboard')}
        >
          <Trophy size={20} color={activeTab === 'leaderboard' ? colors.primary : colors.subtext} />
          <Text style={[styles.tabLabel, { color: activeTab === 'leaderboard' ? colors.primary : colors.subtext }]}>
            Ranks
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('history')}
        >
          <History size={20} color={activeTab === 'history' ? colors.primary : colors.subtext} />
          <Text style={[styles.tabLabel, { color: activeTab === 'history' ? colors.primary : colors.subtext }]}>
            History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('reports')}
        >
          <BarChart2 size={20} color={activeTab === 'reports' ? colors.primary : colors.subtext} />
          <Text style={[styles.tabLabel, { color: activeTab === 'reports' ? colors.primary : colors.subtext }]}>
            Reports
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  screenContainer: {
    flex: 1
  },
  bottomBar: {
    flexDirection: 'row',
    height: 60,
    borderTopWidth: 1,
    paddingBottom: 4
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '700'
  }
});
