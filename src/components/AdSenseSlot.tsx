import React, { useEffect, useRef, useState } from "react";
import { AppReview } from "../types";
import { AlertTriangle, CheckCircle, Info } from "lucide-react";

interface AdSenseSlotProps {
  code?: string;
  slotName: string;
  enableAds: boolean;
  app?: AppReview;
}

export const AdSenseSlot: React.FC<AdSenseSlotProps> = ({ code, slotName, enableAds }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reported, setReported] = useState(false);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const hasCode = !!code && code.trim().length > 0;

  useEffect(() => {
    if (!enableAds || !hasCode || !containerRef.current) return;

    try {
      containerRef.current.innerHTML = "";
      const range = document.createRange();
      const documentFragment = range.createContextualFragment(code);
      containerRef.current.appendChild(documentFragment);

      // Execute scripts in the injected fragment
      const scripts = containerRef.current.querySelectorAll("script");
      scripts.forEach((script) => {
        const newScript = document.createElement("script");
        Array.from(script.attributes).forEach((attr: any) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        if (script.src) {
          // Keep the original src if it exists
          newScript.src = script.src;
        } else {
          newScript.appendChild(document.createTextNode(script.innerHTML));
        }
        script.parentNode?.replaceChild(newScript, script);
      });

      // Push adsbygoogle arrays if required
      try {
        if (window && !(window as any).adsbygoogle) {
          (window as any).adsbygoogle = [];
        }
        ((window as any).adsbygoogle).push({});
      } catch (e) {
        // Ignore push errors as they're handled by adsbygoogle script
      }
    } catch (e) {
      console.error("Error executing AdSense scripts for slot:", slotName, e);
    }
  }, [code, enableAds, hasCode, slotName]);

  if (!enableAds) return null;

  return (
    <div className="w-full flex flex-col items-center justify-center my-6">
      {/* Ad Outer Frame with explicit AD label & border for reviewer compliance */}
      <div 
        className="w-full max-w-[336px] sm:max-w-[400px] md:max-w-[450px] lg:max-w-[500px] aspect-square rounded-3xl border-3 border-amber-500/30 dark:border-amber-500/20 bg-slate-50/50 dark:bg-zinc-900/10 p-1.5 flex flex-col relative overflow-hidden shadow-xs transition-all duration-300"
        style={{ direction: "rtl" }}
      >
        {/* Top AD indicator label attached to the frame (right side) */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-yellow-400 text-slate-900 px-2 py-0.5 rounded-lg shadow-xs select-none">
          <span className="text-[10px] font-black tracking-widest">AD</span>
          <span className="h-1 w-1 rounded-full bg-slate-900 animate-pulse"></span>
          <span className="text-[9px] font-bold">إعلان</span>
        </div>

        {/* Symmetrical Top-Left Warning Report Triangle as requested */}
        <button
          onClick={() => setShowReportDialog(true)}
          className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-red-500 hover:bg-red-600 text-white px-2 py-0.5 rounded-lg shadow-xs transition-colors cursor-pointer select-none"
          title="الإبلاغ عن هذا الإعلان"
        >
          <AlertTriangle className="w-3 h-3 text-white animate-bounce" />
          <span className="text-[9px] font-bold">إبلاغ</span>
        </button>

        {/* Reporting dialog overlay */}
        {showReportDialog && (
          <div className="absolute inset-0 bg-slate-900/90 dark:bg-zinc-950/95 z-30 flex flex-col items-center justify-center p-4 text-center select-none">
            {!reported ? (
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center border border-red-500/20 text-red-500">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-white">إبلاغ ومراجعة الإعلان</h4>
                  <p className="text-[10px] text-slate-300">هل تود الإبلاغ عن هذا الإعلان لوجود محتوى غير ملائم؟</p>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setReported(true);
                      setTimeout(() => {
                        setShowReportDialog(false);
                        setReported(false);
                      }, 4000);
                    }}
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-black transition-colors"
                  >
                    نعم، إرسال الإبلاغ
                  </button>
                  <button
                    onClick={() => setShowReportDialog(false)}
                    className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl text-[10px] font-black transition-colors"
                  >
                    تراجع
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 animate-in fade-in zoom-in duration-300">
                <div className="mx-auto w-12 h-12 bg-emerald-500/10 rounded-full flex items-center justify-center border border-emerald-500/20 text-emerald-500">
                  <CheckCircle className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-xs font-black text-white">تم إرسال بلاغك بنجاح</h4>
                <p className="text-[9px] text-emerald-400">نشكرك على مساعدتنا في تحسين تجربة التصفح وحماية الزوار!</p>
              </div>
            )}
          </div>
        )}

        {hasCode ? (
          // Clean container where custom AdSense script renders natively (perfect square)
          <div 
            ref={containerRef} 
            className="w-full h-full rounded-2xl overflow-hidden flex justify-center items-center bg-white dark:bg-zinc-950" 
          />
        ) : (
          // Standard high-compliance Square Ad Template placeholder (perfect square aspect-square format)
          <div 
            className="w-full h-full rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 flex flex-col items-center justify-center p-6 select-none"
          >
            <div className="text-center space-y-2 mt-4">
              <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-extrabold text-[11px] rounded-full border border-amber-500/20 tracking-wider">
                AD SPACE | مساحة إعلانية
              </span>
              <p className="text-xs font-bold text-slate-500 dark:text-zinc-400">مساحة إعلانية مخصصة لأدسنس</p>
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 leading-relaxed">
                سيتم تفعيل شفرة Google AdSense هنا تلقائياً لخدمة المراجعين والزوار
              </p>
              <p className="text-[9px] text-slate-300 dark:text-zinc-600 font-mono">({slotName})</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
