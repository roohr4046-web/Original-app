export interface AppReview {
  id: string; // package ID (e.g. com.whatsapp)
  name: string;
  iconUrl: string;
  rating: number;
  description: string; // Markdown article
  playStoreUrl: string;
  appStoreUrl?: string; // App Store URL
  videoUrl?: string; // App preview/YouTube video URL
  tags: string[];
  category: string;
  createdAt: any; // Firestore Timestamp
}

export interface GlobalSettings {
  enableAds: boolean;
  adsHeaderCode: string;
  adsMiddleCode: string;
  adsBottomCode: string;
  adsTxtContent: string;
  whatsappUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  instagramUrl: string;
  snapchatUrl?: string; // added snapchat support
  telegramUrl?: string; // added telegram support
  xUrl?: string; // added X/Twitter support
  complaintsUrl: string;
}

export interface AppRequest {
  id: string;
  appName: string;
  notes?: string;
  deviceOS?: string;
  createdAt: any;
}
