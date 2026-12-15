import { ToolDefinition } from "./types/api";

const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.NEXT_PUBLIC_BASE_URL ||
  "https://igworld-chi.vercel.app";

export const SITE_URL = rawSiteUrl.replace(/\/+$/, "");

/** Bump only when public page copy actually changes. Do not set this to the current time on every request. */
export const GUIDE_PUBLISHED = "2026-12-10";
export const CONTENT_UPDATED = "2026-12-15";

const getDomainFromUrl = (url: string): string => {
  try {
    return new URL(url).hostname;
  } catch {
    return "igworld-chi.vercel.app";
  }
};

export const APP_CONFIG = {
  name: "IgWorld",
  domain: getDomainFromUrl(SITE_URL),
  baseUrl: SITE_URL,
  apiBaseUrl: "/api/v1",
  supportEmail: "support@igworld.app",
};

export const VIDOVISTA_APP = {
  name: "VidoVista - Video Player App",
  shortName: "VidoVista",
  packageId: "com.vidora.player",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.vidora.player",
  tagline: "Play your saved Instagram Reels & MP4 videos offline in smooth HD.",
};

export const TOOLS: Record<string, ToolDefinition> = {
  reels: {
    id: "reels",
    slug: "instagram-reels-downloader",
    name: "Instagram Reels Downloader",
    shortName: "Reels",
    title: "Instagram Reels Downloader – MP4 with Audio",
    metaDescription:
      "Download Instagram Reels as MP4 files with sound when available. Paste a public Reel or share link on iPhone, Android or desktop. No login required.",
    h1: "Instagram Reels Downloader",
    subtitle:
      "Paste a public Reel link to save the MP4 with its available audio. IgWorld adds no watermark and does not re-encode the video.",
    iconName: "Film",
    placeholder: "Paste Instagram Reel link (e.g. https://www.instagram.com/reel/... or /share/reel/...)",
    features: [
      {
        title: "Original Published MP4",
        description: "Streams the exact MP4 file served by Instagram's CDN without adding watermarks or re-encoding.",
        icon: "Sparkles",
      },
      {
        title: "Reel Audio",
        description: "Keeps the sound included in the public MP4.",
        icon: "Volume2",
      },
      {
        title: "Share Links Supported",
        description: "Automatically follows instagram.com/share/reel/ redirects and strips tracking parameters like igsh.",
        icon: "ShieldCheck",
      },
      {
        title: "No App or Login",
        description: "Works directly in Safari, Chrome, and desktop browsers without asking for your Instagram password.",
        icon: "Smartphone",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy the Reel Link",
        instruction: "Open Instagram, tap Share on any public Reel, and select Copy Link (including /share/reel/ links).",
      },
      {
        step: 2,
        title: "Paste into the Downloader",
        instruction: "Paste the copied URL into the input box above and click Download.",
      },
      {
        step: 3,
        title: "Save the MP4 File",
        instruction: "Preview the Reel and click Download MP4 Video. On iPhone, save from Safari Downloads via the Files app to Photos.",
      },
    ],
    faqs: [
      {
        question: "Is it free to download Instagram Reels?",
        answer: "Yes. IgWorld is completely free to use in your browser with no account, subscription, or software install required.",
      },
      {
        question: "Are Reels downloaded with audio and without a watermark?",
        answer: "IgWorld keeps the audio included in the public MP4 and adds no watermark. If the file is silent, the downloader cannot restore missing music.",
      },
      {
        question: "Do new instagram.com/share/reel/ links work?",
        answer: "Yes. The token in a /share/reel/ link is a redirect rather than the post shortcode. IgWorld resolves the redirect to the canonical /reel/ URL before fetching the video.",
      },
      {
        question: "Can I download Reels from private Instagram accounts?",
        answer: "No. IgWorld only processes publicly accessible Instagram Reels and never asks for your Instagram login or password.",
      },
      {
        question: "Where do downloaded Reels go on iPhone and Android?",
        answer: "On iPhone (iOS Safari), files download to the Files app under Downloads—open the MP4, tap Share, and select Save Video to move it to Photos. On Android, files save to your Downloads folder and Gallery.",
      },
    ],
  },
  story: {
    id: "story",
    slug: "instagram-story-downloader",
    name: "Instagram Story Downloader",
    shortName: "Stories",
    title: "Instagram Story Downloader – Save Photos & Videos",
    metaDescription:
      "Save active public Instagram Stories as JPG photos or MP4 videos without logging in. Preview individual Stories before they expire.",
    h1: "Instagram Story Downloader",
    subtitle:
      "Paste a public Story link to preview available photos and videos. Save the JPG or MP4 before the Story expires.",
    iconName: "History",
    placeholder: "Paste Instagram Story link (e.g. https://www.instagram.com/stories/username/...)",
    features: [
      {
        title: "No Account Login",
        description: "Fetches public stories server-side without connecting your personal Instagram account.",
        icon: "EyeOff",
      },
      {
        title: "24-Hour Window Save",
        description: "Save active public photo and video stories locally before Instagram removes them after 24 hours.",
        icon: "Clock",
      },
      {
        title: "Photos & Video Clips",
        description: "Downloads still stories as JPG and video stories as MP4 (with separate cover photo option when available).",
        icon: "Zap",
      },
      {
        title: "Browser-Based",
        description: "No risky mobile apps asking for your Instagram password. Works on iOS, Android, and desktop.",
        icon: "Download",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy the Story URL",
        instruction: "Open a public story on Instagram, tap the menu or Share icon, and select Copy Link.",
      },
      {
        step: 2,
        title: "Paste the Story Link",
        instruction: "Paste the URL into the input box above and press Download.",
      },
      {
        step: 3,
        title: "Save Story Media",
        instruction: "Preview the active story slide(s) and download the JPG image or MP4 video.",
      },
    ],
    faqs: [
      {
        question: "Do I have to log in to download an Instagram Story?",
        answer: "No. IgWorld never asks for your Instagram username or password. Public story lookups run server-side without your personal credentials.",
      },
      {
        question: "Can I download expired or private Instagram Stories?",
        answer: "No. Stories expire on Instagram after 24 hours (unless saved by the creator as a Highlight), and private account stories cannot be accessed.",
      },
      {
        question: "Why do some public stories fail to load occasionally?",
        answer: "Instagram frequently restricts unauthenticated access to its story endpoints. When public endpoints or fallback sources do not expose the story, IgWorld reports that it is unavailable rather than asking for your login.",
      },
    ],
  },
  post: {
    id: "post",
    slug: "instagram-post-downloader",
    name: "Instagram Photo & Post Downloader",
    shortName: "Posts",
    title: "Instagram Post Downloader – Save Photos & Videos",
    metaDescription:
      "Download public Instagram photos as JPGs or video posts as MP4s. Paste a post link to save the available resolution without taking a screenshot.",
    h1: "Instagram Photo & Post Downloader",
    subtitle:
      "Paste an Instagram post link to save the published photo or video without cropping or recompression. Multi-photo posts open as a carousel.",
    iconName: "Image",
    placeholder: "Paste Instagram Post link (e.g. https://www.instagram.com/p/... or /share/p/...)",
    features: [
      {
        title: "Original CDN Resolution",
        description: "Retrieves the full published JPG or MP4 file directly from Instagram's CDN without screenshot blur.",
        icon: "Maximize2",
      },
      {
        title: "Clean, Uncropped File",
        description: "Saves the photo without Instagram UI overlays, cropped aspect ratios, or added watermarks.",
        icon: "Palette",
      },
      {
        title: "Supports Share Links",
        description: "Accepts /p/CODE, /username/p/CODE, and /share/p/TOKEN links copied from the mobile app.",
        icon: "Cpu",
      },
      {
        title: "Zero Installs",
        description: "Runs directly in your mobile or desktop browser with no extensions or login needed.",
        icon: "Globe",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy Post Link",
        instruction: "Tap Share on any public Instagram post and choose Copy Link.",
      },
      {
        step: 2,
        title: "Paste URL Here",
        instruction: "Paste the link into the input bar above and click Download.",
      },
      {
        step: 3,
        title: "Save Photo or Video",
        instruction: "Click Download HD Photo (JPG) or Download MP4 Video to save the file to your device.",
      },
    ],
    faqs: [
      {
        question: "Do you compress downloaded Instagram photos?",
        answer: "No. IgWorld saves the JPG Instagram makes available without recompression. Instagram may have resized the original upload.",
      },
      {
        question: "What if the post has multiple photos or videos?",
        answer: "Multi-item posts are detected automatically. IgWorld displays a slide viewer and grid view so you can save individual slides or click Download All.",
      },
    ],
  },
  carousel: {
    id: "carousel",
    slug: "instagram-carousel-downloader",
    name: "Instagram Carousel Downloader",
    shortName: "Carousel",
    title: "Instagram Carousel Downloader – Photos & Videos",
    metaDescription:
      "Download multiple photos and videos from one Instagram post. Preview each slide, save a single JPG or MP4, or download all available slides in order.",
    h1: "Instagram Carousel Downloader",
    subtitle:
      "Paste one public post link to preview its photos and videos. Pick a slide or use Download All to save the files in sequence.",
    iconName: "Layers",
    placeholder: "Paste Instagram Carousel link (e.g. https://www.instagram.com/p/...)",
    features: [
      {
        title: "Download All in Sequence",
        description: "Save every extracted slide one after another or pick only the specific slides you want.",
        icon: "CheckSquare",
      },
      {
        title: "Mixed Photo & Video Slides",
        description: "Detects each slide's media type independently and serves photos as JPG and clips as MP4.",
        icon: "Film",
      },
      {
        title: "Slider & Grid Preview",
        description: "Inspect slides with keyboard arrows, touch swipe, or a full grid overview before saving.",
        icon: "Eye",
      },
      {
        title: "Ordered Slide Filenames",
        description: "Saves files with clear slide numbers (e.g. slide_1, slide_2) so albums stay organized.",
        icon: "FileText",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy Album URL",
        instruction: "Copy the link of any public multi-photo or mixed carousel post on Instagram.",
      },
      {
        step: 2,
        title: "Paste & Extract",
        instruction: "Paste the URL above and click Download to load all available slides.",
      },
      {
        step: 3,
        title: "Save Slides",
        instruction: "Download individual slides or click Download All to save every extracted slide sequentially.",
      },
    ],
    faqs: [
      {
        question: "Can a carousel contain both photos and videos?",
        answer: "Yes. IgWorld inspects each extracted slide separately and serves photo slides as JPG and video slides as MP4.",
      },
      {
        question: "Why does Download All save files one by one?",
        answer: "Browsers block simultaneous automatic multi-file popups. Triggering sequential downloads with a short interval ensures every slide downloads cleanly without needing a ZIP archive.",
      },
    ],
  },
  profile: {
    id: "profile",
    slug: "instagram-profile-picture-downloader",
    name: "Instagram Profile Picture Downloader",
    shortName: "Profile DP",
    title: "Instagram Profile Picture Downloader – Full Size",
    metaDescription:
      "Enter a public Instagram username or profile link to view the full-size profile picture (DP) and save it as a JPG. HD depends on availability.",
    h1: "Instagram Profile Picture Downloader",
    subtitle:
      "Enter an @username or public profile link to view the full square profile photo and download the JPG. IgWorld looks for an HD version first.",
    iconName: "User",
    placeholder: "Paste profile URL or type @username (e.g. @instagram)",
    features: [
      {
        title: "Full Available Resolution",
        description: "Uses the HD avatar when available and falls back to the public thumbnail.",
        icon: "ZoomIn",
      },
      {
        title: "Square & Circle Preview",
        description: "Toggle between the uncropped 1:1 square photo and Instagram's circular crop before saving.",
        icon: "ShieldAlert",
      },
      {
        title: "Username Input Supported",
        description: "No URL required—type @username or a plain handle directly into the search bar.",
        icon: "AtSign",
      },
      {
        title: "Clean JPG Download",
        description: "Saves the avatar image directly with dimensions shown and zero watermarks.",
        icon: "FileDown",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy Profile URL or Handle",
        instruction: "Copy an instagram.com/username link or note the account's @username.",
      },
      {
        step: 2,
        title: "Enter Handle or Link",
        instruction: "Paste the URL or type @username into the box above and click Download.",
      },
      {
        step: 3,
        title: "Save Profile Picture",
        instruction: "Preview in Square or Circle mode and click Save HD to download the JPG.",
      },
    ],
    faqs: [
      {
        question: "Can I type just a username instead of a full link?",
        answer: "Yes. Entering @username or a plain username automatically switches IgWorld into Profile Picture mode.",
      },
      {
        question: "What resolution are downloaded profile pictures?",
        answer: "The size varies by profile. IgWorld requests the HD picture first. If only a small thumbnail is public, enlarging it cannot recover extra detail.",
      },
    ],
  },
  video: {
    id: "video",
    slug: "instagram-video-downloader",
    name: "Instagram Video Downloader",
    shortName: "Video",
    title: "Instagram Video Downloader — Save Public IG Videos in MP4",
    metaDescription:
      "Download public Instagram feed videos and clips in original MP4 quality. Works in iOS Safari, Android Chrome, and desktop browsers with zero login or software.",
    h1: "Instagram Video Downloader",
    subtitle:
      "Download public Instagram feed videos and clips as standard MP4 files directly from Instagram's CDN in any mobile or desktop browser.",
    iconName: "Video",
    placeholder: "Paste Instagram Video link (e.g. https://www.instagram.com/p/... or /reel/...)",
    features: [
      {
        title: "Native MP4 Quality",
        description: "Streams the original MP4 published by Instagram with audio intact and zero re-encoding.",
        icon: "PlayCircle",
      },
      {
        title: "Byte-Range Seeking",
        description: "Supports HTTP 206 Partial Content for fast video preview scrubbing and reliable downloads.",
        icon: "DownloadCloud",
      },
      {
        title: "No Extensions Needed",
        description: "Avoid shady browser extensions or APK downloads—everything runs inside your standard browser.",
        icon: "Zap",
      },
      {
        title: "HTTPS Stream Proxy",
        description: "Downloads route over HTTPS directly from verified Instagram CDN domains without storing files.",
        icon: "Lock",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy Video Link",
        instruction: "Tap Share on any public Instagram video post and select Copy Link.",
      },
      {
        step: 2,
        title: "Paste URL",
        instruction: "Paste the link into the input box above and click Download.",
      },
      {
        step: 3,
        title: "Save MP4 Video",
        instruction: "Preview the video player and click Download MP4 Video to save it locally.",
      },
    ],
    faqs: [
      {
        question: "Can I download videos from private Instagram accounts?",
        answer: "No. IgWorld only accesses publicly visible Instagram videos and never requests your account password.",
      },
      {
        question: "What file format and size limit apply?",
        answer: "Videos are saved in standard MP4 format compatible with iOS, Android, macOS, and Windows, up to a 300 MB stream limit per file.",
      },
    ],
  },
  igtv: {
    id: "igtv",
    slug: "instagram-igtv-downloader",
    name: "Instagram IGTV Downloader",
    shortName: "IGTV",
    title: "Instagram IGTV Downloader — Save Long IG Videos in MP4",
    metaDescription:
      "Download public Instagram IGTV videos (/tv/CODE) in original MP4 quality with audio. Supports HTTP byte-range streaming up to 300 MB per file.",
    h1: "Instagram IGTV Downloader",
    subtitle:
      "Save public long-form Instagram IGTV (/tv/) broadcasts in original MP4 quality using HTTP byte-range streaming.",
    iconName: "Tv",
    placeholder: "Paste IGTV link (e.g. https://www.instagram.com/tv/...)",
    features: [
      {
        title: "Legacy /tv/ Link Support",
        description: "Fully supports existing instagram.com/tv/CODE and /username/tv/CODE links.",
        icon: "Clock",
      },
      {
        title: "Byte-Range Streaming",
        description: "Uses HTTP Range forwarding (206 Partial Content) for smoother large-file MP4 streaming up to 300 MB.",
        icon: "RefreshCw",
      },
      {
        title: "Original Aspect Ratios",
        description: "Preserves both vertical (9:16) and widescreen landscape (16:9) video dimensions as published.",
        icon: "Monitor",
      },
      {
        title: "Free & Browser-Based",
        description: "No account sign-in, software downloads, or usage fees required.",
        icon: "Gift",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy the IGTV Link",
        instruction: "Open the public IGTV video on Instagram and copy its /tv/ link.",
      },
      {
        step: 2,
        title: "Paste the Link",
        instruction: "Paste the URL into the box above and click Download.",
      },
      {
        step: 3,
        title: "Download MP4",
        instruction: "Preview the video and click Download MP4 Video to save the file.",
      },
    ],
    faqs: [
      {
        question: "Do /tv/ IGTV links still work?",
        answer: "Yes. Although Instagram merged IGTV into standard video posts, existing public /tv/ links remain accessible and can be downloaded here.",
      },
      {
        question: "Is there a file size limit for long IGTV videos?",
        answer: "Yes. IgWorld's streaming proxy enforces a 300 MB maximum file size guard per download.",
      },
    ],
  },
  highlights: {
    id: "highlights",
    slug: "instagram-highlights-downloader",
    name: "Instagram Highlights Downloader",
    shortName: "Highlights",
    title: "Instagram Highlights Downloader – Save Stories",
    metaDescription:
      "Save photos and videos from public Instagram Story Highlights as JPG or MP4. Paste a Highlight link to preview the slides without signing in.",
    h1: "Instagram Highlights Downloader",
    subtitle:
      "Paste a public Highlight link to save Story photos and videos that are still on a profile after 24 hours. Private archives are inaccessible.",
    iconName: "Bookmark",
    placeholder: "Paste Highlight link (e.g. https://www.instagram.com/stories/highlights/... or /s/...)",
    features: [
      {
        title: "Short /s/ Token Support",
        description: "Automatically decodes both /stories/highlights/ID links and base64 /s/ highlight share links.",
        icon: "Folder",
      },
      {
        title: "Multi-Slide Collection",
        description: "Displays all retrieved highlight clips and photos in slider and grid view for easy saving.",
        icon: "HardDrive",
      },
      {
        title: "Published Quality",
        description: "Serves the published MP4 videos (with audio) and JPG photos directly from Instagram's CDN.",
        icon: "Sparkles",
      },
      {
        title: "Public Only & No Login",
        description: "Never asks for your Instagram credentials and respects private account boundaries.",
        icon: "CheckCircle",
      },
    ],
    howToSteps: [
      {
        step: 1,
        title: "Copy the Highlight Link",
        instruction: "Open a public profile on Instagram, open the Highlight bubble, and tap Share > Copy Link.",
      },
      {
        step: 2,
        title: "Paste Highlight URL",
        instruction: "Paste the /stories/highlights/ or /s/ link into the input above and click Download.",
      },
      {
        step: 3,
        title: "Save Highlight Slides",
        instruction: "Browse the extracted slides and download individual items or click Download All.",
      },
    ],
    faqs: [
      {
        question: "Can I download Highlights from private profiles?",
        answer: "No. IgWorld strictly respects account privacy and cannot retrieve Highlights from private profiles.",
      },
      {
        question: "Do short instagram.com/s/... highlight links work?",
        answer: "Yes. IgWorld decodes the base64 highlight token in /s/ share links automatically.",
      },
      {
        question: "Do Highlights expire after 24 hours like Stories?",
        answer: "No. Highlights stay on a creator's profile until the owner removes them, though Instagram may still rate-limit or restrict unauthenticated access to highlight endpoints.",
      },
    ],
  },
};

export const GUIDE_PAGES = [
  { slug: "instagram-archive-download", title: "Instagram Archive ZIP Reader" },
  {
    slug: "how-to-download-instagram",
    title: "How to Download Instagram",
  },
  {
    slug: "instagram-share-link-downloader",
    title: "Instagram Share Link Downloader",
  },
  {
    slug: "save-instagram-reels-to-iphone-camera-roll",
    title: "Save Reels to iPhone Camera Roll",
  },
  {
    slug: "save-instagram-reels-to-android-gallery",
    title: "Save Reels to Android Gallery",
  },
  {
    slug: "instagram-downloader-without-login",
    title: "Instagram Downloader Without Login",
  },
];

export const LEGAL_PAGES = [
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "terms-of-service", title: "Terms of Service" },
  { slug: "copyright", title: "Copyright Policy" },
  { slug: "dmca", title: "DMCA Takedown Policy" },
  { slug: "contact", title: "Contact Us" },
];
