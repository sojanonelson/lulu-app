import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { TaskAssignment } from '../types';
import { Camera, X, Check, Image as ImageIcon } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

interface TaskCompletionModalProps {
  task: TaskAssignment | null;
  visible: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, beforeUri?: string, afterUri?: string, notes?: string) => Promise<void>;
}

export const TaskCompletionModal: React.FC<TaskCompletionModalProps> = ({
  task,
  visible,
  onClose,
  onSubmit
}) => {
  const { colors } = useTheme();
  const [beforeUri, setBeforeUri] = useState<string | undefined>();
  const [afterUri, setAfterUri] = useState<string | undefined>();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!task) return null;

  const pickImage = async (type: 'before' | 'after') => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        alert('Permission to access camera roll is required!');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.7
      });

      if (!result.canceled && result.assets[0]) {
        if (type === 'before') setBeforeUri(result.assets[0].uri);
        else setAfterUri(result.assets[0].uri);
      }
    } catch (e) {
      // Fallback sample image for prototype testing
      const sample = type === 'before' 
        ? 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&auto=format&fit=crop&q=80'
        : 'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?w=600&auto=format&fit=crop&q=80';
      if (type === 'before') setBeforeUri(sample);
      else setAfterUri(sample);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      await onSubmit(task._id, beforeUri, afterUri, notes);
      onClose();
    } catch (err: any) {
      alert(err.message || 'Failed to submit task completion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Mark Cleaning Completed</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.areaName, { color: colors.primary }]}>{task.areaId?.name}</Text>

          {/* Photo Selectors */}
          <View style={styles.photoPickerRow}>
            <TouchableOpacity
              style={[styles.pickerBox, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => pickImage('before')}
            >
              {beforeUri ? (
                <Image source={{ uri: beforeUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholderBox}>
                  <Camera size={20} color={colors.subtext} />
                  <Text style={[styles.pickerLabel, { color: colors.subtext }]}>Before Photo</Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.pickerBox, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => pickImage('after')}
            >
              {afterUri ? (
                <Image source={{ uri: afterUri }} style={styles.previewImage} />
              ) : (
                <View style={styles.placeholderBox}>
                  <ImageIcon size={20} color={colors.subtext} />
                  <Text style={[styles.pickerLabel, { color: colors.subtext }]}>After Photo</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Notes Input */}
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Completion Notes</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              placeholder="Describe tasks finished, supplies replaced, etc."
              placeholderTextColor={colors.subtext}
              multiline
              numberOfLines={3}
              value={notes}
              onChangeText={setNotes}
            />
          </View>

          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: colors.success }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Check size={16} color="#fff" />
                <Text style={styles.submitBtnText}>Submit Proof & Complete</Text>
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
  photoPickerRow: {
    flexDirection: 'row',
    gap: 10
  },
  pickerBox: {
    flex: 1,
    height: 100,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    overflow: 'hidden'
  },
  placeholderBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  pickerLabel: {
    fontSize: 11,
    fontWeight: '600'
  },
  previewImage: {
    width: '100%',
    height: '100%'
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
