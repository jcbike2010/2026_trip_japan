
import { GoogleGenAI } from "@google/genai";
import { AppState } from '../types';

export const analyzeFinances = async (data: AppState, question?: string): Promise<string> => {
  // Always use a fresh instance to ensure the most up-to-date API key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const prompt = `
    你是一個專業的旅遊財務顧問。我們是兩個人去日本京都和大阪旅遊。
    
    目前的財務狀況數據如下 (JSON):
    ${JSON.stringify(data, null, 2)}
    
    任務:
    1. 如果有具體問題 (${question || '無'}), 請優先回答。
    2. 如果沒有具體問題, 請分析目前的預算執行狀況。
       - 我們是否超支?
       - 總支出是否合理?
       - 還有多少現金(JPY)可用?
    3. 給出 3 個簡短的省錢或財務建議。
    
    請用繁體中文回答，語氣輕鬆且專業。格式要易讀 (可以使用 Markdown)。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text || "無法產生分析結果。";
  } catch (error: any) {
    console.error("AI Analysis Error:", error);
    if (error.message?.includes('429')) {
      return "【免費額度提醒】目前的 AI 辨識次數已達每分鐘限制，請稍候 60 秒再試，這不會產生任何費用。";
    }
    return "AI 分析發生錯誤，請檢查您的網路連線或 API Key 設定。";
  }
};
