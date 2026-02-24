import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  FileUp, 
  History, 
  Settings, 
  Moon, 
  Sun, 
  Download, 
  Loader2, 
  Languages,
  Cpu,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { processContent, AIModel, Language, ConversionResult } from './services/aiService';
import { exportToWord } from './services/wordService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [language, setLanguage] = useState<Language>('en');
  const [model, setModel] = useState<AIModel>('gemini');
  const [inputMode, setInputMode] = useState<'text' | 'image' | 'pdf'>('text');
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<ConversionResult[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('ly_ai_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    const savedTheme = localStorage.getItem('ly_ai_theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ly_ai_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ly_ai_history', JSON.stringify(history));
  }, [history]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      if (inputMode === 'image' && !file.type.includes('image')) {
        setError(language === 'km' ? 'សូមជ្រើសរើសរូបភាព' : 'Please select an image file');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      
      if (inputMode === 'pdf' && !file.type.includes('pdf')) {
        setError(language === 'km' ? 'សូមជ្រើសរើសឯកសារ PDF' : 'Please select a PDF file');
        setSelectedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      setSelectedFile(file);
      setError(null);
    }
  };

  useEffect(() => {
    if (selectedFile) {
      if (inputMode === 'image' && !selectedFile.type.includes('image')) {
        setSelectedFile(null);
      } else if (inputMode === 'pdf' && !selectedFile.type.includes('pdf')) {
        setSelectedFile(null);
      }
    }
    setError(null);
  }, [inputMode]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    setError(null);
    setResult(null);

    try {
      let processedText = '';
      let fileName = 'Document';

      if (inputMode === 'text') {
        if (!textInput.trim()) throw new Error(language === 'km' ? 'សូមបញ្ចូលអត្ថបទ' : 'Please enter some text');
        processedText = await processContent(textInput, model, language);
        fileName = 'Text_Conversion';
      } else {
        if (!selectedFile) throw new Error(language === 'km' ? 'សូមជ្រើសរើសឯកសារ' : 'Please select a file');
        
        // Validate file type based on mode
        if (inputMode === 'image' && !selectedFile.type.includes('image')) {
          throw new Error(language === 'km' ? 'សូមជ្រើសរើសរូបភាព' : 'Please select an image file');
        }
        if (inputMode === 'pdf' && !selectedFile.type.includes('pdf')) {
          throw new Error(language === 'km' ? 'សូមជ្រើសរើសឯកសារ PDF' : 'Please select a PDF file');
        }

        const base64 = await fileToBase64(selectedFile);
        processedText = await processContent(
          { data: base64, mimeType: selectedFile.type },
          model,
          language
        );
        fileName = selectedFile.name;
      }

      setResult(processedText);
      
      const newHistoryItem: ConversionResult = {
        id: Date.now().toString(),
        text: processedText,
        timestamp: Date.now(),
        fileName: fileName,
        type: inputMode,
        model: model
      };
      
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 20));
    } catch (err: any) {
      setError(err.message || 'An error occurred during processing');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = async (content: string, name: string) => {
    await exportToWord(content, name || 'LY_Ai_Export');
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('ly_ai_history');
  };

  const t = {
    title: language === 'en' ? 'LY.Ai' : 'LY.Ai',
    subtitle: language === 'en' ? 'AI Document Converter' : 'កម្មវិធីបំប្លែងឯកសារ AI',
    textMode: language === 'en' ? 'Text' : 'អត្ថបទ',
    imageMode: language === 'en' ? 'Image' : 'រូបភាព',
    pdfMode: language === 'en' ? 'PDF' : 'PDF',
    placeholder: language === 'en' ? 'Paste your text here...' : 'បិទភ្ជាប់អត្ថបទរបស់អ្នកនៅទីនេះ...',
    upload: language === 'en' ? 'Upload Image or PDF' : 'បញ្ចូលរូបភាព ឬ PDF',
    process: language === 'en' ? 'Process with AI' : 'ដំណើរការជាមួយ AI',
    export: language === 'en' ? 'Export to Word' : 'នាំចេញទៅ Word',
    history: language === 'en' ? 'History' : 'ប្រវត្តិ',
    settings: language === 'en' ? 'Settings' : 'ការកំណត់',
    noHistory: language === 'en' ? 'No history yet' : 'មិនទាន់មានប្រវត្តិនៅឡើយទេ',
    processing: language === 'en' ? 'AI is thinking...' : 'AI កំពុងគិត...',
    selectAi: language === 'en' ? 'Select AI Model' : 'ជ្រើសរើសម៉ូដែល AI',
    loginMsg: language === 'en' ? "Can't login? This version is open access." : "មិនអាចចូលបានមែនទេ? កំណែនេះអាចប្រើបានដោយសេរី។",
    result: language === 'en' ? 'Result' : 'លទ្ធផល',
    close: language === 'en' ? 'Close' : 'បិទ',
    clearHistory: language === 'en' ? 'Clear History' : 'សម្អាតប្រវត្តិ',
    models: {
      gemini: {
        name: 'Gemini 3.1 Pro',
        desc: language === 'en' ? 'Google\'s most capable model for complex reasoning.' : 'ម៉ូដែលដែលមានសមត្ថភាពបំផុតរបស់ Google សម្រាប់ការវែកញែកស្មុគស្មាញ។'
      },
      gpt: {
        name: 'GPT-4o',
        desc: language === 'en' ? 'OpenAI\'s versatile and balanced flagship model.' : 'ម៉ូដែលឈានមុខគេដែលមានតុល្យភាព និងចម្រុះរបស់ OpenAI។'
      },
      deepseek: {
        name: 'DeepSeek v3',
        desc: language === 'en' ? 'Specialized for technical and coding efficiency.' : 'ឯកទេសសម្រាប់ប្រសិទ្ធភាពបច្ចេកទេស និងការសរសេរកូដ។'
      }
    }
  };

  const [showModelSelect, setShowModelSelect] = useState(false);

  return (
    <div className="min-h-screen relative font-sans">
      <div className="atmosphere" />
      
      {/* Navigation */}
      <nav className="sticky top-0 z-50 glass px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-500/20">
            LY
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">{t.title}</h1>
            <p className="text-[10px] uppercase tracking-widest opacity-50 font-semibold">{t.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Language Switcher Segmented Control */}
          <div className="hidden md:flex bg-black/5 dark:bg-white/5 p-1 rounded-xl items-center">
            <button 
              onClick={() => setLanguage('en')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                language === 'en' ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600" : "opacity-50 hover:opacity-100"
              )}
            >
              EN
            </button>
            <button 
              onClick={() => setLanguage('km')}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                language === 'km' ? "bg-white dark:bg-slate-800 shadow-sm text-indigo-600" : "opacity-50 hover:opacity-100"
              )}
            >
              KM
            </button>
          </div>

          <button 
            onClick={() => setLanguage(l => l === 'en' ? 'km' : 'en')}
            className="md:hidden p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2 text-sm font-medium"
          >
            <Languages size={18} />
          </button>
          
          <button 
            onClick={() => setTheme(t => t === 'light' ? 'dark' : 'light')}
            className="p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          <button 
            onClick={() => setShowHistory(!showHistory)}
            className={cn(
              "p-2 rounded-lg transition-colors",
              showHistory ? "bg-indigo-600 text-white" : "hover:bg-black/5 dark:hover:bg-white/5"
            )}
          >
            <History size={18} />
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Input */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass rounded-3xl p-8 shadow-xl">
            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 custom-scrollbar">
              <button 
                onClick={() => setInputMode('text')}
                className={cn(
                  "flex-1 min-w-[100px] py-3 rounded-2xl flex items-center justify-center gap-2 font-medium transition-all",
                  inputMode === 'text' 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30" 
                    : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
                )}
              >
                <FileText size={18} />
                {t.textMode}
              </button>
              <button 
                onClick={() => setInputMode('image')}
                className={cn(
                  "flex-1 min-w-[100px] py-3 rounded-2xl flex items-center justify-center gap-2 font-medium transition-all",
                  inputMode === 'image' 
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30" 
                    : "bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10"
                )}
              >
                <ImageIcon size={18} />
                {inputMode === 'image' ? t.imageMode : t.pdfMode}
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-50 flex items-center gap-2">
                    <Cpu size={14} />
                    {t.selectAi}
                  </label>
                </div>
                
                <div className="relative">
                  <button 
                    onClick={() => setShowModelSelect(!showModelSelect)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-black/5 dark:bg-white/5 rounded-2xl hover:bg-black/10 dark:hover:bg-white/10 transition-all border border-transparent focus:border-indigo-500/50"
                  >
                    <div className="flex flex-col items-start">
                      <span className="text-sm font-bold text-indigo-600">
                        {t.models[model].name}
                      </span>
                      <span className="text-[10px] opacity-50 font-medium line-clamp-1">
                        {t.models[model].desc}
                      </span>
                    </div>
                    <ChevronRight size={18} className={cn("transition-transform", showModelSelect && "rotate-90")} />
                  </button>

                  <AnimatePresence>
                    {showModelSelect && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute top-full left-0 right-0 mt-2 z-50 glass rounded-2xl shadow-2xl overflow-hidden border border-indigo-500/20"
                      >
                        {(['gemini', 'gpt', 'deepseek'] as AIModel[]).map((m) => (
                          <button 
                            key={m}
                            onClick={() => {
                              setModel(m);
                              setShowModelSelect(false);
                            }}
                            className={cn(
                              "w-full text-left px-4 py-3 hover:bg-indigo-600/10 transition-colors flex flex-col gap-0.5 border-b border-black/5 dark:border-white/5 last:border-0",
                              model === m && "bg-indigo-600/5"
                            )}
                          >
                            <span className={cn("text-sm font-bold", model === m ? "text-indigo-600" : "opacity-80")}>
                              {t.models[m].name}
                            </span>
                            <span className="text-[10px] opacity-50 leading-tight">
                              {t.models[m].desc}
                            </span>
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {inputMode === 'text' ? (
                <textarea 
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder={t.placeholder}
                  className="w-full h-64 bg-black/5 dark:bg-white/5 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
                />
              ) : (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-64 border-2 border-dashed border-indigo-500/30 rounded-2xl flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-indigo-500/5 transition-all group"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    className="hidden" 
                    accept={inputMode === 'image' ? "image/*" : "application/pdf"}
                  />
                  {selectedFile ? (
                    <div className="text-center">
                      <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4 text-indigo-600">
                        {selectedFile.type.includes('pdf') ? <FileText size={32} /> : <ImageIcon size={32} />}
                      </div>
                      <p className="font-semibold">{selectedFile.name}</p>
                      <p className="text-xs opacity-50">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                        <FileUp size={32} />
                      </div>
                      <div className="text-center">
                        <p className="font-semibold">{t.upload}</p>
                        <p className="text-xs opacity-50">Supports JPG, PNG, PDF</p>
                      </div>
                    </>
                  )}
                </div>
              )}

              <button 
                onClick={handleProcess}
                disabled={isProcessing}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/40 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="animate-spin" />
                    {t.processing}
                  </>
                ) : (
                  <>
                    <Cpu size={20} />
                    {t.process}
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-start gap-3">
            <AlertCircle className="text-amber-500 shrink-0" size={18} />
            <p className="text-xs text-amber-600 dark:text-amber-400 font-medium leading-relaxed">
              {t.loginMsg}
            </p>
          </div>
        </div>

        {/* Right Column: Result */}
        <div className="lg:col-span-5 space-y-6">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="glass rounded-3xl p-8 shadow-xl flex flex-col h-full"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-sm font-bold uppercase tracking-widest opacity-50">{t.result}</h2>
                  <button 
                    onClick={() => handleExport(result, selectedFile?.name || 'LY_Ai_Export')}
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all"
                  >
                    <Download size={16} />
                    {t.export}
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto max-h-[500px] pr-2 custom-scrollbar">
                  <div className="markdown-body prose dark:prose-invert max-w-none">
                    <Markdown>{result}</Markdown>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center h-full min-h-[400px] text-center opacity-50">
                <div className="w-20 h-20 border-2 border-dashed border-current rounded-full flex items-center justify-center mb-6">
                  <FileText size={40} />
                </div>
                <p className="font-medium">Processed content will appear here</p>
              </div>
            )}
          </AnimatePresence>

          {error && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500"
            >
              <AlertCircle size={18} />
              <p className="text-sm font-semibold">{error}</p>
            </motion.div>
          )}
        </div>
      </main>

      {/* History Sidebar Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 z-[70] shadow-2xl p-8 flex flex-col"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <History className="text-indigo-600" />
                  <h2 className="text-2xl font-bold">{t.history}</h2>
                </div>
                <button 
                  onClick={clearHistory}
                  className="p-2 hover:bg-red-500/10 text-red-500 rounded-lg transition-colors"
                  title="Clear History"
                >
                  <Trash2 size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {history.length === 0 ? (
                  <div className="text-center py-20 opacity-30">
                    <History size={48} className="mx-auto mb-4" />
                    <p className="font-medium">{t.noHistory}</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <div 
                      key={item.id}
                      className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-transparent hover:border-indigo-600/30 transition-all group"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div 
                          className="flex items-center gap-3 cursor-pointer flex-1"
                          onClick={() => {
                            setResult(item.text);
                            setShowHistory(false);
                          }}
                        >
                          <div className="w-10 h-10 rounded-xl bg-indigo-600/10 flex items-center justify-center text-indigo-600">
                            {item.type === 'pdf' ? <FileText size={20} /> : (item.type === 'image' ? <ImageIcon size={20} /> : <FileText size={20} />)}
                          </div>
                          <div>
                            <p className="font-bold text-sm line-clamp-1">{item.fileName}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-[9px] bg-indigo-600/10 text-indigo-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter">
                                {item.model}
                              </span>
                              <span className="text-[9px] bg-emerald-600/10 text-emerald-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-tighter">
                                Word
                              </span>
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExport(item.text, item.fileName);
                          }}
                          className="p-2 bg-emerald-600/10 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"
                          title="Re-export to Word"
                        >
                          <Download size={14} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-[10px] opacity-50 font-semibold uppercase">
                          {new Date(item.timestamp).toLocaleString()}
                        </p>
                        <p className="text-[10px] opacity-50 font-bold uppercase tracking-widest">
                          {item.type} → docx
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <button 
                onClick={() => setShowHistory(false)}
                className="mt-8 w-full py-4 bg-black/5 dark:bg-white/5 rounded-2xl font-bold hover:bg-black/10 dark:hover:bg-white/10 transition-all"
              >
                {t.close}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.4);
        }
      `}</style>
    </div>
  );
}
