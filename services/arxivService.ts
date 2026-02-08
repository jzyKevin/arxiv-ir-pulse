import { ArxivPaper } from '../types';

const ARXIV_API_URL = 'https://export.arxiv.org/api/query';

// 多个 CORS 代理备选方案，依次尝试
const CORS_PROXIES = [
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
  (url: string) => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
];

// ==========================================
// 💾 论文数据缓存管理
// ==========================================

const PAPERS_CACHE_KEY = 'arxiv_papers_cache';
const PAPERS_CACHE_DATE_KEY = 'arxiv_papers_cache_date';

interface PapersCache {
  papers: ArxivPaper[];
  category: string;
  maxResults: number;
  fetchDate: string; // YYYY-MM-DD 格式
  timestamp: number;
}

/**
 * 获取今天的日期字符串 (YYYY-MM-DD)
 */
function getTodayDateString(): string {
  const today = new Date();
  return today.toISOString().split('T')[0]; // 例如: "2026-02-08"
}

/**
 * 从缓存中获取论文数据
 */
function getCachedPapers(category: string, maxResults: number): ArxivPaper[] | null {
  try {
    const cachedJson = localStorage.getItem(PAPERS_CACHE_KEY);
    if (!cachedJson) {
      console.log('📭 缓存为空，需要从 ArXiv 获取数据');
      return null;
    }

    const cached: PapersCache = JSON.parse(cachedJson);
    const today = getTodayDateString();

    // 检查日期是否匹配
    if (cached.fetchDate !== today) {
      console.log(`📅 缓存已过期（缓存日期: ${cached.fetchDate}, 今天: ${today}）`);
      return null;
    }

    // 检查查询参数是否匹配
    if (cached.category !== category || cached.maxResults !== maxResults) {
      console.log(`⚠️ 查询参数不匹配，需要重新获取`);
      return null;
    }

    console.log(`💾 [缓存命中] 使用今天的缓存数据 (${cached.papers.length} 篇论文)`);
    return cached.papers;

  } catch (error) {
    console.error('读取论文缓存失败:', error);
    return null;
  }
}

/**
 * 保存论文数据到缓存
 */
function savePapersCache(papers: ArxivPaper[], category: string, maxResults: number): void {
  try {
    const cache: PapersCache = {
      papers,
      category,
      maxResults,
      fetchDate: getTodayDateString(),
      timestamp: Date.now()
    };

    localStorage.setItem(PAPERS_CACHE_KEY, JSON.stringify(cache));
    console.log(`💾 [已缓存] 保存 ${papers.length} 篇论文到本地 (有效期至明天)`);

  } catch (error) {
    console.error('保存论文缓存失败:', error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.warn('⚠️ 存储空间已满，无法缓存论文数据');
    }
  }
}

/**
 * 清除论文缓存
 */
export function clearPapersCache(): void {
  try {
    localStorage.removeItem(PAPERS_CACHE_KEY);
    localStorage.removeItem(PAPERS_CACHE_DATE_KEY);
    console.log('🗑️ 已清除论文缓存');
  } catch (error) {
    console.error('清除论文缓存失败:', error);
  }
}

/**
 * 获取论文缓存信息
 */
export function getPapersCacheInfo(): { cached: boolean; date?: string; count?: number } {
  try {
    const cachedJson = localStorage.getItem(PAPERS_CACHE_KEY);
    if (!cachedJson) {
      return { cached: false };
    }

    const cache: PapersCache = JSON.parse(cachedJson);
    const today = getTodayDateString();
    const isValid = cache.fetchDate === today;

    return {
      cached: isValid,
      date: cache.fetchDate,
      count: cache.papers.length
    };
  } catch (error) {
    return { cached: false };
  }
}

export const fetchPapers = async (
  category: string = 'cs.IR',
  maxResults: number = 20,
  forceRefresh: boolean = false // 是否强制刷新，忽略缓存
): Promise<ArxivPaper[]> => {
  
  // 🔍 步骤1：如果不是强制刷新，先检查缓存
  if (!forceRefresh) {
    const cachedPapers = getCachedPapers(category, maxResults);
    if (cachedPapers) {
      return cachedPapers;
    }
  } else {
    console.log('🔄 强制刷新：跳过缓存，直接从 ArXiv 获取最新数据');
  }
  
  // 📡 步骤2：缓存未命中或强制刷新，从 ArXiv API 获取
  console.log(`📡 开始从 ArXiv 获取论文 (${category}, 最多 ${maxResults} 篇)...`);
  
  // Construct query parameters
  const query = `search_query=cat:${category}&sortBy=submittedDate&sortOrder=descending&max_results=${maxResults}`;
  const originalUrl = `${ARXIV_API_URL}?${query}`;
  
  let lastError: Error | null = null;
  
  // 依次尝试每个代理
  for (let i = 0; i < CORS_PROXIES.length; i++) {
    const proxyUrl = CORS_PROXIES[i](originalUrl);
    console.log(`[尝试 ${i + 1}/${CORS_PROXIES.length}] 通过代理获取论文: ${proxyUrl}`);
    
    try {
      const response = await fetch(proxyUrl, {
        signal: AbortSignal.timeout(15000) // 15秒超时
      });

      if (!response.ok) {
        throw new Error(`代理 ${i + 1} 失败: ${response.status} ${response.statusText}`);
      }

      const xmlText = await response.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
      
      const parserError = xmlDoc.getElementsByTagName('parsererror');
      if (parserError.length > 0) {
          throw new Error('XML 解析错误');
      }

      const entries = Array.from(xmlDoc.getElementsByTagName('entry'));
      
      console.log(`✅ 成功通过代理 ${i + 1} 获取到 ${entries.length} 篇论文`);

      const papers = entries.map((entry) => {
        const id = entry.getElementsByTagName('id')[0]?.textContent || '';
        
        const title = entry.getElementsByTagName('title')[0]?.textContent?.replace(/\n/g, ' ').trim() || 'Untitled';
        const summary = entry.getElementsByTagName('summary')[0]?.textContent?.trim() || '';
        const published = entry.getElementsByTagName('published')[0]?.textContent || '';
        const updated = entry.getElementsByTagName('updated')[0]?.textContent || '';
        
        const authorElements = Array.from(entry.getElementsByTagName('author'));
        const authors = authorElements.map(auth => auth.getElementsByTagName('name')[0]?.textContent || 'Unknown');

        const linkElements = Array.from(entry.getElementsByTagName('link'));
        // Find the alternate link (HTML page) or default to ID
        const link = linkElements.find(l => l.getAttribute('rel') === 'alternate')?.getAttribute('href') || id;
        // Find the PDF link
        const pdfLink = linkElements.find(l => l.getAttribute('title') === 'pdf')?.getAttribute('href');
        
        const categoryElements = Array.from(entry.getElementsByTagName('category'));
        const categories = categoryElements.map(c => c.getAttribute('term') || '').filter(Boolean);

        return {
          id,
          title,
          summary,
          authors,
          published,
          updated,
          link,
          pdfLink: pdfLink || undefined,
          category: categories
        };
      });
      
      // 💾 步骤3：保存到缓存
      savePapersCache(papers, category, maxResults);
      
      return papers;

    } catch (error) {
      console.error(`❌ 代理 ${i + 1} 失败:`, error);
      lastError = error as Error;
      // 如果不是最后一个代理，继续尝试下一个
      if (i < CORS_PROXIES.length - 1) {
        console.log(`尝试下一个代理...`);
        continue;
      }
    }
  }
  
  // 所有代理都失败了
  console.error("❌ 所有代理都失败了，最后错误:", lastError);
  throw new Error(`无法从 ArXiv 获取论文。已尝试 ${CORS_PROXIES.length} 个代理服务。`);
};

export const getMockPapers = (): ArxivPaper[] => {
    return [
        {
            id: "http://arxiv.org/abs/2310.00001",
            title: "Large Language Models for Information Retrieval: A Survey (Mock Data)",
            summary: "This is a mock paper summary displayed because the live ArXiv API could not be reached. In a real scenario, this would discuss the transformative impact of LLMs on traditional IR tasks, exploring retrieval-augmented generation, dense retrieval, and re-ranking pipelines.",
            authors: ["Alice Researcher", "Bob Scientist", "Charlie Engineer"],
            published: new Date().toISOString(),
            updated: new Date().toISOString(),
            link: "https://arxiv.org/abs/2310.00001",
            pdfLink: "https://arxiv.org/pdf/2310.00001",
            category: ["cs.IR", "cs.CL"]
        },
        {
            id: "http://arxiv.org/abs/2310.00002",
            title: "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Mock Data)",
            summary: "Another mock paper entry. This paper proposes a method to reduce hallucination by grounding generation in retrieved documents from a non-parametric memory.",
            authors: ["David Smith", "Eva Green"],
            published: new Date(Date.now() - 86400000).toISOString(),
            updated: new Date().toISOString(),
            link: "https://arxiv.org/abs/2310.00002",
            pdfLink: "https://arxiv.org/pdf/2310.00002",
            category: ["cs.IR", "cs.AI"]
        },
        {
            id: "http://arxiv.org/abs/2310.00003",
            title: "Neuromorphic Computing in Search Engines (Mock Data)",
            summary: "Investigating the efficiency of spiking neural networks for low-latency inverted index traversal. Results show a 30% energy reduction.",
            authors: ["Fiona White", "George Black"],
            published: new Date(Date.now() - 172800000).toISOString(),
            updated: new Date().toISOString(),
            link: "https://arxiv.org/abs/2310.00003",
            category: ["cs.IR", "cs.NE"]
        }
    ];
};