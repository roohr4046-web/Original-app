import React, { useState, useEffect } from "react";
import { 
  Lock, Mail, Settings, ShieldAlert, Key, Globe, Plus, Trash2, Edit3, 
  Sparkles, Check, HelpCircle, Eye, Power, Save, RefreshCw, LogOut, CheckCircle,
  MessageSquare, Star
} from "lucide-react";
import { 
  signInWithEmailAndPassword, signOut, onAuthStateChanged, User 
} from "firebase/auth";
import { 
  doc, setDoc, getDoc, collection, getDocs, deleteDoc, updateDoc, serverTimestamp 
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import { AppReview, GlobalSettings } from "../types";

interface AdminPanelProps {
  globalSettings: GlobalSettings;
  onRefreshSettings: () => void;
  allApps: AppReview[];
  onRefreshApps: () => void;
  onNavigate: (view: "home" | "admin" | "privacy" | "app") => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  globalSettings,
  onRefreshSettings,
  allApps,
  onRefreshApps,
  onNavigate
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  // Auth Form State
  const [email, setEmail] = useState("rooh1dodo@gmail.com");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Scrape App Form State
  const [playStoreUrlInput, setPlayStoreUrlInput] = useState("");
  const [isScraping, setIsScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState("");

  // Scraped App Preview State (for Editing before Publishing)
  const [scrapedPreview, setScrapedPreview] = useState<any | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Tab State: 'publish' | 'manage' | 'adsense' | 'notifications' | 'requests' | 'reviews'
  const [activeTab, setActiveTab] = useState<"publish" | "manage" | "adsense" | "notifications" | "requests" | "reviews">("adsense");

  // Push Notifications and Subscribers State
  const [notificationTitle, setNotificationTitle] = useState("");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [notificationUrl, setNotificationUrl] = useState("");
  const [isSendingNotification, setIsSendingNotification] = useState(false);
  const [notificationSuccess, setNotificationSuccess] = useState("");
  const [notificationError, setNotificationError] = useState("");
  const [subscribersList, setSubscribersList] = useState<any[]>([]);
  const [notificationsHistory, setNotificationsHistory] = useState<any[]>([]);
  const [isLoadingNotificationsData, setIsLoadingNotificationsData] = useState(false);

  // App Requests Tab State
  const [appRequestsList, setAppRequestsList] = useState<any[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);

  // Reviews Tab State
  const [reviewsList, setReviewsList] = useState<any[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  // Quick Delete by Link State
  const [urlToDeleteInput, setUrlToDeleteInput] = useState("");
  const [quickDeleteError, setQuickDeleteError] = useState("");
  const [quickDeleteSuccess, setQuickDeleteSuccess] = useState("");

  // AdSense & Global settings Editor State
  const [adsEnabled, setAdsEnabled] = useState(globalSettings.enableAds);
  const [adsHeader, setAdsHeader] = useState(globalSettings.adsHeaderCode);
  const [adsMiddle, setAdsMiddle] = useState(globalSettings.adsMiddleCode);
  const [adsBottom, setAdsBottom] = useState(globalSettings.adsBottomCode);
  const [adsTxt, setAdsTxt] = useState(globalSettings.adsTxtContent);
  const [whatsappUrl, setWhatsappUrl] = useState(globalSettings.whatsappUrl || "");
  const [facebookUrl, setFacebookUrl] = useState(globalSettings.facebookUrl || "");
  const [tiktokUrl, setTiktokUrl] = useState(globalSettings.tiktokUrl || "");
  const [youtubeUrl, setYoutubeUrl] = useState(globalSettings.youtubeUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(globalSettings.instagramUrl || "");
  const [snapchatUrl, setSnapchatUrl] = useState(globalSettings.snapchatUrl || "");
  const [telegramUrl, setTelegramUrl] = useState(globalSettings.telegramUrl || "");
  const [xUrl, setXUrl] = useState(globalSettings.xUrl || "");
  const [complaintsUrl, setComplaintsUrl] = useState(globalSettings.complaintsUrl || "");
  const [isSavingAds, setIsSavingAds] = useState(false);
  const [adsSaveSuccess, setAdsSaveSuccess] = useState(false);

  // App edit state
  const [editingAppId, setEditingAppId] = useState<string | null>(null);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // Check if logged in user is the bootstrapped admin
      if (currentUser && currentUser.email === "rooh1dodo@gmail.com") {
        setUser(currentUser);
      } else if (currentUser) {
        // Log out any unauthorized users automatically
        signOut(auth);
        setAuthError("عذراً، هذا الحساب غير مصرح له بالدخول للوحة التحكم.");
      } else {
        setUser(null);
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Sync settings when globalSettings props change
  useEffect(() => {
    setAdsEnabled(globalSettings.enableAds);
    setAdsHeader(globalSettings.adsHeaderCode);
    setAdsMiddle(globalSettings.adsMiddleCode);
    setAdsBottom(globalSettings.adsBottomCode);
    setAdsTxt(globalSettings.adsTxtContent);
    setWhatsappUrl(globalSettings.whatsappUrl || "");
    setFacebookUrl(globalSettings.facebookUrl || "");
    setTiktokUrl(globalSettings.tiktokUrl || "");
    setYoutubeUrl(globalSettings.youtubeUrl || "");
    setInstagramUrl(globalSettings.instagramUrl || "");
    setSnapchatUrl(globalSettings.snapchatUrl || "");
    setTelegramUrl(globalSettings.telegramUrl || "");
    setXUrl(globalSettings.xUrl || "");
    setComplaintsUrl(globalSettings.complaintsUrl || "");
  }, [globalSettings]);

  // Fetch App Requests
  const fetchAppRequests = async () => {
    setIsLoadingRequests(true);
    try {
      const querySnapshot = await getDocs(collection(db, "appRequests"));
      const reqs: any[] = [];
      querySnapshot.forEach((doc) => {
        reqs.push({ id: doc.id, ...doc.data() });
      });
      reqs.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      setAppRequestsList(reqs);
    } catch (err) {
      console.error("Error fetching app requests", err);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    try {
      await deleteDoc(doc(db, "appRequests", id));
      setAppRequestsList(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Error deleting request:", err);
      alert("حدث خطأ أثناء حذف الطلب.");
    }
  };

  // Fetch User Reviews from Firestore
  const fetchReviews = async () => {
    setIsLoadingReviews(true);
    try {
      const querySnapshot = await getDocs(collection(db, "reviews"));
      const revs: any[] = [];
      querySnapshot.forEach((doc) => {
        revs.push({ id: doc.id, ...doc.data() });
      });
      // Sort by createdAt descending
      revs.sort((a, b) => {
        const timeA = a.createdAt?.seconds || 0;
        const timeB = b.createdAt?.seconds || 0;
        return timeB - timeA;
      });
      setReviewsList(revs);
    } catch (err) {
      console.error("Error fetching reviews", err);
    } finally {
      setIsLoadingReviews(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا التقييم والمراجعة؟")) return;
    try {
      await deleteDoc(doc(db, "reviews", id));
      setReviewsList(prev => prev.filter(r => r.id !== id));
    } catch (err) {
      console.error("Error deleting review:", err);
      alert("حدث خطأ أثناء حذف التقييم.");
    }
  };

  // Trigger app requests fetch when requests tab is selected
  useEffect(() => {
    if (activeTab === "requests" && user) {
      fetchAppRequests();
    }
    if (activeTab === "reviews" && user) {
      fetchReviews();
    }
  }, [activeTab, user]);

  // Handle Login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);

    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      console.error("Auth error", err);
      if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setAuthError("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
      } else {
        setAuthError("حدث خطأ في المصادقة: " + (err.message || "حاول مجدداً"));
      }
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Handle Logout
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error(err);
    }
  };

  // Call Back-end Scraper & AI Review Generator
  const handleScrape = async (e: React.FormEvent) => {
    e.preventDefault();
    setScrapeError("");
    setPublishSuccess(false);
    setScrapedPreview(null);
    
    if (!playStoreUrlInput.trim()) {
      setScrapeError("الرجاء إدخال رابط صالح من متجر Google Play");
      return;
    }

    setIsScraping(true);

    try {
      const currentUser = auth.currentUser;
      const idToken = currentUser ? await currentUser.getIdToken() : "";

      const response = await fetch("/api/scrape", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify({ url: playStoreUrlInput.trim() })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "فشل جلب ونشر البيانات. يرجى مراجعة الرابط.");
      }

      // Load preview form
      setScrapedPreview({
        id: data.metadata.packageId,
        name: data.metadata.name,
        iconUrl: data.metadata.iconUrl,
        rating: data.metadata.rating,
        playStoreUrl: data.metadata.playStoreUrl,
        appStoreUrl: "", // Start empty, can be entered manually
        description: data.article,
        tags: data.tags,
        category: data.category
      });
      
      setPlayStoreUrlInput(""); // Clear search bar

    } catch (err: any) {
      console.error(err);
      setScrapeError(err.message || "حدث خطأ غير متوقع أثناء معالجة الطلب.");
    } finally {
      setIsScraping(false);
    }
  };

  // Publish App Review to Firestore
  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scrapedPreview) return;
    
    setIsPublishing(true);
    setScrapeError("");

    // If Play Store url is erased/cleared and we are editing an app, delete the app!
    if (!scrapedPreview.playStoreUrl || !scrapedPreview.playStoreUrl.trim()) {
      if (editingAppId) {
        if (window.confirm("لقد قمت بمسح رابط التطبيق بالكامل. هل ترغب في حذف هذا التطبيق ومراجعته نهائياً من قاعدة البيانات؟")) {
          const targetPath = `apps/${editingAppId}`;
          try {
            await deleteDoc(doc(db, "apps", editingAppId));
            setPublishSuccess(true);
            setScrapedPreview(null);
            setEditingAppId(null);
            onRefreshApps();
          } catch (err: any) {
            handleFirestoreError(err, OperationType.DELETE, targetPath);
            setScrapeError("فشل حذف التطبيق بعد مسح الرابط.");
          } finally {
            setIsPublishing(false);
          }
          return;
        } else {
          setIsPublishing(false);
          return;
        }
      } else {
        setScrapeError("الرجاء إدخال رابط متجر Google Play صحيح للمتابعة.");
        setIsPublishing(false);
        return;
      }
    }

    const targetPath = `apps/${scrapedPreview.id}`;
    try {
      // Save directly to Firestore from Client utilizing auth privileges
      await setDoc(doc(db, "apps", scrapedPreview.id), {
        name: scrapedPreview.name,
        iconUrl: scrapedPreview.iconUrl,
        rating: parseFloat(scrapedPreview.rating),
        description: scrapedPreview.description,
        playStoreUrl: scrapedPreview.playStoreUrl,
        appStoreUrl: scrapedPreview.appStoreUrl || "",
        videoUrl: scrapedPreview.videoUrl || "",
        category: scrapedPreview.category,
        tags: scrapedPreview.tags,
        createdAt: serverTimestamp() // Set server time
      });

      setPublishSuccess(true);
      setScrapedPreview(null);
      setEditingAppId(null);
      onRefreshApps(); // Refresh lists

    } catch (err: any) {
      handleFirestoreError(err, OperationType.CREATE, targetPath);
    } finally {
      setIsPublishing(false);
    }
  };

  // Save AdSense Settings to Firestore
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAds(true);
    setAdsSaveSuccess(false);

    const targetPath = "settings/global";
    try {
      await setDoc(doc(db, "settings", "global"), {
        enableAds: adsEnabled,
        adsHeaderCode: adsHeader || "",
        adsMiddleCode: adsMiddle || "",
        adsBottomCode: adsBottom || "",
        adsTxtContent: adsTxt || "",
        whatsappUrl: whatsappUrl.trim() || "",
        facebookUrl: facebookUrl.trim() || "",
        tiktokUrl: tiktokUrl.trim() || "",
        youtubeUrl: youtubeUrl.trim() || "",
        instagramUrl: instagramUrl.trim() || "",
        snapchatUrl: snapchatUrl.trim() || "",
        telegramUrl: telegramUrl.trim() || "",
        xUrl: xUrl.trim() || "",
        complaintsUrl: complaintsUrl.trim() || ""
      });

      setAdsSaveSuccess(true);
      onRefreshSettings(); // Refresh settings state globally

    } catch (err: any) {
      handleFirestoreError(err, OperationType.UPDATE, targetPath);
    } finally {
      setIsSavingAds(false);
    }
  };

  // Delete App from Firestore
  const handleDeleteApp = async (appId: string) => {
    if (!window.confirm("هل أنت متأكد من حذف هذه المراجعة؟ لا يمكن التراجع عن هذا الإجراء.")) return;

    const targetPath = `apps/${appId}`;
    try {
      await deleteDoc(doc(db, "apps", appId));
      onRefreshApps(); // Reload list
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, targetPath);
    }
  };

  // Quick Delete by Link
  const handleQuickDeleteByUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickDeleteError("");
    setQuickDeleteSuccess("");

    const targetUrl = urlToDeleteInput.trim();
    if (!targetUrl) {
      setQuickDeleteError("الرجاء إدخال رابط متجر Google Play أو اسم الحزمة المطلوب حذفها.");
      return;
    }

    // Try to find matching app
    const foundApp = allApps.find(app => 
      app.playStoreUrl.toLowerCase().includes(targetUrl.toLowerCase()) ||
      app.id.toLowerCase() === targetUrl.toLowerCase() ||
      targetUrl.toLowerCase().includes(app.id.toLowerCase())
    );

    if (!foundApp) {
      setQuickDeleteError("لم يتم العثور على أي تطبيق مطابق للرابط أو اسم الحزمة المدخل.");
      return;
    }

    if (!window.confirm(`هل أنت متأكد من رغبتك في حذف التطبيق ومراجعته نهائياً: "${foundApp.name}"؟`)) {
      return;
    }

    const targetPath = `apps/${foundApp.id}`;
    try {
      await deleteDoc(doc(db, "apps", foundApp.id));
      setQuickDeleteSuccess(`تم حذف وتطهير التطبيق "${foundApp.name}" ومسحه بنجاح!`);
      setUrlToDeleteInput("");
      onRefreshApps();
    } catch (err: any) {
      handleFirestoreError(err, OperationType.DELETE, targetPath);
      setQuickDeleteError("فشل حذف التطبيق. الرجاء مراجعة الصلاحيات.");
    }
  };

  // Set App for Editing manually
  const startEditApp = (app: AppReview) => {
    setScrapedPreview({
      id: app.id,
      name: app.name,
      iconUrl: app.iconUrl,
      rating: app.rating,
      playStoreUrl: app.playStoreUrl,
      appStoreUrl: app.appStoreUrl || "",
      videoUrl: app.videoUrl || "",
      description: app.description,
      tags: app.tags,
      category: app.category
    });
    setEditingAppId(app.id);
    setActiveTab("publish");
  };

  // Fetch OneSignal notifications history and email subscribers from Firestore
  const fetchNotificationsAndSubscribers = async () => {
    setIsLoadingNotificationsData(true);
    setNotificationError("");
    setNotificationSuccess("");
    try {
      // 1. Fetch Subscribers
      const subSnapshot = await getDocs(collection(db, "subscribers"));
      const subs = subSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort by subscribedAt desc
      subs.sort((a: any, b: any) => {
        const t1 = a.subscribedAt?.seconds || 0;
        const t2 = b.subscribedAt?.seconds || 0;
        return t2 - t1;
      });
      setSubscribersList(subs);

      // 2. Fetch Notification History
      const notifSnapshot = await getDocs(collection(db, "notifications"));
      const notifs = notifSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort by sentAt desc
      notifs.sort((a: any, b: any) => {
        const t1 = a.sentAt?.seconds || 0;
        const t2 = b.sentAt?.seconds || 0;
        return t2 - t1;
      });
      setNotificationsHistory(notifs);
    } catch (err: any) {
      console.error("Error fetching subscribers/notifications:", err);
      setNotificationError("حدث خطأ أثناء تحميل بيانات المشتركين والإشعارات من قاعدة البيانات.");
    } finally {
      setIsLoadingNotificationsData(false);
    }
  };

  // Trigger loading notifications data when activeTab changes to notifications
  useEffect(() => {
    if (activeTab === "notifications" && user) {
      fetchNotificationsAndSubscribers();
    }
  }, [activeTab, user]);

  // Handle push notification dispatch
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotificationError("");
    setNotificationSuccess("");

    if (!notificationTitle.trim() || !notificationMessage.trim()) {
      setNotificationError("الرجاء إدخال عنوان الإشعار ومحتواه أولاً.");
      return;
    }

    setIsSendingNotification(true);

    try {
      const currentUser = auth.currentUser;
      const idToken = currentUser ? await currentUser.getIdToken() : "";

      // 1. Post to secure server-side endpoint
      const response = await fetch("/api/onesignal/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${idToken}`
        },
        body: JSON.stringify({
          title: notificationTitle.trim(),
          message: notificationMessage.trim(),
          url: notificationUrl.trim() || undefined
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "فشل إرسال الإشعار عبر الخادم.");
      }

      // 2. Save notification to Firestore history
      const notifRef = doc(collection(db, "notifications"));
      const targetPath = `notifications/${notifRef.id}`;
      try {
        await setDoc(notifRef, {
          title: notificationTitle.trim(),
          message: notificationMessage.trim(),
          sentAt: serverTimestamp(),
          status: result.simulated ? "simulated" : "sent"
        });
      } catch (fErr) {
        handleFirestoreError(fErr, OperationType.CREATE, targetPath);
      }

      // Show success
      if (result.simulated) {
        setNotificationSuccess(result.message);
      } else {
        setNotificationSuccess("تم إرسال الإشعار بنجاح لجميع مستخدمي الهواتف والويب المشتركين عبر OneSignal!");
      }

      // Reset form fields
      setNotificationTitle("");
      setNotificationMessage("");
      setNotificationUrl("");

      // Refresh list
      fetchNotificationsAndSubscribers();

    } catch (err: any) {
      console.error(err);
      setNotificationError(err.message || "حدث خطأ غير متوقع أثناء إرسال الإشعار.");
    } finally {
      setIsSendingNotification(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <span className="text-sm font-bold text-slate-500">جاري التحقق من الصلاحيات...</span>
        </div>
      </div>
    );
  }

  // LOGIN SCREEN (If not authenticated)
  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12" style={{ direction: "rtl" }}>
        <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm">
          {/* Form Header */}
          <div className="text-center mb-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3 border border-indigo-100">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">تسجيل دخول الإدارة</h1>
            <p className="mt-2 text-slate-500 text-xs sm:text-sm">هذه المنطقة محمية ومخصصة لمدير الموقع فقط.</p>
          </div>

          {authError && (
            <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs font-bold text-rose-700 leading-relaxed flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">كلمة المرور الخاصة بمدير الموقع</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-3 pr-10 text-sm outline-none transition-all focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 text-right"
                />
                <Key className="absolute right-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              </div>
            </div>

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {authSubmitting ? (
                <>
                  <RefreshCw className="h-4.5 w-4.5 animate-spin" />
                  <span>جاري تسجيل الدخول...</span>
                </>
              ) : (
                <span>دخول لوحة التحكم</span>
              )}
            </button>
          </form>

          {/* Setup Instructions Helper - Crucial for user onboarding */}
          <div className="mt-8 pt-6 border-t border-slate-100 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-indigo-500" />
              <span>تعليمات تهيئة نظام الإدارة</span>
            </h4>
            <div className="text-[11px] sm:text-xs text-slate-500 space-y-2 leading-relaxed">
              <p>من أجل تفعيل تسجيل الدخول بالإيميل والباسورد الخاص بك، يرجى القيام بالتالي:</p>
              <ol className="list-decimal pr-4 space-y-1 text-[10px] sm:text-[11px] text-slate-600 font-medium">
                <li>افتح لوحة تحكم مشروع <span className="font-bold text-slate-800">Firebase Console</span> الخاص بك.</li>
                <li>انتقل إلى قسم <span className="font-bold text-slate-800">Authentication</span> ثم <span className="font-bold text-slate-800">Sign-in method</span>.</li>
                <li>قم بتفعيل موفر تسجيل الدخول <span className="font-bold text-slate-800">البريد الإلكتروني/كلمة المرور (Email/Password)</span>.</li>
                <li>انتقل لعلامة تبويب <span className="font-bold text-slate-800">Users</span> وقم بإضافة مستخدم جديد بالبريد المعتمد لديك: <span className="font-bold text-indigo-600 select-all">rooh1dodo@gmail.com</span> مع كلمة المرور التي تختارها.</li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ADMIN DASHBOARD SCREEN (If authenticated as admin)
  return (
    <div className="mx-auto max-w-5xl px-4 py-8" style={{ direction: "rtl" }}>
      
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2">
            <span>لوحة التحكم وال CMS</span>
            <span className="px-2.5 py-0.5 text-xs font-black text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full">الإدارة</span>
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-500">أهلاً بك! يمكنك تصفح وجلب المراجعات وإدارتها وتغيير إعلانات Google AdSense.</p>
        </div>

        {/* Admin Meta Data & Logout */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-50 border border-slate-100 rounded-xl px-4 py-2 text-right">
            <p className="text-[10px] text-slate-400 font-bold leading-none mb-1">المستخدم الحالي</p>
            <p className="text-xs font-bold text-slate-700 leading-none">{user.email}</p>
          </div>
          
          <button 
            onClick={handleLogout}
            className="p-2.5 text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all"
            title="تسجيل الخروج"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-200 mb-8 overflow-x-auto gap-2">
        <button
          onClick={() => {
            setActiveTab("adsense");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "adsense"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          صفحة إضافة الروابط الإعلانية
        </button>
        <button
          onClick={() => {
            setActiveTab("publish");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "publish"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          صفحة إضافة روابط التطبيقات
        </button>
        <button
          onClick={() => {
            setActiveTab("manage");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "manage"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          إدارة وتعديل التطبيقات ({allApps.length})
        </button>
        <button
          onClick={() => {
            setActiveTab("notifications");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "notifications"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          إرسال الإشعارات والمشتركون
        </button>
        <button
          onClick={() => {
            setActiveTab("requests");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "requests"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          طلبات التطبيقات ({appRequestsList.length})
        </button>
        <button
          onClick={() => {
            setActiveTab("reviews");
            setScrapedPreview(null);
            setEditingAppId(null);
          }}
          className={`px-5 py-3 text-sm font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
            activeTab === "reviews"
              ? "border-blue-600 text-blue-600 font-black"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          تقييمات ومراجعات الزوار ({reviewsList.length})
        </button>
      </div>

      {/* TAB 1: SCRAPE & PUBLISH REVIEW */}
      {activeTab === "publish" && (
        <div className="space-y-8">
          
          {/* Paste Link Box */}
          {!scrapedPreview && (
            <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
              <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <span>الميزة الخارقة (Fetch & Publish)</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed mb-6">
                ضع رابط التطبيق من متجر Google Play في المربع أدناه. وسيقوم النظام تلقائياً بسحب بيانات التطبيق من المتجر، ثُم يرسلها إلى نموذج <span className="font-bold text-indigo-600">Gemini AI</span> لتوليد مقال مراجعة احترافي وحصري باللغة العربية متوافق مع شروط السيو وقبول أدسنس!
              </p>

              {scrapeError && (
                <div className="mb-6 rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs font-semibold text-rose-700 leading-relaxed">
                  {scrapeError}
                </div>
              )}

              {publishSuccess && (
                <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2">
                  <Check className="w-4.5 h-4.5 text-emerald-600" />
                  <span>تم نشر مراجعة التطبيق بنجاح وظهرت في الصفحة الرئيسية فوراً!</span>
                </div>
              )}

              <form onSubmit={handleScrape} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  required
                  placeholder="مثال: https://play.google.com/store/apps/details?id=com.whatsapp"
                  value={playStoreUrlInput}
                  onChange={(e) => setPlayStoreUrlInput(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
                
                <button
                  type="submit"
                  disabled={isScraping}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-sm whitespace-nowrap"
                >
                  {isScraping ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري جلب وتوليد المقال...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4.5 h-4.5 text-amber-300" />
                      <span>جلب ونشر</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Interactive Scraped Review Preview & Metadata Editor */}
          {scrapedPreview && (
            <form onSubmit={handlePublish} className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs space-y-6">
              
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 className="font-bold text-lg text-slate-900">
                  {editingAppId ? "تعديل المراجعة المنشورة" : "معاينة وتعديل المقال المولد قبل النشر"}
                </h3>
                <span className="px-2.5 py-1 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg">
                  مراجعة مولدة بالذكاء الاصطناعي
                </span>
              </div>

              {/* Grid metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">اسم التطبيق</label>
                  <input
                    type="text"
                    required
                    value={scrapedPreview.name}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, name: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">رابط أيقونة التطبيق</label>
                  <input
                    type="text"
                    required
                    value={scrapedPreview.iconUrl}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, iconUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">التقييم الحالي (من 5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    required
                    value={scrapedPreview.rating}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, rating: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">القسم / التصنيف</label>
                  <input
                    type="text"
                    required
                    value={scrapedPreview.category}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, category: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    <span>رابط المتجر (Google Play Store Url)</span>
                    <span className="text-rose-500 font-bold mr-2 text-[10px]">(امسح هذا الرابط بالكامل واضغط حفظ لحذف التطبيق نهائياً)</span>
                  </label>
                  <input
                    type="text"
                    value={scrapedPreview.playStoreUrl}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, playStoreUrl: e.target.value })}
                    className="w-full rounded-xl border border-rose-200/50 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:bg-white focus:ring-2 focus:ring-rose-50 transition-all font-semibold text-slate-700"
                    placeholder="امسح الرابط هنا واضغط حفظ بالأسفل لحذف هذا التطبيق نهائياً"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    <span>رابط متجر آبل ستور (Apple App Store URL - اختياري)</span>
                  </label>
                  <input
                    type="text"
                    value={scrapedPreview.appStoreUrl || ""}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, appStoreUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all font-semibold text-slate-700"
                    placeholder="ضع رابط تحميل التطبيق من متجر آبل ستور (إن وجد)..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    <span>رابط فيديو الشرح والمراجعة من يوتيوب (YouTube Review/Tutorial URL - اختياري)</span>
                  </label>
                  <input
                    type="text"
                    value={scrapedPreview.videoUrl || ""}
                    onChange={(e) => setScrapedPreview({ ...scrapedPreview, videoUrl: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-50 transition-all font-semibold text-slate-700"
                    placeholder="مثال: https://www.youtube.com/watch?v=XXXXXX"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-2">الكلمات المفتاحية (SEO Tags) - مفصولة بفاصلة</label>
                  <input
                    type="text"
                    value={scrapedPreview.tags.join(", ")}
                    onChange={(e) => {
                      const list = e.target.value.split(",").map(t => t.trim()).filter(Boolean);
                      setScrapedPreview({ ...scrapedPreview, tags: list });
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:bg-white"
                    placeholder="مثال: أندرويد, تحميل, تواصل"
                  />
                </div>
              </div>

              {/* Article Content Editor */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">المقال ووصف مراجعة التطبيق (Markdown منسق)</label>
                <textarea
                  required
                  rows={14}
                  value={scrapedPreview.description}
                  onChange={(e) => setScrapedPreview({ ...scrapedPreview, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm font-mono outline-none focus:border-blue-500 focus:bg-white leading-relaxed"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setScrapedPreview(null);
                    setEditingAppId(null);
                  }}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isPublishing}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-md shadow-blue-200 disabled:opacity-50"
                >
                  {isPublishing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري حفظ المراجعة...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4.5 h-4.5" />
                      <span>{editingAppId ? "تحديث ونشر المراجعة" : "حفظ ونشر المراجعة فوراً"}</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
      )}

      {/* TAB 2: MANAGE PUBLISHED APPS */}
      {activeTab === "manage" && (
        <div className="space-y-6">
          {/* Quick Delete Form - requested: حذفه من خلال مسح الرابط */}
          <div className="bg-rose-50 border border-rose-100/70 rounded-3xl p-6 shadow-xs">
            <h3 className="text-sm font-bold text-rose-800 mb-1 flex items-center gap-2">
              <span className="text-base">🗑️</span>
              <span>مسح الرابط السريع للحذف</span>
            </h3>
            <p className="text-xs text-rose-600/90 leading-relaxed mb-4">
              يمكنك حذف ومسح أي تطبيق مراجعة مسجل فوراً عن طريق نسخ ولصق رابط متجر Google Play (أو اسم حزمة التطبيق) في المربع أدناه ثم النقر على زر المسح والحذف.
            </p>

            {quickDeleteError && (
              <div className="mb-4 bg-white border border-rose-200 text-rose-600 text-xs font-bold py-2 px-3 rounded-xl">
                {quickDeleteError}
              </div>
            )}
            {quickDeleteSuccess && (
              <div className="mb-4 bg-white border border-emerald-200 text-emerald-600 text-xs font-bold py-2 px-3 rounded-xl">
                {quickDeleteSuccess}
              </div>
            )}

            <form onSubmit={handleQuickDeleteByUrl} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                placeholder="ضع رابط متجر Google Play بالكامل لحذف التطبيق فوراً..."
                value={urlToDeleteInput}
                onChange={(e) => {
                  setUrlToDeleteInput(e.target.value);
                  setQuickDeleteError("");
                  setQuickDeleteSuccess("");
                }}
                className="flex-1 bg-white border border-rose-200/80 rounded-xl px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100 transition-all font-medium"
              />
              <button
                type="submit"
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-5 py-2.5 rounded-xl text-xs transition-all cursor-pointer whitespace-nowrap shadow-sm shadow-rose-100"
              >
                مسح الرابط وحذف المراجعة
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
            <div className="pb-4 mb-6 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">إدارة التطبيقات والمراجعات المنشورة</h2>
            <span className="text-xs text-slate-400 font-bold">إجمالي المراجعات: {allApps.length}</span>
          </div>

          {allApps.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Globe className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="font-bold text-slate-500">لا توجد مراجعات منشورة حالياً</p>
              <p className="text-xs text-slate-400 mt-1">انتقل لعلامة التبويب الأولى لجلب مراجعة جديدة بنقرة واحدة.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold">
                    <th className="py-3 px-4">أيقونة</th>
                    <th className="py-3 px-4">اسم التطبيق / القسم</th>
                    <th className="py-3 px-4">التقييم</th>
                    <th className="py-3 px-4">تاريخ النشر</th>
                    <th className="py-3 px-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 font-medium text-slate-700">
                  {allApps.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="h-10 w-10 rounded-lg overflow-hidden bg-slate-50 border border-slate-100">
                          <img 
                            src={app.iconUrl} 
                            alt={app.name} 
                            className="h-full w-full object-cover" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{app.name}</div>
                        <div className="text-[10px] text-blue-600 font-bold mt-1">{app.category}</div>
                      </td>
                      <td className="py-3 px-4 text-amber-500 font-bold">
                        ★ {app.rating.toFixed(1)}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-xs">
                        {app.createdAt?.toDate ? app.createdAt.toDate().toLocaleDateString("ar-EG") : new Date().toLocaleDateString("ar-EG")}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => startEditApp(app)}
                            className="p-1.5 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-all"
                            title="تعديل المراجعة"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteApp(app.id)}
                            className="p-1.5 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-all"
                            title="حذف المراجعة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          </div>
        </div>
      )}

      {/* TAB 3: ADSENSE & ADS.TXT CONFIGURATION */}
      {activeTab === "adsense" && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs space-y-6">
          
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-500" />
                <span>إعدادات توزيع إعلانات Google AdSense</span>
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1">قم بتنسيق وتفعيل شفرات إعلانات أدسنس لتظهر في المساحات المخصصة تلقائياً وبأمان.</p>
            </div>

            {/* Global Toggle Button */}
            <div className="flex items-center gap-2.5">
              <span className={`text-xs font-bold ${adsEnabled ? "text-emerald-600 animate-pulse" : "text-slate-400"}`}>
                {adsEnabled ? "الإعلانات مفعلة" : "الإعلانات معطلة"}
              </span>
              <button
                type="button"
                onClick={() => setAdsEnabled(!adsEnabled)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                  adsEnabled ? "bg-emerald-500" : "bg-slate-200"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    adsEnabled ? "-translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {adsSaveSuccess && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <Check className="w-4.5 h-4.5 text-emerald-600" />
              <span>تم حفظ تعديلات Google AdSense وتحديث ملف ads.txt بنجاح!</span>
            </div>
          )}

          {/* Ad slot fields */}
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                1. شفرة الإعلان أعلى المقال (مساحة إعلانية أسفل الهيدر وأعلى وصف التطبيق)
              </label>
              <textarea
                rows={3}
                placeholder="الصق شفرة AdSense الخاصة بالمساحة الإعلانية العلوية هنا..."
                value={adsHeader}
                onChange={(e) => setAdsHeader(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs font-mono outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                2. شفرة الإعلان وسط المقال (مساحة إعلانية في منتصف المقال ومراجعة التطبيق)
              </label>
              <textarea
                rows={3}
                placeholder="الصق شفرة AdSense الخاصة بالمساحة الإعلانية لوسط المقال هنا..."
                value={adsMiddle}
                onChange={(e) => setAdsMiddle(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs font-mono outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                3. شفرة الإعلان أسفل المقال (مساحة إعلانية بجانب زر العداد والتحميل الآمن)
              </label>
              <textarea
                rows={3}
                placeholder="الصق شفرة AdSense الخاصة بالمساحة الإعلانية السفلية للتحميل هنا..."
                value={adsBottom}
                onChange={(e) => setAdsBottom(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-xs font-mono outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {/* Dynamic ads.txt content */}
            <div className="pt-4 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-700 mb-2 flex items-center gap-1">
                <span>4. محتوى ملف ads.txt الخاص بالموقع (موجود تلقائياً في جذر الموقع الرئيسي /ads.txt)</span>
                <span className="px-2 py-0.5 text-[10px] text-blue-700 bg-blue-50 rounded-md font-bold">ملف حي ديناميكي</span>
              </label>
              <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
                يتعرف موقعنا تلقائياً على هذا النص لتقديمه لمحركات وزواحف Google AdSense على الرابط المباشر <code className="font-bold text-slate-700 select-all">/ads.txt</code>. قم بإضافة معرف الناشر الخاص بك لتجنب مشاكل أرباح أدسنس.
              </p>
              <textarea
                rows={4}
                placeholder="مثال: google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0"
                value={adsTxt}
                onChange={(e) => setAdsTxt(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs font-mono outline-none focus:border-blue-500 focus:bg-white leading-relaxed"
              />
            </div>

            {/* Social Media & Complaints Sections */}
            <div className="pt-6 border-t border-slate-200 space-y-5">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 mb-2">
                <Settings className="w-4 h-4 text-indigo-500" />
                <span>روابط التواصل الاجتماعي وتقديم الشكاوى والإشعارات</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط واتساب (WhatsApp URL)</label>
                  <input
                    type="text"
                    value={whatsappUrl}
                    onChange={(e) => setWhatsappUrl(e.target.value)}
                    placeholder="مثال: https://wa.me/20123456789"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط فيسبوك (Facebook Page URL)</label>
                  <input
                    type="text"
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="مثال: https://facebook.com/my page"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط تيك توك (TikTok URL)</label>
                  <input
                    type="text"
                    value={tiktokUrl}
                    onChange={(e) => setTiktokUrl(e.target.value)}
                    placeholder="مثال: https://tiktok.com/@my account"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط يوتيوب (YouTube Channel URL)</label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    placeholder="مثال: https://youtube.com/c/my channel"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط إنستغرام (Instagram URL)</label>
                  <input
                    type="text"
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="مثال: https://instagram.com/my profile"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط سناب شات (Snapchat URL)</label>
                  <input
                    type="text"
                    value={snapchatUrl}
                    onChange={(e) => setSnapchatUrl(e.target.value)}
                    placeholder="مثال: https://snapchat.com/add/my profile"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط قناة تليجرام (Telegram URL)</label>
                  <input
                    type="text"
                    value={telegramUrl}
                    onChange={(e) => setTelegramUrl(e.target.value)}
                    placeholder="مثال: https://t.me/my_channel"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5">رابط حساب إكس (X / Twitter URL)</label>
                  <input
                    type="text"
                    value={xUrl}
                    onChange={(e) => setXUrl(e.target.value)}
                    placeholder="مثال: https://x.com/my_profile"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1.5 text-red-600 font-extrabold">رابط تقديم الشكاوى (Complaints URL)</label>
                  <input
                    type="text"
                    value={complaintsUrl}
                    onChange={(e) => setComplaintsUrl(e.target.value)}
                    placeholder="مثال: رابط نموذج جوجل Google Form"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white font-semibold text-slate-800"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Save Settings Trigger */}
          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={isSavingAds}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-md shadow-emerald-200 disabled:opacity-50"
            >
              {isSavingAds ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>جاري حفظ الإعدادات...</span>
                </>
              ) : (
                <>
                  <Save className="w-4.5 h-4.5" />
                  <span>حفظ الإعدادات العامة وأدسنس</span>
                </>
              )}
            </button>
          </div>

        </form>
      )}

      {/* TAB 4: PUSH NOTIFICATIONS & SUBSCRIBERS */}
      {activeTab === "notifications" && (
        <div className="space-y-8">
          
          {/* Notification Dispatcher Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <span>إرسال إشعار دفع جديد لجميع المستخدمين (OneSignal Push Notification)</span>
            </h2>
            <p className="text-xs text-slate-400 mb-6">يمكنك صياغة إشعار دفع سيصل فوراً لجميع الهواتف والمشتركين الذين قاموا بتفعيل زر جرس التنبيهات على الموقع.</p>

            {notificationSuccess && (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-100 p-4 text-xs font-bold text-emerald-800 mb-5 flex items-center gap-2">
                <Check className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                <span>{notificationSuccess}</span>
              </div>
            )}

            {notificationError && (
              <div className="rounded-2xl bg-rose-50 border border-rose-100 p-4 text-xs font-bold text-rose-800 mb-5 flex items-center gap-2">
                <ShieldAlert className="w-4.5 h-4.5 text-rose-600 shrink-0" />
                <span>{notificationError}</span>
              </div>
            )}

            <form onSubmit={handleSendNotification} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">عنوان الإشعار (مثال: تحديث تطبيق الواتساب الجديد!)</label>
                  <input
                    type="text"
                    required
                    value={notificationTitle}
                    onChange={(e) => setNotificationTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all text-slate-800 font-semibold"
                    placeholder="أدخل عنوان الإشعار الجذاب هنا..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">رابط التوجيه عند النقر (رابط المقال أو التطبيق - اختياري)</label>
                  <input
                    type="text"
                    value={notificationUrl}
                    onChange={(e) => setNotificationUrl(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all text-slate-800 font-semibold"
                    placeholder="مثال: https://myweb.com/app/whatsapp"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">محتوى أو رسالة الإشعار</label>
                <textarea
                  rows={3}
                  required
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3 text-sm outline-none focus:border-blue-500 focus:bg-white transition-all text-slate-800 font-semibold"
                  placeholder="اكتب رسالة الإشعار بطريقة مشوقة تحث المستخدمين على التحميل والدخول..."
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSendingNotification}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm flex items-center gap-2 transition-all shadow-md shadow-blue-200 disabled:opacity-50 cursor-pointer"
                >
                  {isSendingNotification ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري بث وإرسال الإشعار...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4.5 h-4.5" />
                      <span>إرسال وبث الإشعار الآن</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Subscribers List Card */}
            <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col min-h-[400px]">
              <div className="pb-4 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Mail className="w-4.5 h-4.5 text-blue-600" />
                  <span>المشتركون المتابعون ({subscribersList.length})</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">قائمة بجميع الإيميلات والأجهزة التي اشتركت لمتابعة أحدث التطبيقات.</p>
              </div>

              {isLoadingNotificationsData ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8">
                  <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
                  <span className="text-[10px] text-slate-400 font-bold">جاري جلب المشتركين...</span>
                </div>
              ) : subscribersList.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <p className="text-xs text-slate-400 font-bold">لا يوجد أي مشتركين مسجلين بعد.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto max-h-[350px] space-y-2 pr-1">
                  {subscribersList.map((sub, idx) => (
                    <div key={sub.id || idx} className="p-3 bg-slate-50/70 border border-slate-100/70 rounded-xl flex flex-col gap-1 text-right">
                      {sub.email ? (
                        <span className="text-xs font-bold text-slate-800 select-all leading-tight">{sub.email}</span>
                      ) : (
                        <span className="text-xs font-bold text-slate-400 italic leading-tight">اشتراك بدون إيميل (جرس الدفع)</span>
                      )}
                      <div className="flex items-center justify-between text-[9px] text-slate-400 font-semibold mt-1">
                        <span>الجهاز: {sub.deviceInfo || "غير معروف"}</span>
                        <span>{sub.subscribedAt?.toDate ? sub.subscribedAt.toDate().toLocaleDateString("ar-EG") : "قريباً"}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notification Logs/History Card */}
            <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 p-6 shadow-xs flex flex-col min-h-[400px]">
              <div className="pb-4 border-b border-slate-100 mb-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                  <span>سجل الإشعارات المرسلة سابقاً ({notificationsHistory.length})</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">قائمة تاريخية بجميع الإشعارات التي تم إرسالها من خلال لوحة التحكم.</p>
              </div>

              {isLoadingNotificationsData ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8">
                  <RefreshCw className="h-5 w-5 animate-spin text-blue-600" />
                  <span className="text-[10px] text-slate-400 font-bold">جاري تحميل السجل...</span>
                </div>
              ) : notificationsHistory.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-8 text-center">
                  <p className="text-xs text-slate-400 font-bold">لم تقم بإرسال أي إشعارات من الموقع بعد.</p>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto max-h-[350px] space-y-2.5 pr-1">
                  {notificationsHistory.map((notif, idx) => (
                    <div key={notif.id || idx} className="p-3.5 bg-slate-50 border border-slate-100/80 rounded-2xl flex flex-col gap-1 text-right">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 leading-snug">{notif.title}</span>
                        <span className={`px-2 py-0.5 text-[8px] font-black rounded-md ${
                          notif.status === "simulated" 
                            ? "bg-amber-50 text-amber-700 border border-amber-100" 
                            : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                        }`}>
                          {notif.status === "simulated" ? "إرسال تجريبي" : "تم البث بنجاح"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">{notif.message}</p>
                      <span className="text-[9px] text-slate-400 font-semibold self-start mt-2">
                        تاريخ البث: {notif.sentAt?.toDate ? notif.sentAt.toDate().toLocaleString("ar-EG") : "الآن"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

        </div>
      )}

      {/* TAB 5: APP REQUESTS & COMPLAINTS */}
      {activeTab === "requests" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600" />
              <span>طلبات مراجعة التطبيقات المرسلة من الزوار ({appRequestsList.length})</span>
            </h2>
            <p className="text-xs text-slate-400 mb-6">هذه القائمة تضم جميع طلبات الألعاب والتطبيقات التي طلبها الزوار من خلال نافذة "اطلب تطبيقاً".</p>

            {isLoadingRequests ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12">
                <RefreshCw className="h-6 w-6 animate-spin text-indigo-600" />
                <span className="text-xs font-bold text-slate-400">جاري تحميل طلبات الزوار...</span>
              </div>
            ) : appRequestsList.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                <p className="text-sm text-slate-400 font-bold">لا يوجد أي طلبات مرسلة من الزوار حالياً.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold">
                      <th className="py-3 px-4 text-right">اسم التطبيق المطلوب</th>
                      <th className="py-3 px-4 text-right">نظام التشغيل</th>
                      <th className="py-3 px-4 text-right">ملاحظات الزائر</th>
                      <th className="py-3 px-4 text-right">تاريخ الطلب</th>
                      <th className="py-3 px-4 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appRequestsList.map((req) => (
                      <tr key={req.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-800 text-right">{req.appName}</td>
                        <td className="py-3 px-4 text-right">
                          <span className={`px-2 py-0.5 text-[10px] font-black rounded-md ${
                            req.deviceOS === "android"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : "bg-blue-50 text-blue-700 border border-blue-100"
                          }`}>
                            {req.deviceOS === "android" ? "أندرويد" : "آيفون"}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500 max-w-xs truncate text-right" title={req.notes}>{req.notes || "—"}</td>
                        <td className="py-3 px-4 text-slate-400 text-right">
                          {req.createdAt?.toDate ? req.createdAt.toDate().toLocaleString("ar-EG") : "قريباً"}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleDeleteRequest(req.id)}
                            className="p-1.5 text-rose-600 hover:text-white hover:bg-rose-600 rounded-lg transition-all"
                            title="حذف الطلب"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: VISITOR REVIEWS & RATINGS */}
      {activeTab === "reviews" && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 sm:p-8 shadow-xs">
            <h2 className="text-base font-bold text-slate-900 mb-2 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-600" />
              <span>تقييمات ومراجعات الزوار للتطبيقات ({reviewsList.length})</span>
            </h2>
            <p className="text-xs text-slate-400 mb-6">هذه القائمة تتيح لك مشاهدة جميع التقييمات والتعليقات والنجوم التي قام زوار موقعك بكتابتها للتطبيقات المنشورة، مع إمكانية حذف أو تصفية التعليقات غير اللائقة.</p>

            {isLoadingReviews ? (
              <div className="flex flex-col items-center justify-center gap-2 py-12">
                <RefreshCw className="h-6 w-6 animate-spin text-indigo-600" />
                <span className="text-xs font-bold text-slate-400">جاري تحميل المراجعات والتعليقات...</span>
              </div>
            ) : reviewsList.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-16 text-center border-2 border-dashed border-slate-100 rounded-2xl">
                <p className="text-sm text-slate-400 font-bold">لا يوجد أي تقييمات أو مراجعات من الزوار حالياً.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-bold">
                      <th className="py-3 px-4 text-right">التطبيق</th>
                      <th className="py-3 px-4 text-right">الزائر</th>
                      <th className="py-3 px-4 text-right">التقييم بالنجوم</th>
                      <th className="py-3 px-4 text-right font-bold">نص التعليق والمراجعة</th>
                      <th className="py-3 px-4 text-right">التاريخ</th>
                      <th className="py-3 px-4 text-center">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reviewsList.map((rev) => (
                      <tr key={rev.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-800 text-right">{rev.appName || "تطبيق مجهول"}</td>
                        <td className="py-3 px-4 font-bold text-slate-700 text-right">{rev.name}</td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center gap-0.5" style={{ direction: "ltr" }}>
                            {[...Array(5)].map((_, idx) => (
                              <Star 
                                key={idx} 
                                className={`w-3 h-3 ${idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`} 
                              />
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-sm whitespace-normal break-words text-right">{rev.text}</td>
                        <td className="py-3 px-4 text-slate-400 text-right">
                          {rev.createdAt?.toDate ? rev.createdAt.toDate().toLocaleString("ar-EG") : "الآن"}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => handleDeleteReview(rev.id)}
                            className="p-1.5 text-rose-600 hover:text-white hover:bg-rose-600 rounded-lg transition-all"
                            title="حذف المراجعة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
