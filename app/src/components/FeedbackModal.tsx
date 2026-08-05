import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TaskAssignment } from '../types';
import { StarRating } from './StarRating';
import { X, Send } from 'lucide-react-native';

interface FeedbackModalProps {
  task: TaskAssignment | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, rating: number, comment: string) => Promise<void>;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  task,
  visible,
  onClose,
  onSubmit
}) => {
  const { colors } = useTheme();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  if (!task) return null;

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await onSubmit(task._id, rating, comment);
      onClose();
    } catch (err: any) {
      alert(err?.response?.data?.message || err.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Rate Cleaning Task</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.areaName, { color: colors.primary }]}>{task.areaId?.name}</Text>
          <Text style={[styles.prompt, { color: colors.subtext }]}>
            How clean was this area? Rate the cleaners' work:
          </Text>

          {/* Interactive Star Picker */}
          <View style={styles.starPickerRow}>
            <StarRating rating={rating} onRate={setRating} size={32} interactive />
            <Text style={[styles.ratingValueText, { color: colors.warning }]}>{rating} / 5 Stars</Text>
          </View>

          {/* Comment Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Optional Comment</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              placeholder="Great job! / Missed dust behind table."
              placeholderTextColor={colors.subtext}
              multiline
              numberOfLines={3}
              value={comment}
              onChangeText={setComment}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.primary }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Send size={16} color="#fff" />
                <Text style={styles.submitBtnText}>Submit Peer Feedback</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    padding: 20
  },
  modalCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    gap: 14
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  title: {
    fontSize: 18,
    fontWeight: '700'
  },
  areaName: {
    fontSize: 14,
    fontWeight: '600'
  },
  prompt: {
    fontSize: 12
  },
  starPickerRow: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    gap: 8
  },
  ratingValueText: {
    fontSize: 14,
    fontWeight: '700'
  },
  inputGroup: {
    gap: 6
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600'
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    textAlignVertical: 'top'
  },
  submitBtn: {
    height: 44,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700'
  }
});
