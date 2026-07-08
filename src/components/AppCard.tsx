import React from "react";
import { Star, ArrowLeft, CheckCircle2 } from "lucide-react";
import { AppReview } from "../types";

interface AppCardProps {
  app: AppReview;
  onViewDetails: (id: string) => void;
}

export const AppCard: React.FC<AppCardProps> = ({ app, onViewDetails }) => {
  // Render stars based on rating
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    
    return (
      <div className="flex items-center gap-0.5" style={{ direction: "ltr" }}>
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />;
          } else if (i === fullStars && hasHalf) {
            return (
              <div key={i} className="relative w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400">
                <Star className="absolute inset-0 w-full h-full text-slate-200 dark:text-slate-800" />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                </div>
              </div>
            );
          } else {
            return <Star key={i} className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-200 dark:text-slate-800" />;
          }
        })}
      </div>
    );
  };

  return (
    <div 
      className="group relative flex flex-col justify-between bg-white dark:bg-zinc-950 rounded-2xl border border-slate-100 dark:border-zinc-850 p-3 sm:p-5 shadow-xs hover:shadow-md hover:border-blue-100 dark:hover:border-blue-900/60 transition-all duration-300 w-full min-w-0"
      style={{ direction: "rtl" }}
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2.5 sm:gap-4 w-full min-w-0">
        {/* App Icon */}
        <div className="relative h-14 w-14 sm:h-16 sm:w-16 min-w-[56px] sm:min-w-[64px] rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 overflow-hidden group-hover:scale-105 transition-transform duration-300 shrink-0">
          {app.iconUrl ? (
            <img 
              src={app.iconUrl} 
              alt={app.name} 
              className="h-full w-full object-cover" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-blue-50 dark:bg-blue-950/40 text-blue-500 dark:text-blue-400 font-bold text-lg">
              {app.name.charAt(0)}
            </div>
          )}
        </div>

        {/* Content details */}
        <div className="flex-1 min-w-0 w-full text-center sm:text-right">
          <div className="flex flex-wrap justify-center sm:justify-start items-center gap-1">
            <span className="inline-block px-1.5 py-0.5 text-[8px] sm:text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 rounded-md truncate max-w-full">
              {app.category}
            </span>
            <span className="flex items-center gap-0.5 text-[8px] sm:text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 rounded font-bold">
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>موثوق</span>
            </span>
          </div>

          <h3 className="mt-1.5 text-xs sm:text-base font-black text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 break-all">
            {app.name}
          </h3>

          <div className="mt-1.5 flex items-center justify-center sm:justify-start gap-1.5">
            {renderStars(app.rating)}
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-bold">{app.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>

      {/* Footer / Trigger */}
      <div className="mt-3.5 pt-3 border-t border-slate-50 dark:border-slate-800/60 flex flex-col sm:flex-row gap-2 items-center sm:justify-between w-full min-w-0">
        <span className="text-[9px] sm:text-[11px] text-slate-400 dark:text-slate-500 font-semibold text-center sm:text-right">
          {app.createdAt?.toDate ? app.createdAt.toDate().toLocaleDateString("ar-EG") : new Date().toLocaleDateString("ar-EG")}
        </span>

        <button 
          onClick={() => onViewDetails(app.id)}
          className="flex items-center justify-center gap-1 text-[10px] sm:text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 bg-blue-50/50 dark:bg-blue-950/30 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-lg transition-all cursor-pointer w-full sm:w-auto shrink-0"
        >
          <span>عرض التفاصيل</span>
          <ArrowLeft className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
        </button>
      </div>
    </div>
  );
};
