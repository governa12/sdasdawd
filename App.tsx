
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { INITIAL_STATS } from './constants';
import { Party, ElectionStats } from './types';
import { Clock, RefreshCw, AlertCircle, TrendingUp, Ban, Languages, ShieldAlert, Check, Moon, Sun, Monitor } from 'lucide-react';
import ParliamentArc from './components/ParliamentArc';
import VoteShareTable from './components/VoteShareTable';
import CoalitionBuilder from './components/CoalitionBuilder';
import SeatCalculator from './components/SeatCalculator';
import { fetchElectionData } from './utils/sheetFetcher';

const LOGO_URL = "https://media.discordapp.net/attachments/1303345176076615722/1473345252713566321/image.png?ex=6995df31&is=69948db1&hm=76f4e868eebdc416b9dc43510a101a7380ba7ae984f847e11bdc2443d41c0fb7&=&format=webp&quality=lossless&width=433&height=438";
const PARTNER_LOGO_URL = "https://media.discordapp.net/attachments/1303345176076615722/1473360814261014714/image_7.png?ex=6995edaf&is=69949c2f&hm=cf7b3ea8e9b3ff8553e8cfd601b8a9b6a09a6ba41f4edd4c8660fa8598bbf5e0&=&format=webp&quality=lossless&width=901&height=876";

type Theme = 'light' | 'dark' | 'system';

const App: React.FC = () => {
  const [lang, setLang] = useState<'th' | 'en'>('th');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme') as Theme;
    return saved || 'system';
  });
  const [stats, setStats] = useState<ElectionStats>(INITIAL_STATS);
  const [parties, setParties] = useState<Party[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hoveredParty, setHoveredParty] = useState<Party | null>(null);
  
  const lastDataHash = useRef<string>('');

  // Theme synchronization logic
  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = (t: Theme) => {
      let activeTheme = t;
      if (t === 'system') {
        activeTheme = mediaQuery.matches ? 'dark' : 'light';
      }
      
      if (activeTheme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    };

    applyTheme(theme);
    localStorage.setItem('theme', theme);

    const listener = () => {
      if (theme === 'system') applyTheme('system');
    };
    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  const loadData = useCallback(async (showRefreshIndicator = true) => {
    if (showRefreshIndicator) setIsRefreshing(true);
    try {
      const result = await fetchElectionData();
      if (result && result.parties.length > 0) {
        const currentHash = JSON.stringify(result);
        if (currentHash !== lastDataHash.current) {
          setParties(result.parties);
          setStats(prev => ({
            ...prev,
            totalVotes: result.totalNationalVotes,
            noVoteStats: result.noVote,
            lastUpdated: new Date().toLocaleTimeString('th-TH')
          }));
          lastDataHash.current = currentHash;
        } else if (showRefreshIndicator) {
          setStats(prev => ({
            ...prev,
            lastUpdated: new Date().toLocaleTimeString('th-TH')
          }));
        }
        setError(null);
      } else {
        setError(lang === 'th' ? "ไม่พบข้อมูลการเลือกตั้งในสเปรดชีต" : "Unable to find election data in the spreadsheet.");
      }
    } catch (err) {
      setError(lang === 'th' ? "ขาดการเชื่อมต่อ กำลังลองใหม่..." : "Connection lost. Retrying later...");
    } finally {
      setTimeout(() => {
        setLoading(false);
        const hasAccepted = sessionStorage.getItem('disclaimerAccepted');
        if (!hasAccepted) {
          setShowDisclaimer(true);
        }
      }, 1200);
      setIsRefreshing(false);
    }
  }, [lang]);

  useEffect(() => {
    loadData();
    const interval = setInterval(() => loadData(true), 30000); 
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadData(true);
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [loadData]);

  const acceptDisclaimer = () => {
    sessionStorage.setItem('disclaimerAccepted', 'true');
    setShowDisclaimer(false);
  };

  const t = {
    title: lang === 'th' ? 'เลือกตั้ง (T)' : 'ELECTION (T)',
    connecting: lang === 'th' ? 'กำลังเชื่อมต่อข้อมูล...' : 'Connecting to Data Feed...',
    live: lang === 'th' ? 'สด' : 'Live',
    syncing: lang === 'th' ? 'กำลังอัปเดต...' : 'Syncing...',
    checked: lang === 'th' ? 'ตรวจสอบเมื่อ' : 'Checked',
    feedStatus: lang === 'th' ? 'สถานะฟีด' : 'Feed Status',
    online: lang === 'th' ? 'ออนไลน์' : 'Online',
    projectedParliament: lang === 'th' ? 'สภาผู้แทนราษฎรจำลอง' : 'Projected Parliament',
    projectedDesc: lang === 'th' ? 'ประมาณการจำนวน 500 ที่นั่งตามสัดส่วนคะแนนปัจจุบัน' : 'Estimated 500 seat breakdown based on current proportional counts.',
    majority: lang === 'th' ? 'กึ่งหนึ่ง' : 'Majority',
    largestParty: lang === 'th' ? 'พรรคอันดับ 1' : 'Largest Party',
    totalVotes: lang === 'th' ? 'คะแนนรวม' : 'Total Votes',
    noVote: lang === 'th' ? 'ไม่ประสงค์ลงคะแนน / บัตรเสีย' : 'No Vote / Spoilt Ballots',
    noVoteDesc: lang === 'th' ? 'ไม่ถูกนำมาคำวณที่นั่ง' : 'Exempt from seat allocation logic',
    share: lang === 'th' ? 'สัดส่วน' : 'Share',
    coalitionWatch: lang === 'th' ? 'เฝ้าดูการจัดตั้งรัฐบาล' : 'Coalition Watch',
    howCalculate: lang === 'th' ? 'วิธีคำนวณของเรา' : 'How we calculate',
    notice: lang === 'th' ? 'ประกาศ' : 'Notice',
    noticeDesc: lang === 'th' ? 'การคาดการณ์ทั้งหมดอ้างอิงจากข้อมูลดิบและประมวลผลผ่านสูตรบัญชีรายชื่อปี 2026' : 'All projections are based on raw data and processed through the Proportional Representation formula for 2026.',
    disclaimerTitle: lang === 'th' ? 'ข้อตกลงและเงื่อนไขการใช้งาน' : 'Terms and Conditions',
    disclaimerBody: lang === 'th' 
      ? 'การจำลองนี้เป็นเพียงกิจกรรมภายในกลุ่มเครือ [T] เท่านั้น ไม่ได้มีส่วนเกี่ยวข้องกับหน่วยงาน องค์กร หรือบุคคลใดๆ ในชีวิตจริง ข้อมูลทั้งหมดที่แสดงเป็นข้อมูลสมมติเพื่อความบันเทิงและการเรียนรู้' 
      : 'This simulation is for internal activities within the [T] group only. It has no affiliation with any real-life agencies, organizations, or individuals. All data shown is simulated for entertainment and educational purposes.',
    disclaimerButton: lang === 'th' ? 'ฉันเข้าใจและยอมรับ' : 'I Understand and Accept'
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0c0c0e] flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center max-w-sm w-full">
          <div className="bg-white dark:bg-white/95 p-6 rounded-lg shadow-[0_0_60px_rgba(0,0,0,0.05)] dark:shadow-[0_0_60px_rgba(255,255,255,0.08)] mb-10 transition-transform hover:scale-105 duration-700 flex items-center gap-8">
            <img 
              src={LOGO_URL} 
              alt="BMC Logo" 
              className="w-24 h-24 md:w-32 md:h-32 object-contain"
            />
            <div className="h-16 w-px bg-zinc-200" />
            <img 
              src={PARTNER_LOGO_URL} 
              alt="Partner Logo" 
              className="w-24 h-24 md:w-32 md:h-32 object-contain"
            />
          </div>
          
          <div className="text-center space-y-3 w-full">
            <div className="text-xl font-black tracking-tight text-slate-900 dark:text-white uppercase italic">
              {t.title} 2026
            </div>
            
            <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.3em] animate-pulse">
              {t.connecting}
            </div>

            <div className="w-full h-1 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden mt-6">
              <div className="h-full bg-[#bb1919] w-1/3 rounded-full animate-loading-bar" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-10 bg-[#f8fafc] dark:bg-[#0c0c0e] text-slate-900 dark:text-[#f5f5f5] transition-colors duration-300">
      {showDisclaimer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/80 dark:bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="max-w-md w-full bg-white dark:bg-zinc-900 border-t-4 border-[#bb1919] p-8 shadow-2xl animate-in zoom-in-95 duration-500">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                <ShieldAlert className="w-8 h-8 text-[#bb1919]" />
              </div>
              <h2 className="text-xl font-black uppercase tracking-tight mb-4 dark:text-white">{t.disclaimerTitle}</h2>
              <div className="space-y-4 mb-8">
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed font-medium">
                  {t.disclaimerBody}
                </p>
                <div className="p-3 bg-slate-50 dark:bg-zinc-950 border-l-2 border-slate-300 dark:border-zinc-700 text-[10px] text-zinc-500 font-bold uppercase italic tracking-widest">
                  [T] SIMULATION - NOT A REAL WORLD ENTITY
                </div>
              </div>
              <button 
                onClick={acceptDisclaimer}
                className="w-full py-4 bg-[#bb1919] hover:bg-[#a01515] text-white font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 transition-all active:scale-95"
              >
                <Check className="w-4 h-4" />
                {t.disclaimerButton}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#bb1919] text-white py-4 px-4 shadow-xl border-b-4 border-black/20 relative z-50">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white p-1 rounded-sm shadow-lg overflow-hidden h-10 px-2">
              <img src={LOGO_URL} alt="Logo" className="h-full w-auto object-contain" />
              <div className="h-4 w-px bg-zinc-300 mx-1" />
              <img src={PARTNER_LOGO_URL} alt="Partner Logo" className="h-full w-auto object-contain" />
            </div>
            <div className="text-xl font-bold tracking-tight uppercase leading-none">
              <span className="opacity-80">{t.title}</span> <span className="text-white font-black italic">2026</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-black/10 rounded p-0.5 border border-white/10">
              <button 
                onClick={() => setTheme('light')}
                className={`p-2 rounded transition-colors ${theme === 'light' ? 'bg-white text-[#bb1919]' : 'hover:bg-white/10'}`}
                title="Light Mode"
              >
                <Sun className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setTheme('dark')}
                className={`p-2 rounded transition-colors ${theme === 'dark' ? 'bg-white text-[#bb1919]' : 'hover:bg-white/10'}`}
                title="Dark Mode"
              >
                <Moon className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setTheme('system')}
                className={`p-2 rounded transition-colors ${theme === 'system' ? 'bg-white text-[#bb1919]' : 'hover:bg-white/10'}`}
                title="System Sync"
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>
            <button 
              onClick={() => setLang(lang === 'th' ? 'en' : 'th')}
              className="flex items-center gap-2 bg-black/20 hover:bg-black/40 px-3 py-2 rounded text-xs font-bold transition-colors border border-white/10 h-[38px]"
            >
              <Languages className="w-3.5 h-3.5" />
              {lang === 'th' ? 'ENGLISH' : 'ภาษาไทย'}
            </button>
            <div className="flex items-center gap-4 ml-2">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isRefreshing ? 'bg-amber-400' : 'bg-white'} animate-pulse`} />
                <span className="hidden sm:inline text-sm font-bold uppercase tracking-wider">
                  {isRefreshing ? t.syncing : t.live}
                </span>
              </div>
              <button 
                onClick={() => loadData(true)}
                className="bg-black/20 hover:bg-black/40 p-2 rounded transition-colors"
                title="Refresh Data"
              >
                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-white/10 py-3 overflow-hidden transition-colors">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock className="w-3 h-3" />
              <span>{t.checked}: {stats.lastUpdated}</span>
            </div>
            <div className="hidden sm:block text-slate-400 dark:text-zinc-600">{lang === 'th' ? 'เปิดใช้งานการคำนวณสัดส่วน' : 'Proportional Projection Active'}</div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-emerald-600 dark:text-emerald-500">{lang === 'th' ? 'เชื่อมต่อฟีดข้อมูลแล้ว' : 'Live Data Feed Active'}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="bg-red-600 text-white px-4 py-2 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-3 h-3" />
            {error}
          </div>
        </div>
      )}

      <main className={`max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 transition-all duration-1000 ${showDisclaimer ? 'opacity-20 pointer-events-none scale-95 blur-sm' : 'opacity-100 scale-100'}`}>
        <div className="lg:col-span-8 space-y-8">
          <section className="bg-white dark:bg-zinc-900/40 p-8 rounded-sm border-t-4 border-slate-800 dark:border-white relative overflow-hidden bbc-shadow transition-colors">
            <div className="mb-10 text-center sm:text-left">
              <h2 className="text-3xl font-black italic tracking-tighter mb-2 uppercase text-slate-900 dark:text-white">{t.projectedParliament}</h2>
              <p className="text-slate-500 dark:text-zinc-500 text-sm font-medium">{t.projectedDesc}</p>
            </div>
            
            <div className="flex flex-col items-center">
              <ParliamentArc 
                lang={lang}
                parties={parties} 
                totalSeats={stats.totalSeats} 
                hoveredParty={hoveredParty}
                onHoverParty={setHoveredParty}
              />
              
              <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 w-full text-center border-t border-slate-100 dark:border-white/5 pt-8">
                <div>
                  <div className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">{t.majority}</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">251</div>
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">{t.largestParty}</div>
                  <div className="text-2xl font-black" style={{ color: parties[0]?.color }}>{parties[0]?.seats || 0}</div>
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">{t.totalVotes}</div>
                  <div className="text-2xl font-black text-slate-900 dark:text-white">{(stats.totalVotes / 1000000).toFixed(2)}M</div>
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest mb-1">{t.feedStatus}</div>
                  <div className="text-2xl font-black text-emerald-600 dark:text-emerald-500">{t.online}</div>
                </div>
              </div>
            </div>
          </section>

          <section>
            <VoteShareTable 
              lang={lang}
              parties={parties} 
              onHoverParty={setHoveredParty} 
              hoveredPartyId={hoveredParty?.id || null} 
            />
          </section>

          {stats.noVoteStats && (
            <div className="bg-white dark:bg-zinc-900 p-6 flex items-center justify-between border-l-4 border-slate-300 dark:border-zinc-700 bbc-shadow transition-colors">
              <div className="flex items-center gap-4">
                <Ban className="w-6 h-6 text-slate-400 dark:text-zinc-600" />
                <div>
                  <div className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">{t.noVote}</div>
                  <div className="text-slate-500 dark:text-zinc-500 text-xs">{t.noVoteDesc}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold dark:text-white">{stats.noVoteStats.votes.toLocaleString()}</div>
                <div className="text-xs font-bold text-slate-400 dark:text-zinc-500">{stats.noVoteStats.percentage}% {t.share}</div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-8">
          <div className="bg-white dark:bg-zinc-900 border-t-4 border-indigo-600 p-6 bbc-shadow transition-colors">
            <h3 className="text-lg font-black uppercase tracking-tighter mb-4 flex items-center justify-between text-slate-900 dark:text-white">
              {t.coalitionWatch}
              <TrendingUp className="w-4 h-4 text-slate-400 dark:text-zinc-600" />
            </h3>
            <CoalitionBuilder lang={lang} parties={parties} majorityThreshold={stats.majorityThreshold} />
          </div>

          <div className="bg-white dark:bg-zinc-900 border-t-4 border-amber-600 p-6 bbc-shadow transition-colors">
             <h3 className="text-lg font-black uppercase tracking-tighter mb-4 text-slate-900 dark:text-white">{t.howCalculate}</h3>
             <SeatCalculator lang={lang} />
          </div>

          <div className="bg-white dark:bg-zinc-900 p-6 border-l-4 border-slate-300 dark:border-zinc-600 bbc-shadow transition-colors">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 dark:text-zinc-400 mb-2">{t.notice}</h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-500 leading-relaxed italic">{t.noticeDesc}</p>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 mt-12 pb-12 border-t border-slate-200 dark:border-white/5 pt-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex items-center gap-6 mb-2 opacity-30 dark:opacity-60 hover:opacity-100 transition-opacity">
            <img src={LOGO_URL} alt="BMC" className="h-10 w-auto grayscale invert dark:invert-0 brightness-0 dark:brightness-200" />
            <div className="h-6 w-px bg-slate-300 dark:bg-zinc-800" />
            <img src={PARTNER_LOGO_URL} alt="Partner" className="h-10 w-auto grayscale invert dark:invert-0 brightness-0 dark:brightness-200" />
          </div>
          <p className="text-[10px] text-slate-400 dark:text-zinc-400 font-black uppercase tracking-[0.2em] leading-relaxed">
            ในพาร์ตเนอร์ร่วมกับสำนักข่าวประชาไทย และรับข้อมูลจาก กกต. จำลอง RBLX [T]
          </p>
          <div className="w-8 h-px bg-slate-200 dark:bg-zinc-800" />
          <p className="text-[9px] text-slate-400 dark:text-zinc-600 font-bold uppercase tracking-[0.15em] leading-relaxed max-w-2xl">
            In partnership with Prachatai News and data sourced from the Election Commission. RBLX [T] Simulation
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
