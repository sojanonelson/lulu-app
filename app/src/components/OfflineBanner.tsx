import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useSync } from '../context/SyncContext';
import { WifiOff, RefreshCw } from 'lucide-react-native';

export const OfflineBanner: React.FC = () => {
  const { isOnline, triggerSync } = useSync();

  if (isOnline) return null;

  return (
    <View style={styles.banner}>
      <View style={styles.left}>
        <WifiOff size={16} color="#fff" />
        <Text style={styles.text}>Offline Mode - Changes queued locally</Text>
      </View>
      <TouchableOpacity style={styles.syncBtn} onPress={triggerSync}>
        <RefreshCw size={14} color="#fff" />
        <Text style={styles.syncText}>Sync</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  text: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600'
  },
  syncBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#b91c1c',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4
  },
  syncText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700'
  }
});
