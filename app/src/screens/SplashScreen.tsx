import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { StarMember } from '../types';
import { Trophy, Star, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react-native';

interface SplashScreenProps {
  onContinue: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onContinue }) => {
  const { colors } = useTheme();
  const { user } = useAuth();
  const [starMember, setStarMember] = useState<StarMember | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStarMember();
  }, []);

  const fetchStarMember = async () => {
    try {
      const res = await api.get('/reports/star-member');
      if (res.data && res.data.memberId) {
        setStarMember(res.data);
      }
    } catch (e) {
      console.warn('Could not fetch star member for splash:', e);
    } finally {
      setLoading(false);
    }
  };

  const getMonthName = (m?: number) => {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return m ? monthNames[m - 1] : 'This Month';
  };

  const winner = starMember?.memberId as any;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Branding */}
      <View style={styles.brandContainer}>
        <View style={[styles.logoIcon, { backgroundColor: colors.primary }]}>
          <Sparkles size={28} color="#fff" />
        </View>
        <Text style={[styles.appName, { color: colors.text }]}>LULU CLEANING</Text>
        <Text style={[styles.appTagline, { color: colors.subtext }]}>Apartment Weekly Duty & Peer Feedback</Text>
      </View>

      {/* Star Member of the Month Showcase Card */}
      <View style={[styles.starCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.starHeader}>
          <Trophy size={20} color="#f59e0b" />
          <Text style={[styles.starTitle, { color: colors.text }]}>
            Star Member of {getMonthName(starMember?.month)}
          </Text>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 20 }} />
        ) : (
          <View style={styles.winnerContent}>
            <Image
              source={{
                uri: winner?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
              }}
              style={styles.avatar}
            />

            <View style={styles.winnerMeta}>
              <Text style={[styles.winnerName, { color: colors.text }]}>{winner?.name || 'Rahul Sharma'}</Text>

              <View style={styles.badgeRow}>
                <ShieldCheck size={14} color={colors.success} />
                <Text style={[styles.badgeLabel, { color: colors.success }]}>Cleanliness Champion</Text>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Star size={14} color="#f59e0b" fill="#f59e0b" />
                  <Text style={[styles.statValue, { color: colors.text }]}>
                    {starMember?.averageRating || 4.9} / 5.0
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: colors.subtext }]}>
                    {starMember?.completedTasksCount || 2} Tasks Done
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>

      {/* Continue Button */}
      <TouchableOpacity
        style={[styles.continueBtn, { backgroundColor: colors.primary }]}
        onPress={onContinue}
      >
        <Text style={styles.continueBtnText}>
          {user ? `Welcome Back, ${user.name}` : 'Proceed to Application'}
        </Text>
        <ArrowRight size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  brandContainer: {
    alignItems: 'center',
    marginTop: 60,
    gap: 8
  },
  logoIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6
  },
  appName: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  appTagline: {
    fontSize: 13
  },
  starCard: {
    width: '100%',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10
  },
  starHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff15',
    paddingBottom: 10
  },
  starTitle: {
    fontSize: 16,
    fontWeight: '800'
  },
  winnerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#f59e0b'
  },
  winnerMeta: {
    flex: 1,
    gap: 4
  },
  winnerName: {
    fontSize: 18,
    fontWeight: '700'
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  badgeLabel: {
    fontSize: 12,
    fontWeight: '700'
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  statValue: {
    fontSize: 12,
    fontWeight: '600'
  },
  continueBtn: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20
  },
  continueBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700'
  }
});
