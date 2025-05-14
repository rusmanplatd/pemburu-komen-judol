import { ElementType } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import {
  Users,
  Eye,
  Video,
  TrendingUp,
  Award,
  ThumbsUp,
  MessageSquare,
  Share2,
  Clock,
  Calendar,
} from "lucide-react";

interface StatisticsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  icon: string;
}

export function StatisticsCard({
  title,
  value,
  subtitle,
  trend,
  icon,
}: StatisticsCardProps) {
  const getIcon = (): ElementType => {
    switch (icon) {
      case "users":
        return Users;
      case "eye":
        return Eye;
      case "video":
        return Video;
      case "trending":
        return TrendingUp;
      case "award":
        return Award;
      case "likes":
        return ThumbsUp;
      case "comments":
        return MessageSquare;
      case "share":
        return Share2;
      case "clock":
        return Clock;
      case "calendar":
        return Calendar;
      default:
        return TrendingUp;
    }
  };

  const IconComponent = getIcon();

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <IconComponent
          className="h-4 w-4 text-muted-foreground"
        />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
        {trend !== undefined && (
          <div
            className={`flex items-center text-xs ${
              trend >= 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {trend >= 0 ? (
              <TrendingUp className="h-3 w-3 mr-1" />
            ) : (
              <TrendingUp className="h-3 w-3 mr-1 transform rotate-180" />
            )}
            <span>{Math.abs(trend)}% from last period</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
