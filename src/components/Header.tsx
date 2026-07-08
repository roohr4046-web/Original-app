import React, { useState, useEffect, useRef } from "react";
import { Menu, Search, Smartphone, Monitor, Award, Sun, Moon, Star, Sparkles, ChevronLeft } from "lucide-react";
import { AppReview } from "../types";

interface HeaderProps {
  onSearchChange: (query: string) => void;
  searchQuery: string;
  onToggleSidebar: () => void;
  onNavigate: (view: "home" | "admin" | "privacy" | "app", id?: string) => void;
  currentView: string;
  onLogoClick?: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onSubscribeClick: () => void;
  appsList?: AppReview[];
}

export const Header: React.FC<HeaderProps> = ({
  onSearchChange,
  searchQuery,
  onToggleSidebar,
  onNavigate,
  currentView,
  onLogoClick,
  isDarkMode,
  onToggleDarkMode,
  onSubscribeClick,
  appsList = []
}) => {
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Check if mobile or desktop
  useEffect(() => {
    const checkDevice = () => {
      const userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "";
      const matchesMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent);
      const isSmallScreen = window.innerWidth < 768;
      setIsMobileDevice(matchesMobile || isSmallScreen);
    };

    checkDevice();
    window.addEventListener("resize", checkDevice);
    return () => window.removeEventListener("resize", checkDevice);
  }, []);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Get matching apps based on English/Arabic search in description and details
  const getSuggestions = () => {
    if (!searchQuery || searchQuery.trim().length === 0) return [];
    const query = searchQuery.toLowerCase().trim();

    return appsList.filter((app) => {
      const matchesName = app.name.toLowerCase().includes(query);
      const matchesTags = app.tags.some(tag => tag.toLowerCase().includes(query));
      const matchesCategory = app.category.toLowerCase().includes(query);
      // Perfect match for Arabic description containing Arabic names & details of English apps
      const matchesDescription = app.description.toLowerCase().includes(query);

      return matchesName || matchesTags || matchesCategory || matchesDescription;
    }).slice(0, 5); // display up to 5 smart suggestions
  };

  const suggestions = getSuggestions();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-zinc-800 bg-white/95 dark:bg-black/95 backdrop-blur-md transition-all duration-300">
      {/* Row 1: Logo, Site Name, and Sidebar Menu button ONLY */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        
        {/* Right side: Menu button, Logo & Site name */}
        <div className="flex items-center gap-3">
          {/* Burger/Sidebar Trigger */}
          <button
            onClick={onToggleSidebar}
            id="toggle-sidebar-btn"
            className="rounded-lg p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white focus:outline-none transition-colors cursor-pointer"
            title="القائمة والتصنيفات"
          >
            <Menu className="h-6 w-6" />
          </button>

          {/* Site Logo - clicking any part triggers secret access */}
          <div 
            onClick={(e) => {
              e.stopPropagation();
              if (onLogoClick) onLogoClick();
              else onNavigate("home");
            }} 
            className="flex cursor-pointer items-center gap-2 select-none animate-in fade-in slide-in-from-right-3 duration-300"
            title="انقر 5 مرات للدخول السري"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 shadow-md shadow-blue-200 dark:shadow-blue-900/20 text-white font-bold text-lg active:scale-95 transition-transform">
              <Award className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-slate-900 dark:text-white tracking-tight text-sm sm:text-base leading-none">تطبيقك المفضل</span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold leading-none mt-1">مراجعات وتحميل آمن</span>
            </div>
          </div>
        </div>

        {/* Left side: Subscribe button & Dark Mode toggle */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {/* Red Subscribe button placed next to theme toggle */}
          <button
            onClick={onSubscribeClick}
            className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[10px] sm:text-xs font-black text-white bg-red-600 hover:bg-red-700 transition-all cursor-pointer shadow-md shadow-red-200 dark:shadow-none animate-pulse shrink-0"
            title="اشترك وفعل الجرس مجاناً"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>اشتراك</span>
          </button>

          {/* Dark Mode Button */}
          <button
            onClick={onToggleDarkMode}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer focus:outline-none"
            title={isDarkMode ? "الوضع المضيء" : "الوضع الداكن"}
          >
            {isDarkMode ? (
              <Sun className="h-5 w-5 text-amber-400 fill-amber-400 animate-pulse" />
            ) : (
              <Moon className="h-5 w-5 text-slate-600 fill-slate-600" />
            )}
          </button>
        </div>

      </div>

      {/* Row 2: Home button and elevated Search box side-by-side */}
      <div className="border-t border-slate-100 dark:border-zinc-800 bg-slate-50/40 dark:bg-black/20 py-3">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex items-center justify-between gap-3">
          
          {/* Right/Main action group: Home button */}
          <div className="flex items-center shrink-0">
            <button
              onClick={() => onNavigate("home")}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                currentView === "home"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-100 dark:shadow-none"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100"
              }`}
            >
              <span>الرئيسية</span>
            </button>
          </div>

          {/* Search Bar Input elevated to be right next to the Home button with Autocomplete suggestions */}
          <div ref={searchContainerRef} className="flex-1 max-w-md relative">
            <div className="relative">
              <input
                type="text"
                placeholder="البحث عن تطبيقات، ألعاب، أدوات..."
                value={searchQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setShowSuggestions(true);
                  if (currentView !== "home" && currentView !== "app") {
                    onNavigate("home");
                  }
                }}
                className="w-full text-right rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-4 pr-10 text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:focus:ring-blue-950"
              />
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>

            {/* Suggestions Dropdown panel */}
            {showSuggestions && searchQuery.trim() !== "" && (
              <div 
                className="absolute left-0 right-0 top-full mt-2 z-50 bg-white dark:bg-zinc-950 rounded-2xl border border-slate-250/80 dark:border-zinc-800 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200"
                style={{ direction: "rtl" }}
              >
                <div className="p-3 bg-slate-50/60 dark:bg-zinc-900/40 border-b border-slate-100 dark:border-zinc-800/60 flex justify-between items-center">
                  <span className="text-[10px] font-black text-slate-400 dark:text-zinc-500 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                    نتائج البحث المقترحة ({suggestions.length})
                  </span>
                  <span className="text-[9px] font-bold text-blue-500 dark:text-blue-400">مراجعات رسمية حية</span>
                </div>

                {suggestions.length === 0 ? (
                  <div className="p-6 text-center">
                    <p className="text-xs font-bold text-slate-500 dark:text-zinc-400">لم نعثر على مطابقة دقيقة للاسم أو من المقال</p>
                    <p className="text-[10px] text-slate-400 dark:text-zinc-500 mt-1">جرب كلمات مفاتيحية عربية عامة مثل "دردشة"، "تواصل"، "سريع"</p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-zinc-800 max-h-[320px] overflow-y-auto">
                    {suggestions.map((app) => (
                      <div
                        key={`suggestion-${app.id}`}
                        onClick={() => {
                          onNavigate("app", app.id);
                          setShowSuggestions(false);
                        }}
                        className="p-3 hover:bg-slate-50 dark:hover:bg-zinc-900 flex items-center justify-between gap-3 cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3 overflow-hidden">
                          {/* Mini Icon */}
                          <div className="h-9 w-9 min-w-[36px] rounded-lg border border-slate-100 dark:border-zinc-800 overflow-hidden flex items-center justify-center bg-slate-50 dark:bg-zinc-900 shrink-0">
                            {app.iconUrl ? (
                              <img 
                                src={app.iconUrl} 
                                alt="" 
                                className="h-full w-full object-cover group-hover:scale-105 transition-transform" 
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <span className="text-xs font-bold text-blue-500">{app.name.charAt(0)}</span>
                            )}
                          </div>

                          {/* Details */}
                          <div className="flex flex-col text-right justify-center overflow-hidden">
                            <span className="text-xs font-black text-slate-900 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {app.name}
                            </span>
                            <span className="text-[9px] text-slate-400 dark:text-zinc-500 font-bold mt-0.5 flex items-center gap-1.5">
                              <span>{app.category}</span>
                              <span className="text-slate-200 dark:text-zinc-800">•</span>
                              <span className="flex items-center text-amber-500">
                                <Star className="w-2.5 h-2.5 fill-amber-500 mr-0.5" />
                                {app.rating.toFixed(1)}
                              </span>
                            </span>
                          </div>
                        </div>

                        {/* Navigation indicator */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity pl-2">
                          <ChevronLeft className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
