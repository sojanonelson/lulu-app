import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, RefreshControl } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/Header';
import { BadgeCard } from '../components/BadgeCard';
import { api } from '../services/api';
import { LeaderboardItem } from '../types';
import { Trophy, Star, Award, CheckCircle } from 'lucide-react-native';

export const LeaderboardScreen: React.FC = () => {
  const { colors } = useTheme();
  const [leaderboard, setLeaderboard] = useState<LeaderboardItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/leaderboard');
      setLeaderboard(res.data);
    } catch (e) {
      console.warn('Error fetching leaderboard:', e);
    } finally {
      setLoading(false);
    }
  };

  const getRankBadgeColor = (index: number) => {
    switch (index) {
      case 0:
        return '#f59e0b'; // Gold
      case 1:
        return '#94a3b8'; // Silver
      case 2:
        return '#b45309'; // Bronze
      default:
        return colors.subtext;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Cleanliness Leaderboard" subtitle="Member Rankings & Badges" />

      <FlatList
        data={leaderboard}
        keyExtractor={(item) => item.user.id || (item.user as any)._id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchLeaderboard} />}
        renderItem={({ item, index }) => (
          <View style={[styles.rankCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {/* Rank Indicator */}
            <View style={[styles.rankNumberBox, { backgroundColor: `${getRankBadgeColor(index)}20` }]}>
              <Text style={[styles.rankNumberText, { color: getRankBadgeColor(index) }]}>#{index + 1}</Text>
            </View>

            {/* Member Details */}
            <Image
              source={{
                uri: item.user.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
              }}
              style={styles.avatar}
            />

            <View style={styles.memberMeta}>
              <Text style={[styles.memberName, { color: colors.text }]}>{item.user.name}</Text>
              <Text style={[styles.memberRoom, { color: colors.subtext }]}>
                {(item.user as any).roomId?.name || 'Room Member'}
              </Text>

              <View style={styles.statsRow}>
                <View style={styles.statChip}>
                  <Star size={12} color="#f59e0b" fill="#f59e0b" />
                  <Text style={[styles.statValue, { color: colors.text }]}>{item.averageRating}</Text>
                </View>

                <View style={styles.statChip}>
                  <CheckCircle size={12} color={colors.success} />
                  <Text style={[styles.statValue, { color: colors.text }]}>{item.completedTasks} Done</Text>
                </View>
              </View>

              {/* Badges List */}
              {item.badges && item.badges.length > 0 && (
                <View style={styles.badgesSection}>
                  {item.badges.map((b, bIdx) => (
                    <BadgeCard key={bIdx} title={b.title} description={b.description} icon={b.icon} />
                  ))}
                </View>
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
  listContent: {
    padding: 16,
    gap: 12
  },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12
  },
  rankNumberBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  rankNumberText: {
    fontSize: 14,
    fontWeight: '900'
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334155'
  },
  memberMeta: {
    flex: 1,
    gap: 2
  },
  memberName: {
    fontSize: 15,
    fontWeight: '800'
  },
  memberRoom: {
    fontSize: 11
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  statValue: {
    fontSize: 12,
    fontWeight: '700'
  },
  badgesSection: {
    marginTop: 8
  }
});
