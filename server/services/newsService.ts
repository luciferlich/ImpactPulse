import axios from 'axios';

export interface NewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedAt: string;
  source: {
    name: string;
  };
}

export class NewsService {
  private apiKey: string;
  private baseUrl = 'https://newsapi.org/v2';

  constructor() {
    this.apiKey = process.env.NEWS_API_KEY || process.env.NEWSAPI_KEY || '';
    if (!this.apiKey) {
      console.warn('NEWS_API_KEY not found - news monitoring will be disabled');
    }
  }

  async getFinancialNews(): Promise<NewsArticle[]> {
    if (!this.apiKey) {
      return [];
    }
    
    try {
      const response = await axios.get(`${this.baseUrl}/everything`, {
        params: {
          apiKey: this.apiKey,
          q: 'FOMC OR "Federal Reserve" OR "interest rates" OR "CPI" OR "inflation" OR "cryptocurrency regulation" OR "crypto regulation" OR "bitcoin" OR "ethereum" OR "forex" OR "USD" OR "tariffs" OR "trade war"',
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: 50,
          from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Last 24 hours
        },
      });

      return response.data.articles.map((article: any) => ({
        id: `news_${Buffer.from(article.url).toString('base64').slice(0, 20)}`,
        title: article.title,
        description: article.description || '',
        url: article.url,
        publishedAt: article.publishedAt,
        source: article.source,
      }));
    } catch (error) {
      console.error('Error fetching news:', error);
      throw error;
    }
  }

  async getHighImpactNews(): Promise<NewsArticle[]> {
    if (!this.apiKey) {
      return [];
    }
    
    try {
      const response = await axios.get(`${this.baseUrl}/everything`, {
        params: {
          apiKey: this.apiKey,
          q: '"FOMC decision" OR "interest rate hike" OR "CPI data" OR "inflation report" OR "crypto ban" OR "bitcoin regulation" OR "ethereum regulation" OR "Fed meeting" OR "central bank"',
          language: 'en',
          sortBy: 'publishedAt',
          pageSize: 20,
          from: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // Last 12 hours
        },
      });

      return response.data.articles.map((article: any) => ({
        id: `news_${Buffer.from(article.url).toString('base64').slice(0, 20)}`,
        title: article.title,
        description: article.description || '',
        url: article.url,
        publishedAt: article.publishedAt,
        source: article.source,
      }));
    } catch (error) {
      console.error('Error fetching high-impact news:', error);
      throw error;
    }
  }

  isHighImpact(title: string, description: string): boolean {
    const highImpactKeywords = [
      'FOMC', 'Federal Reserve', 'interest rate', 'rate hike', 'rate cut',
      'CPI', 'inflation', 'recession', 'GDP', 'unemployment',
      'crypto ban', 'cryptocurrency regulation', 'bitcoin regulation',
      'central bank', 'monetary policy', 'quantitative easing'
    ];

    const content = `${title} ${description}`.toLowerCase();
    return highImpactKeywords.some(keyword => content.includes(keyword.toLowerCase()));
  }

  getRelevantAssets(title: string, description: string): string[] {
    const content = `${title} ${description}`.toLowerCase();
    const assets: string[] = [];

    if (content.includes('usd') || content.includes('dollar') || content.includes('fed') || content.includes('fomc')) {
      assets.push('USD');
    }
    if (content.includes('bitcoin') || content.includes('btc') || content.includes('crypto')) {
      assets.push('BTC');
    }
    if (content.includes('ethereum') || content.includes('eth') || content.includes('crypto')) {
      assets.push('ETH');
    }

    return assets.length > 0 ? assets : ['USD']; // Default to USD
  }
}
