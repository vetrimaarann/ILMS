import { LucideIcon } from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "../ui/utils";

interface QuickActionProps {
  icon: LucideIcon;
  label: string;
  onClick?: () => void;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
}

const colorClasses = {
  primary: 'bg-[#FFC83D] hover:bg-[#FFB020] text-white',
  secondary: 'bg-[#3C9EFF] hover:bg-[#2D7DD2] text-white',
  success: 'bg-[#5ED3A1] hover:bg-[#4BC292] text-white',
  warning: 'bg-[#FF6F61] hover:bg-[#FF5C4D] text-white',
};

export function QuickAction({ icon: Icon, label, onClick, color = 'primary' }: QuickActionProps) {
  return (
    <Button
      onClick={onClick}
      className={cn(
        "h-auto py-4 px-6 flex-col gap-2 rounded-xl shadow-sm hover:shadow-md transition-all",
        colorClasses[color]
      )}
    >
      <Icon className="w-6 h-6" />
      <span className="text-sm font-medium">{label}</span>
    </Button>
  );
}
