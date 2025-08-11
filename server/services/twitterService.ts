import axios from 'axios';

export interface Tweet {
  id: string;
  text: string;
  created_at: string;
  author_id: string;
  public_metrics: {
    retweet_count: number;
    like_count: number;
    reply_count: number;
  };
}

export class TwitterService {
  private bearerToken: string;
  private baseUrl = 'https://api.twitter.com/2';
  private trumpUserId = '25073877'; // Donald Trump's Twitter user ID

  constructor() {
    this.bearerToken = process.env.TWITTER_BEARER_TOKEN || process.env.X_BEARER_TOKEN || '';
    if (!this.bearerToken) {
      console.warn('TWITTER_BEARER_TOKEN not found, Twitter monitoring will be disabled');
    }
  }

  async getTrumpTweets(): Promise<Tweet[]> {
    if (!this.bearerToken) {
      return [];
    }

    try {
      const response = await axios.get(`${this.baseUrl}/users/${this.trumpUserId}/tweets`, {
        headers: {
          'Authorization': `Bearer ${this.bearerToken}`,
        },
        params: {
          'tweet.fields': 'created_at,public_metrics,context_annotations',
          'max_results': 10,
          'exclude': 'retweets,replies',
        },
      });

      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching Trump tweets:', error);
      return [];
    }
  }

  isMarketRelevant(text: string): boolean {
    const marketKeywords = [
      'crypto', 'bitcoin', 'ethereum', 'currency', 'dollar', 'trade', 'tariff', 
      'china', 'economy', 'economic', 'fed', 'federal reserve', 'inflation',
      'market', 'stock', 'wall street', 'nasdaq', 'manufacturing', 'jobs',
      'unemployment', 'gdp', 'recession', 'boom', 'growth'
    ];

    const content = text.toLowerCase();
    return marketKeywords.some(keyword => content.includes(keyword));
  }

  getRelevantAssets(text: string): string[] {
    const content = text.toLowerCase();
    const assets: string[] = [];

    if (content.includes('crypto') || content.includes('bitcoin') || content.includes('btc')) {
      assets.push('BTC');
    }
    if (content.includes('ethereum') || content.includes('eth')) {
      assets.push('ETH');
    }
    if (content.includes('dollar') || content.includes('usd') || content.includes('currency') || 
        content.includes('trade') || content.includes('tariff') || content.includes('china') ||
        content.includes('fed') || content.includes('economy')) {
      assets.push('USD');
    }

    return assets.length > 0 ? assets : ['USD']; // Default to USD for Trump tweets
  }

  createTweetAlert(tweet: Tweet) {
    return {
      id: `twitter_${tweet.id}`,
      title: 'TRUMP TWEET',
      content: tweet.text,
      source: 'twitter' as const,
      sourceId: tweet.id,
      timestamp: new Date(tweet.created_at),
      assets: this.getRelevantAssets(tweet.text),
    };
  }
}
