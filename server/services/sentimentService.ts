export type Sentiment = 'bullish' | 'bearish' | 'neutral';
export type Impact = 'high' | 'medium' | 'low';

export class SentimentService {
  analyzeSentiment(title: string, content: string): Sentiment {
    const text = `${title} ${content}`.toLowerCase();
    
    const bullishKeywords = [
      'growth', 'increase', 'rise', 'up', 'positive', 'bullish', 'bull',
      'gains', 'surge', 'rally', 'boost', 'strong', 'approve', 'approval',
      'clarity', 'regulation approved', 'framework', 'institutional adoption',
      'breakthrough', 'success', 'optimistic', 'confidence'
    ];

    const bearishKeywords = [
      'decline', 'fall', 'down', 'drop', 'negative', 'bearish', 'bear',
      'crash', 'plunge', 'concerns', 'worry', 'fear', 'ban', 'restriction',
      'hike', 'rate hike', 'tighten', 'recession', 'inflation', 'crisis',
      'fail', 'reject', 'uncertainty', 'volatile', 'tariff', 'war'
    ];

    let bullishScore = 0;
    let bearishScore = 0;

    bullishKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        bullishScore++;
      }
    });

    bearishKeywords.forEach(keyword => {
      if (text.includes(keyword)) {
        bearishScore++;
      }
    });

    if (bullishScore > bearishScore) {
      return 'bullish';
    } else if (bearishScore > bullishScore) {
      return 'bearish';
    } else {
      return 'neutral';
    }
  }

  calculateImpact(title: string, content: string, source: string): Impact {
    const text = `${title} ${content}`.toLowerCase();
    
    const highImpactKeywords = [
      'fomc', 'federal reserve', 'fed meeting', 'interest rate decision',
      'cpi', 'inflation data', 'gdp', 'unemployment rate',
      'crypto ban', 'bitcoin regulation', 'cryptocurrency regulation',
      'central bank', 'monetary policy', 'rate hike', 'rate cut'
    ];

    const mediumImpactKeywords = [
      'economic data', 'trade', 'tariff', 'manufacturing',
      'earnings', 'quarterly', 'market', 'policy',
      'regulation', 'sec', 'cftc', 'institutional'
    ];

    // Twitter/Trump tweets generally have medium to high impact
    if (source === 'twitter') {
      return this.isHighImpactTweet(text) ? 'high' : 'medium';
    }

    // Check for high impact keywords
    for (const keyword of highImpactKeywords) {
      if (text.includes(keyword)) {
        return 'high';
      }
    }

    // Check for medium impact keywords
    for (const keyword of mediumImpactKeywords) {
      if (text.includes(keyword)) {
        return 'medium';
      }
    }

    return 'low';
  }

  private isHighImpactTweet(text: string): boolean {
    const highImpactTweetKeywords = [
      'china', 'trade war', 'tariff', 'fed', 'federal reserve',
      'economy', 'economic policy', 'crypto', 'bitcoin',
      'recession', 'inflation', 'manufacturing'
    ];

    return highImpactTweetKeywords.some(keyword => text.includes(keyword));
  }

  getImpactScore(sentiment: Sentiment, impact: Impact): number {
    const sentimentScore = sentiment === 'bullish' ? 1 : sentiment === 'bearish' ? -1 : 0;
    const impactMultiplier = impact === 'high' ? 3 : impact === 'medium' ? 2 : 1;
    
    return sentimentScore * impactMultiplier;
  }
}
