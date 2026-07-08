import React from "react";
import { X, Shield, ChevronLeft, Flame, MessageSquarePlus, MessageCircle, Facebook, Youtube, Instagram, AlertTriangle, Music, Ghost, Twitter } from "lucide-react";
import { GlobalSettings } from "../types";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  categories: string[];
  selectedCategory: string | null;
  onSelectCategory: (category: string | null) => void;
  onNavigate: (view: "home" | "admin" | "privacy" | "app") => void;
  globalSettings: GlobalSettings;
  onRequestAppClick: () => void;
  onComplaintsClick: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  onNavigate,
  globalSettings,
  onRequestAppClick,
  onComplaintsClick
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Sidebar Panel */}
      <aside 
        className="fixed bottom-0 right-0 top-0 z-50 w-80 max-w-xs bg-white dark:bg-slate-900 p-6 shadow-2xl flex flex-col justify-between transition-all duration-300 ease-out transform border-l border-slate-100 dark:border-slate-800 overflow-y-auto"
        style={{ direction: "rtl" }}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white font-bold shadow-sm shadow-blue-500/20">
                <Flame className="w-5 h-5" />
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-base">تصفح التصنيفات</span>
            </div>
            <button 
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white focus:outline-none transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Categories Title */}
          <div className="mb-3">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">أقسام الموقع</span>
          </div>

          {/* Categories list */}
          <nav className="space-y-1 mb-6">
            <button
              onClick={() => {
                onSelectCategory(null);
                onNavigate("home");
                onClose();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                selectedCategory === null
                  ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <span>جميع التطبيقات</span>
              <ChevronLeft className={`w-4 h-4 transition-transform ${selectedCategory === null ? "translate-x-1" : ""}`} />
            </button>

            {categories.map((category) => (
              <button
                key={category}
                onClick={() => {
                  onSelectCategory(category);
                  onNavigate("home");
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  selectedCategory === category
                    ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-bold"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                <span>{category}</span>
                <ChevronLeft className={`w-4 h-4 transition-transform ${selectedCategory === category ? "translate-x-1" : ""}`} />
              </button>
            ))}
          </nav>

          {/* Website Social Media Section */}
          <div className="mb-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            <span className="text-xs font-black text-slate-400 dark:text-slate-500 tracking-wider uppercase block mb-3">وسائل التواصل الخاصة بالموقع</span>
            
            <div className="grid grid-cols-3 gap-2">
              {/* Facebook */}
              <a 
                href={globalSettings.facebookUrl || "#"} 
                target={globalSettings.facebookUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.facebookUrl 
                    ? "bg-blue-50 hover:bg-blue-100 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="فيسبوك"
              >
                <Facebook className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">فيسبوك</span>
              </a>

              {/* YouTube */}
              <a 
                href={globalSettings.youtubeUrl || "#"} 
                target={globalSettings.youtubeUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.youtubeUrl 
                    ? "bg-red-50 hover:bg-red-100 text-red-600 dark:bg-red-950/20 dark:text-red-400 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="يوتيوب"
              >
                <Youtube className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">يوتيوب</span>
              </a>

              {/* Snapchat */}
              <a 
                href={globalSettings.snapchatUrl || "#"} 
                target={globalSettings.snapchatUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.snapchatUrl 
                    ? "bg-yellow-50 hover:bg-yellow-100 text-amber-500 dark:bg-amber-950/20 dark:text-amber-400 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="سناب شات"
              >
                <Ghost className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">سناب</span>
              </a>

              {/* WhatsApp */}
              <a 
                href={globalSettings.whatsappUrl || "#"} 
                target={globalSettings.whatsappUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.whatsappUrl 
                    ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="واتساب"
              >
                <MessageCircle className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">واتساب</span>
              </a>

              {/* X / Twitter */}
              <a 
                href={globalSettings.xUrl || "#"} 
                target={globalSettings.xUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.xUrl 
                    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="إكس / تويتر"
              >
                <Twitter className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">إكس</span>
              </a>

              {/* TikTok */}
              <a 
                href={globalSettings.tiktokUrl || "#"} 
                target={globalSettings.tiktokUrl ? "_blank" : undefined}
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                  globalSettings.tiktokUrl 
                    ? "bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-850 dark:text-slate-200 hover:scale-105" 
                    : "opacity-40 cursor-not-allowed bg-slate-50 dark:bg-slate-800 text-slate-400"
                }`}
                title="تيك توك"
              >
                <Music className="w-5 h-5" />
                <span className="text-[9px] font-bold mt-1">تيك</span>
              </a>
            </div>
          </div>

          {/* Contact & Help Section */}
          <div className="mb-3 border-t border-slate-100 dark:border-slate-800 pt-4">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">تواصل ومساعدة</span>
          </div>
          <nav className="space-y-1 mb-6">
            {/* Request App Button */}
            <button
              onClick={onRequestAppClick}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-5 h-5 text-indigo-500" />
              <span>طلب تطبيق جديد</span>
            </button>

            {/* Complaints Button */}
            <button
              onClick={onComplaintsClick}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
            >
              <AlertTriangle className="w-5 h-5 text-rose-500" />
              <span>تقديم شكوى أو مقترح</span>
            </button>
          </nav>
        </div>

        {/* Bottom links */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
          
          <button
            onClick={() => {
              onNavigate("privacy");
              onClose();
            }}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer"
          >
            <Shield className="w-5 h-5 text-slate-400 dark:text-slate-500" />
            <span>سياسة الخصوصية</span>
          </button>

          <div className="text-center pt-3 border-t border-slate-100 dark:border-slate-800/50 mt-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">© {new Date().getFullYear()} تطبيقك المفضل</p>
            <p className="text-[9px] text-slate-300 dark:text-slate-600 font-black mt-1">متوافق مع شروط Google AdSense</p>
          </div>
        </div>
      </aside>
    </>
  );
};
