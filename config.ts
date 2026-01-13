
/**
 * 星星相印 - 核心配置
 * 
 * 資安建議：
 * 1. 敏感資料優先嘗試從 process.env 讀取。
 * 2. 部署時請在 Vercel/Netlify 環境變數設定 SHEET_URL 與 API_KEY。
 */
export const APP_CONFIG = {
  // 優先讀取環境變數中的網址
  SHEET_URL: import.meta.env.VITE_SHEET_URL || "",
  
  // 用於診斷環境變數是否成功載入 (Boolean)
  HAS_API_KEY: !!import.meta.env.VITE_GEMINI_API_KEY,
  HAS_SHEET_URL: !!import.meta.env.VITE_SHEET_URL,
};
