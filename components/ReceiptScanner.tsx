import React, { useRef, useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { AppState, Expense, User, SplitType, PaymentMethod, Currency, LocationData, LineItem } from '../types';
import { Camera, RefreshCw, Check, X, MapPin, Sparkles, Loader2, List, User as UserIcon, Users, CreditCard, AlertCircle, CheckCircle2, Calculator, Globe, ShieldAlert, Tag, Percent, Image as ImageIcon, Download, Save } from 'lucide-react';

interface ReceiptScannerProps {
  data: AppState;
  onAddExpense: (expense: Expense) => void;
  onCancel: () => void;
}

const ReceiptScanner: React.FC<ReceiptScannerProps> = ({ data, onAddExpense, onCancel }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRechecking, setIsRechecking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [parsedData, setParsedData] = useState<Partial<Expense> & { address?: string, isJapan?: boolean } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const defaultUser = data.users && data.users.length > 0 ? data.users[0] : 'Doris';
  const [paidBy, setPaidBy] = useState<User>(defaultUser);
  const [splitType, setSplitType] = useState<SplitType>('SHARED');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [isPreTrip, setIsPreTrip] = useState(false);

  useEffect(() => {
    if (data.users && data.users.length > 0 && !data.users.includes(paidBy)) {
      setPaidBy(data.users[0]);
    }
  }, [data.users, paidBy]);

  useEffect(() => {
    if (splitType !== 'SHARED') {
      setSplitType('INDIVIDUAL_' + paidBy);
    }
  }, [paidBy, splitType]);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      }, null, { enableHighAccuracy: true });
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setCapturedImage(base64);
        processWithAI(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setCapturedImage(base64);
        processWithAI(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const saveToGallery = () => {
    if (!capturedImage) return;
    const link = document.createElement('a');
    link.href = capturedImage;
    link.download = `receipt_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const processWithAI = async (base64Image: string, isRecheck: boolean = false) => {
    if (isRecheck) setIsRechecking(true);
    else setIsProcessing(true);
    setErrorMsg(null);
    
    try {
      // ✅ Correct SDK Initialization
      const ai = new GoogleGenAI({ apiKey: (import.meta as any).env.VITE_GEMINI_API_KEY || "" });
      
      const base64Data = base64Image.split(',')[1];

      const locationContext = currentLocation 
        ? `目前的座標為 緯度:${currentLocation.lat}, 經度:${currentLocation.lng}。` 
        : "";

      const recheckInstruction = isRecheck 
        ? `【警告：目前的金額稽核不吻合，請特別重新檢查稅金！】
           發票底部通常有「消費税」、「10%対象」、「8%対象」或「税額」字樣。
           請務必確認是否有外加的稅金被遺漏了。如果原本標記為 isTaxIncluded: true，請再次確認是否其實應該是 false 並提取 taxAmount。`
        : "";

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview', // Using Gemini 3 Flash Preview
        contents: {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } },
            { text: `請辨識發票內容。${locationContext}
              ${recheckInstruction}
              重要翻譯規則：如果發票內容是日文，請將「storeName」與「items 列表中的 name」翻譯為繁體中文，以便對帳。金額與數字請嚴格保持不變。
              
              請特別注意日本發票邏輯：
              1. 識別「品項小計之和」。
              2. 識別「折扣金額」(如果有)。
              3. 識別「消費稅/稅金」(Tax)。
              4. 判斷稅金是「內含於品項(內稅)」還是「額外加在底部的(外稅)」。
              
              1. storeName: 商店名稱 (若為日文請翻譯成繁體中文)。
              2. totalAmount: 發票最終實付金額(數字)。
              3. currency: JPY/TWD。
              4. items: 詳細品項列表。含 name (翻譯成中文), quantity, price, subtotal。
              5. discountAmount: 折扣金額(正數)。
              6. taxAmount: 稅金金額。
              7. isTaxIncluded: 若稅金已含在品項內為 true；若稅金是在折扣後才外加的為 false。
              8. address: 地址。
              9. isJapan: 是否在日本？` 
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              storeName: { type: Type.STRING },
              totalAmount: { type: Type.NUMBER },
              currency: { type: Type.STRING },
              discountAmount: { type: Type.NUMBER },
              taxAmount: { type: Type.NUMBER },
              isTaxIncluded: { type: Type.BOOLEAN },
              address: { type: Type.STRING },
              isJapan: { type: Type.BOOLEAN },
              items: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: { name: { type: Type.STRING }, quantity: { type: Type.NUMBER }, price: { type: Type.NUMBER }, subtotal: { type: Type.NUMBER } },
                  required: ["name", "quantity", "price", "subtotal"]
                }
              }
            },
            required: ["storeName", "totalAmount", "currency", "items", "isTaxIncluded", "isJapan"]
          }
        }
      });

      const result = JSON.parse(response.text || '{}');
      const currency = (result.currency === 'TWD' ? 'TWD' : 'JPY') as Currency;
      const rate = data.wallet.exchangeRateCard;

      setParsedData({
        description: result.storeName || '智慧辨識',
        amountJPY: currency === 'JPY' ? result.totalAmount : Math.round(result.totalAmount / rate),
        amountTWD: currency === 'TWD' ? result.totalAmount : Math.round(result.totalAmount * rate),
        inputCurrency: currency,
        items: result.items || [],
        discountAmount: result.discountAmount || 0,
        taxAmount: result.taxAmount || 0,
        isTaxIncluded: result.isTaxIncluded,
        address: result.address,
        isJapan: result.isJapan
      });

      setIsPreTrip(!result.isJapan);
      setPaymentMethod(currency === 'JPY' ? 'CASH' : 'CARD');
    } catch (err: any) { 
      console.error('AI Processing Error:', err); 
      setErrorMsg(err.message || "辨識失敗，請檢查 API Key 或網路連線。");
    }
    finally { 
      setIsProcessing(false);
      setIsRechecking(false);
    }
  };

  const calculateAudit = () => {
    if (!parsedData || !parsedData.items) return null;
    const itemsSum = parsedData.items.reduce((s, i) => s + i.subtotal, 0);
    const disc = parsedData.discountAmount || 0;
    const tax = parsedData.taxAmount || 0;
    
    // 三重校驗邏輯
    const receiptTotal = parsedData.inputCurrency === 'JPY' ? parsedData.amountJPY! : parsedData.amountTWD!;
    
    // V2: 原始明細校驗 (明細加總 - 折扣 + 稅金)
    const v2Net = itemsSum - disc;
    const v2Total = v2Net + (parsedData.isTaxIncluded ? 0 : tax);
    
    // V3: 統一 5% 折扣校驗 (每一項都打 95 折後的加總 + 稅金)
    const v3ItemsSum = parsedData.items.reduce((s, i) => s + (i.subtotal * 0.95), 0);
    const v3Total = v3ItemsSum + (parsedData.isTaxIncluded ? 0 : tax);
    
    const v2Diff = Math.abs(v2Total - receiptTotal);
    const v3Diff = Math.abs(v3Total - receiptTotal);
    
    const isValid = v2Diff < 2 || v3Diff < 2;

    return { 
      itemsSum, 
      disc, 
      tax, 
      v2Total, 
      v3Total, 
      receiptTotal, 
      isValid, 
      v2Diff, 
      v3Diff,
      use95Percent: v3Diff < v2Diff && v3Diff < 5 // 如果 95 折更準，UI 就提示使用 95 折
    };
  };

  const handleConfirm = () => {
    if (parsedData) {
      onAddExpense({
        ...parsedData as Expense,
        id: Date.now().toString(),
        date: new Date().toISOString().split('T')[0],
        paidBy,
        splitType,
        paymentMethod,
        isPreTrip,
        location: parsedData.address ? { 
          address: parsedData.address, 
          storeName: parsedData.description,
          mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parsedData.address)}`
        } : undefined
      });
      onCancel();
    }
  };

  const audit = calculateAudit();

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col">
      {/* 隱藏的檔案上傳輸入框 */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
      {/* 隱藏的相機拍照輸入框 (加上 capture 屬性) */}
      <input 
        type="file" 
        ref={cameraInputRef} 
        onChange={handleCameraCapture} 
        accept="image/*" 
        capture="environment"
        className="hidden" 
      />
      
      {!capturedImage ? (
        <div className="flex-1 flex flex-col bg-[#fdfbf7]">
          {/* Header */}
          <div className="p-6 pb-2">
            <button onClick={onCancel} className="flex items-center gap-2 text-slate-500 font-bold mb-4">
              <X size={20} /> 取消
            </button>
            <h2 className="text-2xl font-black text-slate-800">智慧記帳</h2>
            <p className="text-xs text-slate-400 mt-1">AI 辨識收據與菜單</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-8 p-8">
            <button 
              onClick={() => cameraInputRef.current?.click()}
              className="w-full aspect-[4/3] bg-slate-900 rounded-[2rem] flex flex-col items-center justify-center text-white shadow-2xl shadow-indigo-200 active:scale-95 transition-all group relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:bg-white/20 transition-all">
                <Camera size={40} />
              </div>
              <span className="text-lg font-bold tracking-widest uppercase">拍照辨識</span>
              <span className="text-[10px] text-white/40 mt-2">Take a Photo</span>
            </button>

            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-6 bg-white border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 hover:border-indigo-300 hover:text-indigo-500 hover:bg-indigo-50/10 active:scale-95 transition-all"
            >
              <ImageIcon size={24} className="mb-2" />
              <span className="text-xs font-bold">從相簿上傳</span>
            </button>
          </div>
          
          <div className="p-6 text-center">
            <p className="text-[10px] text-slate-300">Powered by Google Gemini 3 Flash Preview</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 bg-[#fdfbf7] overflow-y-auto p-4 md:p-6 flex flex-col">
          <div className="relative h-48 rounded-[2rem] overflow-hidden mb-4 bg-slate-900 shadow-xl shrink-0 group">
            <img src={capturedImage} className="w-full h-full object-contain" />
            {(isProcessing || isRechecking) && (
               <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                  <Loader2 className="animate-spin text-indigo-400 mb-2" size={32} />
                  <p className="text-xs font-black tracking-widest uppercase text-center px-4 animate-pulse">
                    {isRechecking ? 'Deep Analyzing...' : 'AI Processing...'}
                  </p>
               </div>
            )}
            
            {/* 照片上的功能按鈕 */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button 
                onClick={saveToGallery}
                title="儲存照片"
                className="w-10 h-10 bg-white/20 hover:bg-white/40 text-white rounded-full flex items-center justify-center backdrop-blur-md transition-all"
              >
                <Download size={18} />
              </button>
              <button 
                onClick={() => { setCapturedImage(null); setParsedData(null); setErrorMsg(null); }} 
                title="取消並重拍"
                className="w-10 h-10 bg-black/50 text-white rounded-full flex items-center justify-center backdrop-blur-md"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl mb-4 text-red-600 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsedData && audit && (
            <div className="flex-1 space-y-4 animate-fade-in flex flex-col pb-20">
              <div className="bg-white p-5 rounded-[2rem] shadow-sm border border-slate-100 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-black text-slate-800 leading-tight">{parsedData.description}</h3>
                    {parsedData.address && (
                      <div className="flex items-center gap-1 mt-1">
                        <MapPin size={10} className="text-slate-400" />
                        <span className="text-[9px] text-slate-400 truncate max-w-[150px]">{parsedData.address}</span>
                      </div>
                    )}
                    <div className="flex flex-col gap-1.5 mt-2">
                      {audit.isValid ? (
                        <span className="flex items-center gap-1 text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full w-fit">
                          <CheckCircle2 size={10} /> {audit.use95Percent ? '日本 5% 折扣稽核吻合' : '金額稽核吻合'}
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1 text-[9px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                            <AlertCircle size={10} /> 差額 (V2:{Math.round(audit.v2Diff)})
                          </span>
                          <button 
                            onClick={() => processWithAI(capturedImage!, true)}
                            disabled={isRechecking}
                            className="text-[9px] font-black bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full hover:bg-indigo-100 active:scale-95 transition-all flex items-center gap-1"
                          >
                            <ShieldAlert size={10} /> 重新分析
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-mono font-black text-slate-800 tracking-tighter">
                      {parsedData.inputCurrency === 'JPY' ? '¥' : '$'}{audit.receiptTotal.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Triple Verification Panel */}
                <div className="bg-slate-50 rounded-2xl p-3 text-slate-500 border border-slate-100">
                   <div className="flex justify-between items-center mb-2">
                      <span className="text-[9px] font-bold uppercase tracking-widest opacity-60">Verification</span>
                      <Percent size={12} className="opacity-30" />
                   </div>
                   <div className="space-y-1 font-mono text-[10px]">
                      <div className="flex justify-between">
                        <span>明細加總</span>
                        <span className="font-bold">{Math.round(audit.v2Total).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-amber-600/70">
                        <span>95折試算</span>
                        <span className="font-bold">{Math.round(audit.v3Total).toLocaleString()}</span>
                      </div>
                   </div>
                </div>

                {/* 明細列表 */}
                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <List size={12}/> Parsed Items
                   </p>
                   <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                      {parsedData.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center group">
                           <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-700">{item.name}</span>
                              <span className="text-[9px] text-slate-400">Qty: {item.quantity}</span>
                           </div>
                           <div className="text-right">
                              <div className="text-sm font-mono font-black text-slate-700">¥{item.subtotal.toLocaleString()}</div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                {/* 控制面板 (付款人/分帳/方式) */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex bg-slate-100 p-1 rounded-2xl relative">
                    <button onClick={() => setIsPreTrip(false)} className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest z-10 transition-all ${!isPreTrip ? 'text-emerald-700' : 'text-slate-400'}`}>TRAVEL</button>
                    <button onClick={() => setIsPreTrip(true)} className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest z-10 transition-all ${isPreTrip ? 'text-indigo-700' : 'text-slate-400'}`}>PRE-TRIP</button>
                    <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm transition-all duration-300 ${isPreTrip ? 'left-[calc(50%+2px)]' : 'left-1'}`}></div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="flex flex-wrap bg-slate-100 p-1 rounded-2xl gap-1">
                      {(data.users || []).map(u => (
                        <button key={u} onClick={() => setPaidBy(u)} className={`flex-1 min-w-[60px] py-2 rounded-xl text-xs font-bold transition-all ${paidBy === u ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>{u}</button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex bg-slate-100 p-1 rounded-2xl">
                        <button onClick={() => setSplitType('SHARED')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType === 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>平分</button>
                        <button onClick={() => setSplitType('INDIVIDUAL_' + paidBy)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType !== 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>個人</button>
                      </div>
                      <div className="flex bg-slate-100 p-1 rounded-2xl">
                        {['CASH', 'CARD', 'SUICA'].map(m => (
                          <button key={m} onClick={() => setPaymentMethod(m as PaymentMethod)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${paymentMethod === m ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>
                            {m === 'CASH' ? '現金' : m === 'CARD' ? '刷卡' : 'Suica'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2 pb-10 shrink-0">
                <button onClick={() => { setCapturedImage(null); setParsedData(null); setErrorMsg(null); }} className="flex-1 py-4 bg-slate-200 text-slate-500 font-black rounded-2xl text-[10px] tracking-widest uppercase">重拍</button>
                <button onClick={handleConfirm} className="flex-[2] py-4 bg-slate-800 text-white font-black rounded-2xl shadow-xl shadow-slate-200 flex items-center justify-center gap-2 text-[10px] tracking-widest uppercase hover:bg-slate-700 active:scale-95 transition-all">
                  <Check size={16} /> 確認匯入記帳
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default ReceiptScanner;