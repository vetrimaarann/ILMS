import { Bell, ChevronDown, Search } from "lucide-react";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

interface TopBarProps {
  title?: string;
  showBranchSelector?: boolean;
  userName: string;
  userRole: string;
  userAvatar?: string;
  notificationCount?: number;
}

export function TopBar({ 
  title, 
  showBranchSelector, 
  userName, 
  userRole,
  userAvatar,
  notificationCount = 0 
}: TopBarProps) {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* Left Section */}
      <div className="flex items-center gap-4">
        {title && <h1 className="text-xl font-semibold text-[#0F172A]">{title}</h1>}
        
        {showBranchSelector && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <span className="text-sm">All Branches</span>
                <ChevronDown className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuLabel>Select Branch</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>All Branches</DropdownMenuItem>
              <DropdownMenuItem>Munnekolala, Bangalore</DropdownMenuItem>
              <DropdownMenuItem>HSR Layout, Bangalore</DropdownMenuItem>
              <DropdownMenuItem>Whitefield, Bangalore</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#FFC83D]/20 focus:border-[#FFC83D] w-64"
          />
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="w-5 h-5 text-gray-600" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF6F61] text-white text-xs rounded-full flex items-center justify-center">
              {notificationCount}
            </span>
          )}
        </Button>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors">
              <div className="text-right hidden md:block">
                <div className="text-sm font-medium text-[#0F172A]">{userName}</div>
                <div className="text-xs text-[#64748B]">{userRole}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FFC83D] to-[#FFB020] flex items-center justify-center text-white font-semibold">
                {userName.charAt(0)}
              </div>
              <ChevronDown className="w-4 h-4 text-gray-400 hidden md:block" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div>
                <div className="font-medium">{userName}</div>
                <div className="text-xs text-gray-500 font-normal">{userRole}</div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile Settings</DropdownMenuItem>
            <DropdownMenuItem>Preferences</DropdownMenuItem>
            <DropdownMenuItem>Help & Support</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-red-600">Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
