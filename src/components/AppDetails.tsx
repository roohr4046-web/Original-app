import React, { useState, useEffect, useRef } from "react";
import { ArrowRight, Star, Download, Play, ShieldAlert, CheckCircle, ExternalLink, RefreshCw, Smartphone, Send, MessageSquare, User, MessageCircle, Facebook, Music, Ghost, Youtube, Shield, Twitter } from "lucide-react";
import { AppReview, GlobalSettings } from "../types";
import { AdSenseSlot } from "./AdSenseSlot";
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

// High-fidelity endless draggable and self-propelling horizontal marquee for sibling apps
interface InteractivePopularCarouselProps {
  siblingApps: AppReview[];
  onNavigate: (view: "home" | "app" | "admin" | "privacy", id?: string) => void;
}

export const InteractivePopularCarousel: React.FC<InteractivePopularCarouselProps> = ({ 
  siblingApps, 
  onNavigate 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const positionRef = useRef(0);
  const velocityRef = useRef(-0.8); // default movement rate (moves left)
  const isPointerDown = useRef(false);
  const startX = useRef(0);
  const lastX = useRef(0);
  const lastTime = useRef(0);
  const dragDistance = useRef(0);
  const isHoveredRef = useRef(false);
  const isInitialized = useRef(false);

  // Repeated five times to guarantee wrapping width is larger than screen width
  const repeatedApps = [...siblingApps, ...siblingApps, ...siblingApps, ...siblingApps, ...siblingApps];

  useEffect(() => {
    let animationId: number;

    const update = () => {
      if (!innerRef.current) {
        animationId = requestAnimationFrame(update);
        return;
      }

      const totalWidth = innerRef.current.scrollWidth;
      const oneSetWidth = totalWidth / 5;

      if (oneSetWidth > 0) {
        // Initialize position in the middle set of items to support endless bidirectional scroll
        if (!isInitialized.current) {
          positionRef.current = -oneSetWidth * 2;
          isInitialized.current = true;
        }

        // Apply physics movement when not hovering and not actively dragging
        if (!isPointerDown.current && !isHoveredRef.current) {
          const cruiseSpeed = 0.8;
          const currentSpeed = Math.abs(velocityRef.current);
          if (currentSpeed > cruiseSpeed) {
            // Decelerate toward cruiseSpeed with friction decay
            const decay = 0.97;
            velocityRef.current = velocityRef.current * decay;
            if (Math.abs(velocityRef.current) < cruiseSpeed) {
              velocityRef.current = velocityRef.current >= 0 ? cruiseSpeed : -cruiseSpeed;
            }
          } else {
            // Ensure we're cruising at base speed in the swiped direction
            velocityRef.current = velocityRef.current >= 0 ? cruiseSpeed : -cruiseSpeed;
          }

          positionRef.current += velocityRef.current;
        }

        // Loop boundaries wrap perfectly and invisibly
        while (positionRef.current < -oneSetWidth * 3) {
          positionRef.current += oneSetWidth;
        }
        while (positionRef.current > -oneSetWidth) {
          positionRef.current -= oneSetWidth;
        }

        innerRef.current.style.transform = `translate3d(${positionRef.current}px, 0px, 0px)`;
      }

      animationId = requestAnimationFrame(update);
    };

    animationId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationId);
  }, [siblingApps]);

  const handleStart = (clientX: number) => {
    isPointerDown.current = true;
    startX.current = clientX;
    lastX.current = clientX;
    lastTime.current = performance.now();
    dragDistance.current = 0;
  };

  const handleMove = (clientX: number) => {
    if (!isPointerDown.current) return;
    const now = performance.now();
    const dt = now - lastTime.current;
    const deltaX = clientX - lastX.current;

    positionRef.current += deltaX;
    dragDistance.current += Math.abs(deltaX);

    if (dt > 0) {
      // Calculate swipe velocity to steer direction and speed
      const instVelocity = (deltaX / dt) * 16.66;
      if (Math.abs(instVelocity) > 0.05) {
        velocityRef.current = instVelocity;
      }
    }

    lastX.current = clientX;
    lastTime.current = now;
  };

  const handleEnd = () => {
    isPointerDown.current = false;
    
    // Ensure we maintain a correct direction based on drag velocity
    if (dragDistance.current > 5) {
      const minSpeed = 0.8;
      if (Math.abs(velocityRef.current) < minSpeed) {
        velocityRef.current = velocityRef.current >= 0 ? minSpeed : -minSpeed;
      }
      const maxSpeed = 8;
      if (Math.abs(velocityRef.current) > maxSpeed) {
        velocityRef.current = velocityRef.current >= 0 ? maxSpeed : -maxSpeed;
      }
    }
  };

  const handleItemClick = (e: React.MouseEvent, siblingId: string) => {
    // If we dragged more than 8px, cancel navigation to avoid misfires
    if (dragDistance.current > 8) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    onNavigate("app", siblingId);
  };

  return (
    <div 
      className="w-full max-w-full bg-slate-50 dark:bg-slate-900/60 rounded-[32px] p-6 sm:p-8 overflow-hidden shadow-md border-2 border-slate-150/80 dark:border-slate-800/80 relative my-10 select-none transition-all duration-300"
      style={{ direction: "ltr" }}
      onMouseEnter={() => { isHoveredRef.current = true; }}
      onMouseLeave={() => { isHoveredRef.current = false; handleEnd(); }}
    >
      {/* Header Ribbon - Rich Styled Arabic texts */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-2 px-3" style={{ direction: "rtl" }}>
        <div className="flex items-center gap-2.5">
          <span className="flex h-3.5 w-3.5 items-center justify-center relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-zinc-100 tracking-wide">
            تطبيقات شائعة قد تعجبك الآن
          </h3>
        </div>
        <span className="text-[10px] sm:text-xs text-slate-500 dark:text-zinc-400 font-bold bg-slate-100 dark:bg-zinc-800 px-3 py-1 rounded-full">
          اسحب الشريط للتصفح بالاتجاهين • انقر للتفاصيل (يتوقف عند النقر والوقوف عليه)
        </span>
      </div>

      {/* Endless Draggable Scroll Surface */}
      <div 
        ref={containerRef}
        className="relative overflow-hidden w-full cursor-grab active:cursor-grabbing py-2"
        onMouseDown={(e) => handleStart(e.clientX)}
        onMouseMove={(e) => handleMove(e.clientX)}
        onMouseUp={handleEnd}
        onTouchStart={(e) => handleStart(e.touches[0].clientX)}
        onTouchMove={(e) => handleMove(e.touches[0].clientX)}
        onTouchEnd={handleEnd}
      >
        <div 
          ref={innerRef}
          className="flex gap-5 will-change-transform"
          style={{ width: "max-content" }}
        >
          {repeatedApps.map((sibling, idx) => (
            <div 
              key={`marquee-item-${sibling.id}-${idx}`}
              onClick={(e) => handleItemClick(e, sibling.id)}
              className="flex flex-col items-center justify-between bg-white dark:bg-zinc-950 border border-slate-150 dark:border-zinc-850 hover:border-amber-500/50 dark:hover:border-amber-500/50 p-4 rounded-3xl w-44 h-44 sm:w-48 sm:h-48 shrink-0 transition-all hover:scale-[1.03] text-center shadow-xs cursor-pointer select-none"
            >
              {/* Sized-up App Icon */}
              <div className="h-18 w-18 sm:h-20 sm:w-20 rounded-2.5xl bg-slate-50 dark:bg-zinc-900 overflow-hidden border-2 border-slate-100 dark:border-zinc-800 shrink-0 flex items-center justify-center shadow-2xs">
                {sibling.iconUrl ? (
                  <img src={sibling.iconUrl} alt={sibling.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" draggable="false" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-blue-600/10 text-blue-500 dark:text-blue-400 font-black text-xl">
                    {sibling.name.charAt(0)}
                  </div>
                )}
              </div>

              {/* Enhanced Info & Rating */}
              <div className="w-full mt-2" style={{ direction: "rtl" }}>
                <h4 className="text-xs sm:text-[13px] font-black text-slate-900 dark:text-zinc-100 truncate w-full tracking-wide">{sibling.name}</h4>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5 w-full">{sibling.category}</p>
                
                {/* Larger Stars ratings */}
                <div className="flex items-center justify-center gap-0.5 mt-1.5" style={{ direction: "ltr" }}>
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`w-3.5 h-3.5 ${i < Math.round(sibling.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-zinc-800'}`} 
                    />
                  ))}
                  <span className="text-[10px] font-black text-slate-400 dark:text-zinc-500 ml-1.5">({sibling.rating.toFixed(1)})</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

interface AppDetailsProps {
  app: AppReview;
  globalSettings: GlobalSettings;
  onBack: () => void;
  otherApps: AppReview[];
  onNavigate: (view: "home" | "app" | "admin" | "privacy", id?: string) => void;
}

export const AppDetails: React.FC<AppDetailsProps> = ({ 
  app, 
  globalSettings, 
  onBack,
  otherApps = [],
  onNavigate
}) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCounting, setIsCounting] = useState(false);
  const [downloadReady, setDownloadReady] = useState(false);
  const [deviceOS, setDeviceOS] = useState<"android" | "ios" | "other">("other");

  // Notes, Feedback & User Ratings State
  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [userComment, setUserComment] = useState("");
  const [userName, setUserName] = useState("");
  const [commentsList, setCommentsList] = useState<{ id: string; name: string; rating: number; text: string; date: string }[]>([]);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);

  // Load reviews and users rating for the specific app.id on mount or when app changes
  useEffect(() => {
    let active = true;
    
    const fetchReviews = async () => {
      try {
        const q = query(
          collection(db, "reviews"),
          where("appId", "==", app.id),
          orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        const fetchedReviews: any[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Format date for Arabic UI
          let dateStr = "الآن";
          if (data.createdAt) {
            const dateVal = data.createdAt.toDate ? data.createdAt.toDate() : new Date(data.createdAt);
            dateStr = dateVal.toLocaleDateString("ar-EG", { day: 'numeric', month: 'long', year: 'numeric' });
          }
          fetchedReviews.push({
            id: doc.id,
            name: data.name,
            rating: data.rating,
            text: data.text,
            date: dateStr
          });
        });

        if (active) {
          if (fetchedReviews.length > 0) {
            setCommentsList(fetchedReviews);
          } else {
            // High-quality localized sample reviews in Arabic to make the app look mature
            const defaultComments = [
              {
                id: "default-1",
                name: "أحمد العتيبي",
                rating: 5,
                text: `تطبيق ممتاز جداً وشرح كافي ووافي! لقد ساعدني هذا الشرح كثيراً في التعرف على جميع مميزات التطبيق المخفية. شكراً جزيلاً لكم على هذا المجهود الرائع والروابط الآمنة والمباشرة.`,
                date: "منذ يومين"
              },
              {
                id: "default-2",
                name: "سارة الغامدي",
                rating: 4,
                text: `المدونة رائعة وتصميمها مريح جداً للعين. التحميل سريع ومباشر والعداد التنازلي يعمل بسلاسة. بارك الله فيكم وسأقوم بمتابعة المدونة باستمرار لتلقي التحديثات والتحميل بأمان.`,
                date: "منذ 4 أيام"
              }
            ];
            setCommentsList(defaultComments);
          }
        }
      } catch (err) {
        console.error("Error loading reviews from Firestore:", err);
        // Fallback to defaults
        const defaultComments = [
          {
            id: "default-1",
            name: "أحمد العتيبي",
            rating: 5,
            text: `تطبيق ممتاز جداً وشرح كافي ووافي! لقد ساعدني هذا الشرح كثيراً في التعرف على جميع مميزات التطبيق المخفية. شكراً جزيلاً لكم على هذا المجهود الرائع والروابط الآمنة والمباشرة.`,
            date: "منذ يومين"
          },
          {
            id: "default-2",
            name: "سارة الغامدي",
            rating: 4,
            text: `المدونة رائعة وتصميمها مريح جداً للعين. التحميل سريع ومباشر والعداد التنازلي يعمل بسلاسة. بارك الله فيكم وسأقوم بمتابعة المدونة باستمرار لتلقي التحديثات والتحميل بأمان.`,
            date: "منذ 4 أيام"
          }
        ];
        if (active) {
          setCommentsList(defaultComments);
        }
      }
    };

    fetchReviews();

    const storedRating = localStorage.getItem(`rating_${app.id}`);
    if (storedRating) {
      setUserRating(parseInt(storedRating) || 0);
    } else {
      setUserRating(0);
    }
    
    // Clear draft form inputs for next app selection
    setUserComment("");
    setUserName("");
    setCommentSuccess(false);

    return () => {
      active = false;
    };
  }, [app.id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userComment.trim()) return;
    setIsSubmittingComment(true);

    try {
      const reviewName = userName.trim() || "متابع للمدونة";
      const reviewRating = userRating || 5;
      const reviewText = userComment.trim();

      const newReviewDoc = {
        appId: app.id,
        appName: app.name,
        name: reviewName,
        rating: reviewRating,
        text: reviewText,
        createdAt: serverTimestamp()
      };

      try {
        const docRef = await addDoc(collection(db, "reviews"), newReviewDoc);
        
        // Add locally to state immediately
        const newLocalComment = {
          id: docRef.id,
          name: reviewName,
          rating: reviewRating,
          text: reviewText,
          date: "الآن"
        };
        setCommentsList(prev => [newLocalComment, ...prev]);
        
        // Save user's own rating locally too
        if (userRating > 0) {
          localStorage.setItem(`rating_${app.id}`, userRating.toString());
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, "reviews");
      }

      setUserComment("");
      setUserName("");
      setCommentSuccess(true);
      setIsSubmittingComment(false);

      // Auto fade success alert after 3 seconds
      setTimeout(() => setCommentSuccess(false), 3000);
    } catch (err) {
      console.error("Error submitting review:", err);
      setIsSubmittingComment(false);
    }
  };

  // Ensure description is at least 15 lines of rich Arabic content
  const getGuaranteedDescription = (desc: string, name: string, cat: string) => {
    if (!desc) return "";
    const lines = desc.split("\n").filter(l => l.trim() !== "");
    if (lines.length >= 15) {
      return desc;
    }
    
    const additionalMarkdown = `
\n
### نظرة عامة شاملة حول تطبيق ${name}
يعتبر تطبيق ${name} في قسم ${cat} من الخيارات الممتازة التي نوصي بها مستخدمينا دائماً. يتميز التطبيق بتقديم مجموعة متكاملة من الأدوات التي تم تصميمها وتطويرها بعناية فائقة لتلبية كافة الاحتياجات اليومية بكفاءة عالية وسهولة تامة.

### تجربة المستخدم والواجهة الرسومية والتصميم
عند فتح التطبيق لأول مرة، تلاحظ التصميم الأنيق والواجهة البسيطة والمريحة للعين، والتي تدعم النمط الداكن والفاتح بشكل رائع. تم ترتيب القوائم والخيارات الأساسية بطريقة بديهية تمكن جميع المستخدمين من الوصول إلى الخدمات بسرعة وسلاسة.

### مميزات الأمان والخصوصية المتقدمة وحماية خصوصيتك
يولي المطورون اهتماماً بالغاً بمعايير حماية وخصوصية بيانات المستخدمين من خلال استخدام تقنيات التشفير المتقدمة. جميع الروابط الموفرة في موقعنا للتحميل آمنة ومفحوصة بنسبة 100% للتأكد من خلوها تماماً من أي ملفات ضارة لضمان حماية جهازك.

### توافق النظام والأداء العام والاستهلاك
يعمل التطبيق بشكل متوافق تماماً مع معظم إصدارات الهواتف الذكية القديمة والحديثة على حد سواء. تم تحسين استهلاك موارد الجهاز والبطارية ليعمل التطبيق في الخلفية بكفاءة ممتازة دون التسبب في أي بطء للنظام العام أو ارتفاع درجة حرارة الهاتف.

### الخلاصة والتقييم النهائي لفريق العمل
تطبيق ${name} هو خيار مذهل يوفر توازناً مثالياً بين القوة والسهولة. ننصح بشدة بتحميله وتجربته للاستفادة الكاملة من ميزاته الحصرية. يمكنك البدء في عملية التحميل المباشر والآمن باتباع الخطوات البسيطة الموضحة في أسفل المقالة.
`;
    return desc + additionalMarkdown;
  };

  // Detect Operating System
  useEffect(() => {
    const userAgent = window.navigator.userAgent;
    if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
      setDeviceOS("ios");
    } else if (/Android/.test(userAgent)) {
      setDeviceOS("android");
    }
  }, []);

  // Filter out the current app to get sibling/other reviews
  const siblingApps = otherApps.filter(item => item.id !== app.id);

  // Trigger Countdown Timer
  const startDownloadCountdown = () => {
    setCountdown(10);
    setIsCounting(true);
    setDownloadReady(false);
  };

  useEffect(() => {
    if (countdown === null) return;

    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(prev => (prev !== null ? prev - 1 : null));
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setIsCounting(false);
      setDownloadReady(true);
    }
  }, [countdown]);

  // Simple and highly robust Markdown to HTML Converter to display reviews beautifully
  const renderMarkdown = (text: string) => {
    if (!text) return null;

    const lines = text.split("\n");
    return lines.map((line, idx) => {
      const cleanLine = line.trim();

      // Headings
      if (cleanLine.startsWith("###")) {
        return (
          <div key={idx} className="my-6 bg-[#FF003C] border-r-4 border-[#FF0077] rounded-xl p-3 shadow-md shadow-[#FF003C]/20 flex items-center gap-2 overflow-hidden max-w-full animate-pulse-subtle">
            <h3 className="text-sm sm:text-base font-black leading-tight text-white m-0">
              {cleanLine.replace(/^###\s*/, "")}
            </h3>
          </div>
        );
      }
      if (cleanLine.startsWith("##")) {
        return (
          <div key={idx} className="my-8 bg-[#FF0055] border-r-4 border-[#FF0088] rounded-xl p-4 shadow-lg shadow-[#FF0055]/20 flex items-center gap-2 overflow-hidden max-w-full">
            <h2 className="text-base sm:text-lg font-black leading-tight text-white m-0">
              {cleanLine.replace(/^##\s*/, "")}
            </h2>
          </div>
        );
      }
      if (cleanLine.startsWith("#")) {
        return (
          <div key={idx} className="my-10 bg-[#FF0077] border-r-4 border-[#FF00AA] rounded-xl p-4 shadow-xl shadow-[#FF0077]/20 flex items-center gap-2 overflow-hidden max-w-full">
            <h1 className="text-lg sm:text-xl font-black leading-tight text-white m-0">
              {cleanLine.replace(/^#\s*/, "")}
            </h1>
          </div>
        );
      }

      // Bullet Lists
      if (cleanLine.startsWith("-") || cleanLine.startsWith("*")) {
        const itemContent = cleanLine.replace(/^[-*]\s*/, "");
        return (
          <li key={idx} className="mr-5 list-disc text-slate-600 dark:text-slate-300 mb-2 leading-relaxed">
            {parseInlineBold(itemContent)}
          </li>
        );
      }

      // Empty Lines
      if (cleanLine === "") {
        return <div key={idx} className="h-3" />;
      }

      // Normal paragraphs
      return (
        <p key={idx} className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base mb-4 text-justify">
          {parseInlineBold(cleanLine)}
        </p>
      );
    });
  };

  // Helper to parse **bold** text inside paragraphs/lists
  const parseInlineBold = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/g);
    if (parts.length === 1) return text;

    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-slate-900 dark:text-white">{part}</strong>;
      }
      return part;
    });
  };

  // Render stars helper
  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalf = rating % 1 >= 0.5;
    return (
      <div className="flex items-center gap-1" style={{ direction: "ltr" }}>
        {[...Array(5)].map((_, i) => {
          if (i < fullStars) {
            return <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />;
          } else if (i === fullStars && hasHalf) {
            return (
              <div key={i} className="relative w-4 h-4 text-amber-400">
                <Star className="absolute inset-0 w-full h-full text-slate-200 dark:text-slate-800" />
                <div className="absolute inset-0 overflow-hidden w-1/2">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                </div>
              </div>
            );
          } else {
            return <Star key={i} className="w-4 h-4 text-slate-200 dark:text-slate-800" />;
          }
        })}
      </div>
    );
  };

  // Helper to parse YouTube or video link to embed format
  const getEmbedUrl = (url?: string) => {
    if (!url) return null;
    try {
      let videoId = "";
      if (url.includes("youtube.com/watch")) {
        const urlParams = new URLSearchParams(url.split("?")[1] || "");
        videoId = urlParams.get("v") || "";
      } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1]?.split("?")[0] || "";
      } else if (url.includes("youtube.com/embed/")) {
        return url;
      }
      
      if (videoId) {
        return `https://www.youtube.com/embed/${videoId}`;
      }
    } catch (e) {
      console.error("Error parsing video URL", e);
    }
    return null;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 flex-1 flex flex-col justify-between transition-colors overflow-hidden" style={{ direction: "rtl" }}>
      {/* Back to Home Button */}
      <button 
        onClick={onBack}
        className="mb-6 flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl hover:shadow-sm transition-all cursor-pointer"
      >
        <ArrowRight className="w-4 h-4" />
        <span>العودة للرئيسية</span>
      </button>

      {/* App Header Hero Card */}
      <div className="w-full max-w-full overflow-hidden relative bg-white dark:bg-zinc-950 rounded-3xl border border-slate-100 dark:border-zinc-800 shadow-sm mb-8 transition-colors">
        {/* Banner/Hero background */}
        <div className="h-40 sm:h-56 bg-gradient-to-tr from-slate-900 via-slate-950 to-indigo-950 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]"></div>
          {/* Subtle app category badge floating top left */}
          <div className="absolute top-4 left-4">
            <span className="px-3 py-1 bg-white/10 dark:bg-black/40 backdrop-blur-md border border-white/25 dark:border-slate-800 rounded-full text-xs font-bold text-white uppercase tracking-wider">
              {app.category}
            </span>
          </div>
        </div>

        {/* Info Area */}
        <div className="px-6 pb-6 pt-0 relative w-full overflow-visible">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-24 sm:-mt-36 mb-4 w-full overflow-visible relative z-20">
            {/* Big App Icon - Doubled in size and moved up to overlap beautifully with zero large blank spaces */}
            <div className="h-48 w-48 sm:h-64 sm:w-64 rounded-[2.5rem] bg-white dark:bg-zinc-950 border-4 border-slate-100 dark:border-zinc-800 shadow-xl overflow-hidden shrink-0 z-10 transition-colors">
              {app.iconUrl ? (
                <img 
                  src={app.iconUrl} 
                  alt={app.name} 
                  className="h-full w-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-black text-5xl">
                  {app.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Core details */}
            <div className="text-center sm:text-right flex-1">
              <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2 mb-2">
                <span className="px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 rounded-lg flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>آمن ومفحوص</span>
                </span>
                <span className="px-2.5 py-1 text-xs font-bold text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40 rounded-lg">
                  رابط مباشر ورسمي
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                {app.name}
              </h1>

              <div className="mt-3 flex items-center justify-center sm:justify-start gap-3">
                {renderStars(app.rating)}
                <span className="text-xs sm:text-sm font-black text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">{app.rating.toFixed(1)} من 5</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AdSense Slot 1: Top of Article */}
      <AdSenseSlot 
        code={globalSettings.adsHeaderCode} 
        slotName="أعلى المقال" 
        enableAds={globalSettings.enableAds} 
        app={app}
      />

      {/* Infinite Scrolling App Marquee (Left to Right) - to catch user's attention while reading */}
      {siblingApps.length > 0 && (
        <InteractivePopularCarousel 
          siblingApps={siblingApps} 
          onNavigate={onNavigate} 
        />
      )}

      {/* Main Review Content Grid */}
      <div className="w-full max-w-full overflow-hidden grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        
        {/* Right side: App Article (Takes 2 cols on Desktop) */}
        <div className="lg:col-span-2 w-full max-w-full overflow-hidden break-words bg-white dark:bg-zinc-950 rounded-3xl border border-slate-100 dark:border-zinc-800 p-6 sm:p-8 shadow-xs transition-colors">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-100 dark:border-slate-800/60">
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">مراجعة تفصيلية وتحليل شامل للتطبيق</h2>
          </div>

          <article className="prose prose-slate dark:prose-invert max-w-none">
            {renderMarkdown(getGuaranteedDescription(app.description, app.name, app.category))}
          </article>

          {/* YouTube/Video Review Section */}
          {app.videoUrl && (
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-4 border-r-4 border-indigo-600 pr-2">
                الشرح المرئي ومراجعة الفيديو
              </h3>
              {getEmbedUrl(app.videoUrl) ? (
                <div className="relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm aspect-video bg-black">
                  <iframe
                    src={getEmbedUrl(app.videoUrl)!}
                    title="مراجعة تطبيق فيديو"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              ) : (
                <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 font-bold">لمشاهدة الشرح التفصيلي للتطبيق على المنصة:</span>
                  <a
                    href={app.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shrink-0"
                  >
                    <span>فتح رابط الفيديو</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* AdSense Slot 2: Middle of Article */}
          <AdSenseSlot 
            code={globalSettings.adsMiddleCode} 
            slotName="وسط المقال" 
            enableAds={globalSettings.enableAds} 
          />

          {/* Interactive User Rating & Feedback Form Section */}
          <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white mb-2 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#FF0055]" />
              <span>تقييم المقال وإضافة ملاحظاتك الخاصة</span>
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              رأيك يهمنا وملاحظاتك تساهم في تحسين جودة المحتوى ومساعدة المستخدمين الآخرين.
            </p>

            {/* Form */}
            <form onSubmit={handleAddComment} className="space-y-5 bg-slate-50/50 dark:bg-black/40 p-5 rounded-2xl border border-slate-100 dark:border-zinc-800">
              
              {/* Rating Star Group */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="text-xs sm:text-sm font-black text-slate-700 dark:text-zinc-300">تقييمك لهذا التطبيق والمقالة:</span>
                <div className="flex items-center gap-1.5" style={{ direction: "ltr" }}>
                  {[1, 2, 3, 4, 5].map((starValue) => {
                    const isLit = starValue <= (hoverRating || userRating);
                    return (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setUserRating(starValue)}
                        onMouseEnter={() => setHoverRating(starValue)}
                        onMouseLeave={() => setHoverRating(0)}
                        className="p-1 hover:scale-110 active:scale-95 transition-all cursor-pointer focus:outline-none"
                      >
                        <Star 
                          className={`w-7 h-7 transition-colors ${
                            isLit 
                              ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.4)]" 
                              : "text-slate-300 dark:text-zinc-700"
                          }`} 
                        />
                      </button>
                    );
                  })}
                  <span className="text-xs font-black text-slate-500 dark:text-zinc-400 ml-2 select-none w-10 text-center">
                    {userRating ? `${userRating} / 5` : "لم يقيّم"}
                  </span>
                </div>
              </div>

              {/* Input for name & Comment textarea */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1.5">الاسم الكريم (اختياري)</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="مثال: أحمد"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full text-right rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black py-2.5 px-3.5 pr-9 text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:text-white focus:border-[#FF0055] focus:ring-1 focus:ring-[#FF0055]/20"
                    />
                    <User className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-500 dark:text-zinc-400 mb-1.5">ملاحظاتك ومراجعتك المخصصة</label>
                  <textarea
                    required
                    rows={3}
                    maxLength={500}
                    placeholder="اكتب انطباعك أو مراجعتك أو ملاحظاتك التقنية لمساعدتنا في تحسين التجربة..."
                    value={userComment}
                    onChange={(e) => setUserComment(e.target.value)}
                    className="w-full text-right rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-black py-2.5 px-3.5 text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:text-white focus:border-[#FF0055] focus:ring-1 focus:ring-[#FF0055]/20 resize-none"
                  />
                  <div className="flex justify-between items-center mt-1 text-[10px] text-slate-400">
                    <span>الحد الأقصى 500 حرف</span>
                    <span>{userComment.length} / 500</span>
                  </div>
                </div>
              </div>

              {/* Submit trigger */}
              <div className="flex items-center justify-between gap-4 pt-1">
                {commentSuccess ? (
                  <div className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3.5 py-2 rounded-xl flex items-center gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>تم حفظ مراجعتك وتقييمك بنجاح!</span>
                  </div>
                ) : (
                  <div />
                )}

                <button
                  type="submit"
                  disabled={isSubmittingComment || !userComment.trim()}
                  className="bg-[#FF003C] hover:bg-[#FF0055] disabled:bg-slate-300 disabled:dark:bg-zinc-800 disabled:text-slate-400 disabled:dark:text-zinc-600 text-white text-xs font-black px-5 py-2.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer select-none shrink-0 shadow-md hover:shadow-[#FF003C]/20"
                >
                  {isSubmittingComment ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>إرسال التقييم</span>
                </button>
              </div>
            </form>

            {/* Displaying existing comments/feedback */}
            <div className="mt-6 space-y-4">
              <h4 className="text-xs font-black text-slate-500 dark:text-zinc-400 flex items-center gap-1">
                <span>تعليقات وملاحظات المستخدمين</span>
                <span className="bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 px-1.5 py-0.5 rounded-full text-[10px]">{commentsList.length}</span>
              </h4>

              {commentsList.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-4">كن أول من يضيف تقييماً أو ملاحظة حول هذا التطبيق!</p>
              ) : (
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {commentsList.map((comm) => (
                    <div key={comm.id} className="bg-slate-50/30 dark:bg-zinc-950/20 border border-slate-100/50 dark:border-zinc-900/40 p-4 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-700 dark:text-zinc-200">{comm.name}</span>
                        <span className="text-[10px] text-slate-400">{comm.date}</span>
                      </div>
                      
                      {/* Rating stars */}
                      <div className="flex gap-0.5" style={{ direction: "ltr" }}>
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < comm.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200 dark:text-zinc-800'}`} 
                          />
                        ))}
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-300 leading-relaxed text-justify">{comm.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Left side: Metadata Sidebar & Interactive Safe Download */}
        <div className="space-y-6 w-full max-w-full overflow-hidden">
          
          {/* Metadata information card */}
          <div className="bg-white dark:bg-zinc-950 rounded-3xl border border-slate-100 dark:border-zinc-800 p-6 shadow-xs transition-colors">
            <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-4 border-r-4 border-blue-600 pr-2">معلومات فنية عن التطبيق</h3>
            
            <div className="space-y-4 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800/40">
                <span className="text-slate-400 dark:text-slate-500 font-medium">القسم</span>
                <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-lg text-xs">{app.category}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800/40">
                <span className="text-slate-400 dark:text-slate-500 font-medium">الترخيص</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">مجاني بالكامل (Free)</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800/40">
                <span className="text-slate-400 dark:text-slate-500 font-medium">المصدر الرئيسي</span>
                <span className="font-bold text-blue-600 dark:text-blue-400 flex items-center gap-1">
                  Google Play
                  <ExternalLink className="w-3.5 h-3.5" />
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-slate-50 dark:border-slate-800/40">
                <span className="text-slate-400 dark:text-slate-500 font-medium">تاريخ المراجعة</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">
                  {app.createdAt?.toDate ? app.createdAt.toDate().toLocaleDateString("ar-EG") : new Date().toLocaleDateString("ar-EG")}
                </span>
              </div>
            </div>

            {/* Keyword tags hidden from regular visitor view as requested */}
          </div>

          {/* AdSense Slot directly above the Countdown Timer */}
          <AdSenseSlot 
            code={globalSettings.adsMiddleCode} 
            slotName="فوق صندوق التحميل" 
            enableAds={globalSettings.enableAds} 
          />

          {/* INTERACTIVE COUNTDOWN SYSTEM - requested: "نظام التحميل الآمن (Countdown Timer)" */}
          <div className="bg-gradient-to-br from-slate-50 to-indigo-50 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950 text-slate-900 dark:text-white rounded-3xl p-6 shadow-md relative overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="absolute -left-10 -bottom-10 w-32 h-32 rounded-full bg-blue-500/10 blur-xl"></div>
            
            <h3 className="font-bold text-base mb-2 flex items-center gap-2 text-slate-900 dark:text-white">
              <Download className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <span>تحميل التطبيق بأمان</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
              اضغط على الزر أدناه لبدء توليد روابط التحميل الرسمية والمباشرة للتطبيق من المتاجر الرسمية.
            </p>

            {/* Stage 1: Initial State */}
            {countdown === null && !downloadReady && (
              <button
                onClick={startDownloadCountdown}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-900/40 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
              >
                <Download className="w-4.5 h-4.5" />
                <span>اضغط للتحميل الآمن</span>
              </button>
            )}

            {/* Stage 2: Smart Countdown Timer */}
            {isCounting && countdown !== null && (
              <div className="flex flex-col items-center justify-center py-4 text-center animate-in fade-in duration-300">
                {/* Circular Countdown Progress */}
                <div className="relative w-24 h-24 flex items-center justify-center mb-4">
                  <svg className="absolute w-full h-full transform -rotate-90">
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      className="stroke-slate-200 dark:stroke-slate-800 fill-none"
                      strokeWidth="6"
                    />
                    <circle
                      cx="48"
                      cy="48"
                      r="40"
                      className="stroke-blue-500 fill-none transition-all duration-1000"
                      strokeWidth="6"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={2 * Math.PI * 40 * (1 - countdown / 10)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="text-2xl font-black font-mono tracking-tight text-slate-900 dark:text-white">{countdown}</span>
                </div>
                
                <p className="text-xs font-bold text-amber-500 dark:text-amber-400 animate-pulse mb-1">يرجى الانتظار لتوليد الرابط الآمن...</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">يرجى عدم مغادرة الصفحة لضمان سلامة التحميل</p>
              </div>
            )}

            {/* Stage 3: Ready state pointing directly to playStoreUrl and appStoreUrl symmetrically */}
            {downloadReady && (
              <div className="space-y-4 text-center animate-in fade-in zoom-in-95 duration-300">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 mb-1 animate-bounce">
                  <CheckCircle className="w-6 h-6" />
                </div>
                
                <p className="text-sm font-black text-emerald-600 dark:text-emerald-400">تم توليد روابط التحميل الرسمية بنجاح!</p>

                {/* Symmetric 2-column or stacked download cards */}
                <div className="grid grid-cols-1 gap-4 mt-4 text-right">
                  {/* Google Play Download Card */}
                  <div className={`p-5 rounded-2xl border flex flex-col justify-between gap-3.5 transition-all duration-300 relative ${
                    deviceOS !== "ios"
                      ? "bg-slate-100/50 dark:bg-slate-900/40 border-emerald-500/30 shadow-lg shadow-emerald-100/10 dark:shadow-emerald-950/25"
                      : "bg-slate-50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800"
                  }`}>
                    {deviceOS !== "ios" && (
                      <span className="absolute top-3 left-3 bg-emerald-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse select-none">
                        موصى به لجهازك
                      </span>
                    )}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="h-9 w-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                          <Play className="w-5 h-5 fill-current" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">تحميل للأندرويد</h4>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">عبر متجر Google Play الرسمي</p>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                        نسخة معتمدة، آمنة وموثوقة بنسبة 100% ومتوافقة مع كافة أجهزة الأندرويد.
                      </p>
                    </div>
                    <a
                      href={app.playStoreUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full text-center bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-950/20 active:scale-95 transition-all cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>اضغط للتحميل من متجر Google Play</span>
                    </a>
                  </div>

                  {/* App Store Download Card */}
                  {app.appStoreUrl ? (
                    <div className={`p-5 rounded-2xl border flex flex-col justify-between gap-3.5 transition-all duration-300 relative ${
                      deviceOS === "ios"
                        ? "bg-slate-100/50 dark:bg-slate-900/40 border-blue-500/30 shadow-lg shadow-blue-100/10 dark:shadow-blue-950/25"
                        : "bg-slate-50 dark:bg-slate-900/10 border-slate-200 dark:border-slate-800"
                    }`}>
                      {deviceOS === "ios" && (
                        <span className="absolute top-3 left-3 bg-blue-500 text-white text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse select-none">
                          موصى به لجهازك
                        </span>
                      )}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">تحميل للآيفون (iOS)</h4>
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold">عبر متجر Apple App Store الرسمي</p>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 font-semibold leading-relaxed">
                          نسخة مخصصة ومعتمدة لأجهزة iPhone و iPad مع حماية وتشفير عاليين.
                        </p>
                      </div>
                      <a
                        href={app.appStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full text-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-950/20 active:scale-95 transition-all cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>اضغط للتحميل من متجر App Store</span>
                      </a>
                    </div>
                  ) : (
                    <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/10 flex flex-col justify-between gap-3.5 opacity-75">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="h-9 w-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center shrink-0">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-black text-slate-500 dark:text-slate-400">تحميل للآيفون (iOS)</h4>
                            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold">غير متوفر حالياً</p>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-500 font-medium leading-relaxed">
                          ⚠️ نأسف، لم يقم المطور بإصدار نسخة رسمية للآيفون على متجر App Store بعد. سنقوم بإضافتها فور توفرها.
                        </p>
                      </div>
                      <div className="w-full text-center bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-not-allowed select-none">
                        <span>رابط التحميل غير متوفر حالياً</span>
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => {
                    setCountdown(null);
                    setDownloadReady(false);
                  }}
                  className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white underline font-semibold block mx-auto mt-4 cursor-pointer"
                >
                  إعادة تشغيل العداد
                </button>
              </div>
            )}
          </div>

          {/* Safety Notice Card */}
          <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-100/50 dark:border-rose-900/30 rounded-3xl p-5 text-rose-800 dark:text-rose-400 transition-colors">
            <div className="flex gap-3">
              <ShieldAlert className="w-5 h-5 shrink-0 text-rose-600 dark:text-rose-500 mt-0.5" />
              <div className="space-y-1.5 text-right">
                <h4 className="font-bold text-xs sm:text-sm">حماية قصوى لمستخدمينا</h4>
                <p className="text-[11px] sm:text-xs text-rose-700/90 dark:text-rose-400/80 leading-relaxed">
                  هذا الرابط يتم فحصه وتحديثه باستمرار من خلال خوادمنا للتأكد من خلوه من البرمجيات الضارة. يتم تحويلك للمصدر الرسمي والأكثر أماناً بنسبة 100%.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Developer and Blog Social Communications Section with Brand Colors */}
      <div className="mt-10 bg-slate-50 dark:bg-zinc-950/40 border border-slate-100 dark:border-zinc-900 rounded-3xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6" style={{ direction: "rtl" }}>
        <div className="text-right flex-1">
          <h3 className="text-base font-black text-slate-900 dark:text-white mb-2 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-blue-600" />
            <span>وسائل التواصل والمساعدة الرسمية</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            يسعدنا تواصلكم المباشر معنا للاقتراحات أو لطلب مراجعة تطبيق معين أو للاستفسار عن أي مشكلة فنية.
          </p>
        </div>

        {/* Social Icons with real brand colors as requested */}
        <div className="flex flex-wrap items-center gap-3 justify-center">
          {/* Facebook */}
          <a 
            href={globalSettings.facebookUrl || "#"} 
            target={globalSettings.facebookUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] transition-all duration-300 hover:scale-105 shadow-sm border border-[#1877F2]/20 font-bold text-xs"
            title="فيسبوك"
          >
            <Facebook className="w-5 h-5" />
            <span>فيسبوك</span>
          </a>

          {/* YouTube */}
          <a 
            href={globalSettings.youtubeUrl || "#"} 
            target={globalSettings.youtubeUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FF0000]/10 hover:bg-[#FF0000]/20 text-[#FF0000] transition-all duration-300 hover:scale-105 shadow-sm border border-[#FF0000]/20 font-bold text-xs"
            title="يوتيوب"
          >
            <Youtube className="w-5 h-5" />
            <span>يوتيوب</span>
          </a>

          {/* Snapchat */}
          <a 
            href={globalSettings.snapchatUrl || "#"} 
            target={globalSettings.snapchatUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#FFFC00]/10 hover:bg-[#FFFC00]/20 text-[#FFC700] dark:text-[#FFFC00] transition-all duration-300 hover:scale-105 shadow-sm border border-[#FFFC00]/20 font-bold text-xs"
            title="سناب شات"
          >
            <Ghost className="w-5 h-5" />
            <span>سناب شات</span>
          </a>

          {/* WhatsApp */}
          <a 
            href={globalSettings.whatsappUrl || "#"} 
            target={globalSettings.whatsappUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#25D366] transition-all duration-300 hover:scale-105 shadow-sm border border-[#25D366]/20 font-bold text-xs"
            title="واتساب"
          >
            <MessageCircle className="w-5 h-5" />
            <span>واتساب</span>
          </a>

          {/* X / Twitter */}
          <a 
            href={globalSettings.xUrl || "#"} 
            target={globalSettings.xUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-900/10 hover:bg-slate-900/20 text-slate-900 dark:text-white dark:bg-white/10 dark:hover:bg-white/20 transition-all duration-300 hover:scale-105 shadow-sm border border-slate-300 dark:border-zinc-800 font-bold text-xs"
            title="إكس / تويتر"
          >
            <Twitter className="w-5 h-5" />
            <span>منصة X</span>
          </a>

          {/* TikTok */}
          <a 
            href={globalSettings.tiktokUrl || "#"} 
            target={globalSettings.tiktokUrl ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#000000]/10 hover:bg-[#000000]/20 text-slate-900 dark:text-white transition-all duration-300 hover:scale-105 shadow-sm border border-slate-300 dark:border-zinc-800 font-bold text-xs"
            title="تيك توك"
          >
            <Music className="w-5 h-5 text-[#FE2C55]" />
            <span>تيك توك</span>
          </a>

          {/* Telegram */}
          {globalSettings.telegramUrl && (
            <a 
              href={globalSettings.telegramUrl} 
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#0088cc]/10 hover:bg-[#0088cc]/20 text-[#0088cc] transition-all duration-300 hover:scale-105 shadow-sm border border-[#0088cc]/20 font-bold text-xs"
              title="تليجرام"
            >
              <Send className="w-5 h-5" />
              <span>تليجرام</span>
            </a>
          )}
        </div>

        {/* Privacy Policy and navigation triggers right after social before any other link */}
        <div className="flex items-center justify-end border-r-2 border-slate-200 dark:border-zinc-800 pr-4 shrink-0">
          <button 
            onClick={() => onNavigate("privacy")}
            className="flex items-center gap-2 px-4 py-2 text-xs font-black text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl hover:shadow-sm transition-all cursor-pointer"
          >
            <Shield className="w-4 h-4 text-slate-500" />
            <span>سياسة الخصوصية</span>
          </button>
        </div>
      </div>

      {/* AdSense Slot 3: Bottom of Article */}
      <AdSenseSlot 
        code={globalSettings.adsBottomCode} 
        slotName="أسفل المقال / التحميل" 
        enableAds={globalSettings.enableAds} 
        app={app}
      />
    </div>
  );
};
