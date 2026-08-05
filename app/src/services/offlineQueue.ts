import { storage } from '../store/asyncStorage';
import { api } from './api';
import { OfflineAction } from '../types';

export class OfflineQueueService {
  public static async enqueue(action: Omit<OfflineAction, 'id' | 'createdAt'>) {
    const queue = await storage.getQueue();
    const newAction: OfflineAction = {
      ...action,
      id: Date.now().toString() + Math.random().toString(36).substring(2, 5),
      createdAt: new Date().toISOString()
    };
    queue.push(newAction);
    await storage.setQueue(queue);
    console.log('[OfflineQueue] Enqueued action:', newAction.type);
    return newAction;
  }

  public static async processQueue(): Promise<{ processedCount: number }> {
    const queue = await storage.getQueue();
    if (queue.length === 0) return { processedCount: 0 };

    console.log(`[OfflineQueue] Processing ${queue.length} pending offline actions...`);
    const remainingQueue: OfflineAction[] = [];
    let processedCount = 0;

    for (const action of queue) {
      try {
        if (action.type === 'COMPLETE_TASK') {
          await api.post(`/tasks/${action.payload.taskId}/complete`, action.payload);
        } else if (action.type === 'SUBMIT_FEEDBACK') {
          await api.post('/feedback', action.payload);
        }
        processedCount++;
      } catch (error) {
        console.warn(`[OfflineQueue] Failed processing action ${action.id}, keeping in queue:`, error);
        remainingQueue.push(action);
      }
    }

    await storage.setQueue(remainingQueue);
    return { processedCount };
  }
}
