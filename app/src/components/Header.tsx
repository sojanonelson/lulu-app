import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useSync } from '../context/SyncContext';
import { Moon, Sun, Wifi, WifiOff, LogOut, Shield } from 'lucide-react-native';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showLogout?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, showLogout = true }) => {
  const { colors, theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const { isOnline, setIsOnline } = useSync();

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
      <View style={styles.leftSection}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {user?.role === 'Admin' && (
            <View style={[styles.adminTag, { backgroundColor: colors.primary }]}>
              <Shield size={10} color="#fff" />
              <Text style={styles.adminTagText}>ADMIN</Text>
            </View>
          )}
        </View>
        {subtitle && <Text style={[styles.subtitle, { color: colors.subtext }]}>{subtitle}</Text>}
      </View>

      <View style={styles.actionsRow}>
        {/* Toggle Network Sync Simulation */}
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: isOnline ? '#05966920' : '#dc262620' }]}
          onPress={() => setIsOnline(!isOnline)}
        >
          {isOnline ? <Wifi size={18} color={colors.success} /> : <WifiOff size={18} color={colors.danger} />}
        </TouchableOpacity>

        {/* Dark / Light Theme Toggle */}
        <TouchableOpacity style={[styles.iconBtn, { backgroundColor: colors.border }]} onPress={toggleTheme}>
          {theme === 'dark' ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#6366f1" />}
        </TouchableOpacity>

        {/* Logout */}
        {showLogout && user && (
          <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#ef444420' }]} onPress={logout}>
            <LogOut size={18} color={colors.danger} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1
  },
  leftSection: {
    flex: 1
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  title: {
    fontSize: 20,
    fontWeight: '700'
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2
  },
  adminTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6
  },
  adminTagText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: '800'
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  }
});
