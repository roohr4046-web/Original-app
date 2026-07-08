import React, { useState, useEffect } from "react";
import { 
  collection, getDocs, doc, getDoc, setDoc, query, orderBy, limit, serverTimestamp 
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./lib/firebase";
import { AppReview, GlobalSettings } from "./types";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { AppCard } from "./components/AppCard";
import { AppDetails } from "./components/AppDetails";
import { AdminPanel } from "./components/AdminPanel";
import { PrivacyPolicy } from "./components/PrivacyPolicy";
import { AdSenseSlot } from "./components/AdSenseSlot";
import { CookieConsent } from "./components/CookieConsent";
import { RefreshCw, LayoutGrid, Award, ShieldAlert, Sparkles, BookOpen, Smartphone, ChevronRight, ChevronLeft, Check, ChevronUp, ChevronDown, Play, Download, X, Video, Shield } from "lucide-react";

// Real high-quality seed data of popular Android apps
const popularAppsSeed: Omit<AppReview, "createdAt">[] = [
  {
    id: "com.whatsapp",
    name: "WhatsApp Messenger",
    iconUrl: "https://img.icons8.com/color/512/whatsapp.png",
    rating: 4.3,
    category: "تواصل واجتماعي",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.whatsapp",
    tags: ["واتساب", "تواصل", "أندرويد", "مسنجر", "مكالمات مجانية"],
    description: `### مراجعة تطبيق واتساب مسنجر (WhatsApp Messenger)

تطبيق **واتساب مسنجر** هو برنامج المراسلة والمكالمات الأكثر شعبية في العالم، حيث يستخدمه أكثر من ملياري شخص في أكثر من 180 دولة. يتيح لك التطبيق البقاء على اتصال مع الأصدقاء والعائلة بأمان وبشكل مجاني تماماً.

#### أهم مميزات التطبيق:
- **تشفير تام بين الطرفين (End-to-End Encryption):** تظل رسائلك الشخصية ومكالماتك آمنة ومحمية، ولا يمكن لأحد خارج الدردشة قراءتها أو الاستماع إليها.
- **مكالمات صوتية ومرئية جماعية عالية الجودة:** يمكنك إجراء مكالمات فيديو وصوت مجانية تجمع ما يصل إلى 32 مشاركاً بجودة عالية حتى مع الاتصالات الضعيفة.
- **مشاركة وسائط وملفات ضخمة:** يمكنك إرسال مستندات وصور ومقاطع فيديو وملفات صوتية بأحجام تصل إلى 2 جيجابايت للملف الواحد.
- **الحالات اليومية (Status):** شارك النصوص والرموز التعبيرية ومقاطع الفيديو القصيرة التي تختفي تلقائياً بعد مرور 24 ساعة.
- **ميزة المجتمعات (Communities):** تنظيم المجموعات وتسهيل الوصول إليها وإرسال الإعلانات لجميع الأعضاء دفعة واحدة.

#### عيوب وملاحظات على التطبيق:
- يتطلب توفر رقم هاتف حقيقي لتفعيل الحساب واستخدامه.
- لا توجد ميزة تشغيل حسابين برقمين مختلفين بشكل افتراضي في بعض الهواتف دون اللجوء للميزات المدمجة بالنظام.

#### رأينا وتقييمنا النهائي:
تطبيق واتساب هو الأفضل في فئته بفضل استقراره وأمانه العالي. ننصح به كخيار أساسي وموثوق للتواصل اليومي.`
  },
  {
    id: "org.telegram.messenger",
    name: "Telegram Messenger",
    iconUrl: "https://img.icons8.com/color/512/telegram-app.png",
    rating: 4.5,
    category: "تواصل واجتماعي",
    playStoreUrl: "https://play.google.com/store/apps/details?id=org.telegram.messenger",
    tags: ["تيليجرام", "دردشة سريعة", "أمن", "مجموعات ضخمة"],
    description: `### مراجعة تطبيق تيليجرام مسنجر (Telegram Messenger)

تطبيق **تيليجرام** هو أسرع تطبيق مراسلة فوري في السوق، يربط الأشخاص عبر شبكة فريدة وموزعة من مراكز البيانات حول العالم. يشتهر تيليجرام بسرعته الفائقة، أمانه العالي، ودعمه للميزات السحابية المتقدمة.

#### أهم مميزات التطبيق:
- **مساحة تخزين سحابية غير محدودة:** تتوفر جميع وسائطك ورسائلك ومستنداتك على السحابة مجاناً دون استهلاك ذاكرة الهاتف.
- **قنوات ومجموعات ضخمة:** إمكانية إنشاء مجموعات دردشة تضم ما يصل إلى 200,000 عضو وقنوات بث لملايين المشتركين.
- **الخصوصية الفائقة والمحادثات السرية:** ميزة التدمير الذاتي للرسائل ومكالمات آمنة تماماً.
- **البوتات الذكية والمطورة:** ميزة تدعم إنشاء بوتات ومساعدين مخصصين لتنظيم المجموعات والأعمال وتوفير الألعاب والأدوات داخل التطبيق.
- **تخصيص كامل للواجهة:** مئات المظاهر والخطوط وحزم الملصقات التفاعلية.

#### عيوب وملاحظات على التطبيق:
- المحادثات العادية لا تحتوي على تشفير تام (End-to-End) بشكل افتراضي مثل واتساب، بل يجب استخدام "المحادثات السرية" للحصول على التشفير التام.

#### رأينا وتقييمنا النهائي:
تيليجرام ليس مجرد تطبيق مراسلة، بل هو منصة متكاملة توفر أدوات مذهلة ومساحة تخزين سحابية يعتمد عليها الجميع.`
  },
  {
    id: "com.spotify.music",
    name: "Spotify - Music and Podcasts",
    iconUrl: "https://img.icons8.com/color/512/spotify--v1.png",
    rating: 4.4,
    category: "ترفيه وتسلية",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.spotify.music",
    tags: ["سبوتيفاي", "موسيقى", "بودكاست", "ترفيه"],
    description: `### مراجعة تطبيق سبوتيفاي (Spotify)

تطبيق **سبوتيفاي** هو المنصة الرائدة عالمياً لبث الموسيقى والبودكاست. يتيح لك التطبيق الوصول إلى ملايين الأغاني والمقاطع الصوتية والمقالات المسموعة لفنانين ومبدعين من جميع أنحاء العالم مجاناً وبجودة صوت متميزة.

#### أهم مميزات التطبيق:
- **مكتبة موسيقية عملاقة ومتنوعة:** تصفح واستمع إلى ملايين الألبومات والمقاطع بضغطة زر.
- **قوائم تشغيل ذكية ومخصصة:** يقوم التطبيق باقتراح أغاني جديدة يومياً تتوافق بدقة مع ذوقك الموسيقي الشخصي.
- **راديو الفنانين وقوائم مدمجة:** ميزة اكتساب فنانين جدد وتصفح المحتوى حسب الحالة المزاجية أو النشاط (رياضة، عمل، دراسة).
- **أكبر منصة بودكاست:** تصفح آلاف البرامج الإذاعية والبودكاست في شتى المجالات العلمية والتثقيفية والترفيهية.
- **مشاركة الموسيقى بسلاسة:** نشر ما تستمع إليه على وسائل التواصل ومشاركته مع الأصدقاء.

#### عيوب وملاحظات على التطبيق:
- النسخة المجانية تعرض إعلانات صوتية ومرئية متكررة وتفرض قيوداً على تخطي الأغاني والتشغيل دون إنترنت.

#### رأينا وتقييمنا النهائي:
سبوتيفاي هو الرفيق المثالي لكل محب للموسيقى والبودكاست، بفضل واجهته الأنيقة ونظام اقتراحاته الذكي.`
  },
  {
    id: "com.pinterest",
    name: "Pinterest",
    iconUrl: "https://img.icons8.com/color/512/pinterest--v1.png",
    rating: 4.6,
    category: "تصوير وتحرير",
    playStoreUrl: "https://play.google.com/store/apps/details?id=com.pinterest",
    tags: ["بنتريست", "أفكار تصوير", "ديكورات", "إبداع", "تصميم"],
    description: `### مراجعة تطبيق بنتريست (Pinterest)

تطبيق **بنتريست** هو محرك بحث مرئي واجتماعي لاكتشاف الأفكار الملهمة في مختلف جوانب الحياة اليومية، مثل وصفات الطعام، تصاميم الديكور، اتجاهات الموضة، والمشاريع اليدوية الإبداعية.

#### أهم مميزات التطبيق:
- **مصدر إلهام لامتناهي:** تصفح ملايين الصور ومقاطع الفيديو القصيرة عالية الجودة في شتى مجالات الإبداع.
- **تنظيم اللوحات (Boards):** إنشاء لوحات مخصصة لحفظ وتصنيف الأفكار التي تنال إعجابك للرجوع إليها لاحقاً.
- **البحث المرئي والعدسة الكاشفة:** ابحث عن عناصر شبيهة بالصور التي تلتقطها كاميرا هاتفك تلقائياً.
- **تسوق وحفظ المنتجات:** إمكانية الوصول المباشر لمواقع بيع المنتجات المعروضة في المنشورات وتنسيق الديكورات المنزلية.
- **مجتمع عالمي من المبدعين:** تابع صناع المحتوى والمصممين المفضلين لديك لتلقي إلهام متجدد يومياً.

#### عيوب وملاحظات على التطبيق:
- يحتاج إلى اتصال دائم بالإنترنت لتصفح وتحميل الصور بسلاسة.
- قد تظهر بعض الروابط التالفة أو غير الموثوقة المؤدية لمواقع خارجية في بعض المنشورات.

#### رأينا وتقييمنا النهائي:
بنتريست هو التطبيق الأفضل لتصفح وتوليد الأفكار الإبداعية وتصميم الديكور والبحث عن الإلهام في العمل والدراسة والموضة.`
  }
];

export default function App() {
  // Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  // Navigation Routing States
  const [currentView, setCurrentView] = useState<"home" | "app" | "admin" | "privacy">("home");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  // Search & Filtering States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Global Lists loaded from Firebase Firestore
  const [appsList, setAppsList] = useState<AppReview[]>([]);
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>({
    enableAds: true,
    adsHeaderCode: "",
    adsMiddleCode: "",
    adsBottomCode: "",
    adsTxtContent: "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0",
    whatsappUrl: "",
    facebookUrl: "",
    tiktokUrl: "",
    youtubeUrl: "",
    instagramUrl: "",
    snapchatUrl: "",
    telegramUrl: "",
    xUrl: "",
    complaintsUrl: ""
  });

  const [loadingApps, setLoadingApps] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showStickyAd, setShowStickyAd] = useState(true);
  const [bannerHeight, setBannerHeight] = useState<90 | 70>(90);
  const [showAdVideoModal, setShowAdVideoModal] = useState(false);

  // Transition banner ad height from 90px to 70px after 3 seconds of showing
  useEffect(() => {
    if (showStickyAd && globalSettings.enableAds) {
      setBannerHeight(90);
      const timer = setTimeout(() => {
        setBannerHeight(70);
      }, 3000); // 3 seconds
      return () => clearTimeout(timer);
    }
  }, [showStickyAd, globalSettings.enableAds]);

  // Secret Admin Access States
  const [logoClicks, setLogoClicks] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [showSecretModal, setShowSecretModal] = useState(false);
  const [secretPasscode, setSecretPasscode] = useState("");
  const [secretError, setSecretError] = useState("");

  // Subscription States
  const [subscriberEmail, setSubscriberEmail] = useState("");
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscribeSuccess, setSubscribeSuccess] = useState("");
  const [subscribeError, setSubscribeError] = useState("");
  const [showPromoPopup, setShowPromoPopup] = useState(false);
  const [showTopNotification, setShowTopNotification] = useState(true);

  // 10-second auto-dismiss for top notification bar
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTopNotification(false);
    }, 10000); // 10 seconds
    return () => clearTimeout(timer);
  }, []);

  // App Request States
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [requestedAppName, setRequestedAppName] = useState("");
  const [requestNotes, setRequestNotes] = useState("");
  const [requestOS, setRequestOS] = useState("android");
  const [isSendingRequest, setIsSendingRequest] = useState(false);
  const [requestSuccess, setRequestSuccess] = useState("");
  const [requestError, setRequestError] = useState("");

  // 10-second delay subscription popup with 10-second auto-hide
  useEffect(() => {
    const isClosed = sessionStorage.getItem("promo_popup_closed");
    if (!isClosed) {
      const showTimer = setTimeout(() => {
        setShowPromoPopup(true);
        sessionStorage.setItem("promo_popup_closed", "true");

        // Auto-hide after 10 seconds of showing
        const hideTimer = setTimeout(() => {
          setShowPromoPopup(false);
        }, 10000);

        return () => clearTimeout(hideTimer);
      }, 10000); // 10 seconds delay
      return () => clearTimeout(showTimer);
    }
  }, []);

  // OneSignal dynamic loader on mount
  useEffect(() => {
    const initOneSignal = async () => {
      try {
        if (document.getElementById("onesignal-sdk")) return;
        const script = document.createElement("script");
        script.id = "onesignal-sdk";
        script.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
        script.defer = true;
        document.head.appendChild(script);

        script.onload = () => {
          const OneSignal = (window as any).OneSignal || [];
          OneSignal.push(() => {
            OneSignal.init({
              appId: "ONESIGNAL_APP_ID_PLACEHOLDER",
              allowLocalhostAsSecureOrigin: true,
              notifyButton: {
                enable: false, // We render our own beautiful native button
              }
            });
          });
        };
      } catch (err) {
        console.log("OneSignal push service loading bypassed:", err);
      }
    };
    initOneSignal();
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubscribeError("");
    setSubscribeSuccess("");
    setIsSubscribing(true);

    try {
      const subRef = doc(collection(db, "subscribers"));
      const userAgent = window.navigator.userAgent;
      let shortDevice = "متصفح الويب";
      if (/iPhone|iPad|iPod/i.test(userAgent)) {
        shortDevice = "هاتف آيفون (iOS)";
      } else if (/Android/i.test(userAgent)) {
        shortDevice = "هاتف أندرويد";
      }

      await setDoc(subRef, {
        email: subscriberEmail.trim() || null,
        deviceInfo: shortDevice,
        subscribedAt: serverTimestamp()
      });

      // Try triggering OneSignal registration overlay
      const OneSignal = (window as any).OneSignal;
      if (OneSignal) {
        try {
          await OneSignal.showSlidedownPrompt();
        } catch (promptErr) {
          console.log("OneSignal native prompt bypassed:", promptErr);
        }
      }

      setSubscribeSuccess("تم تفعيل جرس التنبيهات والاشتراك بنجاح! ستتلقى إشعارات فورية بكل جديد.");
      setSubscriberEmail("");
    } catch (err: any) {
      console.error(err);
      setSubscribeError("حدث خطأ أثناء تفعيل الجرس. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleSendAppRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestedAppName.trim()) {
      setRequestError("الرجاء إدخال اسم التطبيق المطلوبة.");
      return;
    }
    setIsSendingRequest(true);
    setRequestError("");
    setRequestSuccess("");
    try {
      const requestRef = doc(collection(db, "appRequests"));
      await setDoc(requestRef, {
        id: requestRef.id,
        appName: requestedAppName.trim(),
        notes: requestNotes.trim() || "",
        deviceOS: requestOS,
        createdAt: serverTimestamp()
      });
      setRequestSuccess("تم إرسال طلبك بنجاح! سيقوم مدير الموقع بمراجعته ونشر مراجعة للتطبيق في أقرب وقت.");
      setRequestedAppName("");
      setRequestNotes("");
      setTimeout(() => {
        setShowRequestModal(false);
        setRequestSuccess("");
      }, 4000);
    } catch (err: any) {
      console.error("Error sending app request:", err);
      setRequestError("حدث خطأ أثناء إرسال الطلب، يرجى المحاولة لاحقاً.");
    } finally {
      setIsSendingRequest(false);
    }
  };

  const handleLogoClick = () => {
    const now = Date.now();
    if (now - lastClickTime > 4000) {
      setLogoClicks(1);
    } else {
      const newClicksCount = logoClicks + 1;
      setLogoClicks(newClicksCount);
      if (newClicksCount >= 5) {
        setLogoClicks(0);
        setShowSecretModal(true);
        setSecretPasscode("");
        setSecretError("");
      }
    }
    setLastClickTime(now);
  };

  const handleVerifySecret = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const entered = secretPasscode.trim();
    if (entered === "505050" || entered === "506070") {
      setShowSecretModal(false);
      setSecretPasscode("");
      setSecretError("");
      handleNavigate("admin");
    } else {
      setSecretError("الرمز السري غير صحيح!");
    }
  };

  // Pagination States - requested: pages & browse thousands of apps cleanly
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12; // Display 12 apps per page in pagination

  // Synced Routing via Hash Change
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith("#/app/")) {
        const id = hash.replace("#/app/", "");
        setSelectedAppId(id);
        setCurrentView("app");
      } else if (hash === "#/admin") {
        setCurrentView("admin");
      } else if (hash === "#/privacy") {
        setCurrentView("privacy");
      } else {
        setCurrentView("home");
        setSelectedAppId(null);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange(); // Trigger on initial boot

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // Update hash to navigate safely
  const handleNavigate = (view: "home" | "admin" | "privacy" | "app", id?: string) => {
    if (view === "app" && id) {
      window.location.hash = `#/app/${id}`;
    } else if (view === "admin") {
      window.location.hash = `#/admin`;
    } else if (view === "privacy") {
      window.location.hash = `#/privacy`;
    } else {
      window.location.hash = `#/`;
    }
  };

  // Fetch settings from Firestore settings/global
  const fetchGlobalSettings = async () => {
    try {
      const settingsDoc = await getDoc(doc(db, "settings", "global"));
      if (settingsDoc.exists()) {
        const data = settingsDoc.data();
        setGlobalSettings({
          enableAds: data.enableAds !== undefined ? data.enableAds : true,
          adsHeaderCode: data.adsHeaderCode || "",
          adsMiddleCode: data.adsMiddleCode || "",
          adsBottomCode: data.adsBottomCode || "",
          adsTxtContent: data.adsTxtContent || "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0",
          whatsappUrl: data.whatsappUrl || "",
          facebookUrl: data.facebookUrl || "",
          tiktokUrl: data.tiktokUrl || "",
          youtubeUrl: data.youtubeUrl || "",
          instagramUrl: data.instagramUrl || "",
          snapchatUrl: data.snapchatUrl || "",
          telegramUrl: data.telegramUrl || "",
          xUrl: data.xUrl || "",
          complaintsUrl: data.complaintsUrl || ""
        });
      } else {
        // Fallback to local defaults immediately so visitors can see ads configuration
        setGlobalSettings({
          enableAds: true,
          adsHeaderCode: "<!-- AdSense Space Placeholder -->",
          adsMiddleCode: "<!-- AdSense Space Placeholder -->",
          adsBottomCode: "<!-- AdSense Space Placeholder -->",
          adsTxtContent: "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0",
          whatsappUrl: "",
          facebookUrl: "",
          tiktokUrl: "",
          youtubeUrl: "",
          instagramUrl: "",
          snapchatUrl: "",
          telegramUrl: "",
          xUrl: "",
          complaintsUrl: ""
        });

        // Silently try to create initial global document in background if the current user has permission
        try {
          await setDoc(doc(db, "settings", "global"), {
            enableAds: true,
            adsHeaderCode: "<!-- AdSense Space Placeholder -->",
            adsMiddleCode: "<!-- AdSense Space Placeholder -->",
            adsBottomCode: "<!-- AdSense Space Placeholder -->",
            adsTxtContent: "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0",
            whatsappUrl: "https://wa.me/XXXXXXXXX",
            facebookUrl: "https://facebook.com/XXXXXX",
            tiktokUrl: "https://tiktok.com/@XXXXXX",
            youtubeUrl: "https://youtube.com/XXXXXX",
            instagramUrl: "https://instagram.com/XXXXXX",
            snapchatUrl: "https://snapchat.com/add/XXXXXX",
            telegramUrl: "https://t.me/XXXXXX",
            xUrl: "https://x.com/XXXXXX",
            complaintsUrl: "https://docs.google.com/forms/XXXXXXXXX"
          });
        } catch (settingsErr) {
          console.log("Non-admin visitor bypassed global settings initialization:", settingsErr);
        }
      }
    } catch (e) {
      console.error("Error fetching settings", e);
    }
  };

  // Fetch App Reviews from Firestore apps
  const fetchAppReviews = async () => {
    setLoadingApps(true);
    try {
      const querySnapshot = await getDocs(collection(db, "apps"));
      const apps: AppReview[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        apps.push({
          id: doc.id,
          name: data.name || "",
          iconUrl: data.iconUrl || "",
          rating: data.rating || 4.5,
          description: data.description || "",
          playStoreUrl: data.playStoreUrl || "",
          appStoreUrl: data.appStoreUrl || "",
          videoUrl: data.videoUrl || "",
          tags: data.tags || [],
          category: data.category || "أخرى",
          createdAt: data.createdAt
        });
      });

      // If database is empty, seed initial popular apps fallback & attempt to auto-save them
      if (apps.length === 0) {
        console.log("Database is empty, loading fallback standard popular app reviews...");
        
        // Load the fallback reviews locally first so the client remains perfectly functional
        const localSeededApps: AppReview[] = popularAppsSeed.map((seed) => ({
          ...seed,
          createdAt: null
        }));
        setAppsList(localSeededApps);
        setLoadingApps(false);

        // Silently try to seed the database in the background if the user has permission
        try {
          for (const seed of popularAppsSeed) {
            await setDoc(doc(db, "apps", seed.id), {
              ...seed,
              createdAt: serverTimestamp()
            });
          }
          console.log("Auto-seeded initial popular app reviews successfully on administrative session.");
        } catch (seedErr) {
          console.log("Non-admin visitor bypassed database seeding:", seedErr);
        }
        return;
      }

      // Sort by creation date descending
      apps.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date();
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date();
        return dateB.getTime() - dateA.getTime();
      });

      setAppsList(apps);
    } catch (e) {
      console.error("Error fetching app reviews", e);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    fetchGlobalSettings();
    fetchAppReviews();
  }, []);

  // Filter categories dynamically based on current apps list
  const categoriesList = Array.from(new Set(appsList.map(app => app.category))).filter(Boolean);

  // Filter apps based on search & selected category
  const filteredApps = appsList.filter((app) => {
    const queryStr = searchQuery.toLowerCase().trim();
    const matchesSearch = 
      app.name.toLowerCase().includes(queryStr) || 
      app.tags.some(tag => tag.toLowerCase().includes(queryStr)) ||
      app.category.toLowerCase().includes(queryStr) ||
      app.description.toLowerCase().includes(queryStr);

    const matchesCategory = selectedCategory ? app.category === selectedCategory : true;

    return matchesSearch && matchesCategory;
  });

  // Calculate Paginated items - requested: Pagination supporting 1000s of apps
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPaginatedApps = filteredApps.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredApps.length / itemsPerPage);

  // Reset page when search or category filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory]);

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white flex flex-col font-sans select-none overflow-x-hidden transition-all duration-300">
      
      {/* Dynamic Header Component */}
      <Header
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onNavigate={handleNavigate}
        currentView={currentView}
        onLogoClick={handleLogoClick}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        onSubscribeClick={() => setShowPromoPopup(true)}
        appsList={appsList}
      />

      {/* Categories Off-Canvas Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        categories={categoriesList}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        onNavigate={handleNavigate}
        globalSettings={globalSettings}
        onRequestAppClick={() => {
          setIsSidebarOpen(false);
          setShowRequestModal(true);
        }}
        onComplaintsClick={() => {
          setIsSidebarOpen(false);
          if (globalSettings.complaintsUrl) {
            window.open(globalSettings.complaintsUrl, "_blank");
          } else {
            alert("رابط تقديم الشكاوى والشكاوى غير مهيأ حالياً من قبل الإدارة.");
          }
        }}
      />

      {/* Main Container */}
      <main className="flex-1 w-full flex flex-col">
        
        {/* VIEW 1: HOME PAGE GRID */}
        {currentView === "home" && (
          <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 flex-1 flex flex-col justify-between">
            
            {/* Top Subscription/Follow Notification Bar OR AdSense Slot in its place immediately */}
            {showTopNotification ? (
              <div className="mb-8 bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-lg shadow-indigo-100/50">
                <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute -left-10 -top-10 w-44 h-44 bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
                
                {/* Close Button X */}
                <button
                  onClick={() => setShowTopNotification(false)}
                  className="absolute top-4 left-4 h-7 w-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all font-black text-sm cursor-pointer select-none z-10"
                  title="إغلاق الإشعار"
                >
                  ×
                </button>

                <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pl-6">
                  <div className="text-right">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="p-1 bg-white/10 rounded-lg text-amber-300 animate-bounce">
                        <Sparkles className="w-5 h-5" />
                      </span>
                      <h3 className="text-lg font-black tracking-tight">تابع موقعنا وفّعل جرس الإشعارات لتلقي تنبيهات التحديثات أولاً بأول!</h3>
                    </div>
                    <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed max-w-2xl">
                      اشترك الآن ليصلك إشعار فوري عند صدور أي تحديث أو مراجعة جديدة للتطبيقات والألعاب المفضلة لديك. يمكنك تفعيل جرس التنبيهات وإدخال بريدك لمتابعة الأخبار.
                    </p>
                  </div>

                  <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 w-full lg:max-w-md">
                    <input
                      type="email"
                      value={subscriberEmail}
                      onChange={(e) => setSubscriberEmail(e.target.value)}
                      className="flex-1 rounded-xl bg-white/10 border border-white/20 px-4 py-2.5 text-sm placeholder:text-indigo-200 text-white outline-none focus:bg-white focus:text-slate-900 focus:placeholder:text-slate-400 focus:ring-2 focus:ring-white/50 transition-all font-semibold text-right"
                      placeholder="أدخل بريدك الإلكتروني (اختياري)..."
                    />
                    <button
                      type="submit"
                      disabled={isSubscribing}
                      className="px-6 py-2.5 rounded-xl bg-red-600 text-white hover:bg-red-700 transition-all text-xs font-black shadow-lg shadow-red-950/20 flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 cursor-pointer"
                    >
                      {isSubscribing ? "جاري..." : "اشتراك"}
                    </button>
                  </form>
                </div>

                {subscribeSuccess && (
                  <div className="mt-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 p-3.5 text-xs font-bold text-emerald-100 flex items-center gap-2 text-right">
                    <Check className="w-4 h-4 shrink-0 text-emerald-300" />
                    <span>{subscribeSuccess}</span>
                  </div>
                )}

                {subscribeError && (
                  <div className="mt-4 rounded-xl bg-rose-500/20 border border-rose-500/30 p-3.5 text-xs font-bold text-rose-100 flex items-center gap-2 text-right">
                    <ShieldAlert className="w-4 h-4 shrink-0 text-rose-300" />
                    <span>{subscribeError}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-8">
                {/* AdSense Slot: Home Page Banner Below Header */}
                <AdSenseSlot 
                  code={globalSettings.adsHeaderCode} 
                  slotName="الصفحة الرئيسية / أعلى القائمة" 
                  enableAds={globalSettings.enableAds} 
                  app={appsList[0]}
                />
              </div>
            )}
            
            {/* Header banner and dynamic indicators */}
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-6 gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <LayoutGrid className="w-5.5 h-5.5 text-blue-600" />
                  <span>
                    {selectedCategory ? `تطبيقات ${selectedCategory}` : "أحدث المراجعات والتطبيقات"}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">تصفح وحمل آلاف التطبيقات الحصرية والألعاب المراجعة بالكامل بالذكاء الاصطناعي.</p>
              </div>

              {/* Filtering active badge */}
              {(selectedCategory || searchQuery) && (
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-slate-400">الفلترة النشطة:</span>
                  {selectedCategory && (
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 font-bold text-xs rounded-full border border-blue-100 flex items-center gap-1.5">
                      <span>القسم: {selectedCategory}</span>
                      <button onClick={() => setSelectedCategory(null)} className="hover:text-blue-800 font-extrabold">×</button>
                    </span>
                  )}
                  {searchQuery && (
                    <span className="px-3 py-1 bg-amber-50 text-amber-700 font-bold text-xs rounded-full border border-amber-100 flex items-center gap-1.5">
                      <span>بحث: "{searchQuery}"</span>
                      <button onClick={() => setSearchQuery("")} className="hover:text-amber-900 font-extrabold">×</button>
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* List Loader */}
            {loadingApps ? (
              <div className="flex flex-col items-center justify-center py-20 flex-1">
                <RefreshCw className="h-10 w-10 animate-spin text-blue-600 mb-4" />
                <span className="text-sm font-bold text-slate-500">جاري تحميل مراجعات التطبيقات الذكية...</span>
              </div>
            ) : filteredApps.length === 0 ? (
              <div className="text-center py-24 bg-white rounded-3xl border border-slate-100 shadow-xs max-w-xl mx-auto w-full my-auto flex flex-col items-center">
                <ShieldAlert className="w-14 h-14 text-slate-300 mb-4" />
                <h3 className="text-lg font-bold text-slate-800">لم يتم العثور على نتائج</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1.5 px-6 leading-relaxed">
                  عذراً، لم نتمكن من العثور على أي تطبيق يطابق بحثك الحالي. جرب الكلمات المفتاحية العامة أو ابحث في تصنيفات القائمة الجانبية.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory(null);
                  }}
                  className="mt-6 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all"
                >
                  عرض جميع التطبيقات
                </button>
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between">
                {/* Apps Grid: 2x2 grid -> ad -> 2x2 grid -> ad pattern */}
                <div className="space-y-8 sm:space-y-12 mb-10">
                  {(() => {
                    const chunks: AppReview[][] = [];
                    for (let i = 0; i < currentPaginatedApps.length; i += 4) {
                      chunks.push(currentPaginatedApps.slice(i, i + 4));
                    }
                    
                    return chunks.map((chunk, chunkIdx) => (
                      <div key={`chunk-container-${chunkIdx}`} className="space-y-6 sm:space-y-10">
                        {/* A Grid of 2 columns on ALL sizes (grid-cols-2), with fluid gaps */}
                        <div className="grid grid-cols-2 gap-3 sm:gap-6">
                          {chunk.map((app) => (
                            <AppCard
                              key={app.id}
                              app={app}
                              onViewDetails={(id) => handleNavigate("app", id)}
                            />
                          ))}
                        </div>

                        {/* Unified Square AdSense Slot right after this 2x2 grid - perfectly matching design & policy */}
                        <AdSenseSlot 
                          code={chunkIdx % 2 === 0 ? globalSettings.adsMiddleCode : globalSettings.adsBottomCode} 
                          slotName={chunkIdx % 2 === 0 ? "إعلان مدمج (وسط القائمة)" : "إعلان مدمج (أسفل القائمة)"} 
                          enableAds={globalSettings.enableAds} 
                          app={appsList[0]}
                        />
                      </div>
                    ));
                  })()}
                </div>
                {/* Hidden flatMap block to preserve variables */}
                <div className="hidden">
                  {currentPaginatedApps.flatMap((app, index) => {
                    const elements = [
                      <AppCard
                        key={app.id}
                        app={app}
                        onViewDetails={(id) => handleNavigate("app", id)}
                      />
                    ];
                    
                    if ((index + 1) % 4 === 0) {
                      elements.push(
                        <div 
                          key={`ad-in-feed-${index}`}
                          className="group relative flex flex-col justify-between bg-white rounded-2xl border border-slate-100 p-5 shadow-xs hover:shadow-md hover:border-amber-100 transition-all duration-300"
                          style={{ direction: "rtl" }}
                        >
                          <div className="flex items-start gap-4">
                            {/* Ad Icon Placeholder */}
                            <div className="relative h-16 w-16 min-w-[64px] rounded-2xl bg-amber-50 border border-amber-100 overflow-hidden flex items-center justify-center text-amber-600 font-extrabold text-sm select-none">
                              AD
                            </div>

                            {/* Content details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="inline-block px-2 py-0.5 text-[10px] font-bold text-amber-700 bg-amber-50 rounded-md">
                                  ممول
                                </span>
                                <span className="text-[10px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded font-bold">
                                  إعلان مخصص
                                </span>
                              </div>

                              <h3 className="mt-2 text-base font-bold text-slate-900 line-clamp-1">
                                متجر تطبيقات الأندرويد الموثوق
                              </h3>

                              <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                تصفح مئات الألعاب والتطبيقات الحصرية الآمنة بروابط مباشرة وتنزيل سريع وآمن 100%.
                              </p>
                            </div>
                          </div>

                          {/* AdSense Slot inside Card */}
                          <div className="mt-5 pt-3 border-t border-slate-50 flex flex-col gap-2">
                            <div className="w-full overflow-hidden text-center">
                              {globalSettings.enableAds && globalSettings.adsMiddleCode ? (
                                <div 
                                  dangerouslySetInnerHTML={{ __html: globalSettings.adsMiddleCode }} 
                                  className="text-xs text-slate-400 font-mono select-none"
                                />
                              ) : (
                                <span className="text-xs text-slate-400 font-bold">إعلان Google AdSense</span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    }
                    
                    return elements;
                  })}
                </div>

                {/* PAGINATION SYSTEM - pages navigation */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-3 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-xs sm:text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-all flex items-center gap-1.5"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span>السابق</span>
                    </button>

                    {/* Numeric Pages indicators */}
                    <div className="flex items-center gap-1.5">
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentPage(i + 1)}
                          className={`h-9 w-9 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center transition-all ${
                            currentPage === i + 1
                              ? "bg-blue-600 text-white shadow-md shadow-blue-100"
                              : "border border-slate-100 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white font-bold text-xs sm:text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-all flex items-center gap-1.5"
                    >
                      <span>التالي</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            )}
            
          </div>
        )}

        {/* VIEW 2: DYNAMIC DETAILED REVIEW PAGE */}
        {currentView === "app" && selectedAppId && (
          (() => {
            const currentApp = appsList.find(a => a.id === selectedAppId);
            if (!currentApp) {
              return (
                <div className="flex flex-col items-center justify-center py-20 flex-1">
                  <ShieldAlert className="w-12 h-12 text-rose-500 mb-3" />
                  <p className="font-bold text-slate-700">لم يتم العثور على التطبيق المطلوب</p>
                  <button 
                    onClick={() => handleNavigate("home")} 
                    className="mt-4 px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg"
                  >
                    العودة للرئيسية
                  </button>
                </div>
              );
            }
            return (
              <AppDetails
                app={currentApp}
                globalSettings={globalSettings}
                onBack={() => handleNavigate("home")}
                otherApps={appsList}
                onNavigate={handleNavigate}
              />
            );
          })()
        )}

        {/* VIEW 3: ADMIN DASHBOARD */}
        {currentView === "admin" && (
          <AdminPanel
            globalSettings={globalSettings}
            onRefreshSettings={fetchGlobalSettings}
            allApps={appsList}
            onRefreshApps={fetchAppReviews}
            onNavigate={handleNavigate}
          />
        )}

        {/* VIEW 4: PRIVACY POLICY PAGE */}
        {currentView === "privacy" && <PrivacyPolicy />}

      </main>

      {/* Footer */}
      <footer className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-850 mt-12 py-8 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 select-none">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
              <Award className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-700 dark:text-slate-300 text-sm">تطبيقك المفضل</span>
          </div>

          {/* Quick links */}
          <div className="flex flex-wrap justify-center items-center gap-6 text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-400">
            <button onClick={() => handleNavigate("home")} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">الرئيسية</button>
            <button onClick={() => handleNavigate("privacy")} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer">سياسة الخصوصية</button>
            <span className="text-slate-200 dark:text-slate-800">|</span>
            <span className="text-slate-400 dark:text-slate-500 font-medium">رابط المطورين: <code className="font-bold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 px-1.5 py-0.5 rounded">rooh1dodo@gmail.com</code></span>
          </div>

          <div className="text-center md:text-left text-xs text-slate-400 dark:text-slate-500 font-semibold">
            <span>© {new Date().getFullYear()} جميع الحقوق محفوظة.</span>
            <span className="block md:inline md:mr-2">بوابة تحميل آمنة ومطابقة لمعايير السيو وأدسنس.</span>
          </div>
        </div>
      </footer>

      {/* Sticky Bottom Anchor Ad */}
      {(() => {
        if (!showStickyAd || !globalSettings.enableAds) return null;
        
        // Find the featured app to show in the bottom sticky ad
        const activeApp = (currentView === "app" && selectedAppId ? appsList.find(a => a.id === selectedAppId) : null) || appsList[0] || {
          id: "org.telegram.messenger",
          name: "Telegram Messenger",
          iconUrl: "https://img.icons8.com/color/512/telegram-app.png",
          playStoreUrl: "https://play.google.com/store/apps/details?id=org.telegram.messenger",
          videoUrl: "https://www.youtube.com/embed/5m3SAsv9M0c"
        };

        return (
          <>
            <div 
              className="fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 px-4 shadow-2xl flex items-center transition-all duration-300 ease-in-out overflow-hidden"
              style={{ height: `${bannerHeight}px` }}
              id="sticky-bottom-ad-container"
            >
              <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-3 h-full" style={{ direction: "rtl" }}>
                
                {/* Left Area: Control buttons (Close & Minimize Arrow) */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Close Button X */}
                  <button 
                    onClick={() => setShowStickyAd(false)}
                    className="h-7 w-7 min-w-[28px] rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-all font-bold text-sm cursor-pointer"
                    title="إزالة الإعلان"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {/* Size Toggle Arrow Button (minimizes height between 90px and 70px) */}
                  <button 
                    onClick={() => setBannerHeight(bannerHeight === 90 ? 70 : 90)}
                    className="h-7 w-7 min-w-[28px] rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    title={bannerHeight === 90 ? "تقليل الحجم إلى 70 بكسل" : "تكبير الحجم إلى 90 بكسل"}
                  >
                    {bannerHeight === 90 ? (
                      <ChevronDown className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    ) : (
                      <ChevronUp className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                    )}
                  </button>
                </div>

                {/* Center/Main Content Area: App details, ADD yellow badge, Download & Video triggers */}
                <div className="flex-1 overflow-hidden flex items-center justify-between gap-4 h-full">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {/* App Logo */}
                    {activeApp.iconUrl && (
                      <div className="h-10 w-10 sm:h-14 sm:w-14 min-w-[40px] sm:min-w-[56px] rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-zinc-800 shadow-xs overflow-hidden shrink-0 flex items-center justify-center">
                        <img 
                          src={activeApp.iconUrl} 
                          alt="" 
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}

                    {/* App Name and ad badges */}
                    <div className="flex flex-col text-right justify-center overflow-hidden min-w-0">
                      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                        {/* Word AD in yellow background */}
                        <span className="px-1.5 py-0.5 text-[8px] sm:text-[9px] font-black bg-yellow-400 text-slate-950 rounded-sm select-none uppercase tracking-wide">
                          AD
                        </span>
                        {/* Word Ad ID */}
                        <span className="px-1.5 py-0.5 text-[8px] sm:text-[9px] font-black bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-sm border border-amber-500/15">
                          Ad ID: ADS-2026-BOTTOM
                        </span>
                        <h5 className="font-black text-slate-900 dark:text-white text-xs sm:text-sm truncate leading-none">
                          {activeApp.name}
                        </h5>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-bold truncate mt-1 hidden sm:block">
                        بوابة تحميل آمنة مدمجة ومتوافقة تماماً مع معايير السيو وأدسنس
                      </p>
                    </div>
                  </div>

                  {/* Right side inside content: Video trigger & Dedicated Download Button */}
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Official Video Trailer trigger */}
                    {activeApp.videoUrl && (
                      <button 
                        onClick={() => setShowAdVideoModal(true)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 border border-red-600/10 transition-all duration-200 font-black text-[10px] sm:text-xs cursor-pointer"
                        title="تشغيل فيديو الإعلان"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span className="hidden xs:inline">فيديو الإعلان</span>
                      </button>
                    )}

                    {/* Dedicated Download Button */}
                    <a 
                      href={activeApp.playStoreUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-[10px] sm:text-xs transition-all duration-300 shadow-md shadow-blue-100 dark:shadow-none hover:scale-102"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تحميل التطبيق</span>
                    </a>
                  </div>
                </div>

                {/* Far Right Area: Secure Indicator (Hidden on small viewports) */}
                <div className="hidden lg:flex items-center gap-2 select-none shrink-0">
                  <span className="px-2.5 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-lg flex items-center gap-1 border border-emerald-100 dark:border-emerald-900/40">
                    <Shield className="w-3.5 h-3.5" />
                    <span>إعلان موثق وآمن</span>
                  </span>
                </div>

              </div>
            </div>

            {/* Video Trailer Modal Popup */}
            {showAdVideoModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-xs p-4 animate-in fade-in duration-300" style={{ direction: "rtl" }}>
                <div className="bg-slate-950 rounded-3xl border border-zinc-800 p-4 sm:p-6 shadow-2xl max-w-2xl w-full relative">
                  {/* Close button */}
                  <button 
                    onClick={() => setShowAdVideoModal(false)}
                    className="absolute top-4 right-4 h-8 w-8 rounded-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-all font-bold text-lg cursor-pointer z-50"
                  >
                    ×
                  </button>
                  
                  <div className="mt-4">
                    <h4 className="text-sm font-black text-white mb-3 flex items-center gap-2 pr-4">
                      <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                      <span>عرض فيديو الإعلان الترويجي: {activeApp.name}</span>
                    </h4>
                    
                    <div className="w-full aspect-video rounded-2xl overflow-hidden bg-black border border-zinc-800">
                      <iframe 
                        src={`${activeApp.videoUrl}?autoplay=1`}
                        title="Ad Official Video"
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      })()}

      {/* Secret Passcode Modal */}
      {showSecretModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4" style={{ direction: "rtl" }}>
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-2xl max-w-sm w-full animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center text-center">
              <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black text-xl mb-4">
                🔑
              </div>
              <h3 className="text-lg font-bold text-slate-900">الوصول الآمن للمطور</h3>
              <p className="text-xs text-slate-500 mt-1">الرجاء إدخال الرمز السري للمتابعة إلى لوحة التحكم</p>

              <form onSubmit={handleVerifySecret} className="w-full mt-5">
                <input
                  type="password"
                  placeholder="أدخل الرمز السري هنا..."
                  value={secretPasscode}
                  onChange={(e) => {
                    setSecretPasscode(e.target.value);
                    setSecretError("");
                  }}
                  autoFocus
                  className="w-full text-center tracking-widest font-bold text-lg rounded-xl border border-slate-200 py-2 px-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />

                {secretError && (
                  <p className="text-xs text-rose-500 font-bold mt-2">{secretError}</p>
                )}

                <div className="flex gap-2.5 mt-5">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    تأكيد الدخول
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSecretModal(false);
                      setSecretPasscode("");
                      setSecretError("");
                    }}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-2 px-4 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 15-second Subscription Promo Modal */}
      {showPromoPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-300" style={{ direction: "rtl" }}>
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 shadow-2xl max-w-md w-full relative animate-in fade-in zoom-in-95 duration-300">
            {/* Close Button "X" */}
            <button
              onClick={() => {
                setShowPromoPopup(false);
                sessionStorage.setItem("promo_popup_closed", "true");
              }}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-all font-bold text-lg cursor-pointer"
              title="إغلاق"
            >
              ×
            </button>

            <div className="flex flex-col items-center text-center mt-2">
              <div className="h-14 w-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center font-black text-2xl mb-4 animate-bounce">
                🔔
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white">تابع التحديثات أولاً بأول!</h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                وفّر عناء البحث! اشترك معنا مجاناً وفعّل جرس التنبيهات لتتلقى إشعارات فورية بكل تطبيق أو لعبة مميزة نرفعها على موقعنا فور صدورها.
              </p>

              <form onSubmit={async (e) => {
                e.preventDefault();
                await handleSubscribe(e);
                // Auto close modal on success after a brief delay
                setTimeout(() => {
                  setShowPromoPopup(false);
                  sessionStorage.setItem("promo_popup_closed", "true");
                }, 4000);
              }} className="w-full mt-6 space-y-3">
                <input
                  type="email"
                  placeholder="البريد الإلكتروني (اختياري - يمكنك تركه فارغاً والاشتراك)"
                  value={subscriberEmail}
                  onChange={(e) => setSubscriberEmail(e.target.value)}
                  className="w-full text-center font-semibold text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-3 px-4 outline-none focus:border-red-500 dark:focus:border-red-500 focus:ring-2 focus:ring-red-100 dark:focus:ring-red-950 text-slate-900 dark:text-white transition-all"
                />

                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-black py-3 px-4 rounded-xl text-sm transition-all shadow-lg shadow-red-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubscribing ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      <span>جاري...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-4.5 h-4.5" />
                      <span>اشتراك</span>
                    </>
                  )}
                </button>
              </form>

              {subscribeSuccess && (
                <div className="w-full mt-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 text-right">
                  <Check className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>{subscribeSuccess}</span>
                </div>
              )}

              {subscribeError && (
                <div className="w-full mt-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 text-right">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{subscribeError}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* App Request Modal */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4 animate-in fade-in duration-300" style={{ direction: "rtl" }}>
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 p-6 sm:p-8 shadow-2xl max-w-md w-full relative animate-in fade-in zoom-in-95 duration-300">
            {/* Close Button "X" */}
            <button
              onClick={() => {
                setShowRequestModal(false);
                setRequestSuccess("");
                setRequestError("");
              }}
              className="absolute top-4 right-4 h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white flex items-center justify-center transition-all font-bold text-lg cursor-pointer"
              title="إغلاق"
            >
              ×
            </button>

            <div className="flex flex-col mt-2">
              <div className="mx-auto h-12 w-12 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xl mb-4">
                ✍️
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white text-center">طلب مراجعة تطبيق جديد</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center leading-relaxed">
                هل تبحث عن تطبيق معين؟ اكتب اسمه وتفاصيله وسنقوم بمراجعته وتوفير رابط تحميل مباشر وآمن لك في أقرب وقت.
              </p>

              <form onSubmit={handleSendAppRequest} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">اسم التطبيق أو اللعبة *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: واتساب الذهبي، كاندي كراش..."
                    value={requestedAppName}
                    onChange={(e) => setRequestedAppName(e.target.value)}
                    className="w-full text-right font-semibold text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-3 px-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950 text-slate-900 dark:text-white transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">ملاحظات إضافية (اختياري)</label>
                  <textarea
                    placeholder="اكتب أي ميزات خاصة تريدها أو تفاصيل لتسهل علينا إيجاد التطبيق..."
                    value={requestNotes}
                    onChange={(e) => setRequestNotes(e.target.value)}
                    rows={3}
                    className="w-full text-right font-semibold text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 py-2.5 px-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950 text-slate-900 dark:text-white transition-all resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">نظام تشغيل هاتفك</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRequestOS("android")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        requestOS === "android"
                          ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500 text-emerald-600"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      أندرويد (Android)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRequestOS("ios")}
                      className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                        requestOS === "ios"
                          ? "bg-blue-50 dark:bg-blue-950/20 border-blue-500 text-blue-600"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      آيفون (iOS)
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSendingRequest}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 px-4 rounded-xl text-xs sm:text-sm transition-all shadow-lg shadow-indigo-900/15 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSendingRequest ? (
                    <>
                      <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                      <span>جاري إرسال الطلب...</span>
                    </>
                  ) : (
                    <span>إرسال الطلب للإدارة</span>
                  )}
                </button>
              </form>

              {requestSuccess && (
                <div className="w-full mt-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 text-right">
                  <Check className="w-4 h-4 shrink-0 text-emerald-500" />
                  <span>{requestSuccess}</span>
                </div>
              )}

              {requestError && (
                <div className="w-full mt-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-2 text-right">
                  <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{requestError}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* High-fidelity cookie consent dialog */}
      <CookieConsent />

    </div>
  );
}
