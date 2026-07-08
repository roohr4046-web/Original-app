import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import * as cheerio from "cheerio";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import fs from "fs";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK
const geminiApiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (geminiApiKey) {
  ai = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// Helper to translate/sanitize category from Google Play
function sanitizeCategory(categoryKey: string): string {
  const mapping: { [key: string]: string } = {
    "GAME": "ألعاب",
    "APPLICATION": "تطبيقات",
    "COMMUNICATION": "تواصل واجتماعي",
    "TOOLS": "أدوات ومساعدات",
    "PRODUCTIVITY": "إنتاجية وعمل",
    "EDUCATION": "تعليم",
    "FINANCE": "مالية وأعمال",
    "HEALTH_AND_FITNESS": "صحة ولياقة",
    "TRAVEL_AND_LOCAL": "سفر ومعالم محلية",
    "ENTERTAINMENT": "ترفيه وتسلية",
    "PHOTOGRAPHY": "تصوير وتحرير",
    "SHOPPING": "تسوق"
  };
  
  const key = categoryKey.toUpperCase();
  for (const k in mapping) {
    if (key.includes(k)) return mapping[k];
  }
  return "أخرى";
}

// Scrape Play Store HTML
async function scrapePlayStore(packageIdOrUrl: string) {
  let packageId = packageIdOrUrl.trim();
  if (packageId.includes("id=")) {
    const urlObj = new URL(packageId);
    packageId = urlObj.searchParams.get("id") || "";
  } else if (packageId.startsWith("http")) {
    // If it's a URL but doesn't have id=
    throw new Error("رابط متجر Google Play غير صالح. يجب أن يحتوي على معرف الحزمة (id=...)");
  }

  if (!packageId) {
    throw new Error("لم يتم العثور على معرف حزمة التطبيق (id) في الرابط المدخل.");
  }

  const playStoreUrl = `https://play.google.com/store/apps/details?id=${packageId}&hl=ar`; // force Arabic page

  console.log(`Scraping Play Store URL: ${playStoreUrl}`);

  const response = await fetch(playStoreUrl, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36",
      "Accept-Language": "ar-EG,ar;q=0.9,en-US;q=0.8,en;q=0.7"
    }
  });

  if (!response.ok) {
    throw new Error("فشل جلب صفحة متجر Google Play. تأكد من صحة الرابط أو معرف الحزمة.");
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  let name = "";
  let iconUrl = "";
  let rating = 4.5;
  let categoryStr = "تطبيقات";

  // 1. Try parsing ld+json scripts (very reliable)
  try {
    $('script[type="application/ld+json"]').each((_, el) => {
      const text = $(el).html();
      if (text) {
        try {
          const data = JSON.parse(text);
          const typeStr = String(data["@type"] || "").toLowerCase();
          const isApp = typeStr.includes("softwareapplication") || typeStr.includes("mobileapplication") || (data.name && data.image);
          if (isApp) {
            if (data.name && !name) name = data.name;
            if (data.image && !iconUrl) {
              if (typeof data.image === "string") {
                iconUrl = data.image;
              } else if (typeof data.image === "object" && data.image.url) {
                iconUrl = data.image.url;
              }
            }
            if (data.aggregateRating && data.aggregateRating.ratingValue) {
              rating = parseFloat(data.aggregateRating.ratingValue);
            }
            if (data.applicationCategory) {
              categoryStr = sanitizeCategory(data.applicationCategory);
            }
          }
        } catch (err) {
          // ignore parsing error for individual blocks
        }
      }
    });
  } catch (err) {
    console.error("Error in parsing ld+json scripts", err);
  }

  // Fallbacks using OG metadata tags
  if (!name) {
    const ogTitle = $('meta[property="og:title"]').attr("content");
    if (ogTitle) {
      name = ogTitle.split(" - ")[0].trim();
    } else {
      name = $("h1").first().text().trim();
    }
  }

  // Fallbacks for iconUrl: check og:image, twitter:image, and itemprop first as they are highly reliable
  if (!iconUrl) {
    iconUrl = $('meta[property="og:image"]').attr("content") || "";
  }
  if (!iconUrl) {
    iconUrl = $('meta[name="twitter:image"]').attr("content") || "";
  }
  if (!iconUrl) {
    iconUrl = $('meta[itemprop="image"]').attr("content") || "";
  }

  // Fallback: Try scanning for elements with googleusercontent.com matching icon text
  if (!iconUrl) {
    $("img").each((_, el) => {
      const src = $(el).attr("src") || $(el).attr("data-src") || "";
      const alt = $(el).attr("alt") || "";
      if (src.includes("googleusercontent.com") && (
        alt.toLowerCase().includes("icon") || 
        alt.includes("أيقونة") || 
        alt.includes("الشعار") || 
        alt.includes("الرمز")
      )) {
        iconUrl = src;
        return false; // Found a matching icon img, break loop
      }
    });
  }

  // Secondary fallback: select the first googleusercontent img with s200/s180 or typical icon format
  if (!iconUrl) {
    $("img").each((_, el) => {
      const src = $(el).attr("src") || $(el).attr("data-src") || $(el).attr("srcset") || "";
      if (src.includes("googleusercontent.com") && (src.includes("=s") || src.includes("-rw"))) {
        iconUrl = src.split(" ")[0];
        return false;
      }
    });
  }


  // Fallbacks for rating
  if (!rating || isNaN(rating)) {
    // Try looking for rating in attributes
    const ratingMeta = $('meta[itemprop="ratingValue"]').attr("content");
    if (ratingMeta) {
      rating = parseFloat(ratingMeta);
    }
  }

  // Ensure ratings are nicely bounded
  if (isNaN(rating) || rating <= 0 || rating > 5) {
    rating = 4.5;
  }

  // Clean trailing Google Play string from Name if any
  name = name.replace(/\s*-\s*(Apps on Google Play|التطبيقات على Google Play|Google Play)\s*$/i, "").trim();

  return {
    packageId,
    name,
    iconUrl,
    rating,
    category: categoryStr,
    playStoreUrl: `https://play.google.com/store/apps/details?id=${packageId}`
  };
}

// Middleware to verify Admin session via Firebase ID Token
async function verifyAdminToken(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "غير مصرح بالدخول. يجب إرفاق رمز جلسة الإدارة للمتابعة." });
  }

  const token = authHeader.split("Bearer ")[1];
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (!fs.existsSync(configPath)) {
      throw new Error("ملف تهيئة نظام Firebase غير موجود في الخادم.");
    }
    const fbConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    
    // Ensure Firebase admin is initialized
    if (getApps().length === 0 && fbConfig && fbConfig.projectId) {
      initializeApp({
        projectId: fbConfig.projectId
      });
    }

    const decodedToken = await getAdminAuth().verifyIdToken(token);
    
    // Strict admin email check matching user rooh1dodo@gmail.com
    if (decodedToken.email !== "rooh1dodo@gmail.com") {
      return res.status(403).json({ error: "عذراً، هذا الحساب غير مصرح له بتشغيل عمليات لوحة التحكم." });
    }

    // Pass validated admin details down the line
    (req as any).adminUser = decodedToken;
    next();
  } catch (err: any) {
    console.error("Token verification error:", err);
    return res.status(401).json({ error: "انتهت صلاحية جلسة العمل الخاصة بك. الرجاء تسجيل الدخول مجدداً." });
  }
}

// Scrape Play Store and AI Review Generation logic
const handleScrapeAndReview = async (req: express.Request, res: express.Response) => {
  const { url } = req.body;
  if (!url) {
    return res.status(400).json({ error: "الرجاء إدخال رابط التطبيق أو معرف الحزمة" });
  }

  try {
    // 1. Scrape Play Store page details
    const metadata = await scrapePlayStore(url);

    // 2. Generate review article using Gemini SDK
    if (!ai) {
      return res.json({
        success: true,
        metadata,
        article: `### مراجعة تطبيق ${metadata.name}\n\nتنبيه: مفتاح Gemini API غير مفعّل في الإعدادات، يرجى تفعيله لتوليد مقالات ذكية وحصرية تلقائياً.\n\nتطبيق **${metadata.name}** هو تطبيق رائع يوفر للمستخدمين تجربة مستخدم فريدة وسلسة.\n\n#### أهم مميزات التطبيق:\n- واجهة مستخدم نظيفة وبسيطة.\n- أداء مستقر وسريع على مختلف الهواتف.\n- حماية وأمان متقدم للبيانات.\n\n#### العيوب:\n- قد يحتوي على إعلانات مزعجة لبعض المستخدمين.\n- يستهلك البطارية بشكل طفيف في الخلفية.\n\n#### رأينا النهائي:\nننصح بتحميله وتجربته والاستفادة من خدماته المميزة.`,
        tags: ["تحميل", metadata.name, "أندرويد", "تطبيقات مجانية", "مراجعة تطبيقات"],
        category: metadata.category || "أدوات ومساعدات"
      });
    }

    const prompt = `أنت كاتب مقالات محترف ومختص بمراجعة تطبيقات الأندرويد لمدونة متوافقة بالكامل مع معايير السيو (SEO) والقبول في Google AdSense.
قم بكتابة مراجعة شاملة وحصرية وجذابة باللغة العربية الفصحى للتطبيق التالي:
الاسم: ${metadata.name}
رابط متجر جوجل بلاي: ${metadata.playStoreUrl}
التقييم الحالي: ${metadata.rating} من 5 نجوم

يجب أن تتضمن المراجعة:
1. مقدمة جذابة ومثيرة للاهتمام تشرح فكرة التطبيق والهدف منه وكيف يمكن أن يغير تجربة المستخدم للأفضل.
2. أهم مميزات التطبيق وخصائصه بشكل تفصيلي وفي نقاط مبهجة وجذابة.
3. العيوب أو النقاط السلبية بشكل موضوعي وصادق لبناء الثقة مع القارئ.
4. دليل مبسط لكيفية البدء في استخدام التطبيق والاستفادة القصوى من ميزاته.
5. الخلاصة ورأينا وتقييمنا النهائي مع تشجيع المستخدم لتجربته.

أريدك أن ترسل النتيجة كصيغة JSON صالحة تحتوي على الحقول التالية:
{
  "article": "نص المقال منسقاً بلغة Markdown وبأسلوب سيو احترافي ومقسم لعدة فقرات وعناوين فرعية جذابة باستخدام الرمز #",
  "tags": ["علامة1", "علامة2", "علامة3", "علامة4", "علامة5"],
  "category": "تصنيف مناسب جداً للتطبيق باللغة العربية الفصحى مثل (تواصل، أدوات، ألعاب، صحة، إنتاجية، إلخ)"
}
تأكد من إرسال رد JSON نظيف ومطابق تماماً لهذا الهيكل وبدون أي علامات أو تغليف خارجي غير الـ JSON نفسه.`;

    const geminiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            article: {
              type: Type.STRING,
              description: "The complete HTML/Markdown review article in Arabic"
            },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "SEO keywords related to the app review"
            },
            category: {
              type: Type.STRING,
              description: "App category in Arabic"
            }
          },
          required: ["article", "tags", "category"]
        }
      }
    });

    const textOutput = geminiResponse.text;
    if (!textOutput) {
      throw new Error("لم يتمكن الذكاء الاصطناعي من توليد المقال. الرجاء المحاولة مرة أخرى.");
    }

    const aiResult = JSON.parse(textOutput);

    res.json({
      success: true,
      metadata,
      article: aiResult.article,
      tags: aiResult.tags,
      category: aiResult.category || metadata.category
    });

  } catch (error: any) {
    console.error("API Route Error:", error);
    res.status(500).json({ error: error?.message || "حدث خطأ غير متوقع أثناء معالجة الطلب." });
  }
};

// Expose both routes for scraper to prevent any route issues
app.post("/api/scrape", verifyAdminToken, handleScrapeAndReview);
app.post("/api/fetch-app", verifyAdminToken, handleScrapeAndReview);

// Expose OneSignal push notifications dispatcher
app.post("/api/onesignal/send", verifyAdminToken, async (req, res) => {
  const { title, message, url } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: "العنوان ومحتوى الإشعار مطلوبان" });
  }

  const appId = process.env.ONESIGNAL_APP_ID;
  const apiKey = process.env.ONESIGNAL_REST_API_KEY;

  if (!appId || !apiKey) {
    console.log("OneSignal credentials are not configured. Simulating notification push:", { title, message, url });
    return res.json({
      success: true,
      simulated: true,
      message: "تمت محاكاة إرسال الإشعار بنجاح! يرجى تكوين معلمات ONESIGNAL_APP_ID و ONESIGNAL_REST_API_KEY في إعدادات الخادم لتفعيل الإرسال الحقيقي للهواتف والويب."
    });
  }

  try {
    const response = await fetch("https://onesignal.com/api/v1/notifications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Authorization": `Basic ${apiKey}`
      },
      body: JSON.stringify({
        app_id: appId,
        included_segments: ["All"],
        contents: { en: message, ar: message },
        headings: { en: title, ar: title },
        url: url || undefined
      })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.errors?.[0] || "فشل إرسال الإشعار عبر OneSignal API.");
    }

    res.json({
      success: true,
      data
    });
  } catch (err: any) {
    console.error("OneSignal push error:", err);
    res.status(500).json({ error: err.message || "حدث خطأ غير متوقع أثناء إرسال الإشعار عبر OneSignal." });
  }
});

// Dynamic ads.txt handler
app.get("/ads.txt", async (req, res) => {
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  
  // Since we run in Cloud Run container and we want ads.txt to be editable via Firebase settings,
  // we try to dynamically read the settings document from Firestore or return a default/fallback.
  // We can load firebase config and fetch from firestore.
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const fbConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
      
      // Initialize Firebase Admin dynamically
      if (fbConfig && fbConfig.projectId) {
        // Initialize Admin app if not already initialized
        let adminApp;
        try {
          adminApp = initializeApp({
            projectId: fbConfig.projectId
          });
        } catch (e) {
          // If already initialized, fetch the default app
        }
        
        const db = getFirestore();
        const settingsDoc = await db.collection("settings").doc("global").get();
        if (settingsDoc.exists) {
          const data = settingsDoc.data();
          if (data && data.adsTxtContent) {
            return res.send(data.adsTxtContent);
          }
        }
      }
    }
  } catch (e) {
    console.error("Error reading ads.txt from Firestore", e);
  }

  // Fallback default ads.txt content
  res.send("# AdSense ads.txt Configuration\n# Please add your publisher ID inside the admin dashboard to generate your ads.txt dynamically\n");
});

// Start dev server middleware or serve production dist
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
