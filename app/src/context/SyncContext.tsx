import React, { createContext, useContext, useState, useEffect } from 'react';
import { OfflineQueueService } from '../services/offlineQueue';

interface SyncContextType {
  isOnline: boolean;
  setIsOnline: (online: boolean) => void;
  pendingSyncCount: number;
  triggerSync: () => Promise<void>;
}

const SyncContext = createContext<SyncContextType | undefined>(undefined);

export const SyncProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  useEffect(() => {
    if (isOnline) {
      triggerSync();
    }
  }, [isOnline]);

  const triggerSync = async () => {
    const res = await OfflineQueueService.processQueue();
    if (res.processedCount > 0) {
      console.log(`[Sync] Automatically synced ${res.processedCount} queued offline items.`);
    }
  };

  return (
    <SyncContext.Provider value={{ isOnline, setIsOnline, pendingSyncCount, triggerSync }}>
      {children}
    </SyncContext.Provider>
  );
};

export const useSync = () => {
  const context = useContext(SyncContext);
  if (!context) throw new Error('useSync must be used within a SyncProvider');
  return context;
};
