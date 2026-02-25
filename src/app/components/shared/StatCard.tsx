import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "../ui/card";
import { cn } from "../ui/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: string;
    isPositive: boolean;
  };
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  className?: string;
}

const colorClasses = {
  primary: 'bg-[#FFC83D]/10 text-[#FFC83D]',
  secondary: 'bg-[#3C9EFF]/10 text-[#3C9EFF]',
  success: 'bg-[#5ED3A1]/10 text-[#5ED3A1]',
  warning: 'bg-[#FF6F61]/10 text-[#FF6F61]',
};

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  color = 'primary',
  className 
}: StatCardProps) {
  return (
    <Card className={cn("hover:shadow-md transition-shadow", className)}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-[#64748B] mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-[#0F172A] mb-2">{value}</h3>
            {trend && (
              <div className="flex items-center gap-1">
                <span 
                  className={cn(
                    "text-xs font-medium",
                    trend.isPositive ? "text-[#5ED3A1]" : "text-[#FF6F61]"
                  )}
                >
                  {trend.isPositive ? '↑' : '↓'} {trend.value}
                </span>
                <span className="text-xs text-[#64748B]">vs last month</span>
              </div>
            )}
          </div>
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", colorClasses[color])}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
