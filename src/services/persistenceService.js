/**
 * Handles local storage and backend PostgreSQL syncing for chat history, user preferences, and mission progress.
 */
import axios from 'axios';

const API_BASE = (import.meta.env && import.meta.env.VITE_API_URL) ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '') + '/api' : '/api';

const STORAGE_KEYS = {
  CHAT_HISTORY: 'darshanam_chat_history',
  USER_SETTINGS: 'darshanam_user_settings',
  BOOKMARKS: 'darshanam_bookmarks',
  MISSION_STATS: 'darshanam_mission_stats'
};

class PersistenceService {
  constructor() {
    this.userProfile = null;
  }

  async loadUserProfile() {
    try {
      const resp = await axios.get(`${API_BASE}/user/profile`);
      this.userProfile = resp.data;
      return resp.data;
    } catch (e) {
      console.warn("[PROFILE-LOAD] Failed, using anonymous.");
      return { user_id: 'anonymous', name: 'Guest' };
    }
  }

  saveUserProfile(profile) {
    this.userProfile = profile;
  }

  // --- CHAT HISTORY ---
  saveChatHistory(history) {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_HISTORY, JSON.stringify(history.slice(-50))); // Keep last 50 messages
      
      // Sync last message to DB if it's new
      const lastMsg = history[history.length - 1];
      if (lastMsg) {
        axios.post(`${API_BASE}/ai/history`, {
           role: lastMsg.role,
           content: lastMsg.content,
           meta: lastMsg.meta,
           user_id: this.userProfile?.user_id || 'anonymous'
        }).catch(err => console.warn("[DB-SYNC] Failed:", err.message));
      }
    } catch (e) {
      console.error("[MISSION CONTROL] Failed to persist chat history:", e);
    }
  }

  async loadChatHistoryFromDb() {
    const userId = this.userProfile?.user_id || 'anonymous';
    try {
      const resp = await axios.get(`${API_BASE}/ai/history?user_id=${userId}`);
      return resp.data;
    } catch (e) {
      console.warn("[DB-LOAD] Fallback to local storage only.");
      return null;
    }
  }

  loadChatHistory() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHAT_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  async clearChatHistory() {
    try {
      localStorage.removeItem(STORAGE_KEYS.CHAT_HISTORY);
      const userId = this.userProfile?.user_id || 'anonymous';
      await axios.delete(`${API_BASE}/ai/history?user_id=${userId}`);
    } catch (e) {
      console.warn("[DB-CLEAR] Failed:", e.message);
    }
  }

  // --- USER SETTINGS ---
  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
  }

  loadSettings() {
    const data = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    return data ? JSON.parse(data) : { language: 'en', theme: 'dark', accessibility: false };
  }

  // --- BOOKMARKS ---
  toggleBookmark(nodeId) {
    let bookmarks = this.loadBookmarks();
    if (bookmarks.includes(nodeId)) {
      bookmarks = bookmarks.filter(id => id !== nodeId);
    } else {
      bookmarks.push(nodeId);
    }
    localStorage.setItem(STORAGE_KEYS.BOOKMARKS, JSON.stringify(bookmarks));
    return bookmarks;
  }

  loadBookmarks() {
    const data = localStorage.getItem(STORAGE_KEYS.BOOKMARKS);
    return data ? JSON.parse(data) : [];
  }

  // --- MISSION STATS ---
  updateMissionStats(newStats) {
    const current = this.loadMissionStats();
    const updated = { ...current, ...newStats, lastActive: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.MISSION_STATS, JSON.stringify(updated));
    return updated;
  }

  loadMissionStats() {
    const data = localStorage.getItem(STORAGE_KEYS.MISSION_STATS);
    return data ? JSON.parse(data) : { visits: 0, interactions: 0, distanceTravelled: 0 };
  }

  clearAll() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
}

export const persistenceService = new PersistenceService();
export default persistenceService;
