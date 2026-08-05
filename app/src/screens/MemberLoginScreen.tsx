import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AdminLoginModal } from '../components/AdminLoginModal';
import { Settings, Lock, Mail, Sparkles, UserCheck } from 'lucide-react-native';

export const MemberLoginScreen: React.FC = () => {
  const { colors } = useTheme();
  const { login, setIsAdminModalOpen } = useAuth();

  const [email, setEmail] = useState('rahul@luluapartment.com');
  const [password, setPassword] = useState('m123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMemberLogin = async () => {
    try {
      setLoading(true);
      setError('');
      await login(email, password);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const fillMember = (memberEmail: string) => {
    setEmail(memberEmail);
    setPassword('m123');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Top Header with Hidden Admin Settings Icon */}
      <View style={styles.topNav}>
        <View style={styles.appBadge}>
          <Sparkles size={16} color={colors.primary} />
          <Text style={[styles.appBadgeText, { color: colors.text }]}>Lulu Apartment</Text>
        </View>

        {/* Hidden Admin Entry Icon */}
        <TouchableOpacity
          style={[styles.settingsBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setIsAdminModalOpen(true)}
          activeOpacity={0.6}
        >
          <Settings size={20} color={colors.subtext} />
        </TouchableOpacity>
      </View>

      {/* Main Login Card */}
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Member Sign In</Text>
        <Text style={[styles.cardSub, { color: colors.subtext }]}>
          Log in with credentials assigned by your Apartment Admin.
        </Text>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        {/* Quick Sample Member Selectors for Prototype */}
        <View style={styles.sampleBox}>
          <Text style={[styles.sampleTitle, { color: colors.subtext }]}>Quick Demo Members:</Text>
          <View style={styles.chipsRow}>
            <TouchableOpacity style={[styles.chip, { backgroundColor: colors.background }]} onPress={() => fillMember('rahul@luluapartment.com')}>
              <Text style={[styles.chipText, { color: colors.primary }]}>Rahul (101)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.chip, { backgroundColor: colors.background }]} onPress={() => fillMember('ananya@luluapartment.com')}>
              <Text style={[styles.chipText, { color: colors.primary }]}>Ananya (101)</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.chip, { backgroundColor: colors.background }]} onPress={() => fillMember('vikram@luluapartment.com')}>
              <Text style={[styles.chipText, { color: colors.primary }]}>Vikram (102)</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.subtext }]}>Email Address</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Mail size={16} color={colors.subtext} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              placeholder="rahul@luluapartment.com"
              placeholderTextColor={colors.subtext}
            />
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: colors.subtext }]}>Password</Text>
          <View style={[styles.inputWrapper, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Lock size={16} color={colors.subtext} />
            <TextInput
              style={[styles.input, { color: colors.text }]}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••••"
              placeholderTextColor={colors.subtext}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.loginBtn, { backgroundColor: colors.primary }]}
          onPress={handleMemberLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <UserCheck size={16} color="#fff" />
              <Text style={styles.loginBtnText}>Sign In</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Hidden Admin Modal */}
      <AdminLoginModal />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center'
  },
  topNav: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  appBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  appBadgeText: {
    fontSize: 16,
    fontWeight: '800'
  },
  settingsBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  card: {
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    gap: 14
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: '800'
  },
  cardSub: {
    fontSize: 13,
    lineHeight: 18
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12
  },
  sampleBox: {
    gap: 6,
    marginVertical: 4
  },
  sampleTitle: {
    fontSize: 11,
    fontWeight: '600'
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700'
  },
  inputGroup: {
    gap: 6
  },
  label: {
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
    height: 46
  },
  input: {
    flex: 1,
    fontSize: 14
  },
  loginBtn: {
    height: 46,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6
  },
  loginBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700'
  }
});
