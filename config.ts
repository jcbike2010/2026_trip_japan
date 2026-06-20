
/**
 * 星星相印 - 核心配置
 * 
 * 資安建議：
 * 1. 敏感資料優先嘗試從 process.env 讀取。
 * 2. 部署時請在 Vercel/Netlify 環境變數設定 SHEET_URL 與 API_KEY。
 */
export const APP_CONFIG = {
  // 用於診斷環境變數是否成功載入 (Boolean)
  HAS_API_KEY: !!(import.meta as any).env.VITE_GEMINI_API_KEY,
  HAS_FIREBASE: !!(import.meta as any).env.VITE_FIREBASE_PROJECT_ID,
};
