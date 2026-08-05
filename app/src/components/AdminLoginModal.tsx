import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Shield, X, Lock, Mail } from 'lucide-react-native';

export const AdminLoginModal: React.FC = () => {
  const { colors } = useTheme();
  const { isAdminModalOpen, setIsAdminModalOpen, login } = useAuth();

  const [email, setEmail] = useState('c1@luluapartment.com');
  const [password, setPassword] = useState('c123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAdminLogin = async () => {
    try {
      setLoading(true);
      setError('');
      await login(email, password);
      setIsAdminModalOpen(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={isAdminModalOpen}
      transparent
      animationType="slide"
      onRequestClose={() => setIsAdminModalOpen(false)}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.modalHeader}>
            <View style={styles.titleGroup}>
              <Shield size={20} color={colors.primary} />
              <Text style={[styles.modalTitle, { color: colors.text }]}>Hidden Admin Portal</Text>
            </View>
            <TouchableOpacity onPress={() => setIsAdminModalOpen(false)}>
              <X size={20} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.devHint, { color: colors.subtext }]}>
            Prototype Admin Credentials:{'\n'}
            <Text style={{ fontWeight: '700', color: colors.primary }}>c1@luluapartment.com</Text> | Pass:{' '}
            <Text style={{ fontWeight: '700', color: colors.primary }}>c123</Text>
          </Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Admin Email</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Mail size={16} color={colors.subtext} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                placeholder="c1@luluapartment.com"
                placeholderTextColor={colors.subtext}
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: colors.subtext }]}>Password</Text>
            <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
              <Lock size={16} color={colors.subtext} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="c123"
                placeholderTextColor={colors.subtext}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.loginBtn, { backgroundColor: colors.primary }]}
            onPress={handleAdminLogin}
            disabled={loading}
          >
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>Login as Admin</Text>}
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
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700'
  },
  devHint: {
    fontSize: 12,
    backgroundColor: '#6366f115',
    padding: 10,
    borderRadius: 8,
    textAlign: 'center',
    lineHeight: 18
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    textAlign: 'center'
  },
  inputGroup: {
    gap: 6
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600'
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44
  },
  input: {
    flex: 1,
    fontSize: 14
  },
  loginBtn: {
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700'
  }
});
