import React, { useState, useEffect, useMemo } from 'react';
import { fetchPapers, getMockPapers } from './services/arxivService';
import { analyzePaper } from './services/geminiService';
import { ArxivPaper, PaperAnalysis, ViewState, UserSettings } from './types';
import { PaperCard } from './components/PaperCard';
import { NewsletterPreview } from './components/NewsletterPreview';
import { CacheManager } from './components/CacheManager';
import { LayoutDashboard, BookMarked, Send, Settings, RefreshCcw, Search, Sparkles, AlertTriangle, Clock, CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';

const ITEMS_PER_PAGE = 10;

export default function App() {
  const [papers, setPapers] = useState<ArxivPaper[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyses, setAnalyses] = useState<Record<string, PaperAnalysis>>({});
  const [analyzingIds, setAnalyzingIds] = useState<Set<string>>(new Set());
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  
  const [view, setView] = useState<ViewState>(ViewState.FEED);
  const [searchQuery, setSearchQuery] = useState("");
  const [userSettings, setUserSettings] = useState<UserSettings>({
    email: "user@example.com",
    keywords: ["Information Retrieval", "LLM", "RAG"]
  });

  // Initial Fetch
  useEffect(() => {
    loadPapers();
  }, []);

  // Reset to page 1 when filters or view changes
  useEffect(() => {
    setCurrentPage(1);
  }, [view, searchQuery]);

  const loadPapers = async (forceRefresh: boolean = false) => {
    setLoading(true);
    setError(null);
    try {
      // Increased limit to 100 to cover roughly a week of papers
      const data = await fetchPapers('cs.IR', 100, forceRefresh);
      setPapers(data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error(err);
      setError("Failed to fetch papers from ArXiv. This is likely due to CORS restrictions or network issues.");
    } finally {
      setLoading(false);
    }
  };

  const loadMockData = () => {
      setLoading(true);
      setError(null);
      setTimeout(() => {
          setPapers(getMockPapers());
          setLastUpdated(new Date());
          setLoading(false);
      }, 500);
  };

  const handleAnalyze = async (paper: ArxivPaper) => {
    if (analyzingIds.has(paper.id)) return;

    setAnalyzingIds(prev => new Set(prev).add(paper.id));
    
    try {
      const analysis = await analyzePaper(paper);
      setAnalyses(prev => ({ ...prev, [paper.id]: analysis }));
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingIds(prev => {
        const next = new Set(prev);
        next.delete(paper.id);
        return next;
      });
    }
  };

  const handleToggleSave = (paper: ArxivPaper) => {
    setSavedIds(prev => {
      const next = new Set(prev);
      if (next.has(paper.id)) {
        next.delete(paper.id);
      } else {
        next.add(paper.id);
      }
      return next;
    });
  };

  // Calculate Date Range of current papers
  const dateRange = useMemo(() => {
    if (papers.length === 0) return null;
    const dates = papers.map(p => new Date(p.published).getTime());
    const min = new Date(Math.min(...dates));
    const max = new Date(Math.max(...dates));
    return {
      start: min,
      end: max
    };
  }, [papers]);

  // Filter papers based on View and Search
  const filteredPapers = papers.filter(paper => {
    // Search Filter
    const matchesSearch = paper.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          paper.summary.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    // View Filter
    if (view === ViewState.SAVED) return savedIds.has(paper.id);
    return true; // Feed and Newsletter show all (or filtered subset)
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredPapers.length / ITEMS_PER_PAGE);
  const paginatedPapers = filteredPapers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Newsletter view usually shows selected/saved papers or just top new ones. 
  const newsletterPapers = savedIds.size > 0 
    ? papers.filter(p => savedIds.has(p.id))
    : papers.slice(0, 5);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col fixed h-full z-10 hidden md:flex">
        <div className="p-6">
           <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
             <Sparkles className="w-5 h-5 text-blue-400" />
             ArXiv Pulse
           </h1>
           <p className="text-xs text-slate-500 mt-1">CS.IR Edition</p>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          <button 
            onClick={() => setView(ViewState.FEED)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === ViewState.FEED ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Daily Feed
          </button>
          
          <button 
            onClick={() => setView(ViewState.SAVED)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === ViewState.SAVED ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
          >
            <BookMarked className="w-5 h-5" />
            Saved Papers
            {savedIds.size > 0 && <span className="ml-auto bg-slate-700 text-xs px-2 py-0.5 rounded-full">{savedIds.size}</span>}
          </button>

          <button 
            onClick={() => setView(ViewState.NEWSLETTER)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === ViewState.NEWSLETTER ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'hover:bg-slate-800'}`}
          >
            <Send className="w-5 h-5" />
            Push Newsletter
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
           <div className="flex items-center gap-3 px-4 py-2 text-sm text-slate-500">
             <Settings className="w-4 h-4" />
             <span>{userSettings.email}</span>
           </div>
        </div>
      </aside>

      {/* Mobile Header Placeholder (visible on small screens only) */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white p-4 z-20 flex justify-between items-center">
        <span className="font-bold flex items-center gap-2"><Sparkles className="w-4 h-4 text-blue-400"/> Pulse</span>
        <button onClick={() => loadPapers(true)} title="强制刷新"><RefreshCcw className="w-5 h-5"/></button>
      </div>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 pt-20 md:pt-8 max-w-7xl mx-auto w-full">
        
        {/* Top Bar */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
           <div>
             <h2 className="text-2xl font-bold text-slate-900">
               {view === ViewState.FEED && "Today's Research"}
               {view === ViewState.SAVED && "Your Saved Library"}
               {view === ViewState.NEWSLETTER && "Newsletter Composer"}
             </h2>
             
             {/* New Info Bar: Last Updated & Coverage */}
             <div className="flex flex-wrap items-center gap-4 mt-2">
                 {lastUpdated && (
                     <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-sm">
                        <Clock className="w-3.5 h-3.5 text-blue-500" />
                        Updated: {lastUpdated.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </div>
                 )}
                 {dateRange && !loading && (
                     <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-full shadow-sm">
                        <CalendarRange className="w-3.5 h-3.5 text-purple-500" />
                        Coverage: {dateRange.start.toLocaleDateString()} — {dateRange.end.toLocaleDateString()}
                     </div>
                 )}
             </div>
           </div>

           <div className="flex items-center gap-3 w-full md:w-auto mt-4 md:mt-0">
             {view !== ViewState.NEWSLETTER && (
               <div className="relative flex-1 md:flex-none">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                 <input 
                   type="text" 
                   placeholder="Filter papers..." 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   className="w-full md:w-80 pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                 />
               </div>
             )}
             
             {/* 缓存管理器 */}
             <CacheManager onRefreshPapers={() => loadPapers(true)} />
           </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
             <RefreshCcw className="w-8 h-8 animate-spin mb-4" />
             <p>Fetching latest updates from ArXiv...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 text-red-600 p-6 rounded-xl border border-red-200 flex flex-col items-center text-center">
             <AlertTriangle className="w-8 h-8 mb-2" />
             <p className="font-medium mb-2">{error}</p>
             <p className="text-sm mb-4 text-red-500 max-w-md">
                 We use a public proxy to access ArXiv from the browser, which may occasionally be slow or blocked.
             </p>
             <div className="flex gap-3">
                <button 
                   onClick={() => loadPapers(true)} 
                   className="px-4 py-2 bg-white border border-red-200 rounded-lg hover:bg-red-50 text-sm font-medium transition-colors"
                >
                   Retry Connection
                </button>
                 <button 
                    onClick={loadMockData} 
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm font-medium transition-colors"
                 >
                    Load Mock Data (Demo)
                 </button>
             </div>
          </div>
        ) : (
          <>
            {(view === ViewState.FEED || view === ViewState.SAVED) && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-[500px]">
                   {paginatedPapers.length === 0 ? (
                     <div className="col-span-full text-center py-12 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">
                        <p>No papers found.</p>
                        {view === ViewState.SAVED && <p className="text-sm mt-2">Star papers in the Daily Feed to see them here.</p>}
                     </div>
                   ) : (
                     paginatedPapers.map(paper => (
                       <PaperCard 
                         key={paper.id} 
                         paper={paper}
                         onAnalyze={handleAnalyze}
                         analysis={analyses[paper.id]}
                         isAnalyzing={analyzingIds.has(paper.id)}
                         onToggleSave={handleToggleSave}
                         isSaved={savedIds.has(paper.id)}
                       />
                     ))
                   )}
                </div>

                {/* Pagination Controls */}
                {filteredPapers.length > 0 && (
                   <div className="flex justify-center items-center gap-4 mt-8 pt-4 border-t border-slate-200">
                      <button
                        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all text-slate-600"
                      >
                         <ChevronLeft className="w-5 h-5" />
                      </button>
                      
                      <div className="text-sm font-medium text-slate-600">
                         Page <span className="text-slate-900">{currentPage}</span> of {totalPages}
                      </div>

                      <button
                        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg hover:bg-white hover:shadow-sm disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:shadow-none transition-all text-slate-600"
                      >
                         <ChevronRight className="w-5 h-5" />
                      </button>
                   </div>
                )}
              </>
            )}

            {view === ViewState.NEWSLETTER && (
               <NewsletterPreview 
                 papers={newsletterPapers} 
                 analyses={analyses} 
                 userSettings={userSettings}
               />
            )}
          </>
        )}
      </main>
    </div>
  );
}