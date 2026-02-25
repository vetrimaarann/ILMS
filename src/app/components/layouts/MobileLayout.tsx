import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { Bell, Menu, X } from "lucide-react";
import { Badge } from "../ui/badge";
import logoImage from "figma:asset/1d8989bf0f8fbce213db97fdb1c1fed7370bd603.png";

interface MobileLayoutProps {
  userName: string;
  userRole: string;
  notificationCount?: number;
  navigationItems: Array<{
    icon: React.ElementType;
    label: string;
    href: string;
  }>;
}

export function MobileLayout({ userName, userRole, notificationCount = 0, navigationItems }: MobileLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Get bottom nav items (first 4 items)
  const bottomNavItems = navigationItems.slice(0, 4);

  return (
    <div className="flex flex-col h-screen bg-[#F8FAFC] overflow-hidden">
      {/* Top Header - Mobile Style */}
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 -ml-2 rounded-lg hover:bg-gray-100"
            >
              {menuOpen ? <X className="w-6 h-6 text-[#0F172A]" /> : <Menu className="w-6 h-6 text-[#0F172A]" />}
            </button>
            <img src={logoImage} alt="Sunkidz" className="h-8 object-contain" />
          </div>
          
          <div className="flex items-center gap-3">
            <button className="relative p-2 rounded-lg hover:bg-gray-100">
              <Bell className="w-6 h-6 text-[#64748B]" />
              {notificationCount > 0 && (
                <Badge className="absolute -top-1 -right-1 bg-[#FF6F61] h-5 min-w-5 flex items-center justify-center p-0 text-xs">
                  {notificationCount}
                </Badge>
              )}
            </button>
          </div>
        </div>
        
        {/* User Info */}
        <div className="mt-3">
          <h2 className="font-bold text-[#0F172A]">{userName}</h2>
          <p className="text-sm text-[#64748B]">{userRole}</p>
        </div>
      </header>

      {/* Side Menu Overlay */}
      {menuOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed top-0 left-0 bottom-0 w-80 bg-white z-50 shadow-2xl overflow-y-auto">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <img src={logoImage} alt="Sunkidz" className="h-8 object-contain" />
                <button onClick={() => setMenuOpen(false)} className="p-2 rounded-lg hover:bg-gray-100">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div>
                <h3 className="font-bold text-[#0F172A]">{userName}</h3>
                <p className="text-sm text-[#64748B]">{userRole}</p>
              </div>
            </div>
            
            <nav className="p-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.href;
                return (
                  <button
                    key={item.href}
                    onClick={() => {
                      navigate(item.href);
                      setMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      isActive 
                        ? 'bg-[#FFC83D]/10 text-[#0F172A] font-semibold' 
                        : 'text-[#64748B] hover:bg-gray-50'
                    }`}
                  >
                    <Icon className={`w-6 h-6 ${isActive ? 'text-[#FFC83D]' : ''}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-gray-200 mt-auto">
              <div className="mb-3">
                <p className="text-xs text-[#64748B] mb-2 font-semibold">SWITCH ROLE</p>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => { navigate('/parent'); setMenuOpen(false); }}
                    className="py-2 px-3 bg-gray-100 rounded-lg text-xs font-medium hover:bg-[#FFC83D]/10 hover:text-[#FFC83D]"
                  >
                    👨‍👩‍👧 Parent
                  </button>
                  <button 
                    onClick={() => { navigate('/student'); setMenuOpen(false); }}
                    className="py-2 px-3 bg-gray-100 rounded-lg text-xs font-medium hover:bg-[#FFC83D]/10 hover:text-[#FFC83D]"
                  >
                    🎒 Student
                  </button>
                  <button 
                    onClick={() => { navigate('/staff'); setMenuOpen(false); }}
                    className="py-2 px-3 bg-gray-100 rounded-lg text-xs font-medium hover:bg-[#FFC83D]/10 hover:text-[#FFC83D]"
                  >
                    👩‍🏫 Staff
                  </button>
                  <button 
                    onClick={() => { navigate('/coordinator'); setMenuOpen(false); }}
                    className="py-2 px-3 bg-gray-100 rounded-lg text-xs font-medium hover:bg-[#FFC83D]/10 hover:text-[#FFC83D]"
                  >
                    👔 Coordinator
                  </button>
                  <button 
                    onClick={() => { navigate('/school-admin'); setMenuOpen(false); }}
                    className="py-2 px-3 bg-gray-100 rounded-lg text-xs font-medium hover:bg-[#FFC83D]/10 hover:text-[#FFC83D]"
                  >
                    🏫 Admin
                  </button>
                </div>
              </div>
              <button 
                onClick={() => navigate('/login')}
                className="w-full py-3 px-4 bg-gray-100 rounded-xl text-[#64748B] font-medium hover:bg-gray-200"
              >
                Logout
              </button>
            </div>
          </div>
        </>
      )}

      {/* Main Content - Scrollable */}
      <main className="flex-1 overflow-y-auto pb-20">
        <Outlet />
      </main>

      {/* Bottom Navigation - Mobile Style */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-2 py-2 flex justify-around items-center z-30">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.href;
          return (
            <button
              key={item.href}
              onClick={() => navigate(item.href)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all flex-1 ${
                isActive ? 'text-[#FFC83D]' : 'text-[#64748B]'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'text-[#FFC83D]' : ''}`} />
              <span className={`text-xs ${isActive ? 'font-semibold' : ''}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}