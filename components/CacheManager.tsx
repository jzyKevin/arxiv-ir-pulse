import React, { useState, useEffect } from 'react';
import { getCacheStats, getCacheSize, clearAllCache } from '../services/geminiService';
import { getPapersCacheInfo, clearPapersCache } from '../services/arxivService';
import { Database, Trash2, RefreshCcw, TrendingUp, FileText } from 'lucide-react';

interface CacheManagerProps {
  onRefreshPapers?: () => void;
}

export const CacheManager: React.FC<CacheManagerProps> = ({ onRefreshPapers }) => {
  const [stats, setStats] = useState({
    totalCached: 0,
    cacheHits: 0,
    apiCalls: 0,
    lastUpdated: new Date().toISOString()
  });
  const [cacheSize, setCacheSize] = useState(0);
  const [papersCacheInfo, setPapersCacheInfo] = useState({
    cached: false,
    date: undefined as string | undefined,
    count: undefined as number | undefined
  });
  const [showManager, setShowManager] = useState(false);

  const refreshStats = () => {
    setStats(getCacheStats());
    setCacheSize(getCacheSize());
    setPapersCacheInfo(getPapersCacheInfo());
  };

  useEffect(() => {
    refreshStats();
  }, []);

  const handleClearCache = () => {
    if (confirm('确定要清除所有缓存（包括 AI 分析和论文数据）吗？清除后需要重新获取。')) {
      clearAllCache(); // 清除 AI 分析缓存
      clearPapersCache(); // 清除论文数据缓存
      refreshStats();
      alert('✅ 所有缓存已清除');
    }
  };

  const handleRefreshPapers = () => {
    if (confirm('确定要从 ArXiv 获取最新论文数据吗？')) {
      clearPapersCache(); // 先清除旧缓存
      if (onRefreshPapers) {
        onRefreshPapers(); // 触发重新加载
      }
      setShowManager(false);
    }
  };

  const hitRate = stats.cacheHits + stats.apiCalls > 0 
    ? ((stats.cacheHits / (stats.cacheHits + stats.apiCalls)) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="relative">
      {/* 触发按钮 */}
      <button
        onClick={() => setShowManager(!showManager)}
        className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
        title="缓存管理"
      >
        <Database className="w-4 h-4" />
        <span className="hidden md:inline">缓存</span>
        {stats.totalCached > 0 && (
          <span className="bg-blue-100 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">
            {stats.totalCached}
          </span>
        )}
      </button>

      {/* 下拉面板 */}
      {showManager && (
        <>
          {/* 遮罩层 */}
          <div 
            className="fixed inset-0 z-20" 
            onClick={() => setShowManager(false)}
          />
          
          {/* 弹出面板 */}
          <div className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 z-30 overflow-hidden">
            {/* 标题 */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3">
              <h3 className="font-bold flex items-center gap-2">
                <Database className="w-5 h-5" />
                AI 分析缓存管理
              </h3>
              <p className="text-xs text-blue-100 mt-1">避免重复生成，节省 API 成本</p>
            </div>

            {/* 统计信息 */}
            <div className="p-4 space-y-3">
              {/* 缓存命中率 */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-3 border border-green-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-green-700">缓存命中率</span>
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <div className="text-2xl font-bold text-green-700">{hitRate}%</div>
                <div className="text-xs text-green-600 mt-1">
                  命中 {stats.cacheHits} 次 / API 调用 {stats.apiCalls} 次
                </div>
              </div>

              {/* 论文数据缓存状态 */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-3 border border-purple-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-purple-700 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    论文数据缓存
                  </span>
                  {papersCacheInfo.cached && (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">有效</span>
                  )}
                  {!papersCacheInfo.cached && (
                    <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">未缓存</span>
                  )}
                </div>
                {papersCacheInfo.cached ? (
                  <div className="text-xs text-purple-600 space-y-1">
                    <div>📅 缓存日期: {papersCacheInfo.date}</div>
                    <div>📄 论文数量: {papersCacheInfo.count} 篇</div>
                  </div>
                ) : (
                  <div className="text-xs text-purple-600">
                    暂无缓存，首次加载将从 ArXiv 获取
                  </div>
                )}
              </div>

              {/* 详细统计 */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <div className="text-xs text-slate-600 mb-1">AI 分析</div>
                  <div className="text-xl font-bold text-slate-900">{stats.totalCached}</div>
                  <div className="text-xs text-slate-500">已缓存</div>
                </div>
                
                <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                  <div className="text-xs text-slate-600 mb-1">占用空间</div>
                  <div className="text-xl font-bold text-slate-900">{cacheSize}</div>
                  <div className="text-xs text-slate-500">KB</div>
                </div>
              </div>

              {/* 最后更新时间 */}
              <div className="text-xs text-slate-500 text-center pt-2 border-t border-slate-200">
                最后更新: {new Date(stats.lastUpdated).toLocaleString('zh-CN')}
              </div>

              {/* 操作按钮 */}
              <div className="space-y-2 pt-2">
                <div className="flex gap-2">
                  <button
                    onClick={refreshStats}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                  >
                    <RefreshCcw className="w-4 h-4" />
                    刷新统计
                  </button>
                  
                  <button
                    onClick={handleClearCache}
                    disabled={stats.totalCached === 0 && !papersCacheInfo.cached}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    清除全部
                  </button>
                </div>

                {/* 强制刷新论文按钮 */}
                {papersCacheInfo.cached && onRefreshPapers && (
                  <button
                    onClick={handleRefreshPapers}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    <RefreshCcw className="w-4 h-4" />
                    从 ArXiv 更新论文
                  </button>
                )}
              </div>

              {/* 提示信息 */}
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-xs text-blue-700 leading-relaxed">
                  💡 <strong>提示：</strong>缓存保存在浏览器本地，切换浏览器或清除浏览器数据后会丢失。
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

