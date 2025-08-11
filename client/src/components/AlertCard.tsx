import { Alert } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { ExternalLink, Tag, TrendingUp, Twitter, Globe } from "lucide-react";

interface AlertCardProps {
  alert: Alert;
}

export function AlertCard({ alert }: AlertCardProps) {
  const getSentimentClass = (sentiment: string) => {
    switch (sentiment) {
      case 'bullish': return 'sentiment-bullish';
      case 'bearish': return 'sentiment-bearish';
      default: return 'sentiment-neutral';
    }
  };

  const getImpactClass = (impact: string) => {
    switch (impact) {
      case 'high': return 'impact-high';
      case 'medium': return 'impact-medium';
      default: return 'impact-low';
    }
  };

  const getCardClass = () => {
    if (alert.source === 'twitter') return 'alert-card alert-card-twitter';
    if (alert.impact === 'high') return 'alert-card alert-card-high';
    if (alert.impact === 'medium') return 'alert-card alert-card-medium';
    return 'alert-card';
  };

  const getSourceIcon = () => {
    return alert.source === 'twitter' ? (
      <Twitter className="w-4 h-4 text-blue-400" />
    ) : (
      <Globe className="w-4 h-4 text-green-400" />
    );
  };

  return (
    <div className={getCardClass()}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          {getSourceIcon()}
          <span className="text-sm font-semibold text-foreground">
            {alert.title}
          </span>
          <span className={`impact-badge ${getSentimentClass(alert.sentiment)}`}>
            {alert.sentiment}
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`impact-badge ${getImpactClass(alert.impact)}`}>
            {alert.impact}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
          </span>
        </div>
      </div>
      
      <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
        {alert.content}
      </p>
      
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1">
            <Tag className="w-3 h-3" />
            <span>{alert.assets.join(', ')}</span>
          </span>
          <span className="flex items-center space-x-1">
            <TrendingUp className="w-3 h-3" />
            <span>{alert.impact} Impact Expected</span>
          </span>
        </div>
        <span className="text-xs opacity-75">
          {alert.source.toUpperCase()}
        </span>
      </div>
    </div>
  );
}
