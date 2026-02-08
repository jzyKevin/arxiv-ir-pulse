import { ArxivPaper, PaperAnalysis } from '../types';

// ==========================================
// 💾 本地缓存管理 (LocalStorage Cache)
// ==========================================

const CACHE_KEY_PREFIX = 'paper_analysis_cache_';
const CACHE_STATS_KEY = 'paper_analysis_stats';

interface CacheStats {
  totalCached: number;
  cacheHits: number;
  apiCalls: number;
  lastUpdated: string;
}

/**
 * 从本地缓存中获取论文分析结果
 */
function getCachedAnalysis(paperId: string): PaperAnalysis | null {
  try {
    const cacheKey = CACHE_KEY_PREFIX + paperId;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      const analysis = JSON.parse(cached) as PaperAnalysis;
      console.log(`💾 [缓存命中] 从本地读取论文分析: ${paperId.substring(0, 30)}...`);
      updateCacheStats('hit');
      return analysis;
    }
  } catch (error) {
    console.error('读取缓存失败:', error);
  }
  return null;
}

/**
 * 将论文分析结果保存到本地缓存
 */
function saveCachedAnalysis(analysis: PaperAnalysis): void {
  try {
    const cacheKey = CACHE_KEY_PREFIX + analysis.paperId;
    localStorage.setItem(cacheKey, JSON.stringify(analysis));
    console.log(`💾 [已缓存] 保存论文分析到本地: ${analysis.paperId.substring(0, 30)}...`);
    updateCacheStats('save');
  } catch (error) {
    console.error('保存缓存失败:', error);
    // 如果存储空间满了，尝试清理旧缓存
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.warn('⚠️ 存储空间已满，建议清理旧缓存');
    }
  }
}

/**
 * 更新缓存统计信息
 */
function updateCacheStats(action: 'hit' | 'save' | 'api'): void {
  try {
    const statsJson = localStorage.getItem(CACHE_STATS_KEY);
    const stats: CacheStats = statsJson ? JSON.parse(statsJson) : {
      totalCached: 0,
      cacheHits: 0,
      apiCalls: 0,
      lastUpdated: new Date().toISOString()
    };

    if (action === 'hit') {
      stats.cacheHits += 1;
    } else if (action === 'save') {
      stats.totalCached += 1;
    } else if (action === 'api') {
      stats.apiCalls += 1;
    }
    
    stats.lastUpdated = new Date().toISOString();
    localStorage.setItem(CACHE_STATS_KEY, JSON.stringify(stats));
  } catch (error) {
    console.error('更新缓存统计失败:', error);
  }
}

/**
 * 获取缓存统计信息
 */
export function getCacheStats(): CacheStats {
  try {
    const statsJson = localStorage.getItem(CACHE_STATS_KEY);
    if (statsJson) {
      return JSON.parse(statsJson);
    }
  } catch (error) {
    console.error('读取缓存统计失败:', error);
  }
  return {
    totalCached: 0,
    cacheHits: 0,
    apiCalls: 0,
    lastUpdated: new Date().toISOString()
  };
}

/**
 * 清除所有缓存
 */
export function clearAllCache(): void {
  try {
    const keys = Object.keys(localStorage);
    let cleared = 0;
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        localStorage.removeItem(key);
        cleared++;
      }
    });
    
    localStorage.removeItem(CACHE_STATS_KEY);
    console.log(`🗑️ 已清除 ${cleared} 条缓存记录`);
  } catch (error) {
    console.error('清除缓存失败:', error);
  }
}

/**
 * 获取缓存大小（估算，单位：KB）
 */
export function getCacheSize(): number {
  try {
    let totalSize = 0;
    const keys = Object.keys(localStorage);
    
    keys.forEach(key => {
      if (key.startsWith(CACHE_KEY_PREFIX)) {
        const value = localStorage.getItem(key);
        if (value) {
          totalSize += value.length * 2; // UTF-16 编码，每字符约 2 字节
        }
      }
    });
    
    return Math.round(totalSize / 1024); // 转换为 KB
  } catch (error) {
    console.error('计算缓存大小失败:', error);
    return 0;
  }
}

// ==========================================
// 🔧 自定义模型配置区域 (Configuration)
// ==========================================
// 
// ⚠️⚠️⚠️ 重要安全提示 ⚠️⚠️⚠️
// 
// 1. 请将下面的 API_KEY 替换为您自己的密钥
// 2. 不要将包含真实 API Key 的代码提交到公共仓库
// 3. 建议使用环境变量或配置文件管理密钥
// 4. 详细配置说明请查看项目根目录的 CONFIG.md 文件
//
// ==========================================

// 1. 您的 API 端点 (例如 OpenAI, DeepSeek, 或者本地 Ollama)
// 例如: "https://api.openai.com/v1/chat/completions"
// 例如: "https://api.deepseek.com/v1/chat/completions"
// 例如: "http://localhost:11434/v1/chat/completions"
const API_ENDPOINT = "https://api2.aigcbest.top/v1/chat/completions"; 

// 2. 您的 API Key (⚠️ 请替换为您自己的 API Key)
// 如果是本地 Ollama 通常不需要，留空即可
const API_KEY = "sk-BSq01Is8nQmwFSsCA2M4uExHeG2LFpNiX3O9XRwjCDfIXrhh"; // ⚠️ 请替换！

// 3. 模型名称
const MODEL_NAME = "gpt-5-nano"; // 或者 "deepseek-chat", "llama3" 等

// ==========================================

/**
 * 通用 API 请求函数 (OpenAI 兼容格式)
 */
async function callCustomLLM(messages: any[], jsonMode: boolean = false) {
  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: messages,
        temperature: 0.3,
        // 如果您的模型支持 json_object 模式，可以开启，否则依赖 Prompt 约束
        response_format: jsonMode ? { type: "json_object" } : undefined 
      })
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`API Error ${response.status}: ${err}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;

  } catch (error) {
    console.error("LLM Call Failed:", error);
    throw error;
  }
}

/**
 * 辅助函数：清理 Markdown 代码块
 * 很多模型即使被要求返回 JSON，也会包裹在 ```json ... ``` 中
 */
function cleanJsonOutput(text: string): string {
  let cleaned = text.trim();
  // 去除 ```json 和 ``` 包裹
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned;
}

export const analyzePaper = async (paper: ArxivPaper): Promise<PaperAnalysis> => {
  
  // 🔍 步骤1：检查本地缓存
  const cachedAnalysis = getCachedAnalysis(paper.id);
  if (cachedAnalysis) {
    return cachedAnalysis;
  }
  
  // 📡 步骤2：缓存未命中，调用 AI API
  console.log(`🤖 [API 调用] 生成新的论文分析: ${paper.title.substring(0, 50)}...`);
  updateCacheStats('api');
  
  const systemPrompt = `You are an expert researcher in Information Retrieval (cs.IR). You must reply with valid JSON only.`;
  
  const userPrompt = `
    Analyze the following paper abstract.
    
    Title: ${paper.title}
    Authors: ${paper.authors.join(', ')}
    Abstract: ${paper.summary}

    Please provide a response in strict JSON format with the following structure:
    {
      "summary": "A concise 2-sentence summary in Simplified Chinese (简体中文)",
      "keyTakeaways": ["Key point 1 in Chinese", "Key point 2 in Chinese", "Key point 3 in Chinese"],
      "relevanceScore": 8
    }
    
    The relevanceScore should be a number from 1-10 based on significance to the IR community.
    Do not output any markdown formatting, just the raw JSON string.
  `;

  try {
    const content = await callCustomLLM([
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ], true);

    const jsonText = cleanJsonOutput(content);
    const parsed = JSON.parse(jsonText);

    const analysis: PaperAnalysis = {
      paperId: paper.id,
      summary: parsed.summary || "Summary generation failed.",
      keyTakeaways: parsed.keyTakeaways || [],
      relevanceScore: parsed.relevanceScore || 5
    };
    
    // 💾 步骤3：保存到本地缓存
    saveCachedAnalysis(analysis);
    
    return analysis;

  } catch (error) {
    console.error("Analysis failed:", error);
    return {
      paperId: paper.id,
      summary: "AI 分析服务暂时不可用，请检查 API 配置。",
      keyTakeaways: [],
      relevanceScore: 0
    };
  }
};

export const generateNewsletterIntro = async (papers: ArxivPaper[]): Promise<string> => {
    const titles = papers.slice(0, 5).map(p => p.title).join("\n");
    
    const userPrompt = `
      Write a short, engaging, and professional introductory paragraph in Simplified Chinese (简体中文) for a daily literature newsletter.
      The newsletter contains the following top papers in Computer Science Information Retrieval:
      ${titles}
      
      Keep it under 60 words. Welcoming tone. Just the paragraph text, no quotes.
    `;

    try {
        const text = await callCustomLLM([
           { role: "user", content: userPrompt }
        ]);
        return text || "这里是为您整理的今日信息检索领域最新文献摘要。";
    } catch (error) {
        return "这里是为您整理的今日最新文献（AI 服务未连接）。";
    }
}
