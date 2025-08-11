import axios from 'axios';

export interface GoldPrice {
  id: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: Date;
  currency: string;
}

export class GoldService {
  private apiKey: string;

  constructor() {
    // Using a free gold price API (no key required)
    this.apiKey = '';
  }

  isConfigured(): boolean {
    return true; // Free API, always available
  }

  async getCurrentGoldPrice(): Promise<GoldPrice | null> {
    try {
      // Using MetalPriceAPI.io free tier (no key required for basic usage)
      const response = await axios.get('https://api.metals.live/v1/spot/gold', {
        timeout: 10000,
        headers: {
          'User-Agent': 'mu-a2-financial-intelligence/1.0'
        }
      });

      if (response.data && response.data.price) {
        const price = parseFloat(response.data.price);
        const change = parseFloat(response.data.change || '0');
        const changePercent = parseFloat(response.data.change_percent || '0');

        return {
          id: `gold_${Date.now()}`,
          price: price,
          change: change,
          changePercent: changePercent,
          timestamp: new Date(),
          currency: 'USD'
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching gold price:', error);
      return null;
    }
  }

  async getGoldPriceHistory(hours: number = 24): Promise<GoldPrice[]> {
    try {
      // For now, return current price as historical data
      // In production, you'd fetch actual historical data
      const currentPrice = await this.getCurrentGoldPrice();
      if (!currentPrice) return [];

      // Simulate some historical data points
      const history: GoldPrice[] = [];
      const now = new Date();
      
      for (let i = hours; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
        const priceVariation = (Math.random() - 0.5) * 20; // Random variation of ±$10
        
        history.push({
          id: `gold_${timestamp.getTime()}`,
          price: currentPrice.price + priceVariation,
          change: priceVariation,
          changePercent: (priceVariation / currentPrice.price) * 100,
          timestamp: timestamp,
          currency: 'USD'
        });
      }

      return history;
    } catch (error) {
      console.error('Error fetching gold price history:', error);
      return [];
    }
  }

  isSignificantPriceMove(currentPrice: number, previousPrice: number): boolean {
    if (!previousPrice) return false;
    
    const changePercent = Math.abs((currentPrice - previousPrice) / previousPrice * 100);
    return changePercent >= 1.0; // 1% or more change is significant
  }

  analyzePriceMovement(change: number): 'bullish' | 'bearish' | 'neutral' {
    if (change > 10) return 'bullish';
    if (change < -10) return 'bearish';
    return 'neutral';
  }

  calculateImpact(changePercent: number): 'high' | 'medium' | 'low' {
    const absChange = Math.abs(changePercent);
    if (absChange >= 2.0) return 'high';
    if (absChange >= 1.0) return 'medium';
    return 'low';
  }
}