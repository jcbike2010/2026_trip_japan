
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '../.env');

// 簡易讀取 .env
function loadEnv() {
  try {
    const content = fs.readFileSync(envPath, 'utf-8');
    const env = {};
    content.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const val = parts.slice(1).join('=').trim();
        if (key && !key.startsWith('#')) {
          env[key] = val;
        }
      }
    });
    return env;
  } catch (e) {
    console.error("無法讀取 .env 檔案", e);
    return {};
  }
}

const env = loadEnv();
const url = env.VITE_SHEET_URL;

if (!url) {
  console.error("錯誤: .env 中找不到 VITE_SHEET_URL");
  process.exit(1);
}

console.log("正在測試連線至 Google Sheets...");
console.log("URL:", url);

async function testConnection() {
  const dummyData = {
    test: true,
    timestamp: new Date().toISOString(),
    message: "來自 CLI 的連線測試",
    accessKey: "TEST_KEY"
  };

  try {
    // 測試 1: GET 請求 (讀取)
    console.log("\n--- 測試 1: GET (讀取資料) ---");
    const getRes = await fetch(url, {
      redirect: "follow" 
    });
    
    console.log(`Status: ${getRes.status} ${getRes.statusText}`);
    const getText = await getRes.text();
    console.log("Response Body (前 100 字):", getText.substring(0, 100));

    if (getText.includes("Google Accounts") || getText.includes("Sign in")) {
      console.error("\n❌ 失敗: Google 回傳了登入頁面。");
      console.error("原因: Apps Script 的部署權限可能未設為 'Anyone (所有人)'。");
      return;
    }

    // 測試 2: POST 請求 (寫入)
    console.log("\n--- 測試 2: POST (寫入資料) ---");
    const postRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(dummyData),
      redirect: "follow"
    });

    console.log(`Status: ${postRes.status} ${postRes.statusText}`);
    const postText = await postRes.text();
    console.log("Response Body:", postText);

    if (postText.includes("Success")) {
      console.log("\n✅ 測試成功！資料庫連線正常。");
    } else if (postText.includes("script.google.com")) {
       console.log("\n⚠️ 警告: 回傳了 HTML，可能是權限錯誤或網址錯誤。");
    } else {
       console.log("\n❓ 未知回應，請檢查 Google Sheet 是否有新增一筆資料。");
    }

  } catch (err) {
    console.error("\n❌ 發送請求時發生錯誤:", err);
  }
}

testConnection();
