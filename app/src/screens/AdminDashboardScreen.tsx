import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Header } from '../components/Header';
import { api } from '../services/api';
import { User, Room, CleaningArea } from '../types';
import { RefreshCw, UserPlus, Home, Sparkles, UserCheck, UserX, Shield } from 'lucide-react-native';

export const AdminDashboardScreen: React.FC = () => {
  const { colors } = useTheme();

  const [users, setUsers] = useState<User[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [areas, setAreas] = useState<CleaningArea[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  // New Member Form State
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberPass, setNewMemberPass] = useState('m123');
  const [selectedRoomId, setSelectedRoomId] = useState<string>('');

  // New Room & Area State
  const [newRoomName, setNewRoomName] = useState('');
  const [newAreaName, setNewAreaName] = useState('');
  const [newAreaType, setNewAreaType] = useState<'CommonArea' | 'RoomSpecific'>('CommonArea');
  const [newAreaDesc, setNewAreaDesc] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [uRes, rRes, aRes] = await Promise.all([
        api.get('/users'),
        api.get('/rooms'),
        api.get('/areas')
      ]);
      setUsers(uRes.data);
      setRooms(rRes.data);
      setAreas(aRes.data);
      if (rRes.data.length > 0) {
        setSelectedRoomId(rRes.data[0]._id);
      }
    } catch (e) {
      console.warn('Error loading admin data:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateSchedule = async () => {
    try {
      setGenerating(true);
      const res = await api.post('/schedules/generate', {});
      alert(`🎉 ${res.data.message}\nGenerated ${res.data.tasksCount} duty assignments using fair rotation algorithm.`);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to generate schedule');
    } finally {
      setGenerating(false);
    }
  };

  const handleCreateMember = async () => {
    if (!newMemberName || !newMemberEmail) {
      alert('Please provide member name and email');
      return;
    }
    try {
      setLoading(true);
      await api.post('/users', {
        name: newMemberName,
        email: newMemberEmail,
        password: newMemberPass,
        roomId: selectedRoomId,
        role: 'Member'
      });
      alert(`Member ${newMemberName} added successfully!`);
      setNewMemberName('');
      setNewMemberEmail('');
      fetchAdminData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error creating member');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      await api.patch(`/users/${userId}/status`, {});
      fetchAdminData();
    } catch (e) {
      alert('Error updating status');
    }
  };

  const handleCreateRoom = async () => {
    if (!newRoomName) {
      alert('Please enter a room name');
      return;
    }
    try {
      setLoading(true);
      await api.post('/rooms', { name: newRoomName, bedroomsCount: 1, bathroomsCount: 1 });
      alert(`Room "${newRoomName}" added!`);
      setNewRoomName('');
      fetchAdminData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error creating room');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateArea = async () => {
    if (!newAreaName) {
      alert('Please enter a cleaning area name');
      return;
    }
    try {
      setLoading(true);
      await api.post('/areas', {
        name: newAreaName,
        type: newAreaType,
        targetRoomId: newAreaType === 'RoomSpecific' ? selectedRoomId : undefined,
        description: newAreaDesc,
        requiredMembersCount: 1,
        roles: ['Cleaner']
      });
      alert(`Cleaning area "${newAreaName}" added!`);
      setNewAreaName('');
      setNewAreaDesc('');
      fetchAdminData();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Error creating cleaning area');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Admin Control Center" subtitle="Manage Schedule Algorithm & Members" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Rotation Engine Generator Box */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Sparkles size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Fair Schedule Rotation Engine</Text>
          </View>
          <Text style={[styles.cardDesc, { color: colors.subtext }]}>
            Automatically computes history-aware cleaning duty assignments for all rooms and common areas without consecutive repeats.
          </Text>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={handleGenerateSchedule}
            disabled={generating}
          >
            {generating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <RefreshCw size={16} color="#fff" />
                <Text style={styles.btnText}>Generate Weekly Schedule Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Create Member Form */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <UserPlus size={20} color={colors.secondary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Add New Apartment Member</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Full Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              value={newMemberName}
              onChangeText={setNewMemberName}
              placeholder="e.g. John Doe"
              placeholderTextColor={colors.subtext}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Email Address</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              value={newMemberEmail}
              onChangeText={setNewMemberEmail}
              placeholder="john@luluapartment.com"
              placeholderTextColor={colors.subtext}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Assign to Room</Text>
            <View style={styles.roomsPickerRow}>
              {rooms.map((r) => (
                <TouchableOpacity
                  key={r._id}
                  style={[
                    styles.roomChip,
                    selectedRoomId === r._id && { backgroundColor: colors.secondary }
                  ]}
                  onPress={() => setSelectedRoomId(r._id)}
                >
                  <Home size={12} color={selectedRoomId === r._id ? '#fff' : colors.subtext} />
                  <Text style={[styles.roomChipText, { color: selectedRoomId === r._id ? '#fff' : colors.subtext }]}>
                    {r.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.secondary }]}
            onPress={handleCreateMember}
            disabled={loading}
          >
            <UserPlus size={16} color="#fff" />
            <Text style={styles.btnText}>Register Member</Text>
          </TouchableOpacity>
        </View>

        {/* Add Room & Cleaning Area Management */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Home size={20} color={colors.primary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Add Apartment Room</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Room Name / Number</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              value={newRoomName}
              onChangeText={setNewRoomName}
              placeholder="e.g. Room 104"
              placeholderTextColor={colors.subtext}
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.primary }]}
            onPress={handleCreateRoom}
            disabled={loading}
          >
            <Home size={16} color="#fff" />
            <Text style={styles.btnText}>Add Room</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Sparkles size={20} color={colors.secondary} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Add Cleaning Duty Area</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Area Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              value={newAreaName}
              onChangeText={setNewAreaName}
              placeholder="e.g. Living Room Balcony"
              placeholderTextColor={colors.subtext}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Area Description & Duties</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
              value={newAreaDesc}
              onChangeText={setNewAreaDesc}
              placeholder="Sweep tiles, water plants, wipe glass"
              placeholderTextColor={colors.subtext}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.subtext }]}>Area Scope</Text>
            <View style={styles.roomsPickerRow}>
              <TouchableOpacity
                style={[
                  styles.roomChip,
                  newAreaType === 'CommonArea' && { backgroundColor: colors.primary }
                ]}
                onPress={() => setNewAreaType('CommonArea')}
              >
                <Text style={[styles.roomChipText, { color: newAreaType === 'CommonArea' ? '#fff' : colors.subtext }]}>
                  Common Shared Area
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.roomChip,
                  newAreaType === 'RoomSpecific' && { backgroundColor: colors.primary }
                ]}
                onPress={() => setNewAreaType('RoomSpecific')}
              >
                <Text style={[styles.roomChipText, { color: newAreaType === 'RoomSpecific' ? '#fff' : colors.subtext }]}>
                  Room-Specific
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: colors.secondary }]}
            onPress={handleCreateArea}
            disabled={loading}
          >
            <Sparkles size={16} color="#fff" />
            <Text style={styles.btnText}>Create Cleaning Area</Text>
          </TouchableOpacity>
        </View>

        {/* Member Roster & Status Management */}
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Shield size={20} color={colors.success} />
            <Text style={[styles.cardTitle, { color: colors.text }]}>Apartment Member Roster</Text>
          </View>

          {users.map((u) => (
            <View key={u.id || (u as any)._id} style={[styles.memberRow, { borderBottomColor: colors.border }]}>
              <View style={styles.memberMeta}>
                <Text style={[styles.memberName, { color: colors.text }]}>{u.name}</Text>
                <Text style={[styles.memberSub, { color: colors.subtext }]}>
                  {u.email} • {(u as any).roomId?.name || 'No Room'}
                </Text>
              </View>

              {u.role !== 'Admin' && (
                <TouchableOpacity
                  style={[
                    styles.statusBtn,
                    { backgroundColor: u.isActive !== false ? '#dc262620' : '#10b98120' }
                  ]}
                  onPress={() => handleToggleUserStatus(u.id || (u as any)._id)}
                >
                  {u.isActive !== false ? <UserX size={14} color="#dc2626" /> : <UserCheck size={14} color="#10b981" />}
                  <Text style={{ fontSize: 11, fontWeight: '700', color: u.isActive !== false ? '#dc2626' : '#10b981' }}>
                    {u.isActive !== false ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
  scrollContent: {
    padding: 16,
    gap: 16
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 12
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800'
  },
  cardDesc: {
    fontSize: 12,
    lineHeight: 16
  },
  inputGroup: {
    gap: 4
  },
  label: {
    fontSize: 11,
    fontWeight: '700'
  },
  input: {
    height: 42,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 13
  },
  roomsPickerRow: {
    flexDirection: 'row',
    gap: 6
  },
  roomChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#ffffff10'
  },
  roomChipText: {
    fontSize: 12,
    fontWeight: '700'
  },
  btn: {
    height: 44,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4
  },
  btnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700'
  },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1
  },
  memberMeta: {
    gap: 2
  },
  memberName: {
    fontSize: 13,
    fontWeight: '700'
  },
  memberSub: {
    fontSize: 11
  },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6
  }
});
