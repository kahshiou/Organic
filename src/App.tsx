import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Beaker, FlaskConical, TestTube, Droplets, Wind, Zap, Info, Box, X, Activity } from 'lucide-react';
import MoleculeViewer from './components/MoleculeViewer';

const compounds = [
  {
    id: 'methane',
    cid: 297,
    name: '甲烷',
    englishName: 'Methane',
    formula: <span>CH<sub>4</sub></span>,
    description: '最簡單的有機化合物，常溫下為無色無味的氣體，是天然氣及沼氣的主要成分。',
    properties: { mw: '16.04 g/mol', bp: '-161.5 °C' },
    icon: <Wind className="w-5 h-5 text-sky-500" />,
  },
  {
    id: 'ethane',
    cid: 6324,
    name: '乙烷',
    englishName: 'Ethane',
    formula: <span>C<sub>2</sub>H<sub>6</sub></span>,
    description: '常溫下為無色無味的氣體，主要存在於天然氣和石油氣中，是石化工業的重要原料。',
    properties: { mw: '30.07 g/mol', bp: '-89.0 °C' },
    icon: <Droplets className="w-5 h-5 text-blue-500" />,
  },
  {
    id: 'methanol',
    cid: 887,
    name: '甲醇',
    englishName: 'Methanol',
    formula: <span>CH<sub>3</sub>OH</span>,
    description: '俗稱木精，無色有毒液體，誤食會導致失明甚至死亡。常用作工業溶劑與燃料。',
    properties: { mw: '32.04 g/mol', bp: '64.7 °C' },
    icon: <FlaskConical className="w-5 h-5 text-emerald-500" />,
  },
  {
    id: 'ethanol',
    cid: 702,
    name: '乙醇',
    englishName: 'Ethanol',
    formula: <span>C<sub>2</sub>H<sub>5</sub>OH</span>,
    description: '俗稱酒精，無色易燃液體。廣泛用於醫療消毒、酒類飲料與生質燃料。',
    properties: { mw: '46.07 g/mol', bp: '78.4 °C' },
    icon: <FlaskConical className="w-5 h-5 text-green-500" />,
  },
  {
    id: 'formic_acid',
    cid: 284,
    name: '甲酸',
    englishName: 'Formic Acid',
    formula: <span>HCOOH</span>,
    description: '俗稱蟻酸，具有強烈刺激性氣味與腐蝕性。最初是從螞蟻體內蒸餾得到的。',
    properties: { mw: '46.03 g/mol', bp: '100.8 °C' },
    icon: <TestTube className="w-5 h-5 text-orange-500" />,
  },
  {
    id: 'acetic_acid',
    cid: 176,
    name: '乙酸',
    englishName: 'Acetic Acid',
    formula: <span>CH<sub>3</sub>COOH</span>,
    description: '俗稱醋酸，有強烈刺鼻酸味。食用醋中含有約 3-5% 的乙酸。',
    properties: { mw: '60.05 g/mol', bp: '118.1 °C' },
    icon: <TestTube className="w-5 h-5 text-yellow-500" />,
  },
  {
    id: 'methyl_formate',
    cid: 7865,
    name: '甲酸甲酯',
    englishName: 'Methyl Formate',
    formula: <span>HCOOCH<sub>3</sub></span>,
    description: '具有果香味的無色液體，常用作溶劑、發泡劑與農業殺蟲劑。',
    properties: { mw: '60.05 g/mol', bp: '31.8 °C' },
    icon: <Beaker className="w-5 h-5 text-indigo-500" />,
  },
  {
    id: 'ethyl_acetate',
    cid: 8857,
    name: '乙酸乙酯',
    englishName: 'Ethyl Acetate',
    formula: <span>CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub></span>,
    description: '具有類似梨子果香味的無色液體，常用作溶劑，如去光水與白板筆墨水的主要成分。',
    properties: { mw: '88.11 g/mol', bp: '77.1 °C' },
    icon: <Beaker className="w-5 h-5 text-purple-500" />,
  },
];

type DisplayMode = 'formula' | 'structure' | 'intro';

export default function App() {
  const [selectedIds, setSelectedIds] = useState<string[]>(['methane']);
  const [displayModes, setDisplayModes] = useState<DisplayMode[]>(['formula', 'structure', 'intro']);

  const toggleCompound = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleMode = (mode: DisplayMode) => {
    setDisplayModes((prev) =>
      prev.includes(mode) ? prev.filter((m) => m !== mode) : [...prev, mode]
    );
  };

  const clearSelection = () => setSelectedIds([]);

  const selectedCompoundsData = compounds.filter((c) => selectedIds.includes(c.id));

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col font-sans text-slate-800 overflow-hidden selection:bg-blue-200">
      {/* Top Navigation / Options Bar */}
      <header className="bg-white border-b border-slate-200 z-30 shadow-sm flex-shrink-0">
        <div className="max-w-[1600px] mx-auto px-4 h-16 flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-inner">
              <span className="text-xl">🧪</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 hidden sm:block tracking-tight">有機化合物學習平台</h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-6">
            <span className="text-sm font-semibold text-slate-500 hidden md:block">顯示內容：</span>
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200/60">
              {[
                { id: 'formula', label: '化學式', icon: <Zap className="w-4 h-4" /> },
                { id: 'structure', label: '3D結構', icon: <Box className="w-4 h-4" /> },
                { id: 'intro', label: '簡介', icon: <Info className="w-4 h-4" /> },
              ].map((mode) => (
                <button
                  key={mode.id}
                  onClick={() => toggleMode(mode.id as DisplayMode)}
                  className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    displayModes.includes(mode.id as DisplayMode)
                      ? 'bg-white text-blue-700 shadow-sm border border-slate-200/50'
                      : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50 border border-transparent'
                  }`}
                >
                  {mode.icon}
                  <span className="hidden xs:inline">{mode.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        {/* Left Sidebar: Compound Selection (Desktop) */}
        <aside className="w-72 bg-white border-r border-slate-200 overflow-y-auto hidden lg:block shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-20">
          <div className="p-5">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">選擇化合物</h2>
              {selectedIds.length > 0 && (
                <button 
                  onClick={clearSelection}
                  className="text-xs font-medium text-slate-400 hover:text-red-500 transition-colors flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> 清除
                </button>
              )}
            </div>
            <div className="space-y-1.5">
              {compounds.map((compound) => {
                const isSelected = selectedIds.includes(compound.id);
                return (
                  <button
                    key={compound.id}
                    onClick={() => toggleCompound(compound.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                      isSelected
                        ? 'bg-blue-50 border border-blue-200/50 shadow-sm'
                        : 'bg-transparent border border-transparent hover:bg-slate-50 hover:border-slate-200/50'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all duration-200 ${
                      isSelected ? 'bg-white shadow-sm scale-110' : 'bg-slate-100 group-hover:bg-white group-hover:shadow-sm'
                    }`}>
                      {compound.icon}
                    </div>
                    <div className="flex flex-col items-start">
                      <span className={`text-base font-semibold ${isSelected ? 'text-blue-700' : 'text-slate-700'}`}>
                        {compound.name}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">{compound.englishName}</span>
                    </div>
                    {isSelected && (
                      <motion.div layoutId="active-indicator" className="ml-auto w-2 h-2 rounded-full bg-blue-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Mobile Compound Selector (Horizontal Scroll) */}
        <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 overflow-x-auto flex gap-2 shrink-0 no-scrollbar shadow-sm z-20">
          {compounds.map((compound) => {
            const isSelected = selectedIds.includes(compound.id);
            return (
              <button
                key={compound.id}
                onClick={() => toggleCompound(compound.id)}
                className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 flex-shrink-0 border ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-600/20'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {compound.name}
              </button>
            );
          })}
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-slate-50/50 relative">
          <div className="max-w-7xl mx-auto pb-12">
            <AnimatePresence mode="popLayout">
              {selectedIds.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400"
                >
                  <div className="w-24 h-24 bg-white rounded-3xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
                    <FlaskConical className="w-12 h-12 text-slate-300" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-600 mb-2">準備好開始探索了嗎？</h2>
                  <p className="text-lg text-slate-500">請從選單中挑選一個或多個化合物</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 lg:gap-8">
                  {selectedCompoundsData.map((compound) => (
                    <motion.div
                      key={compound.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3 }}
                      className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col h-fit"
                    >
                      {/* Card Header */}
                      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-gradient-to-b from-slate-50/80 to-white">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-2xl border border-slate-100">
                            {compound.icon}
                          </div>
                          <div>
                            <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{compound.name}</h3>
                            <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{compound.englishName}</p>
                          </div>
                        </div>
                        <button 
                          onClick={() => toggleCompound(compound.id)}
                          className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors rounded-full"
                          title="移除此化合物"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      {/* Card Body */}
                      <div className="p-6 space-y-6 flex flex-col">
                        {/* Formula Section */}
                        {displayModes.includes('formula') && (
                          <div className="flex flex-col items-center justify-center py-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                              <Zap className="w-3.5 h-3.5" /> 化學式
                            </span>
                            <div className="text-5xl font-bold font-mono text-slate-800 tracking-widest">
                              {compound.formula}
                            </div>
                          </div>
                        )}

                        {/* 3D Structure Section */}
                        {displayModes.includes('structure') && (
                          <div className="relative w-full aspect-square sm:aspect-video xl:aspect-square bg-slate-900 rounded-3xl overflow-hidden shadow-inner group ring-1 ring-slate-900/5">
                            <div className="absolute top-4 left-4 z-10 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full text-[11px] font-bold text-white/90 uppercase tracking-widest pointer-events-none border border-white/10 flex items-center gap-2">
                              <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                              </span>
                              3D 結構模型
                            </div>
                            <div className="w-full h-full cursor-grab active:cursor-grabbing">
                              <MoleculeViewer cid={compound.cid} />
                            </div>
                            <div className="absolute bottom-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                              <div className="bg-black/40 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-medium text-white/80 border border-white/10">
                                🖱️ 旋轉 / 縮放
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Intro Section */}
                        {displayModes.includes('intro') && (
                          <div className="space-y-4">
                            <div className="flex items-center gap-2">
                              <Info className="w-4 h-4 text-slate-400" />
                              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">簡介與性質</span>
                            </div>
                            <p className="text-slate-700 leading-relaxed text-[1.05rem] bg-blue-50/40 p-5 rounded-2xl border border-blue-100/50">
                              {compound.description}
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1">
                                <span className="text-xs font-semibold text-slate-500">分子量</span>
                                <span className="text-lg font-bold text-slate-800 font-mono">{compound.properties.mw}</span>
                              </div>
                              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-1">
                                <span className="text-xs font-semibold text-slate-500">沸點</span>
                                <span className="text-lg font-bold text-slate-800 font-mono">{compound.properties.bp}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

