import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@lulu_jwt_token';
const USER_KEY = '@lulu_user_data';
const OFFLINE_QUEUE_KEY = '@lulu_offline_queue';

export const storage = {
  async setToken(token: string) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  },
  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  },
  async removeToken() {
    await AsyncStorage.removeItem(TOKEN_KEY);
  },

  async setUser(user: any) {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  async getUser(): Promise<any | null> {
    const raw = await AsyncStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  async removeUser() {
    await AsyncStorage.removeItem(USER_KEY);
  },

  async getQueue(): Promise<any[]> {
    const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  },
  async setQueue(queue: any[]) {
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  },
  async clearQueue() {
    await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
  }
};
