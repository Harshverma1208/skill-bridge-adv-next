import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, ExternalLink, Bookmark, BookmarkCheck } from 'lucide-react';

interface NewsCardProps {
  article: {
    id: string;
    title: string;
    content: string;
    category: string;
    source: string;
    url: string;
    published_at: string;
  };
  isSaved: boolean;
  onToggleSave: () => void;
  categoryColor: string;
  formatDate: (date: string) => string;
}

export const NewsCard = ({ article, isSaved, onToggleSave, categoryColor, formatDate }: NewsCardProps) => {
  return (
    <Card className="glass-card border-glass-border group hover:glass-card-hover transition-all">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-3">
          <Badge variant="outline" className={categoryColor}>
            {article.category}
          </Badge>
          <button
            onClick={onToggleSave}
            className="p-1 hover:bg-muted rounded-sm transition-colors"
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4 text-primary" />
            ) : (
              <Bookmark className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </div>
        <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">
          {article.title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
          {article.content}
        </p>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span>{article.source}</span>
            <span>•</span>
            <span>{formatDate(article.published_at)}</span>
          </div>
          <a 
            href={article.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-1 hover:text-primary transition-colors"
          >
            Read More
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </CardContent>
    </Card>
  );
};