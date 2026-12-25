export * from './admin';
export const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  QA: 'qa',
  PRODUCTION: 'production',
} as const;

export type Environment = (typeof ENVIRONMENTS)[keyof typeof ENVIRONMENTS];

export const FRONTEND_DEFAULTS = {
  APP_ENV: ENVIRONMENTS.DEVELOPMENT,
  API_URL: 'http://localhost:5000/api',
} as const;

export const UI_MESSAGES = {
  GLOBAL_ERROR_TITLE: 'The site hit a snag.',
  GLOBAL_ERROR_SUBTITLE: 'Reload the page. If it keeps happening, email us and we will sort it out.',
  ERROR_CODE: 'Oops',
  ERROR_TITLE: 'Something broke on our side.',
  ERROR_SUBTITLE: 'Try again, or head back home. If it keeps happening, email us.',
  ERROR_REFERENCE: 'Reference',
  TRY_AGAIN_BUTTON: 'Try again',
  NOT_FOUND_CODE: '404',
  NOT_FOUND_TITLE: 'This page took a different route.',
  NOT_FOUND_SUBTITLE: 'The link may be old, or the page has moved. Everything else is right where you left it.',
  NOT_FOUND_NOTE: 'even our renders get lost sometimes',
  GO_HOME_BUTTON: 'Back to home',
  SERVICES_BUTTON: 'See our services',
  LOADING_LABEL: 'Loading',
  NETWORK_ERROR: 'Unable to connect to server. Please check your internet connection.',
  LOGIN_TAB: 'Sign In',
  REGISTER_TAB: 'Register',
  LOGOUT_BUTTON: 'Sign Out',
  LOGGED_IN_AS: 'Authenticated User Profile',
  SKIP_TO_CONTENT: 'Skip to main content',
  MAIN_CONTENT_ID: 'main-content',
  COPY_EMAIL: 'Copy email',
  EMAIL_COPIED: 'Email copied',
} as const;

export const HTTP_HEADERS = {
  REQUEST_ID: 'x-request-id',
  CONTENT_TYPE: 'Content-Type',
  APPLICATION_JSON: 'application/json',
  AUTHORIZATION: 'Authorization',
  BEARER_PREFIX: 'Bearer ',
} as const;

export const HTTP_STATUS = {
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  TOO_MANY_REQUESTS: 429,
} as const;

export const HERO_STRINGS = {
  STUDIO_NAME: 'Graphitage',
  FULL_HEADLINE: 'We Make Your Brand Sharp.',
  TITLE_LINE_1: 'We Make',
  TITLE_Y: 'Y',
  TITLE_UR_BRAND: 'UR Brand',
  TITLE_SHARP: 'Sharp.',
  TITLE_O: 'O',
  METRIC_1_VAL: '8+',
  METRIC_1_LABEL: 'Years Experience',
  METRIC_2_VAL: '50+',
  METRIC_2_LABEL: 'Brands Empowered',
  METRIC_3_VAL: '300+',
  METRIC_3_LABEL: 'Projects Delivered',
  METRIC_4_VAL: '3M+',
  METRIC_4_LABEL: 'Creator reach',
  TAGLINE_LEAD: '3D product films, brands and launch campaigns',
  TAGLINE_REST: 'for hardware and consumer brands.',
  MARQUEE_TITLE: 'Trusted by Industry Innovators and Gaming Giants',
  STAGE_LABEL: 'Studio disciplines',
  SHOWREEL_LABEL: 'Watch studio showreel',
  SHOWREEL_CLOSE: 'Close showreel',
  SHOWREEL_DURATION: 'Studio reel',
  SHOWREEL_SUBTITLE: '3D CGI, product films & hardware launches',
  BRAND_CARD_LABEL: (name: string) => `View ${name} showcase`,
} as const;

export const TAGLINE_STRINGS = {
  EYEBROW: 'What we do',
  LEAD: '3D product films, brands and launch campaigns',
  REST: 'for hardware and consumer brands.',
  NOTE: 'One studio, from first frame to launch day.',
} as const;

export const FOUNDER_STRINGS = {
  VIDEO_TITLE: '3D Product Animation Showreel 2026 — Renderly',
  PLAY_LABEL: 'Play Video',
  PAUSE_LABEL: 'Pause Video',
  MUTE_LABEL: 'Mute Audio',
  UNMUTE_LABEL: 'Unmute Audio',
  EXPAND_LABEL: 'Fullscreen',
  YOUTUBE_EMBED_URL: 'https://www.youtube-nocookie.com/embed/52gnJmOy68Y?autoplay=1&mute=1&loop=1&playlist=52gnJmOy68Y&controls=0&modestbranding=1&rel=0&playsinline=1&enablejsapi=1',
  YOUTUBE_DIRECT_URL: 'https://youtu.be/52gnJmOy68Y',
} as const;

export const NAV_STRINGS = {
  BRAND_NAME: 'GRAPHITAGE',
  PRIMARY_LABEL: 'Primary',
  LETS_TALK: "Let's talk",
  MENU_KEY: 'Menu',
  ESC_KEY: 'Close',
  MENU_NOTE: 'Durgapur, India. Building launch films for hardware and consumer brands.',
  STUDIO_META: 'Film & CGI Studio',
  STUDIO_STAMP: 'Durgapur · Est. 2018',
  STATUS_AVAILABLE: 'Available for launches',
  STATUS_SHORT: 'Available',
  MENU_LABEL: 'Open navigation menu',
  CLOSE_LABEL: 'Close navigation menu',
  TRACK_PROJECT: 'Track project',
  TRACK_SHORT: 'Track',
  BACK_HOME_LABEL: 'Graphitage home',

  NAV_LINKS: [
    { label: 'Services', section: 'services' },
    { label: 'Work', section: 'work' },
    { label: 'Why us', section: 'why-us' },
    { label: 'Process', section: 'process' },
    { label: 'Studio', section: 'about' },
  ],
} as const;

export const THEME_STRINGS = {
  MENU_LABEL: 'Theme',
  MODE_LABEL: 'Mode',
  FINISH_LABEL: 'Accent fill',
  FINISH_HINT: 'gradient uses both accent colours',
  FINISH_GRADIENT: 'Gradient',
  FINISH_SOLID: 'Solid',
  PALETTE_LABEL: 'Palette',
  PALETTE_HINT: 'each palette ships dark + light',
  SOUND_LABEL: 'Interface sounds',
  SOUND_HINT: 'soft keyboard clicks',
  CLOSE_LABEL: 'Close theme menu',
  MODE_DARK: 'Dark',
  MODE_LIGHT: 'Light',
  SWITCH_TO_DARK: 'Switch to dark mode',
  SWITCH_TO_LIGHT: 'Switch to light mode',
  CUSTOM_LABEL: 'Custom colors',
  CUSTOM_STUDIO_LABEL: 'Custom studio',
  CUSTOM_EDITING_DARK: 'Dark palette',
  CUSTOM_EDITING_LIGHT: 'Light palette',
  CUSTOM_RESET: 'Reset',
  CUSTOM_LOAD_PRESET: 'Start from preset',
  CUSTOM_LOAD_PLACEHOLDER: 'Choose palette',
  CUSTOM_FIELD_BACKGROUND: 'Background',
  CUSTOM_FIELD_FOREGROUND: 'Body text',
  CUSTOM_FIELD_MUTED: 'Muted text',
  CUSTOM_FIELD_ACCENT: 'Primary color',
  CUSTOM_FIELD_ACCENT_2: 'Gradient end',
  CUSTOM_FIELD_INK: 'Highlight text',
  CUSTOM_FIELD_SIGNAL: 'Signal',
  CUSTOM_ANGLE_LABEL: 'Gradient angle',
  CUSTOM_HEX_SUFFIX: 'hex',
  CUSTOM_PREVIEW_LABEL: 'Live preview',
  CUSTOM_PREVIEW_EYEBROW: 'Featured palette',
  CUSTOM_PREVIEW_HEADING: 'We make your brand sharp.',
  CUSTOM_PREVIEW_BODY: 'Muted supporting copy for descriptions and specs.',
  CUSTOM_PREVIEW_BUTTON: 'Start a project',
  CUSTOM_PREVIEW_SIGNAL: 'Live',
  CUSTOM_CONTRAST_LABEL: 'WCAG contrast check',
  CUSTOM_PAIR_TEXT: 'Text / BG',
  CUSTOM_PAIR_MUTED: 'Muted / BG',
  CUSTOM_PAIR_INK: 'Highlight / BG',
  CUSTOM_PAIR_BUTTON: 'Button / Primary',
  CUSTOM_PAIR_SIGNAL: 'Signal / BG',
  CUSTOM_PAIR_ACCENT: 'Primary / BG',
  CUSTOM_GRADE_AAA: 'AAA',
  CUSTOM_GRADE_AA: 'AA',
  CUSTOM_GRADE_LOW: 'Low',
  CUSTOM_COPY_CSS: 'Copy CSS',
  CUSTOM_COPIED_CSS: 'Copied CSS',
  CUSTOM_COPY_FAILED: 'Copy failed',
} as const;

export const HERO_MEDIA = {
  BG_VIDEO: '/videos/hero-bg.mp4',
  BG_POSTER: '/images/hero-bg-poster.jpg',
  REEL_WATCH_BASE: 'https://www.youtube.com/shorts/',

  REEL_THUMB_BASE: 'https://i.ytimg.com/vi/',
  REEL_THUMB_FILE: '/hqdefault.jpg',

  REELS: [
    { video: '/videos/reels/reel-1.mp4', youtubeId: 'GA4yup2n1Q0' },
    { video: '/videos/reels/reel-2.mp4', youtubeId: 'GA4yup2n1Q0' },
    { video: '/videos/reels/reel-3.mp4', youtubeId: 'GA4yup2n1Q0' },
  ],
} as const;

export const REEL_STRINGS = {
  LIVE_LABEL: 'Live campaign',
  TRENDING_LABEL: 'Trending',
  WATCH_LABEL: 'Watch the campaign reel on YouTube',
  WATCH_BUTTON: 'YouTube',
  STATS: [
    { key: 'views', label: 'Views', target: 2_400_000, tick: 9_000 },
    { key: 'likes', label: 'Likes', target: 186_000, tick: 900 },
    { key: 'shares', label: 'Shares', target: 48_200, tick: 260 },
  ],
} as const;

export const NOTE_STRINGS = {
  HERO_REELS: 'recent reels — tap one to watch',
  SERVICES: 'pick one, or all five',
  WORK: 'brands we keep coming back to',
  CONTACT: 'this lands straight in our inbox',
  CLIENTS: 'more pages filling up',
  BENTO_KEYS: 'press any key. they click.',
  PRICING: 'quoted before we start, not after',
} as const;

export const BENCH_STRINGS = {
  ARIA_LABEL: 'Products we create for: keyboards, gaming mice, controllers, audio, phones and smart luggage',
  LABELS: {
    KEYBOARD: 'Keyboards',
    MOUSE: 'Gaming mice',
    CONTROLLER: 'Controllers',
    AUDIO: 'Audio',
    PHONE: 'Phones',
    LUGGAGE: 'Smart luggage',
  },
} as const;

export const RULER_STRINGS = {
  LABEL: 'Scroll',
} as const;

export const SECTION_IDS = {
  WORK: 'work',
  SERVICES: 'services',
  PROCESS: 'process',
  ABOUT: 'about',
  CULTURE: 'culture',
  CONTACT: 'contact',
  CLIENTS: 'clients',
  WHY_US: 'why-us',
  TAGLINE: 'tagline',
} as const;

export const PALETTE = {
  ATTRIBUTE: 'data-palette',
  DEFAULT: 'espresso',
} as const;

export const THEME_STORAGE_KEYS = {
  MODE: 'graphitage_theme_mode',
  PALETTE: 'graphitage_palette',
  CUSTOM: 'graphitage_custom_theme',
  FINISH: 'graphitage_accent_finish',
  LEGACY_ACCENT: 'graphitage_accent_color',
} as const;

export const THEME_FINISHES = {
  GRADIENT: 'gradient',
  SOLID: 'solid',
  ATTRIBUTE: 'data-finish',
} as const;

export type ThemeFinish = (typeof THEME_FINISHES)[keyof typeof THEME_FINISHES];

export const THEME_MODES = {
  DARK: 'dark',
  LIGHT: 'light',
} as const;

export const THEME_PALETTE_CUSTOM_ID = 'custom' as const;

export const THEME_CONTRAST_COLORS = {
  DARK_TEXT: '#0B0B0B',
  LIGHT_TEXT: '#FFFFFF',
  DARK_FALLBACK_TEXT: '#0B0B0B',
  DARK_LOGO_FILTER: 'brightness(0) invert(0.93)',
  LIGHT_LOGO_FILTER: 'brightness(0) opacity(0.85)',
  DEFAULT_ANGLE: 115,
  LIGHT_BG_LUMINANCE_THRESHOLD: 0.45,
  AA_RATIO: 4.5,
  AAA_RATIO: 7,
  DEFAULT_MODE_CLASS_DARK: 'dark',
  DEFAULT_MODE_CLASS_LIGHT: 'light',
  DATA_THEME_ATTRIBUTE: 'data-theme',
  COLOR_SCHEME_DARK: 'dark',
  COLOR_SCHEME_LIGHT: 'light',
} as const;

export const THEME_CUSTOM_CSS_VARS = [
  'color-scheme',
  '--background',
  '--foreground',
  '--text-muted',
  '--card-bg',
  '--card-border',
  '--nav-bg',
  '--nav-pill-bg',
  '--nav-pill-border',
  '--brand-accent',
  '--brand-accent-2',
  '--brand-contrast',
  '--brand-accent-glow',
  '--brand-accent-2-glow',
  '--brand-accent-rgb',
  '--brand-accent-2-rgb',
  '--signal-rgb',
  '--accent-ink',
  '--signal',
  '--ambient-mesh',
  '--logo-filter',
  '--wireframe-stroke',
  '--brand-gradient',
  '--brand-fill',
] as const;

export const THEME_PALETTES = [
  { id: 'espresso', label: 'Ink & Brass', swatches: { dark: ['#C8A15E', '#8A6A3A', '#D9B878'], light: ['#7A5A24', '#4A3A22', '#6B4E1E'] } },
  { id: 'plum', label: 'Oxblood & Cream', swatches: { dark: ['#C4787A', '#8E3F4A', '#DBA0A2'], light: ['#7E2B38', '#521C26', '#6E2230'] } },
  { id: 'petrol', label: 'Deep Sea & Sand', swatches: { dark: ['#62A9A0', '#2F6B66', '#8CC7C0'], light: ['#1E5C56', '#123E3A', '#1A534E'] } },
  { id: 'matcha', label: 'Olive & Parchment', swatches: { dark: ['#A6B068', '#6A733F', '#C0C98A'], light: ['#55611F', '#363F12', '#4A5519'] } },
  { id: 'midnight', label: 'Ink & Cobalt', swatches: { dark: ['#7492D6', '#3F5A9E', '#9CB4EC'], light: ['#2B4A9E', '#1B2F68', '#26418C'] } },
  { id: 'oxide', label: 'Clay & Linen', swatches: { dark: ['#CE8B60', '#95512F', '#E0A47E'], light: ['#9A4A22', '#6C2F14', '#8A3F1B'] } },
  { id: 'graphite', label: 'Graphite & Chalk', swatches: { dark: ['#D3CCBD', '#8E887B', '#E4DED2'], light: ['#1F1E1C', '#4A4741', '#2B2A27'] } },
  { id: 'abyss', label: 'Violet & Smoke', swatches: { dark: ['#9C86D8', '#63509E', '#B9A8E8'], light: ['#533B9E', '#34246B', '#46308A'] } },
] as const;

export type ThemePaletteId = (typeof THEME_PALETTES)[number]['id'];

export interface CustomThemeTokens {
  background: string;
  foreground: string;
  muted: string;
  accent: string;
  accent2: string;
  ink: string;
  signal: string;
  angle: number;
}

export interface CustomThemePair {
  dark: CustomThemeTokens;
  light: CustomThemeTokens;
}

export const THEME_PRESET_TOKENS: Record<ThemePaletteId, CustomThemePair> = {
  espresso: {
    dark: { background: '#121110', foreground: '#F1EDE4', muted: '#A8A195', accent: '#C8A15E', accent2: '#8A6A3A', ink: '#D9B878', signal: '#8FA37F', angle: 115 },
    light: { background: '#F2EFE7', foreground: '#1B1917', muted: '#5F5A51', accent: '#7A5A24', accent2: '#4A3A22', ink: '#6B4E1E', signal: '#4F6B4C', angle: 115 },
  },
  plum: {
    dark: { background: '#151011', foreground: '#F2EAEA', muted: '#AF9FA0', accent: '#C4787A', accent2: '#8E3F4A', ink: '#DBA0A2', signal: '#B89A6A', angle: 115 },
    light: { background: '#F4EEEC', foreground: '#1E1415', muted: '#655656', accent: '#7E2B38', accent2: '#521C26', ink: '#6E2230', signal: '#7A5A22', angle: 115 },
  },
  petrol: {
    dark: { background: '#0C1313', foreground: '#E8EFEC', muted: '#98ADA8', accent: '#62A9A0', accent2: '#2F6B66', ink: '#8CC7C0', signal: '#C2A468', angle: 115 },
    light: { background: '#EDF1EF', foreground: '#0F1F1D', muted: '#4C615D', accent: '#1E5C56', accent2: '#123E3A', ink: '#1A534E', signal: '#7E6224', angle: 115 },
  },
  matcha: {
    dark: { background: '#11130D', foreground: '#EEF0E3', muted: '#A3A892', accent: '#A6B068', accent2: '#6A733F', ink: '#C0C98A', signal: '#C5975A', angle: 115 },
    light: { background: '#F1F0E3', foreground: '#191C11', muted: '#5B604E', accent: '#55611F', accent2: '#363F12', ink: '#4A5519', signal: '#8E5220', angle: 115 },
  },
  midnight: {
    dark: { background: '#0E1015', foreground: '#EBEDF2', muted: '#9BA2B1', accent: '#7492D6', accent2: '#3F5A9E', ink: '#9CB4EC', signal: '#C4A063', angle: 115 },
    light: { background: '#EFF0F3', foreground: '#121620', muted: '#525A6C', accent: '#2B4A9E', accent2: '#1B2F68', ink: '#26418C', signal: '#836527', angle: 115 },
  },
  oxide: {
    dark: { background: '#16120E', foreground: '#F2EBE1', muted: '#B0A391', accent: '#CE8B60', accent2: '#95512F', ink: '#E0A47E', signal: '#9AA37A', angle: 115 },
    light: { background: '#F4EEE5', foreground: '#201811', muted: '#685A4D', accent: '#9A4A22', accent2: '#6C2F14', ink: '#8A3F1B', signal: '#566236', angle: 115 },
  },
  graphite: {
    dark: { background: '#111211', foreground: '#F0EEE8', muted: '#A5A29A', accent: '#D3CCBD', accent2: '#8E887B', ink: '#E4DED2', signal: '#C4735A', angle: 115 },
    light: { background: '#F1F0EC', foreground: '#171716', muted: '#5B5955', accent: '#1F1E1C', accent2: '#4A4741', ink: '#2B2A27', signal: '#96432C', angle: 115 },
  },
  abyss: {
    dark: { background: '#111017', foreground: '#EEEBF4', muted: '#A49EB5', accent: '#9C86D8', accent2: '#63509E', ink: '#B9A8E8', signal: '#C4A063', angle: 115 },
    light: { background: '#F0EEF5', foreground: '#181423', muted: '#5A546D', accent: '#533B9E', accent2: '#34246B', ink: '#46308A', signal: '#836527', angle: 115 },
  },
};

export const THEME_CUSTOM_DEFAULTS: CustomThemePair = THEME_PRESET_TOKENS.espresso;

export const THEME_CUSTOM_FIELDS = [
  { key: 'background', label: THEME_STRINGS.CUSTOM_FIELD_BACKGROUND },
  { key: 'foreground', label: THEME_STRINGS.CUSTOM_FIELD_FOREGROUND },
  { key: 'muted', label: THEME_STRINGS.CUSTOM_FIELD_MUTED },
  { key: 'accent', label: THEME_STRINGS.CUSTOM_FIELD_ACCENT },
  { key: 'accent2', label: THEME_STRINGS.CUSTOM_FIELD_ACCENT_2 },
  { key: 'ink', label: THEME_STRINGS.CUSTOM_FIELD_INK },
  { key: 'signal', label: THEME_STRINGS.CUSTOM_FIELD_SIGNAL },
] as const;

export const THEME_ERRORS = {
  OUTSIDE_PROVIDER: 'useTheme must be used within a ThemeProvider',
} as const;

export const SHARE_IMAGE_COLORS = {
  GROUND: '#131211',
  INK: '#f1ede4',
  MUTED: '#a8a195',
  ACCENT: '#c8a15e',
  ACCENT_2: '#8a6a3a',
  ACCENT_INK: '#d9b878',
  ACCENT_EDGE: '#8a6a3a',
  CONTRAST: '#1a1408',
  KEY: '#232221',
  KEY_EDGE: '#8a6a3a',
} as const;

export const STORAGE_KEYS = {
  SOUND_ENABLED: 'graphitage_sound_enabled',
  COOKIE_CONSENT: 'graphitage_cookie_consent',
  INTRO_SEEN: 'graphitage_intro_seen',
} as const;

export const INTRO_STRINGS = {
  ARIA_LABEL: 'Graphitage intro',
  TAGLINE: '3D PRODUCT FILMS · BRANDS · LAUNCHES',
  SKIP_LABEL: 'Skip intro',
} as const;

export const VISITOR_REGIONS = {
  NATIONAL: 'national',
  INTERNATIONAL: 'international',
} as const;

export type VisitorRegion = (typeof VISITOR_REGIONS)[keyof typeof VISITOR_REGIONS];

export const FUNNEL_STRINGS = {
  NATIONAL_TIME_ZONES: ['Asia/Kolkata', 'Asia/Calcutta'],
  WHATSAPP_BASE_URL: 'https://wa.me/',
  WHATSAPP_MESSAGE: 'Hi Graphitage, I would like to discuss a project.',
  NATIONAL_CTA: 'Chat on WhatsApp',
  INTERNATIONAL_CTA: 'Book a discovery call',
  VIEW_WORK_CTA: 'View our work',
  NEW_TAB_TARGET: '_blank',
  NEW_TAB_REL: 'noopener noreferrer',
} as const;

export const CLIENTS_STRINGS = {
  EYEBROW: 'Copied out of our client book',
  TITLE_LINE_1: 'In their',
  TITLE_LINE_2: 'own words.',
  INTRO: 'Swipe through. Each film is the client talking, with their LinkedIn and the live project one tap away, so you can check us instead of taking our word for it.',
  SWIPE_NOTE: 'swipe for the next one',
  PLACEHOLDER_NOTE: 'still in the edit',
  EDITING_BADGE: 'In post-production',
  SLIDE_COUNTER: (current: number, total: number) => `${String(current).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
  LINKEDIN_LABEL: 'LinkedIn',
  PROJECT_LABEL: 'See the project',
  PLAY_LABEL: 'Play testimonial',
  PAUSE_LABEL: 'Pause testimonial',
  MUTE_LABEL: 'Mute testimonial',
  UNMUTE_LABEL: 'Unmute testimonial',
  PREV_LABEL: 'Previous testimonial',
  NEXT_LABEL: 'Next testimonial',
  CAROUSEL_LABEL: 'Client video testimonials',
  ENTRIES: [
    { client: 'Techie', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Ankuran', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Maitrna', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Mann-Mandir', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Nutwanii Farms', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'SIHM', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Audio Array', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Ani-Exports', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
    { client: 'Simple Objects', person: '', role: '', quote: '', video: '', poster: '', linkedin: '', project: '' },
  ],
} as const;

export type TestimonialEntry = {
  client: string;
  person: string;
  role: string;
  quote: string;
  video: string;
  poster: string;
  linkedin: string;
  project: string;
};

export const BENTO_STRINGS = {
  EYEBROW: 'The fine print, printed large',
  TITLE_LINE_1: 'Read this',
  TITLE_LINE_2: 'before you call.',
  SOUND_ON: 'Sound on',
  SOUND_OFF: 'Sound off',
  SOUND_TOGGLE_LABEL: 'Toggle key sounds',
  WHY_LEGEND: 'Why',
  WHY_TITLE: 'Most agencies rent the camera. We own the room.',
  WHY_POINTS: [
    { title: 'Our own YouTube channel', text: 'Your launch can go out on a channel we run, to people who already watch us review hardware.' },
    { title: 'Gear on the shelf', text: 'Cameras, lights and render rigs sit in our Durgapur studio. No rental days, no waiting.' },
    { title: 'Same faces, start to finish', text: 'Whoever is on your first call is on your last one.' },
  ],
  PRICING_LEGEND: 'Cost',
  PRICING_TITLE: 'Pick how you pay',
  TIER_SELECT_LABEL: 'Select engagement model',
  PRICING_TIERS: [
    {
      title: 'Project based',
      text: 'One brief, one price, agreed upfront.',
      detail: 'Ideal for product launch trailers, 3D render kits, packaging systems, or full site rebuilds with fixed milestones.',
    },
    {
      title: 'Monthly retainer',
      text: 'A fixed slice of the studio, every month.',
      detail: 'Best for ongoing short-form Reels, thumbnails, PDP creative testing, and rapid campaign refreshes.',
    },
    {
      title: 'End-to-end launchpad',
      text: 'Brand, site, content and ads, built as one launch.',
      detail: 'Complete go-to-market bundle pairing 3D CGI, brand identity, high-speed web, and creator distribution.',
    },
  ],
  RANGE_LABEL: 'Most projects land between',
  RANGE_NATIONAL: { from: '₹50K', to: '₹2L', code: 'INR', market: 'India' },
  RANGE_INTERNATIONAL: { from: '€1,700', to: '€8,000+', code: 'EUR', market: 'Europe' },
  RANGE_SEPARATOR: 'to',
} as const;

export const ASSURANCE_STRINGS = {
  TITLE_LEAD: 'Security and ownership',
  TITLE_ACCENT: 'assurance',
  ITEMS: [
    { title: '100% IP and source file ownership', text: 'Every layer, project file and render is handed over. Nothing held back.' },
    { title: 'Strict NDA protection', text: 'We sign before you share a single spec.' },
    { title: 'Smooth communication on Slack and Zoom', text: 'A direct channel with the people doing the work.' },
  ],
} as const;

export const CHAT_STRINGS = {
  LAUNCHER_LABEL: 'Ask the studio',
  LAUNCHER_SHORT: 'Ask AI',
  PANEL_TITLE: 'Graphitage desk',
  PANEL_STATUS: 'Usually replies in a minute',
  CLOSE_LABEL: 'Close chat',
  DIALOG_LABEL: 'Chat with Graphitage',
  HAND_NOTE: 'skip the scrolling, just ask',
  GREETING: "Hi, this is the Graphitage desk. Before we get into it, what's your name?",
  ASK_EMAIL: (name: string) => `Nice to meet you, ${name}. Which email should we send things to?`,
  EMAIL_INVALID: "That email doesn't look right. Mind checking it once?",
  READY: (name: string) => `Got it, ${name}. Ask me anything about the studio, or pick one below.`,
  NAME_PLACEHOLDER: 'Your name',
  EMAIL_PLACEHOLDER: 'you@company.com',
  MESSAGE_PLACEHOLDER: 'Type your question',
  SEND_LABEL: 'Send',
  TYPING_LABEL: 'Graphitage is typing',
  PRIVACY_NOTE: 'We only use your details to reply to you.',
  QUICK_REPLIES: ['What do you make?', 'What does it cost?', 'How fast can you start?', 'Book a discovery call'],
  QUICK_ACTIONS_LABEL: 'Quick questions',
  RESET_LABEL: 'Start new conversation',
  STEP_NAME: 'name',
  STEP_EMAIL: 'email',
  STEP_CHAT: 'chat',
  ROLE_BOT: 'bot',
  ROLE_USER: 'user',
  REPLY_DELAY_MS: 900,
  NAME_MAX_LENGTH: 60,
  MESSAGE_MAX_LENGTH: 600,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  REPLIES: {
    SERVICES: '3D product visuals and CGI, commercial video, brand identity, websites, and growth campaigns. Most clients use two or three of these together.',
    PRICING_NATIONAL: 'Most projects land between ₹50K and ₹2L. Project based, monthly retainer, or a full launchpad, and the price is fixed before we start.',
    PRICING_INTERNATIONAL: 'Most projects land between €1,700 and €8,000+ (₹50K to ₹2L for Indian brands). Project based, monthly retainer, or a full launchpad, and the price is fixed before we start.',
    TIMELINE: 'Usually within a week of the discovery call, once scope and price are signed off.',
    BOOKING: 'Easiest way is a quick discovery call. Pick a slot below and the Google Meet invite lands in your inbox.',
    FALLBACK: (email: string) => `Noted. Someone from the studio will follow up at ${email}.`,
  },
  KEYWORDS: {
    SERVICES: ['make', 'service', 'offer', '3d', 'video', 'brand', 'web', 'site'],
    PRICING: ['cost', 'price', 'pricing', 'budget', 'charge', 'rate', 'quote'],
    TIMELINE: ['fast', 'start', 'when', 'time', 'timeline', 'soon', 'deadline'],
    BOOKING: ['book', 'call', 'meet', 'meeting', 'discovery'],
  },
} as const;

export const BOOKING_STRINGS = {
  TITLE: 'Book a discovery call',
  CLOSE_LABEL: 'Close booking',
  DIALOG_LABEL: 'Book a discovery call with Graphitage',
  DONE_TITLE: "You're booked.",
  DONE_TITLE_NAMED: (name: string) => `You're booked, ${name}.`,
  DONE_SENT_TO: 'Invite with the Google Meet link sent to',
  DONE_NEXT_LABEL: 'What happens next',
  DONE_NEXT_STEPS: ['Accept the invite to add it to your calendar', 'Reply with specs or references, if any', 'Join on Google Meet at this time'],
  DONE_NDA_STEP: 'We will email you a standard mutual NDA before the call',
  DONE_NDA_LINK: 'Sign it now',
  DONE_COPY_LINK: 'Copy Meet link',
  DONE_COPIED: 'Link copied',
  DONE_BUTTON: 'Done',
  CHAT_ACTION: 'Pick a time',
  ACTION_BOOKING: 'booking',
  SLOTS_ENDPOINT: '/bookings/slots',
  BOOK_ENDPOINT: '/bookings',
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  FIELD_MAX: 2000,
  NAME_MAX: 120,
  FORM_NAME: 'Name',
  FORM_EMAIL: 'Email',
  FORM_NOTES: 'Please share anything that will help prepare for our meeting.',
  FORM_NAME_PLACEHOLDER: 'Full name',
  FORM_EMAIL_PLACEHOLDER: 'you@company.com',
  FORM_OPTIONAL: 'optional',
  FORM_SUBMIT: 'Confirm booking',
  FORM_SUBMITTING: 'Booking your call',
  FORM_INVALID: 'Add your name and a valid email.',
  ERROR_NAME_REQUIRED: 'Add your name so we know who we are meeting.',
  ERROR_EMAIL_INVALID: 'Enter a valid email address for the calendar invite.',
  FORM_TAKEN: 'That slot was just taken. Pick another time.',
  FORM_RATE_LIMITED: 'Too many booking attempts. Please try again in a little while.',
  FORM_FAILED: 'Could not book right now. Please try again or email us.',
  FORM_NOTE: 'You get a calendar invite with the Google Meet link straight away.',
  SLOTS_FAILED: 'The calendar could not load right now.',
  SLOTS_RETRY: 'Try again',
  PREV_MONTH: 'Previous month',
  NEXT_MONTH: 'Next month',
  FORMAT_12H: '12h',
  FORMAT_24H: '24h',
  BACK_TO_DATES: 'Back to dates',
  DAY_LABEL: (date: string, count: number) => `${date}, ${count} ${count === 1 ? 'slot' : 'slots'} open`,
  DATE_KEY_LOCALE: 'en-CA',
  PICK_TIME: 'Pick a time',
  TIMEZONE_LABEL: 'Times shown in',
  NO_SLOTS_DAY: 'Nothing open this day. Try another one.',
  NO_SLOTS: 'No open slots in the next four weeks.',
  NO_SLOTS_ACTION: 'Email us instead',
  CHANGE_TIME: 'Change time',
  NDA_LABEL: 'Send me a standard mutual NDA before the call',
  META_POINTS: ['30 min', 'Google Meet', 'Fixed quote within a week'],
  ASSURE_POINTS: ['100% IP ownership', 'Strict NDA', 'Slack and Zoom'],
} as const;

export const STICKY_CTA_STRINGS = {
  ARIA_LABEL: 'Quick actions',
  SHOW_AFTER_VIEWPORT_RATIO: 0.8,
} as const;

export const COOKIE_STRINGS = {
  CONSENT_ACCEPTED: 'accepted',
  CONSENT_REJECTED: 'rejected',
  CONSENT_UNSET: 'unset',
  CONSENT_UNKNOWN: 'unknown',
  TITLE: 'Cookies',
  TEXT: 'We use a few cookies to see what works on this site. Nothing is sold or shared.',
  ACCEPT: 'Accept',
  REJECT: 'Only essential',
  ARIA_LABEL: 'Cookie consent',
} as const;

export const SEO_STRINGS = {
  TITLE_DEFAULT: '3D Product Animation, Video & Branding Studio | Graphitage',
  TITLE_TEMPLATE: '%s | Graphitage',
  DESCRIPTION: 'Graphitage is a creative studio in Durgapur, India making 3D product films, commercial video, branding and websites for hardware and consumer brands.',
  SITE_NAME: 'Graphitage',
  LOCALE: 'en_IN',
  LANGUAGE: 'en-IN',
  OG_TYPE: 'website',
  TWITTER_CARD: 'summary_large_image',
  OG_ALT: 'Graphitage – We make your brand sharp',
  OG_HEADLINE: 'We make your brand sharp.',
  OG_TAGS: ['3D & CGI', 'Video', 'Branding', 'Web', 'Growth'],
  OG_SERVICE_EYEBROW: 'Graphitage service',
  KEYWORDS: ['3D product animation', 'CGI studio India', 'product visualization', 'commercial video production', 'brand identity design', 'website development', 'creative agency Durgapur', 'West Bengal'],
  NOT_FOUND_TITLE: 'Page not found',
  NOT_FOUND_DESCRIPTION: 'This page does not exist or has moved. Head back to Graphitage to see our 3D, video, branding and web work.',
  THEME_COLOR_DARK: '#140F0A',
  THEME_COLOR_LIGHT: '#F7F1E3',
  MANIFEST_SHORT_NAME: 'Graphitage',
  LOGO_PATH: '/brands/graphitage-logo.png',
  FAVICON_PATH: '/favicon.ico',
  SITEMAP_PATH: '/sitemap.xml',
  SCHEMA_CONTEXT: 'https://schema.org',
  FOUNDING_YEAR: '2018',
  AREA_SERVED: ['India', 'Worldwide'],
  ADDRESS: {
    STREET: '2nd Floor, Arushi Complex, Industrial Area',
    LOCALITY: 'Durgapur',
    REGION: 'West Bengal',
    POSTAL_CODE: '713206',
    COUNTRY: 'IN',
  },
} as const;

export const SERVICES_STRINGS = {
  EYEBROW: 'All under one roof in Durgapur',
  TITLE_LINE_1: 'Five disciplines.',
  TITLE_LINE_2: 'One studio.',
  INTRO: 'We translate complex engineering, tactile hardware and technical specifications into cinematic stories that connect emotion with measurable purchasing decisions.',
  VIEW_SERVICE: 'Explore service',
  PILLARS: [
    {
      index: '01',
      slug: '3d-visualization-cgi',
      media: '',
      title: '3D Visualization & CGI',
      seoTitle: '3D Product Visualization & CGI Animation',
      seoDescription: 'Photoreal 3D product renders, exploded-view CGI and launch trailers for hardware and consumer brands. Studio-grade visuals from Graphitage, India.',
      summary: 'Studio-grade product renders that outclass physical photography in cost, speed and impact.',
      intro: 'We build studio-grade 3D assets that outclass physical product photography in cost, speed and visual impact — from exploded-view engineering stories to launch trailers and real-time models.',
      items: [
        { title: 'Exploded-view CGI animations', text: 'Revealing PCB architecture, mechanical switch actuation, acoustic damping layers and ergonomic engineering.' },
        { title: 'Commercial 3D launch trailers', text: 'High-energy, cinematic trailers built for product launches across YouTube, Amazon and retail keynotes.' },
        { title: 'Photorealistic e-commerce assets', text: 'Multi-angle 4K renders, Amazon A+ content and lifestyle staging with custom studio lighting and textures.' },
        { title: 'Interactive WebGL & AR previews', text: 'Real-time 3D models optimised for interactive web configurators and AR/VR product previews.' },
      ],
    },
    {
      index: '02',
      slug: 'video-production',
      media: '',
      title: 'Commercial Video Production',
      seoTitle: 'Commercial Video Production, Reels & Ads',
      seoDescription: 'Brand films, short-form Reels, Shorts and ads from script to final grade. Graphitage produces commercial video for tech and consumer brands.',
      summary: 'Full-cycle production tailored for broadcast impact and native social algorithms.',
      intro: 'Full-cycle commercial production, from script to final grade — tailored for both high-impact broadcast and the native rhythms of social algorithms.',
      items: [
        { title: 'Commercial brand films', text: 'Concept scripting, cinematography, directing and high-end visual storytelling.' },
        { title: 'Short-form Reels, Shorts & TikTok', text: 'High-retention short-form ads engineered for algorithmic reach and strong click-through rates.' },
        { title: 'Colour, sound & ASMR post', text: 'Precision colour grading, sound engineering, tactile ASMR audio design and motion graphics.' },
        { title: 'Creator sponsorship integrations', text: 'Seamless product integrations across the Tech Box Hindi creator network.' },
      ],
    },
    {
      index: '03',
      slug: 'brand-identity-design',
      media: '',
      title: 'Brand Identity & Design',
      seoTitle: 'Brand Identity, Packaging & Graphic Design',
      seoDescription: 'Logo systems, brand guidelines, packaging and campaign artwork that give brands a timeless, unmistakable presence. Brand design by Graphitage.',
      summary: 'Visual identity systems that give brands an unmistakable, timeless presence.',
      intro: 'End-to-end identity systems that give brands an unmistakable, timeless presence — on screen, on shelf and on stage.',
      items: [
        { title: 'Logo, type & colour systems', text: 'Logo design, typography selection, colour architecture, brand guidelines and voice manuals.' },
        { title: 'Packaging & unboxing design', text: 'Structural packaging concepts, unboxing architecture, retail box art and tactile finish specifications.' },
        { title: 'High-CTR creative assets', text: 'Conversion-focused thumbnails, display banners and seasonal campaign artwork.' },
        { title: 'Decks, hoardings & exhibitions', text: 'Corporate and investor decks, outdoor hoardings and event exhibition displays.' },
      ],
    },
    {
      index: '04',
      slug: 'digital-experiences',
      media: '',
      title: 'Digital Experiences',
      seoTitle: 'Website Design & Development (Next.js, Shopify)',
      seoDescription: 'Fast, conversion-focused websites and stores built with Next.js and Shopify, tuned for 95+ PageSpeed. Web design and development by Graphitage.',
      summary: 'Web products engineered for speed, conversion and brand prestige.',
      intro: 'Modern web products engineered for speed, conversion and brand prestige — the same stack and craft behind this site.',
      items: [
        { title: 'Next.js & React applications', text: 'Production-grade architecture with the Next.js App Router, TypeScript and Tailwind CSS.' },
        { title: 'Shopify & headless commerce', text: 'High-converting Shopify and custom headless stores with sub-second page loads.' },
        { title: 'Interactive storytelling sites', text: 'Campaign and portfolio sites with kinetic typography, micro-interactions and canvas animation.' },
        { title: '95+ PageSpeed optimisation', text: 'Migrating legacy WordPress/Elementor builds to modern stacks that score 95+ on PageSpeed.' },
      ],
    },
    {
      index: '05',
      slug: 'growth-distribution',
      media: '',
      title: 'Growth & Distribution',
      seoTitle: 'Growth Marketing & Creator Distribution',
      seoDescription: 'Performance ad creative, marketplace page optimisation and creator distribution that turn creative into measurable sales. Growth by Graphitage.',
      summary: 'Connecting creative assets with high-intent buyers across every channel.',
      intro: 'Connecting creative with high-intent buyers through targeted, multi-channel distribution — and measuring what it moves.',
      items: [
        { title: 'Creator network distribution', text: 'Direct reach into hardware enthusiasts, gamers and early adopters via the Tech Box Hindi ecosystem.' },
        { title: 'Performance ad creative testing', text: 'Iterative creative and hook testing with fatigue management for Meta and Google Ads.' },
        { title: 'Marketplace PDP optimisation', text: 'Visual optimisation of product pages across Amazon, Flipkart and direct-to-consumer stores.' },
      ],
    },
  ],
} as const;

export type ServicePillar = (typeof SERVICES_STRINGS.PILLARS)[number];

export const ROUTES = {
  HOME: '/',
  SERVICES: '/services',
  TRACK: '/track',
  service: (slug: string) => `/services/${slug}`,
} as const;

export const SERVICES_PAGE_STRINGS = {
  META_TITLE: 'Creative Services: 3D, Video, Branding & Web',
  META_DESCRIPTION: '3D product visualization, commercial video, brand identity, websites and growth marketing: five disciplines from one creative studio in India.',
  EYEBROW: 'Services',
  TITLE_LINE_1: 'Everything a',
  TITLE_LINE_2: 'launch needs.',
  BREADCRUMB_HOME: 'Home',
  DELIVERABLES_TITLE: 'What we deliver',
  DELIVERABLES_LABEL: 'What you actually get',
  DETAIL_LABEL: 'One of our five services',
  OTHER_SERVICES: 'Other services',
  ALL_SERVICES: 'All services',
  NEXT_SERVICE: 'Next service',
  BOOK_DISCIPLINE_HINT: 'Planning a launch in this discipline?',
  EXPLORE_PILLAR: (index: string, total: number) => `${index} / ${String(total).padStart(2, '0')}`,
} as const;

export const WORK_STRINGS = {
  EYEBROW: 'From Samsung to Kreo, and plenty in between',
  TITLE_LINE_1: '300+ projects.',
  TITLE_LINE_2: '50+ brands.',
  INTRO: 'From global electronics leaders to cult gaming-hardware labels — campaigns, launches and identities built to perform.',
  FILTER_LABEL: 'Filter client projects by discipline',
  FILTER_OPTIONS: [
    { key: 'all', label: 'All work' },
    { key: '3d', label: '3D & CGI' },
    { key: 'video', label: 'Video & Digital' },
    { key: 'identity', label: 'Brand Identity' },
    { key: 'campaign', label: 'Campaigns & Growth' },
  ],
  EMPTY_FILTER: 'No projects match this filter yet.',
  OPEN_CASE_LABEL: (name: string) => `View ${name} project spotlight`,
  CLOSE_CASE_LABEL: 'Close project spotlight',
  SERVICE_PILLAR_LABEL: 'Primary discipline',
  DELIVERED_LABEL: 'Scope highlights',
  VIEW_SERVICE_CTA: 'Explore this discipline',
  CLIENTS: [
    { name: 'Samsung', logo: '/brands/samsung.webp', category: 'Consumer Electronics', work: 'Commercial video and digital product creative assets.', tags: ['Video', 'Digital'], filterKey: 'video', serviceSlug: 'video-production' },
    { name: 'Kreo', logo: '/brands/kreo.webp', category: 'Gaming Peripherals', work: 'Mechanical keyboards and 3D CGI product launch campaigns.', tags: ['3D CGI', 'Launch'], filterKey: '3d', serviceSlug: '3d-visualization-cgi' },
    { name: 'boAt', logo: '/brands/boat.webp', category: 'Audio & Lifestyle', work: 'Audio and lifestyle hardware visual advertising.', tags: ['Advertising'], filterKey: 'campaign', serviceSlug: 'growth-distribution' },
    { name: 'Arista Vault', logo: '/brands/arista-vault.webp', category: 'Smart IoT', work: 'Smart luggage promotional campaigns and festive design.', tags: ['Campaign'], filterKey: 'campaign', serviceSlug: 'growth-distribution' },
    { name: 'Ant Esports', logo: '/brands/ant-sports.webp', category: 'Gaming Hardware', work: 'Chassis and peripheral commercial showcases.', tags: ['Showcase'], filterKey: '3d', serviceSlug: '3d-visualization-cgi' },
    { name: 'EvoFox', logo: '/brands/evofox.webp', category: 'Console Accessories', work: 'Console and PC gaming accessories creative identity.', tags: ['Identity'], filterKey: 'identity', serviceSlug: 'brand-identity-design' },
    { name: 'PowerA', logo: '/brands/powera.webp', category: 'Licensed Controllers', work: 'Licensed console controller visual campaigns.', tags: ['Campaign'], filterKey: 'campaign', serviceSlug: 'growth-distribution' },
    { name: 'Epomaker', logo: '/brands/epomaker.webp', category: 'Mechanical Keyboards', work: 'International marketing and localised market entry.', tags: ['Market Entry'], filterKey: 'video', serviceSlug: 'video-production' },
    { name: 'Cosmic Byte', logo: '/brands/cosmic-byte.webp', category: 'Gaming Gear', work: 'Advertising creatives and promotional assets.', tags: ['Creative'], filterKey: 'identity', serviceSlug: 'brand-identity-design' },
    { name: 'Zebronics', logo: '/brands/zebronics.webp', category: 'Consumer Tech', work: 'Multi-channel visual assets for audio and tech.', tags: ['Multi-channel'], filterKey: 'video', serviceSlug: 'digital-experiences' },
  ],
} as const;

export const PROCESS_STRINGS = {
  EYEBROW: 'Five steps, no black boxes',
  TITLE: 'How we deliver',
  STEPS: [
    { title: 'Discovery', text: 'Aligning on product differentiators, audience psychographics and campaign objectives.' },
    { title: 'Pre-Production', text: 'Storyboards, style frames, CAD mesh prep, moodboards and scripts.' },
    { title: 'Production', text: 'High-fidelity 3D rendering, filming, voiceover mastering and layout.' },
    { title: 'Review & Handoff', text: 'Frame-accurate revisions, delivered in 16:9, 9:16, 1:1 and 4K masters.' },
    { title: 'Launch & Analysis', text: 'Tracking engagement, CTR benchmarks and conversion lift.' },
  ],
} as const;

export const ABOUT_STRINGS = {
  EYEBROW: 'Durgapur, West Bengal, since 2018',
  TITLE_LINE_1: 'Where hardware',
  TITLE_LINE_2: 'meets storytelling.',
  PROBLEM_INTRO: 'Tech marketing usually fails for one of two reasons:',
  PROBLEMS: [
    'Creative agencies lack technical fluency in hardware and gaming audiences.',
    'Technical studios lack commercial instinct and viral narrative framing.',
  ],
  BRIDGE: 'Graphitage bridges the gap. Founded in 2018 and aligned with Tech Box Hindi, we pair deep hardware knowledge with an in-house creator distribution channel — under one roof.',
  FACTS: [
    { value: '2018', label: 'Founded' },
    { value: '3M+', label: 'Community reach' },
    { value: '300+', label: 'Projects shipped' },
  ],
  DOSSIER_EYEBROW: 'Studio credentials',
  DOSSIER_TITLE: 'Built for hardware & tech launches',
  DOSSIER_BODY: 'Led by founder Loknath Banerjee from our studio in Durgapur, we pair in-house 3D and cinema rigs with creator distribution across the Tech Box Hindi ecosystem.',
  DOSSIER_POINTS: [
    { label: 'Founder', value: 'Loknath Banerjee' },
    { label: 'Studio HQ', value: 'Durgapur, India' },
    { label: 'Creator wing', value: 'Tech Box Hindi' },
    { label: 'Deliverables', value: '16:9, 9:16, 1:1 & 4K' },
  ],
  WATCH_SHOWCASE: 'Watch production showcase',
} as const;

export const CULTURE_STRINGS = {
  EYEBROW: 'Rules we actually work by',
  MANIFESTO: 'We turn ideas into emotions and emotions into reality. We obsess over switches, shaders and story beats — because the details are what people feel. Creativity is only finished when it is measurable.',
  PRINCIPLES: [
    { title: 'Technically fluent', text: 'We review hardware for a living, so we speak engineering before we speak marketing.' },
    { title: 'Craft over noise', text: 'Every frame, render and pixel is art-directed — never templated.' },
    { title: 'Measured by results', text: 'Creative testing, CTR and conversion lift sit beside every brief.' },
  ],
} as const;

export const CONTACT_STRINGS = {
  TITLE_LINE_1: 'Your brand,',
  TITLE_LINE_2: 'redesigned',
  TITLE_LINE_3: 'for growth.',
  EYEBROW: 'Launch desk',
  REPLY_NOTE: 'Replies within one business day',
  SUBLINE: 'Tell us what you are launching. You get a scoped plan, a timeline and a fixed number back — not a sales call.',
  NEXT_TITLE: 'What happens next',
  NEXT_STEPS: [
    { title: 'Send the brief', text: 'Product, launch window, deliverables. A paragraph is enough.' },
    { title: 'Get a plan', text: 'Scope, timeline and a fixed quote within one business day.' },
    { title: 'Start production', text: 'Kickoff, pre-production and a shared review link.' },
  ],
  TICKER: ['3D & CGI', 'Launch films', 'Brand systems', 'Web experiences', 'Creator distribution', 'Since 2018'],
  EMAIL:'contact@graphitage.com',
  EMAIL_LABEL: 'Email',
  ADDRESS_LABEL: 'Studio',
  ADDRESS: '2nd Floor, Arushi Complex, Industrial Area, Durgapur, West Bengal 713206, India',
  NAV_LABEL: 'Navigate',
  SERVICES_LABEL: 'Services',
  COPYRIGHT: 'Graphitage. All rights reserved.',
  BACK_TO_TOP: 'Back to top',
} as const;
