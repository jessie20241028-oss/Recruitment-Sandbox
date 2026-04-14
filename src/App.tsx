import React, { useState, useRef, useEffect } from 'react';
import { 
  Briefcase, 
  FileText, 
  MessageSquare, 
  Send, 
  Loader2, 
  Copy, 
  Check, 
  RefreshCw,
  Sparkles,
  ChevronRight,
  User,
  Bot
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { generateRecruitmentMaterials, getChatResponse } from './services/gemini';

interface Message {
  role: 'user' | 'bot';
  text: string;
}

export default function App() {
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'jd' | 'guide'>('jd');
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages]);

  const handleGenerate = async () => {
    if (!notes.trim()) return;
    setLoading(true);
    try {
      const result = await generateRecruitmentMaterials(notes);
      setOutput(result || "生成内容失败。");
      setChatMessages([{ role: 'bot', text: "我已经生成了您的招聘材料！我该如何帮您进一步完善它们？" }]);
    } catch (error) {
      console.error(error);
      alert("生成材料时出错。请检查您的 API 密钥。");
    } finally {
      setLoading(false);
    }
  };

  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading) return;
    
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatLoading(true);

    try {
      const response = await getChatResponse(chatMessages, userMsg, output || "");
      setChatMessages(prev => [...prev, { role: 'bot', text: response || "抱歉，我无法处理该请求。" }]);
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [...prev, { role: 'bot', text: "连接 AI 时出错。" }]);
    } finally {
      setChatLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Split output into JD and Guide based on common markdown headers
  const sections = output ? output.split(/#+ (?:LinkedIn 职位描述|面试指南)/i) : [];
  const jdContent = sections[1] || "";
  const guideContent = sections[2] || "";

  const downloadAsFile = (content: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
  };

  const [showAccessInfo, setShowAccessInfo] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Sparkles className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">招聘沙盒 (Recruitment Sandbox)</h1>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setShowAccessInfo(true)}
              className="text-sm text-emerald-600 font-medium hover:underline cursor-pointer"
            >
              多端访问指南
            </button>
            <div className="h-4 w-px bg-zinc-200"></div>
            <span className="text-sm text-zinc-500 font-medium">AI 驱动招聘</span>
          </div>
        </div>
      </header>

      {/* Access Info Modal */}
      <AnimatePresence>
        {showAccessInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowAccessInfo(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-600" />
                多端使用指南
              </h3>
              <div className="space-y-6 text-sm text-zinc-600">
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <Briefcase className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900">网页版 (Website)</h4>
                    <p>直接通过浏览器访问当前 URL 即可使用，支持所有主流浏览器。</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <MessageSquare className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900">小程序感体验 (Mini-program)</h4>
                    <p>在手机浏览器打开，选择“添加到主屏幕”，即可像小程序一样快速启动。</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-zinc-900">软件化使用 (Software)</h4>
                    <p>在电脑 Chrome 浏览器点击地址栏右侧的“安装”图标，即可将其作为独立软件运行。</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setShowAccessInfo(false)}
                className="w-full mt-8 py-3 bg-zinc-900 text-white rounded-xl font-medium hover:bg-zinc-800 transition-colors"
              >
                我知道了
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Input */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
              <h2 className="font-semibold flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" />
                职位笔记
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-zinc-500 leading-relaxed">
                粘贴关于您要招聘的职位的原始笔记、要点或草稿。
              </p>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="例如：高级前端工程师，5年以上 React 经验，远程办公，关注无障碍环境，年薪 30w-50w，快节奏创业公司..."
                className="w-full h-64 p-4 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none transition-all resize-none text-sm leading-relaxed"
              />
              <button
                onClick={handleGenerate}
                disabled={loading || !notes.trim()}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-300 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/10 active:scale-[0.98]"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4" />
                )}
                {output ? '重新生成材料' : '生成招聘材料'}
              </button>
            </div>
          </section>

          {/* Chatbot Section */}
          <section className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden flex flex-col h-[400px]">
            <div className="p-4 border-b border-zinc-100 bg-zinc-50/50 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              <h2 className="font-semibold text-sm">招聘助手</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-200">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-4 opacity-50">
                  <Bot className="w-8 h-8 mb-2" />
                  <p className="text-xs">先生成材料，然后即可开始关于内容的对话。</p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                    msg.role === 'user' 
                      ? 'bg-emerald-600 text-white rounded-tr-none' 
                      : 'bg-zinc-100 text-zinc-800 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-zinc-100 p-3 rounded-2xl rounded-tl-none">
                    <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-zinc-100">
              <div className="relative">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                  placeholder="要求修改或提问..."
                  className="w-full pl-4 pr-10 py-2 bg-zinc-50 border border-zinc-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
                />
                <button 
                  onClick={handleChatSend}
                  className="absolute right-1 top-1 p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-full transition-colors"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Output */}
        <div className="lg:col-span-8">
          {!output && !loading ? (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-white rounded-2xl border-2 border-dashed border-zinc-200 text-zinc-400 p-12 text-center">
              <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mb-4">
                <Briefcase className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-medium text-zinc-900 mb-2">准备好构建您的职位</h3>
              <p className="max-w-xs text-sm">在左侧输入您的原始笔记，即可生成专业的职位描述和面试指南。</p>
            </div>
          ) : loading ? (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-white rounded-2xl border border-zinc-200 p-12 text-center">
              <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 border-4 border-emerald-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-emerald-600 rounded-full border-t-transparent animate-spin"></div>
                <Sparkles className="absolute inset-0 m-auto w-8 h-8 text-emerald-600 animate-pulse" />
              </div>
              <h3 className="text-lg font-medium text-zinc-900 mb-2">正在精心打造您的材料</h3>
              <p className="text-sm text-zinc-500 animate-pulse">Gemini 正在分析您的笔记并生成专业的招聘资产...</p>
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-zinc-200 shadow-sm overflow-hidden h-full flex flex-col"
            >
              {/* Tabs */}
              <div className="flex border-b border-zinc-100 bg-zinc-50/50">
                <button
                  onClick={() => setActiveTab('jd')}
                  className={`flex-1 py-4 px-6 text-sm font-medium transition-all flex items-center justify-center gap-2 border-b-2 ${
                    activeTab === 'jd' 
                      ? 'border-emerald-600 text-emerald-600 bg-white' 
                      : 'border-transparent text-zinc-500 hover:text-zinc-700'
                  }`}
                >
                  <Briefcase className="w-4 h-4" />
                  LinkedIn 职位描述
                </button>
                <button
                  onClick={() => setActiveTab('guide')}
                  className={`flex-1 py-4 px-6 text-sm font-medium transition-all flex items-center justify-center gap-2 border-b-2 ${
                    activeTab === 'guide' 
                      ? 'border-emerald-600 text-emerald-600 bg-white' 
                      : 'border-transparent text-zinc-500 hover:text-zinc-700'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  面试指南
                </button>
              </div>

              {/* Content Area */}
              <div className="flex-1 p-8 overflow-y-auto max-h-[calc(100vh-250px)] scrollbar-thin scrollbar-thumb-zinc-200">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-zinc-900">
                      {activeTab === 'jd' ? '职位描述' : '面试指南'}
                    </h3>
                    <p className="text-sm text-zinc-500 mt-1">
                      {activeTab === 'jd' 
                        ? '针对 LinkedIn 的参与度和清晰度进行了优化。' 
                        : '10 个针对关键职能胜任力的行为面试问题。'}
                    </p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(activeTab === 'jd' ? jdContent : guideContent)}
                    className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500 flex items-center gap-2 text-xs font-medium"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    {copied ? '已复制！' : '复制文本'}
                  </button>
                </div>

                <div className="prose prose-sm prose-emerald max-w-none prose-headings:font-bold prose-headings:text-zinc-900 prose-p:text-zinc-600 prose-li:text-zinc-600">
                  <ReactMarkdown>
                    {activeTab === 'jd' ? jdContent : guideContent}
                  </ReactMarkdown>
                </div>
              </div>

              {/* Footer Action */}
              <div className="p-6 border-t border-zinc-100 bg-zinc-50/30 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-zinc-400">
                  <Sparkles className="w-3 h-3" />
                  由 Gemini 3.1 Pro 生成
                </div>
                <div className="flex gap-3">
                  <button 
                    onClick={() => downloadAsFile(activeTab === 'jd' ? jdContent : guideContent, activeTab === 'jd' ? 'job_description.md' : 'interview_guide.md')}
                    className="px-4 py-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors"
                  >
                    下载文件
                  </button>
                  <button className="px-4 py-2 bg-zinc-900 text-white rounded-lg text-sm font-medium hover:bg-zinc-800 transition-all flex items-center gap-2">
                    发布到 LinkedIn
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
