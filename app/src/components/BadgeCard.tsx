import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Award, Zap, Trophy, Star } from 'lucide-react-native';

interface BadgeCardProps {
  title: string;
  description: string;
  icon?: string;
}

export const BadgeCard: React.FC<BadgeCardProps> = ({ title, description, icon }) => {
  const { colors } = useTheme();

  const getIcon = () => {
    switch (icon) {
      case 'zap':
        return <Zap size={18} color="#f59e0b" />;
      case 'trophy':
        return <Trophy size={18} color="#eab308" />;
      case 'star':
        return <Star size={18} color="#ec4899" />;
      default:
        return <Award size={18} color="#6366f1" />;
    }
  };

  return (
    <View style={[styles.badgeItem, { backgroundColor: colors.background, borderColor: colors.border }]}>
      <View style={[styles.iconContainer, { backgroundColor: `${colors.primary}15` }]}>{getIcon()}</View>
      <View style={styles.textGroup}>
        <Text style={[styles.badgeTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.badgeDesc, { color: colors.subtext }]}>{description}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 10,
    marginBottom: 6
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center'
  },
  textGroup: {
    flex: 1
  },
  badgeTitle: {
    fontSize: 13,
    fontWeight: '700'
  },
  badgeDesc: {
    fontSize: 11,
    marginTop: 1
  }
});
