
import { AppState } from '../types';

export const sheetsService = {
  async saveToSheets(url: string, data: AppState): Promise<boolean> {
    if (!url) return false;
    
    if (!url.includes('/exec')) {
      console.error('Invalid URL: Google Apps Script URL must end with /exec');
      return false;
    }

    try {
      // 將 accessKey 包含在 JSON 資料中發送
      const response = await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain',
        },
        body: JSON.stringify(data),
      });

      return true;
    } catch (error) {
      console.error('Failed to save to Google Sheets:', error);
      return false;
    }
  },

  async fetchFromSheets(url: string, accessKey?: string): Promise<AppState | null> {
    if (!url) return null;
    
    try {
      const separator = url.includes('?') ? '&' : '?';
      // 將 accessKey 作為查詢參數發送
      const finalUrl = `${url}${separator}t=${Date.now()}${accessKey ? `&accessKey=${encodeURIComponent(accessKey)}` : ''}`;

      const response = await fetch(finalUrl);
      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error('暗號不正確或權限不足');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const text = await response.text();
      // 如果後端檢查暗號失敗，通常會回傳特定的錯誤字串或 JSON
      if (text.includes("Unauthorized") || text.includes("Invalid Key")) {
        console.warn("Cloud Access Denied: Incorrect Access Key");
        return null;
      }

      try {
        const data = JSON.parse(text);
        return data as AppState;
      } catch (e) {
        console.error('JSON parse error, response text:', text);
        return null;
      }
    } catch (error) {
      console.error('Failed to fetch from Google Sheets:', error);
      return null;
    }
  }
};
