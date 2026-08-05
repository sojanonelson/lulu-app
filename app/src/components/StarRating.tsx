import React from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Star } from 'lucide-react-native';

interface StarRatingProps {
  rating: number; // 0 to 5
  onRate?: (rating: number) => void;
  size?: number;
  interactive?: boolean;
  showCount?: boolean;
  count?: number;
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  onRate,
  size = 16,
  interactive = false,
  showCount = false,
  count = 0
}) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <View style={styles.container}>
      <View style={styles.starsRow}>
        {stars.map((star) => {
          const filled = star <= Math.round(rating);
          return (
            <TouchableOpacity
              key={star}
              disabled={!interactive}
              onPress={() => onRate && onRate(star)}
              activeOpacity={0.7}
              style={styles.starTouchable}
            >
              <Star
                size={size}
                color={filled ? '#f59e0b' : '#64748b'}
                fill={filled ? '#f59e0b' : 'transparent'}
              />
            </TouchableOpacity>
          );
        })}
      </View>
      {showCount && <Text style={styles.countText}>({count})</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2
  },
  starTouchable: {
    padding: 1
  },
  countText: {
    fontSize: 11,
    color: '#94a3b8',
    marginLeft: 4
  }
});
