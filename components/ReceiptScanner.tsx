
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
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isRechecking, setIsRechecking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{lat: number, lng: number} | null>(null);
  const [parsedData, setParsedData] = useState<Partial<Expense> & { address?: string, isJapan?: boolean } | null>(null);
  
  const [paidBy, setPaidBy] = useState<User>('Doris');
  const [splitType, setSplitType] = useState<SplitType>('SHARED');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CASH');
  const [isPreTrip, setIsPreTrip] = useState(false);

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false 
      });
      setStream(mediaStream);
      if (videoRef.current) videoRef.current.srcObject = mediaStream;
      
      if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition((pos) => {
          setCurrentLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        }, null, { enableHighAccuracy: true });
      }
    } catch (err) { console.error('Camera error:', err); }
  };

  useEffect(() => {
    startCamera();
    return () => stream?.getTracks().forEach(track => track.stop());
  }, []);

  const capturePhoto = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        setCapturedImage(base64);
        processWithAI(base64);
      }
    }
  }, [videoRef, canvasRef, currentLocation]);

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

  const saveToGallery = () => {
    if (!capturedImage) return;
    const link = document.createElement('a');
    link.href = capturedImage;
    link.download = `receipt_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // 在行動裝置上，download 屬性通常會觸發「儲存圖片」或「下載檔案」
  };

  const processWithAI = async (base64Image: string, isRecheck: boolean = false) => {
    if (isRecheck) setIsRechecking(true);
    else setIsProcessing(true);
    
    try {
      const ai = new GoogleGenAI(import.meta.env.VITE_GEMINI_API_KEY || "");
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
        model: 'gemini-3-flash-preview',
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
    } catch (err) { console.error('AI Processing Error:', err); }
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
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*" 
        className="hidden" 
      />
      
      {!capturedImage ? (
        <>
          <div className="relative flex-1 bg-black">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
              <div className="w-64 h-96 border-2 border-white/50 rounded-3xl border-dashed"></div>
              <p className="mt-4 text-white/60 text-[10px] font-black tracking-widest bg-black/40 px-6 py-2 rounded-full uppercase">Scanning Receipt & GPS...</p>
            </div>
          </div>
          <div className="h-32 bg-slate-900 flex items-center justify-around px-8 shrink-0">
            <button onClick={onCancel} className="text-white/40 font-bold text-xs uppercase tracking-widest">Cancel</button>
            
            <div className="flex items-center gap-6">
              <button 
                onClick={() => fileInputRef.current?.click()} 
                className="p-4 bg-white/10 rounded-full text-white/80 active:scale-95 transition-all"
              >
                <ImageIcon size={24} />
              </button>
              
              <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full p-1 shadow-2xl active:scale-95 transition-all">
                <div className="w-full h-full border-4 border-slate-900 rounded-full flex items-center justify-center"><Camera size={32} className="text-slate-900" /></div>
              </button>

              <button onClick={startCamera} className="p-4 bg-white/10 rounded-full text-white/80 active:scale-95 transition-all">
                <RefreshCw size={24} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className="flex-1 bg-[#fdfbf7] overflow-y-auto p-4 md:p-6 flex flex-col">
          <div className="relative h-24 rounded-2xl overflow-hidden mb-2 bg-slate-100 border-2 border-white shadow-inner shrink-0 group">
            <img src={capturedImage} className="w-full h-full object-contain" />
            {(isProcessing || isRechecking) && (
               <div className="absolute inset-0 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
                  <Loader2 className="animate-spin text-indigo-600 mb-1" size={20} />
                  <p className="text-[8px] text-indigo-700 font-black tracking-widest uppercase text-center px-4">
                    {isRechecking ? 'Focusing on Missing Taxes...' : 'Applying Triple Verification & 5% Discount...'}
                  </p>
               </div>
            )}
          </div>

          <button 
            onClick={saveToGallery}
            className="mb-4 flex items-center justify-center gap-2 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-[10px] font-black tracking-widest uppercase hover:bg-emerald-100 transition-all border border-emerald-200/50"
          >
            <Save size={14} /> 儲存照片到手機相簿
          </button>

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
                          <CheckCircle2 size={10} /> {audit.use95Percent ? '日本 5% 折扣稽核吻合' : '日本發票邏輯稽核吻合'}
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex items-center gap-1 text-[9px] font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                            <AlertCircle size={10} /> 數學計算不符 (V2:{Math.round(audit.v2Diff)} V3:{Math.round(audit.v3Diff)})
                          </span>
                          <button 
                            onClick={() => processWithAI(capturedImage!, true)}
                            disabled={isRechecking}
                            className="text-[9px] font-black bg-indigo-600 text-white px-3 py-1 rounded-full shadow-sm hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-1"
                          >
                            <ShieldAlert size={10} /> 重新稽核稅金
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-mono font-black text-slate-800">
                      {parsedData.inputCurrency === 'JPY' ? '¥' : '$'}{audit.receiptTotal.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="bg-slate-900 rounded-2xl p-4 text-white/90 shadow-lg relative overflow-hidden">
                   <Percent className="absolute right-[-10px] bottom-[-10px] text-white/5" size={80} />
                   <p className="text-[8px] font-black text-white/30 tracking-[0.2em] mb-3 uppercase">Triple Verification Panel</p>
                   <div className="space-y-2 font-mono text-[10px]">
                      <div className={`flex justify-between items-center p-2 rounded-xl border ${Math.abs(audit.receiptTotal - audit.receiptTotal) < 1 ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'}`}>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
                          <span className="opacity-60">V1: 發票面額 (Face Value)</span>
                        </div>
                        <span className="font-black">{audit.receiptTotal.toLocaleString()}</span>
                      </div>
                      
                      <div className={`flex justify-between items-center p-2 rounded-xl border ${audit.v2Diff < 2 ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'}`}>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                          <span className="opacity-60">V2: 明細減折扣 (Standard)</span>
                        </div>
                        <span className="font-black">{Math.round(audit.v2Total).toLocaleString()}</span>
                      </div>

                      <div className={`flex justify-between items-center p-2 rounded-xl border ${audit.v3Diff < 2 ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-white/5'}`}>
                        <div className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-amber-400"></div>
                          <span className="opacity-60">V3: 全項 95 折 (5% Off Sum)</span>
                        </div>
                        <span className="font-black text-amber-300">{Math.round(audit.v3Total).toLocaleString()}</span>
                      </div>
                   </div>
                </div>

                {/* 明細折扣分攤預覽 */}
                <div className="space-y-2">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <List size={12}/> Line Items & 5% Discount Split
                   </p>
                   <div className="bg-slate-50 rounded-2xl p-4 space-y-3">
                      {parsedData.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center group">
                           <div className="flex flex-col">
                              <span className="text-xs font-bold text-slate-700">{item.name}</span>
                              <span className="text-[9px] text-slate-400">Qty: {item.quantity}</span>
                           </div>
                           <div className="text-right">
                              <div className="text-[9px] text-slate-300 line-through">¥{item.subtotal.toLocaleString()}</div>
                              <div className="text-sm font-mono font-black text-indigo-600">¥{Math.round(item.subtotal * 0.95).toLocaleString()}</div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <div className="flex bg-slate-100 p-1 rounded-2xl relative">
                    <button onClick={() => setIsPreTrip(false)} className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest z-10 transition-all ${!isPreTrip ? 'text-emerald-700' : 'text-slate-400'}`}>TRAVEL (在地)</button>
                    <button onClick={() => setIsPreTrip(true)} className={`flex-1 py-2 rounded-xl text-[10px] font-black tracking-widest z-10 transition-all ${isPreTrip ? 'text-indigo-700' : 'text-slate-400'}`}>PRE-TRIP (行前)</button>
                    <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-xl shadow-sm transition-all duration-300 ${isPreTrip ? 'left-[calc(50%+2px)]' : 'left-1'}`}></div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex bg-slate-100 p-1 rounded-2xl">
                      {['Doris', 'Charlie'].map(u => (
                        <button key={u} onClick={() => setPaidBy(u as User)} className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${paidBy === u ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>{u}</button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex bg-slate-100 p-1 rounded-2xl">
                        <button onClick={() => setSplitType('SHARED')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType === 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>👫 平分</button>
                        <button onClick={() => setSplitType(paidBy === 'Doris' ? 'INDIVIDUAL_DORIS' : 'INDIVIDUAL_CHARLIE')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${splitType !== 'SHARED' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>👤 個人</button>
                      </div>
                      <div className="flex bg-slate-100 p-1 rounded-2xl">
                        {['CASH', 'CARD', 'SUICA'].map(m => (
                          <button key={m} onClick={() => setPaymentMethod(m as PaymentMethod)} className={`flex-1 py-2 rounded-xl text-[10px] font-bold transition-all ${paymentMethod === m ? 'bg-white shadow-sm text-slate-800' : 'text-slate-400'}`}>
                            {m === 'CASH' ? '💰' : m === 'CARD' ? '💳' : '🐧'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2 shrink-0">
                <button onClick={() => { setCapturedImage(null); setParsedData(null); startCamera(); }} className="flex-1 py-4 bg-slate-200 text-slate-500 font-black rounded-2xl text-[10px] tracking-widest uppercase">Retake</button>
                <button onClick={handleConfirm} className="flex-[2] py-4 bg-slate-800 text-white font-black rounded-2xl shadow-xl shadow-slate-200 flex items-center justify-center gap-2 text-[10px] tracking-widest uppercase">
                  <Check size={16} /> Confirm Import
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
