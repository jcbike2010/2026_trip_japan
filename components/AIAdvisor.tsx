
import React, { useState } from 'react';
import { AppState } from '../types';
import { analyzeFinances } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface AIAdvisorProps {
  data: AppState;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ data }) => {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) return;
    setLoading(true);
    const result = await analyzeFinances(data, question);
    setResponse(result);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl">
         <div className="flex items-start gap-4">
            <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm text-2xl">
                ✨
            </div>
            <div>
                <h2 className="text-2xl font-bold mb-2">智能財務顧問</h2>
                <p className="text-indigo-100 opacity-90 leading-relaxed">
                    我是你的私人助理。我可以幫你分析預算狀況，或給你在京都和大阪的財務建議。
                </p>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
         <div className="flex gap-4">
            <input
                type="text"
                placeholder="輸入你的問題... (例如: 我們現在花太多在吃的嗎？)"
                className="flex-1 border border-slate-200 rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAsk()}
            />
            <button
                onClick={handleAsk}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-xl px-6 transition-all flex items-center justify-center min-w-[100px] font-bold"
            >
                {loading ? '分析中...' : '送出'}
            </button>
         </div>

         <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => setQuestion('幫我分析目前的預算執行狀況')} className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors">
                📊 分析預算
            </button>
            <button onClick={() => setQuestion('還有多少現金可以使用？')} className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors">
                💰 現金餘額
            </button>
            <button onClick={() => setQuestion('給我們一些在京都省錢的建議')} className="text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full border border-slate-200 transition-colors">
                ⛩️ 京都省錢 Tip
            </button>
         </div>
      </div>

      {response && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 animate-fade-in">
           <div className="flex items-start gap-4">
              <div className="bg-indigo-50 p-3 rounded-full text-xl">
                  🤖
              </div>
              <div className="prose prose-slate max-w-none">
                <ReactMarkdown>{response}</ReactMarkdown>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;
