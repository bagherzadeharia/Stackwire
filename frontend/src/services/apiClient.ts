import {
  Category,
  Comment,
  ContactMessagePayload,
  CreatePostPayload,
  DRFPaginatedResponse,
  JWTTokens,
  LandingPageData,
  Post,
  PostFilterParams,
  RegisterResult,
  Tag,
  User,
} from '../types/api';
import {
  INITIAL_CATEGORIES,
  INITIAL_COMMENTS,
  INITIAL_POSTS,
  INITIAL_TAGS,
  INITIAL_USERS,
} from './mockData';

const STORAGE_KEYS = {
  POSTS: 'drf_blog_posts_v2',
  COMMENTS: 'drf_blog_comments_v2',
  USERS: 'drf_blog_users_v1',
  AUTH_USER: 'drf_auth_user_v1',
  AUTH_TOKENS: 'drf_auth_tokens_v1',
  AUTH_REFRESH_TOKEN: 'drf_auth_refresh_v1',
  AUTH_SESSION_ACCESS: 'drf_auth_session_access_v1',
  API_CONFIG: 'drf_api_config_v1',
  BOOKMARKS: 'drf_user_bookmarks_v1',
};

const ACCESS_COOKIE_NAMES = [
  'access_token',
  'access',
  'jwt',
  'jwt_access',
  'jwt_token',
  'auth_token',
  'token',
  'authorization',
];

const REFRESH_COOKIE_NAMES = ['refresh_token', 'refresh', 'jwt_refresh'];

export const AUTH_CHANGED_EVENT = 'stackwire:auth-changed';

export interface APIConfig {
  mode: 'mock' | 'live';
  baseUrl: string;
  blogPrefix: string;
}

export const defaultApiConfig: APIConfig = {
  mode: (import.meta.env?.VITE_API_MODE === 'live' ? 'live' : 'mock'),
  baseUrl: import.meta.env?.VITE_DRF_BASE_URL || '',
  blogPrefix: import.meta.env?.VITE_DRF_BLOG_PREFIX || '/blog/api/v1',
};

const FALLBACK_POST_IMAGES = [
  '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
  '/src/assets/images/post_cloud_infrastructure_1794005175949.jpg',
  '/src/assets/images/post_ai_neural_engine_1794005176204.jpg',
  '/src/assets/images/post_compiler_internals_1794005177730.jpg',
];

const FALLBACK_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80';

function deriveExcerpt(content: string, maxLength = 160): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return '';
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength).trimEnd()}…`;
}

function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function hashStringToId(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) || 1;
}

function extractSlugFromUrl(rawUrl: unknown): string {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return '';
  const cleaned = rawUrl.trim().split('?')[0].split('#')[0].replace(/\/+$/, '');
  if (!cleaned) return '';
  const parts = cleaned.split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

// Helper to initialize local storage store
function getStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error('Storage save error', e);
  }
}

function stripBearerPrefix(raw: string | null): string {
  if (!raw) return '';
  const unquoted = raw.trim().replace(/^"(.*)"$/, '$1').trim();
  return unquoted.replace(/^(?:Bearer|JWT|Token)\s+/i, '').trim();
}

function isLikelyJwt(value: string): boolean {
  return /^[A-Za-z0-9_=-]+\.[A-Za-z0-9_=-]+\.[A-Za-z0-9_=-]+$/.test(value);
}

function getJwtRemainingSeconds(token: string): number | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    if (typeof payload.exp !== 'number') return null;
    const expMs = payload.exp > 1e12 ? payload.exp : payload.exp * 1000;
    const remainingSec = Math.floor((expMs - Date.now()) / 1000);
    return remainingSec > 0 ? remainingSec : null;
  } catch {
    return null;
  }
}

function parseBrowserCookies(): Map<string, string> {
  const map = new Map<string, string>();
  if (typeof document === 'undefined' || !document.cookie) return map;
  const pairs = document.cookie.split(';');
  for (const pair of pairs) {
    const eqIndex = pair.indexOf('=');
    if (eqIndex <= 0) continue;
    const rawKey = pair.slice(0, eqIndex).trim().toLowerCase();
    const rawVal = pair.slice(eqIndex + 1).trim();
    if (!rawKey || !rawVal) continue;
    try {
      map.set(rawKey, stripBearerPrefix(decodeURIComponent(rawVal)));
    } catch {
      map.set(rawKey, stripBearerPrefix(rawVal));
    }
  }
  return map;
}

function writeCookie(name: string, value: string, maxAgeSeconds?: number | null): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'SameSite=Lax',
  ];
  if (typeof maxAgeSeconds === 'number' && maxAgeSeconds >= 0) {
    parts.push(`Max-Age=${Math.floor(maxAgeSeconds)}`);
  }
  if (isHttps) {
    parts.push('Secure');
  }
  document.cookie = parts.join('; ');
}

function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const parts = [
    `${name}=`,
    'Path=/',
    'Max-Age=0',
    'SameSite=Lax',
  ];
  if (isHttps) {
    parts.push('Secure');
  }
  document.cookie = parts.join('; ');
}

class DRFApiService {
  private config: APIConfig;
  private categoriesMap = new Map<number, Category>();
  private tagsMap = new Map<number, Tag>();
  private usersMap = new Map<number, User>();
  private taxonomyLoaded = false;

  constructor() {
    const storedConfig = getStored<Partial<APIConfig>>(STORAGE_KEYS.API_CONFIG, defaultApiConfig);
    this.config = {
      ...defaultApiConfig,
      ...storedConfig,
      blogPrefix: storedConfig.blogPrefix || defaultApiConfig.blogPrefix,
    };

    // Remove any legacy localStorage/sessionStorage token copies so auth cookies are the sole source of truth
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKENS);
      localStorage.removeItem(STORAGE_KEYS.AUTH_REFRESH_TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION_ACCESS);
    } catch {
      // ignore storage cleanup errors
    }

    // Seed initial mock data if empty
    if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
      setStored(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.COMMENTS)) {
      setStored(STORAGE_KEYS.COMMENTS, INITIAL_COMMENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      setStored(STORAGE_KEYS.USERS, INITIAL_USERS);
    }
  }

  public getConfig(): APIConfig {
    return this.config;
  }

  public setConfig(newConfig: Partial<APIConfig>) {
    this.config = { ...this.config, ...newConfig };
    this.taxonomyLoaded = false;
    setStored(STORAGE_KEYS.API_CONFIG, this.config);
  }

  private emitAuthChanged(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
    }
  }

  public getTokens(): JWTTokens | null {
    const cookies = parseBrowserCookies();

    let access = '';
    for (const key of ACCESS_COOKIE_NAMES) {
      const candidate = cookies.get(key) || '';
      if (candidate && isLikelyJwt(candidate)) {
        access = candidate;
        break;
      }
    }

    if (!access) {
      for (const [key, candidate] of cookies.entries()) {
        if (
          (key.includes('jwt') || key.includes('access') || key.includes('auth')) &&
          !key.includes('refresh') &&
          !key.includes('csrf') &&
          !key.includes('session') &&
          isLikelyJwt(candidate)
        ) {
          access = candidate;
          break;
        }
      }
    }

    let refresh = '';
    for (const key of REFRESH_COOKIE_NAMES) {
      const candidate = cookies.get(key) || '';
      if (candidate && isLikelyJwt(candidate)) {
        refresh = candidate;
        break;
      }
    }

    if (!access) return null;
    return { access, refresh };
  }

  public setTokens(tokens: JWTTokens | null) {
    if (tokens && tokens.access) {
      const maxAge = getJwtRemainingSeconds(tokens.access);
      writeCookie('access_token', tokens.access, maxAge);
      if (tokens.refresh) {
        writeCookie('refresh_token', tokens.refresh, getJwtRemainingSeconds(tokens.refresh));
      }
    } else {
      for (const name of [...ACCESS_COOKIE_NAMES, ...REFRESH_COOKIE_NAMES]) {
        deleteCookie(name);
      }
    }

    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH_TOKENS);
      localStorage.removeItem(STORAGE_KEYS.AUTH_REFRESH_TOKEN);
      sessionStorage.removeItem(STORAGE_KEYS.AUTH_SESSION_ACCESS);
    } catch {
      // ignore storage cleanup errors
    }

    this.emitAuthChanged();
  }

  public getCurrentUser(): User | null {
    const raw = getStored<unknown>(STORAGE_KEYS.AUTH_USER, null);
    return raw && typeof raw === 'object' ? this.normalizeUser(raw) : null;
  }

  public setCurrentUser(user: User | null) {
    if (user) {
      setStored(STORAGE_KEYS.AUTH_USER, this.normalizeUser(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.AUTH_USER);
    }
  }

  public findAuthorByUsername(username: string): User | null {
    const target = username.trim().toLowerCase();
    if (!target) return null;

    for (const user of this.usersMap.values()) {
      if (user.username.toLowerCase() === target) {
        return user;
      }
    }

    if (this.config.mode !== 'live') {
      const users = getStored<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
      const found = users.find((u) => u.username.toLowerCase() === target);
      if (found) return this.normalizeUser(found);
    }

    const current = this.getCurrentUser();
    if (current && current.username.toLowerCase() === target) {
      return current;
    }

    return null;
  }

  private getBlogPrefix(): string {
    const raw = (this.config.blogPrefix || '/blog/api/v1').trim();
    const withLeading = raw.startsWith('/') ? raw : `/${raw}`;
    return withLeading.replace(/\/+$/, '');
  }

  private resolveMediaUrl(rawUrl: string | null | undefined, postId = 0): string {
    if (typeof rawUrl === 'string' && rawUrl.trim() !== '') {
      const trimmed = rawUrl.trim();
      if (
        trimmed.startsWith('http://') ||
        trimmed.startsWith('https://') ||
        trimmed.startsWith('data:') ||
        trimmed.startsWith('/src/')
      ) {
        return trimmed;
      }
      const base = this.config.baseUrl.replace(/\/$/, '');
      return `${base}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
    }
    return FALLBACK_POST_IMAGES[Math.abs(postId) % FALLBACK_POST_IMAGES.length];
  }

  private extractList<T>(payload: unknown): T[] {
    if (Array.isArray(payload)) return payload as T[];
    if (payload && typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      if (Array.isArray(obj.results)) return obj.results as T[];
      if (Array.isArray(obj.data)) return obj.data as T[];
    }
    return [];
  }

  private normalizeUser(raw: unknown): User {
    if (typeof raw === 'number' || typeof raw === 'string') {
      const id = Number(raw) || 0;
      const cached = this.usersMap.get(id);
      if (cached) return cached;
      return {
        id,
        username: `author_${id}`,
        email: '',
        first_name: 'Author',
        last_name: `#${id}`,
        avatar: FALLBACK_AVATAR,
        bio: '',
        role: 'author',
        joined_date: '',
      };
    }

    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const fullNameRaw = typeof obj.full_name === 'string' ? obj.full_name.trim() : '';
    const username =
      typeof obj.username === 'string' && obj.username
        ? obj.username
        : fullNameRaw
        ? fullNameRaw.toLowerCase().replace(/\s+/g, '_')
        : `author_${Number(obj.id ?? 0)}`;
    const explicitId = Number(obj.id ?? 0);
    const id = explicitId > 0 ? explicitId : hashStringToId(username || fullNameRaw || 'user');

    let firstName =
      typeof obj.first_name === 'string' && obj.first_name ? obj.first_name : '';
    let lastName =
      typeof obj.last_name === 'string' && obj.last_name ? obj.last_name : '';

    if (!firstName && fullNameRaw) {
      const nameParts = fullNameRaw.split(/\s+/);
      firstName = nameParts[0] || username;
      lastName = lastName || nameParts.slice(1).join(' ');
    } else if (!firstName) {
      firstName = typeof obj.name === 'string' && obj.name ? obj.name : username;
    }

    const rawAvatar =
      typeof obj.avatar === 'string' && obj.avatar.trim() !== ''
        ? obj.avatar
        : typeof obj.profile_photo === 'string' && obj.profile_photo.trim() !== ''
        ? obj.profile_photo
        : '';

    const createdDate =
      typeof obj.created_date === 'string' && obj.created_date.trim() !== ''
        ? obj.created_date.trim()
        : '';

    const joinedDate =
      createdDate ||
      (typeof obj.joined_date === 'string' && obj.joined_date.trim() !== ''
        ? obj.joined_date.trim()
        : '');

    const user: User = {
      id,
      username,
      email: typeof obj.email === 'string' ? obj.email : '',
      first_name: firstName,
      last_name: lastName,
      full_name: fullNameRaw || `${firstName} ${lastName}`.trim(),
      avatar: rawAvatar ? this.resolveMediaUrl(rawAvatar, id) : FALLBACK_AVATAR,
      profile_photo: rawAvatar ? this.resolveMediaUrl(rawAvatar, id) : undefined,
      bio: typeof obj.bio === 'string' ? obj.bio : '',
      role: typeof obj.role === 'string' && obj.role ? (obj.role as User['role']) : undefined,
      joined_date: joinedDate,
      created_date: createdDate || joinedDate || undefined,
      author_page: typeof obj.author_page === 'string' ? obj.author_page : undefined,
      social_links: (obj.social_links as User['social_links']) || undefined,
    };
    if (id) this.usersMap.set(id, user);
    return user;
  }

  private normalizeCategory(raw: unknown): Category {
    if (typeof raw === 'number' || typeof raw === 'string') {
      const id = Number(raw) || 0;
      const cached = this.categoriesMap.get(id);
      if (cached) return cached;
      return {
        id,
        name: `Category #${id}`,
        slug: String(id),
        description: '',
        post_count: 0,
      };
    }

    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const urlSlug = extractSlugFromUrl(obj.absolute_url ?? obj.full_url);
    const name =
      typeof obj.name === 'string' && obj.name
        ? obj.name
        : urlSlug
        ? urlSlug
        : `Category #${Number(obj.id ?? 0)}`;
    const slug =
      typeof obj.slug === 'string' && obj.slug
        ? obj.slug
        : urlSlug || name.toLowerCase().replace(/\s+/g, '-');
    const explicitId = Number(obj.id ?? 0);
    const id = explicitId > 0 ? explicitId : hashStringToId(slug || name);

    const cat: Category = {
      id,
      name,
      slug: slug || String(id),
      description: typeof obj.description === 'string' ? obj.description : '',
      post_count: obj.post_count !== undefined ? Number(obj.post_count) : undefined,
      icon: typeof obj.icon === 'string' ? obj.icon : undefined,
      full_url: typeof obj.full_url === 'string' ? obj.full_url : undefined,
      absolute_url: typeof obj.absolute_url === 'string' ? obj.absolute_url : undefined,
    };
    if (id) this.categoriesMap.set(id, cat);
    return cat;
  }

  private normalizeTag(raw: unknown): Tag {
    if (typeof raw === 'number' || typeof raw === 'string') {
      const id = Number(raw) || 0;
      const cached = this.tagsMap.get(id);
      if (cached) return cached;
      return {
        id,
        name: `Tag #${id}`,
        slug: String(id),
      };
    }

    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const urlSlug = extractSlugFromUrl(obj.absolute_url ?? obj.full_url);
    const name =
      typeof obj.name === 'string' && obj.name
        ? obj.name
        : urlSlug
        ? urlSlug
        : `Tag #${Number(obj.id ?? 0)}`;
    const slug =
      typeof obj.slug === 'string' && obj.slug
        ? obj.slug
        : urlSlug || name.toLowerCase().replace(/\s+/g, '-');
    const explicitId = Number(obj.id ?? 0);
    const id = explicitId > 0 ? explicitId : hashStringToId(slug || name);

    const tag: Tag = {
      id,
      name,
      slug: slug || String(id),
      full_url: typeof obj.full_url === 'string' ? obj.full_url : undefined,
      absolute_url: typeof obj.absolute_url === 'string' ? obj.absolute_url : undefined,
    };
    if (id) this.tagsMap.set(id, tag);
    return tag;
  }

  private normalizePost(raw: Record<string, unknown>): Post {
    const content = typeof raw.content === 'string' ? raw.content : '';
    const title = typeof raw.title === 'string' ? raw.title : 'Untitled';
    const urlSlug = extractSlugFromUrl(raw.absolute_url ?? raw.full_url);
    const slug =
      typeof raw.slug === 'string' && raw.slug
        ? raw.slug
        : urlSlug || (raw.id !== undefined && raw.id !== null ? String(raw.id) : '');
    const explicitId = Number(raw.id ?? 0);
    const id = explicitId > 0 ? explicitId : hashStringToId(slug || title);

    const rawCategoryField = raw.category ?? raw.categories;
    let resolvedCategories: Category[] = [];
    if (Array.isArray(rawCategoryField)) {
      resolvedCategories = rawCategoryField.map((c) => this.normalizeCategory(c));
    } else if (rawCategoryField !== undefined && rawCategoryField !== null) {
      resolvedCategories = [this.normalizeCategory(rawCategoryField)];
    }
    const primaryCategory: Category =
      resolvedCategories[0] || {
        id: hashStringToId('general'),
        name: 'General',
        slug: 'general',
        description: '',
      };

    const resolvedTags: Tag[] = Array.isArray(raw.tags)
      ? raw.tags.map((t) => this.normalizeTag(t))
      : [];

    const viewsCount = Number(raw.views_count ?? raw.views ?? 0);
    const snippet =
      typeof raw.excerpt === 'string' && raw.excerpt.trim() !== ''
        ? raw.excerpt.trim()
        : typeof raw.post_snippet === 'string' && raw.post_snippet.trim() !== ''
        ? raw.post_snippet.trim()
        : deriveExcerpt(content);

    const resolvedComments: Comment[] | undefined = Array.isArray(raw.comments)
      ? raw.comments.map((c, idx) =>
          this.normalizeComment(c as Record<string, unknown>, id, idx)
        )
      : undefined;

    const commentsCount =
      raw.comments_count !== undefined
        ? Number(raw.comments_count)
        : resolvedComments
        ? resolvedComments.length
        : 0;

    return {
      id,
      title,
      slug: slug || String(id),
      excerpt: snippet,
      post_snippet: typeof raw.post_snippet === 'string' ? raw.post_snippet.trim() : undefined,
      content,
      featured_image: this.resolveMediaUrl(
        (raw.featured_image as string | null | undefined) ??
          (raw.image as string | null | undefined),
        id
      ),
      image: (raw.image as string | null | undefined) ?? null,
      is_published: typeof raw.is_published === 'boolean' ? raw.is_published : true,
      category: primaryCategory,
      categories: resolvedCategories.length > 0 ? resolvedCategories : [primaryCategory],
      tags: resolvedTags,
      author: this.normalizeUser(raw.author ?? raw.author_info),
      created_at:
        typeof raw.created_at === 'string' ? raw.created_at : new Date().toISOString(),
      updated_at:
        typeof raw.updated_at === 'string'
          ? raw.updated_at
          : typeof raw.created_at === 'string'
          ? raw.created_at
          : new Date().toISOString(),
      reading_time_minutes:
        Number(raw.reading_time_minutes ?? raw.reading_time) || estimateReadingTime(content),
      reading_time:
        raw.reading_time !== undefined ? Number(raw.reading_time) : undefined,
      views_count: viewsCount,
      views: viewsCount,
      likes_count: Number(raw.likes_count ?? 0),
      comments_count: commentsCount,
      is_liked: Boolean(raw.is_liked),
      is_bookmarked: Boolean(raw.is_bookmarked),
      is_featured: Boolean(raw.is_featured),
      full_url: typeof raw.full_url === 'string' ? raw.full_url : undefined,
      absolute_url: typeof raw.absolute_url === 'string' ? raw.absolute_url : undefined,
      comments: resolvedComments,
      comment_submit_absolute_url:
        typeof raw.comment_submit_absolute_url === 'string'
          ? raw.comment_submit_absolute_url
          : undefined,
      comment_submit_absolute_uri:
        typeof raw.comment_submit_absolute_uri === 'string'
          ? raw.comment_submit_absolute_uri
          : undefined,
    };
  }

  private normalizePaginatedPosts(raw: unknown): DRFPaginatedResponse<Post> {
    if (Array.isArray(raw)) {
      const results = raw.map((item) => this.normalizePost(item as Record<string, unknown>));
      return {
        count: results.length,
        next: null,
        previous: null,
        links: { next: null, previous: null },
        results,
      };
    }

    const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const linksObj = (obj.links && typeof obj.links === 'object'
      ? obj.links
      : null) as { next?: string | null; previous?: string | null } | null;

    const next = (obj.next as string | null | undefined) ?? linksObj?.next ?? null;
    const previous =
      (obj.previous as string | null | undefined) ?? linksObj?.previous ?? null;
    const rawResults = Array.isArray(obj.results) ? obj.results : [];
    const results = rawResults.map((item) =>
      this.normalizePost(item as Record<string, unknown>)
    );
    const count = typeof obj.count === 'number' ? obj.count : results.length;

    return {
      count,
      next,
      previous,
      links: { next, previous },
      results,
    };
  }

  private normalizeComment(
    raw: Record<string, unknown> | null | undefined,
    fallbackPostId: number,
    index = 0
  ): Comment {
    const obj = raw && typeof raw === 'object' ? raw : {};
    const content = typeof obj.content === 'string' ? obj.content : '';
    const createdAt =
      typeof obj.created_at === 'string' ? obj.created_at : new Date().toISOString();
    const authorSource =
      obj.author ??
      obj.author_info ??
      (typeof obj.user_full_name === 'string' && obj.user_full_name.trim()
        ? { full_name: obj.user_full_name.trim() }
        : typeof obj.user === 'string' && obj.user.trim()
        ? { full_name: obj.user.trim() }
        : undefined);
    const explicitId = Number(obj.id ?? 0);
    const id =
      explicitId > 0
        ? explicitId
        : hashStringToId(`${fallbackPostId}-${index}-${content}-${createdAt}`);

    return {
      id,
      post_id: Number(obj.post_id ?? obj.post ?? fallbackPostId),
      author: this.normalizeUser(authorSource),
      content,
      created_at: createdAt,
    };
  }

  private async ensureTaxonomyLoaded(): Promise<void> {
    if (this.config.mode !== 'live' || this.taxonomyLoaded) return;
    this.taxonomyLoaded = true;
    await Promise.allSettled([
      this.categoriesMap.size === 0 ? this.getCategories() : Promise.resolve([]),
      this.tagsMap.size === 0 ? this.getTags() : Promise.resolve([]),
    ]);
  }

  private extractDRFErrorMessage(
    payload: unknown,
    statusText: string,
    status: number
  ): string {
    if (!payload) return statusText || `DRF Error: ${status}`;
    if (typeof payload === 'string') return payload;
    if (Array.isArray(payload)) {
      const joined = payload
        .map((item) => this.extractDRFErrorMessage(item, statusText, status))
        .filter(Boolean)
        .join(' ');
      return joined || statusText || `DRF Error: ${status}`;
    }
    if (typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      for (const key of ['detail', 'message', 'error', 'non_field_errors']) {
        const val = obj[key];
        if (typeof val === 'string' && val.trim()) return val.trim();
        if (Array.isArray(val) && val.length > 0) {
          const text = val.map((v) => String(v)).join(' ').trim();
          if (text) return text;
        }
      }
      const fieldErrors: string[] = [];
      for (const [field, val] of Object.entries(obj)) {
        if (typeof val === 'string' && val.trim()) {
          fieldErrors.push(`${field.replace(/_/g, ' ')}: ${val.trim()}`);
        } else if (Array.isArray(val) && val.length > 0) {
          const first = String(val[0]).trim();
          if (first) fieldErrors.push(`${field.replace(/_/g, ' ')}: ${first}`);
        }
      }
      if (fieldErrors.length > 0) {
        return fieldErrors.join(' • ');
      }
    }
    return statusText || `DRF Error: ${status}`;
  }

  private buildLiveUrl(endpoint: string): string {
    const isAbsolute = endpoint.startsWith('http://') || endpoint.startsWith('https://');
    return isAbsolute
      ? endpoint
      : `${this.config.baseUrl.replace(/\/$/, '')}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  }

  private extractTokensFromResponse(
    res: Response,
    body: unknown
  ): { access: string; refresh: string } {
    const bodyObj = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
    const nestedTokens =
      bodyObj.tokens && typeof bodyObj.tokens === 'object'
        ? (bodyObj.tokens as Record<string, unknown>)
        : bodyObj.data && typeof bodyObj.data === 'object'
        ? (bodyObj.data as Record<string, unknown>)
        : bodyObj;

    const pickString = (obj: Record<string, unknown>, keys: string[]): string => {
      for (const k of keys) {
        const val = obj[k];
        if (typeof val === 'string' && val.trim()) {
          return stripBearerPrefix(val);
        }
      }
      return '';
    };

    const headerAccess =
      stripBearerPrefix(res.headers.get('Authorization')) ||
      stripBearerPrefix(res.headers.get('X-Authorization')) ||
      stripBearerPrefix(res.headers.get('X-Access-Token')) ||
      stripBearerPrefix(res.headers.get('Access-Token')) ||
      stripBearerPrefix(res.headers.get('X-JWT-Token'));

    const headerRefresh =
      stripBearerPrefix(res.headers.get('X-Refresh-Token')) ||
      stripBearerPrefix(res.headers.get('Refresh-Token'));

    const access =
      pickString(nestedTokens, ['access', 'access_token', 'token', 'jwt']) ||
      pickString(bodyObj, ['access', 'access_token', 'token', 'jwt']) ||
      headerAccess;

    const refresh =
      pickString(nestedTokens, ['refresh', 'refresh_token']) ||
      pickString(bodyObj, ['refresh', 'refresh_token']) ||
      headerRefresh;

    return { access, refresh };
  }

  // --- Real HTTP Fetcher for Live DRF Backend ---
  private async liveFetchWithResponse<T>(
    endpoint: string,
    options: RequestInit = {},
    fetchOpts: { skipAuthHeader?: boolean; skipAuthRefresh?: boolean } = {}
  ): Promise<{ data: T; response: Response }> {
    const url = this.buildLiveUrl(endpoint);
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');
    if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }

    // Always inspect auth cookies on every API request and send Bearer if a JWT cookie exists
    const currentTokens = this.getTokens();
    const sentAccessToken = !fetchOpts.skipAuthHeader ? currentTokens?.access : undefined;
    if (sentAccessToken) {
      headers.set('Authorization', `Bearer ${sentAccessToken}`);
    }

    const res = await fetch(url, { ...options, headers });

    // Never mint or refresh tokens outside login; clear invalid/expired cookie token on 401
    if (res.status === 401 && sentAccessToken) {
      this.setTokens(null);
      this.setCurrentUser(null);
    }

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      throw new Error(this.extractDRFErrorMessage(errBody, res.statusText, res.status));
    }
    if (res.status === 204) {
      return { data: undefined as T, response: res };
    }
    const text = await res.text();
    if (!text) return { data: undefined as T, response: res };
    try {
      return { data: JSON.parse(text) as T, response: res };
    } catch {
      return { data: text as unknown as T, response: res };
    }
  }

  private async liveFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    fetchOpts: { skipAuthHeader?: boolean; skipAuthRefresh?: boolean } = {}
  ): Promise<T> {
    const { data } = await this.liveFetchWithResponse<T>(endpoint, options, fetchOpts);
    return data;
  }

  // --- ACCOUNTS APP (/accounts/api/v1/*) ---
  public async verifyToken(token?: string): Promise<boolean> {
    const access = token || this.getTokens()?.access;
    if (!access) return false;
    if (this.config.mode !== 'live') return true;

    try {
      await this.liveFetch<unknown>(
        '/accounts/api/v1/jwt/verify/',
        {
          method: 'POST',
          body: JSON.stringify({ token: access }),
        },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );
      return true;
    } catch {
      return false;
    }
  }

  public async login(email: string, _password?: string): Promise<{ user: User; tokens: JWTTokens }> {
    if (this.config.mode === 'live') {
      const { data: res, response } = await this.liveFetchWithResponse<Record<string, unknown>>(
        '/accounts/api/v1/jwt/create/',
        {
          method: 'POST',
          body: JSON.stringify({ email, password: _password }),
        },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );
      const { access, refresh } = this.extractTokensFromResponse(response, res);
      if (!access) {
        throw new Error('Authentication server did not return an access token.');
      }
      const tokens: JWTTokens = { access, refresh };
      this.setTokens(tokens);

      if (res && typeof res === 'object' && res.user && typeof res.user === 'object') {
        const user = this.normalizeUser(res.user);
        this.setCurrentUser(user);
        return { user, tokens };
      }

      const user = await this.getUserProfile();
      return { user, tokens };
    }

    // Mock DRF Sim: Look up user by email (only login creates a new token)
    await new Promise((r) => setTimeout(r, 220));
    const users = getStored<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    let user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      user = users[0];
    }

    const normalizedUser = this.normalizeUser(user);
    const tokens: JWTTokens = {
      access: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify({ user_id: normalizedUser.id, exp: Math.floor(Date.now() / 1000) + 3600 })
      )}.mock_sig`,
      refresh: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
        JSON.stringify({ user_id: normalizedUser.id, type: 'refresh', exp: Math.floor(Date.now() / 1000) + 86400 })
      )}.mock_refresh`,
    };

    this.setCurrentUser(normalizedUser);
    this.setTokens(tokens);
    return { user: normalizedUser, tokens };
  }

  public async register(payload: {
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    full_name?: string;
    password?: string;
    confirm_password?: string;
  }): Promise<RegisterResult> {
    if (this.config.mode === 'live') {
      const fullName =
        payload.full_name?.trim() ||
        [payload.first_name, payload.last_name].filter(Boolean).join(' ').trim();
      const requestBody: Record<string, unknown> = {
        username: payload.username,
        email: payload.email,
        first_name: payload.first_name,
        last_name: payload.last_name,
        full_name: fullName,
        password: payload.password,
      };
      if (payload.confirm_password !== undefined) {
        requestBody.confirm_password = payload.confirm_password;
        requestBody.password1 = payload.password;
        requestBody.password2 = payload.confirm_password;
      }

      const { data: res } = await this.liveFetchWithResponse<Record<string, unknown>>(
        '/accounts/api/v1/sign-up/',
        {
          method: 'POST',
          body: JSON.stringify(requestBody),
        },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );

      const message =
        typeof res?.detail === 'string'
          ? res.detail
          : typeof res?.message === 'string'
          ? res.message
          : `Account created! Please check ${payload.email} for your activation link, then sign in.`;

      return { requiresActivation: true, message };
    }

    await new Promise((r) => setTimeout(r, 260));
    const users = getStored<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    const newUser: User = {
      id: users.length + 1,
      username: payload.username,
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      full_name:
        payload.full_name?.trim() ||
        [payload.first_name, payload.last_name].filter(Boolean).join(' ').trim(),
      avatar: FALLBACK_AVATAR,
      bio: 'Software engineer and reader on Stackwire.',
      role: 'reader',
      joined_date: new Date().toISOString().split('T')[0],
    };

    users.push(newUser);
    setStored(STORAGE_KEYS.USERS, users);

    return {
      requiresActivation: true,
      message: `Account created for ${payload.email}. Sign in to obtain your JWT session token.`,
    };
  }

  public async confirmAccountActivation(
    token: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanedToken = token.trim();
    if (!cleanedToken) {
      throw new Error('Activation token is missing or invalid.');
    }

    if (this.config.mode === 'live') {
      const { data: res, response } = await this.liveFetchWithResponse<Record<string, unknown>>(
        `/accounts/api/v1/activation/confirm/${encodeURIComponent(cleanedToken)}`,
        { method: 'GET' },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );
      const { access, refresh } = this.extractTokensFromResponse(response, res);
      if (!access || !refresh) {
        throw new Error('Activation server did not return an authenticated session.');
      }

      this.setTokens({ access, refresh });
      await this.getUserProfile();

      const message =
        (typeof res.details === 'string' && res.details) ||
        (typeof res.detail === 'string' && res.detail) ||
        (typeof res.message === 'string' && res.message) ||
        'Your account has been activated.';
      return { success: true, message };
    }

    throw new Error('Account activation requires the live API.');
  }

  public async logout(): Promise<void> {
    this.setCurrentUser(null);
    this.setTokens(null);
  }

  public async getUserProfile(): Promise<User> {
    if (this.config.mode === 'live') {
      const rawUser = await this.liveFetch<unknown>('/accounts/api/v1/user-profile/');
      const user = this.normalizeUser(rawUser);
      this.setCurrentUser(user);
      return user;
    }

    const current = this.getCurrentUser();
    if (!current) throw new Error('Not authenticated');
    return current;
  }

  public async updateUserProfile(updates: Partial<User>): Promise<User> {
    if (this.config.mode === 'live') {
      const current = this.getCurrentUser();
      const fullName =
        (typeof updates.full_name === 'string' && updates.full_name.trim()) ||
        [updates.first_name, updates.last_name].filter(Boolean).join(' ').trim() ||
        current?.full_name ||
        [current?.first_name, current?.last_name].filter(Boolean).join(' ').trim() ||
        '';

      const payload = {
        username: updates.username ?? current?.username ?? '',
        email: updates.email ?? current?.email ?? '',
        full_name: fullName,
        bio: updates.bio ?? current?.bio ?? '',
      };

      const rawUpdated = await this.liveFetch<Record<string, unknown> | undefined>(
        '/accounts/api/v1/user-profile/',
        {
          method: 'PUT',
          body: JSON.stringify(payload),
        }
      );

      if (
        rawUpdated &&
        typeof rawUpdated === 'object' &&
        ('username' in rawUpdated || 'email' in rawUpdated || 'full_name' in rawUpdated)
      ) {
        const updated = this.normalizeUser(rawUpdated);
        this.setCurrentUser(updated);
        return updated;
      }

      return this.getUserProfile();
    }

    const current = this.getCurrentUser();
    if (!current) throw new Error('Not authenticated');

    const users = getStored<User[]>(STORAGE_KEYS.USERS, INITIAL_USERS);
    if (updates.username) {
      const normalized = updates.username.trim().toLowerCase();
      const conflict = users.find(
        (u) => u.id !== current.id && u.username.toLowerCase() === normalized
      );
      if (conflict) {
        throw new Error('This username is already taken.');
      }
    }

    const nextFullName =
      (typeof updates.full_name === 'string' && updates.full_name.trim()) ||
      current.full_name ||
      [current.first_name, current.last_name].filter(Boolean).join(' ').trim();
    const nameParts = nextFullName ? nextFullName.split(/\s+/) : [];
    const updated = this.normalizeUser({
      ...current,
      ...updates,
      full_name: nextFullName,
      first_name: updates.first_name ?? (nameParts[0] || current.first_name),
      last_name: updates.last_name ?? nameParts.slice(1).join(' '),
    });
    this.setCurrentUser(updated);

    const idx = users.findIndex((u) => u.id === current.id);
    if (idx !== -1) {
      users[idx] = updated;
      setStored(STORAGE_KEYS.USERS, users);
    }
    return updated;
  }

  public async requestPasswordReset(email: string): Promise<{ success: boolean; message: string }> {
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      throw new Error('Please enter a valid email address.');
    }

    if (this.config.mode === 'live') {
      const res = await this.liveFetch<Record<string, unknown> | undefined>(
        '/accounts/api/v1/reset/password/',
        {
          method: 'POST',
          body: JSON.stringify({ email: trimmed }),
        },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );
      return {
        success: true,
        message:
          (res && typeof res.detail === 'string' && res.detail) ||
          (res && typeof res.message === 'string' && res.message) ||
          `Password reset link sent to ${trimmed}.`,
      };
    }

    await new Promise((r) => setTimeout(r, 280));
    return {
      success: true,
      message: `Password reset link sent to ${trimmed}.`,
    };
  }

  public async confirmPasswordReset(
    token: string,
    newPassword: string,
    confirmPassword?: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanedToken = token.trim();
    if (!cleanedToken) {
      throw new Error('Password reset token is missing or invalid.');
    }
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    const confirmed = confirmPassword ?? newPassword;
    if (newPassword !== confirmed) {
      throw new Error('Passwords do not match.');
    }

    if (this.config.mode === 'live') {
      const endpoint = `/accounts/api/v1/reset/password/confirm/${encodeURIComponent(cleanedToken)}/`;
      const body = JSON.stringify({
        new_password: newPassword,
        confirm_password: confirmed,
        new_password1: newPassword,
        new_password2: confirmed,
        new_password_repeat: confirmed,
        password: newPassword,
      });

      const res = await this.liveFetch<Record<string, unknown> | undefined>(
        endpoint,
        { method: 'PUT', body },
        { skipAuthHeader: true, skipAuthRefresh: true }
      );

      return {
        success: true,
        message:
          (res && typeof res.detail === 'string' && res.detail) ||
          (res && typeof res.message === 'string' && res.message) ||
          'Your password has been reset. You can now sign in with your new password.',
      };
    }

    await new Promise((r) => setTimeout(r, 280));
    return {
      success: true,
      message: 'Your password has been reset. You can now sign in with your new password.',
    };
  }

  public async validatePasswordResetToken(token: string): Promise<void> {
    const cleanedToken = token.trim();
    if (!cleanedToken) {
      throw new Error('Password reset token is missing or invalid.');
    }
    if (this.config.mode !== 'live') {
      throw new Error('Password reset links cannot be verified while the API is in mock mode.');
    }

    const endpoint = `/accounts/api/v1/reset/password/confirm/${encodeURIComponent(cleanedToken)}/`;
    const response = await this.liveFetch<{ valid?: boolean }>(
      endpoint,
      { method: 'GET' },
      { skipAuthHeader: true, skipAuthRefresh: true }
    );
    if (response?.valid !== true) {
      throw new Error('Invalid or expired password reset link.');
    }
  }

  public async changePassword(
    currentPassword: string,
    newPassword: string,
    confirmPassword?: string
  ): Promise<{ success: boolean; message: string }> {
    if (!currentPassword) {
      throw new Error('Current password is required.');
    }
    if (newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    if (currentPassword === newPassword) {
      throw new Error('New password must be different from your current password.');
    }
    const confirmed = confirmPassword ?? newPassword;
    if (newPassword !== confirmed) {
      throw new Error('New passwords do not match.');
    }

    if (this.config.mode === 'live') {
      const endpoint = '/accounts/api/v1/change/password/';
      const body = JSON.stringify({
        old_password: currentPassword,
        new_password: newPassword,
        new_password_repeat: confirmed,
      });

      let res: Record<string, unknown> | undefined;
      try {
        res = await this.liveFetch<Record<string, unknown> | undefined>(endpoint, {
          method: 'POST',
          body,
        });
      } catch (err) {
        if (err instanceof Error && /method .* not allowed/i.test(err.message)) {
          res = await this.liveFetch<Record<string, unknown> | undefined>(endpoint, {
            method: 'PUT',
            body,
          });
        } else {
          throw err;
        }
      }

      return {
        success: true,
        message:
          (res && typeof res.detail === 'string' && res.detail) ||
          (res && typeof res.message === 'string' && res.message) ||
          'Your password has been updated.',
      };
    }

    await new Promise((r) => setTimeout(r, 280));
    return {
      success: true,
      message: 'Your password has been updated.',
    };
  }

  // --- BLOG APP: POSTS, CATEGORIES, COMMENTS ---

  public async getCategories(): Promise<Category[]> {
    if (this.config.mode === 'live') {
      try {
        const raw = await this.liveFetch<unknown>(`${this.getBlogPrefix()}/categories/`);
        const list = this.extractList<unknown>(raw).map((c) => this.normalizeCategory(c));
        if (list.length > 0) return list;
      } catch {
        // Fall back to landing endpoint /api/v1/ which includes `categories`
      }
      try {
        const landingRaw = await this.liveFetch<Record<string, unknown>>('/api/v1/');
        if (landingRaw && typeof landingRaw === 'object' && Array.isArray(landingRaw.categories)) {
          return landingRaw.categories.map((c) => this.normalizeCategory(c));
        }
      } catch {
        // Ignore if neither endpoint returns categories
      }
      return [];
    }
    return INITIAL_CATEGORIES;
  }

  public async getTags(): Promise<Tag[]> {
    if (this.config.mode === 'live') {
      const raw = await this.liveFetch<unknown>(`${this.getBlogPrefix()}/tags/`);
      return this.extractList<unknown>(raw).map((t) => this.normalizeTag(t));
    }
    return INITIAL_TAGS;
  }

  public async getLandingPage(): Promise<LandingPageData> {
    if (this.config.mode === 'live') {
      const candidates = ['/api/v1/'];
      const blogLanding = `${this.getBlogPrefix()}/`;
      if (blogLanding !== '/api/v1/') {
        candidates.push(blogLanding);
      }

      for (const endpoint of candidates) {
        try {
          const raw = await this.liveFetch<Record<string, unknown>>(endpoint);
          if (
            raw &&
            typeof raw === 'object' &&
            ('hot_post' in raw ||
              'trend_posts' in raw ||
              'the_feed' in raw ||
              'categories' in raw)
          ) {
            const hotPost =
              raw.hot_post && typeof raw.hot_post === 'object'
                ? this.normalizePost(raw.hot_post as Record<string, unknown>)
                : null;
            const trendPosts = Array.isArray(raw.trend_posts)
              ? raw.trend_posts.map((p) => this.normalizePost(p as Record<string, unknown>))
              : [];
            const theFeed = Array.isArray(raw.the_feed)
              ? raw.the_feed.map((p) => this.normalizePost(p as Record<string, unknown>))
              : [];
            const categories = Array.isArray(raw.categories)
              ? raw.categories.map((c) => this.normalizeCategory(c))
              : [];
            return {
              hot_post: hotPost,
              trend_posts: trendPosts,
              the_feed: theFeed,
              categories,
            };
          }
        } catch {
          // Try next candidate endpoint
        }
      }

      const [postsRes, cats] = await Promise.all([
        this.getPosts({ page_size: 20 }),
        this.getCategories().catch(() => [] as Category[]),
      ]);
      const posts = postsRes.results;
      const hotPost = posts.find((p) => p.is_featured) || posts[0] || null;
      return {
        hot_post: hotPost,
        trend_posts: [...posts].sort((a, b) => b.views_count - a.views_count).slice(0, 6),
        the_feed: posts.filter((p) => !p.is_featured).slice(0, 8),
        categories: cats,
      };
    }

    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const hotPost = posts.find((p) => p.is_featured) || posts[0] || null;
    return {
      hot_post: hotPost,
      trend_posts: [...posts].sort((a, b) => b.views_count - a.views_count).slice(0, 6),
      the_feed: posts.filter((p) => !p.is_featured).slice(0, 8),
      categories: INITIAL_CATEGORIES,
    };
  }

  public async getPosts(params: PostFilterParams = {}): Promise<DRFPaginatedResponse<Post>> {
    if (this.config.mode === 'live') {
      await this.ensureTaxonomyLoaded();
      const hasCategory = Boolean(params.category && params.category !== 'all');
      const hasTag = Boolean(params.tag && params.tag.trim() !== '');

      const buildBaseQuery = (includeTaxonomy = false): URLSearchParams => {
        const query = new URLSearchParams();
        if (includeTaxonomy) {
          if (hasCategory) query.set('category', params.category!);
          if (hasTag) query.set('tag', params.tag!);
        } else if (hasCategory && hasTag) {
          query.set('tag', params.tag!);
        }
        if (params.search) query.set('search', params.search);
        if (params.ordering) {
          const mappedSort =
            params.ordering === 'oldest' || params.ordering === 'created_at'
              ? 'oldest'
              : params.ordering === 'popular' || params.ordering === '-views_count'
              ? 'popular'
              : 'newest';
          query.set('sort', mappedSort);
        }
        if (params.page && params.page > 1) query.set('page', String(params.page));
        if (params.page_size && (params.page_size !== 12 || (!hasCategory && !hasTag))) {
          query.set('page_size', String(params.page_size));
        }
        return query;
      };

      if (hasCategory) {
        const matchedCat = Array.from(this.categoriesMap.values()).find(
          (c) => c.slug === params.category || String(c.id) === params.category
        );
        const categoryPath =
          matchedCat?.absolute_url?.replace(/\/+$/, '') ||
          `${this.getBlogPrefix()}/category/${encodeURIComponent(params.category!)}`;
        const categoryQs = buildBaseQuery(false).toString();
        try {
          const raw = await this.liveFetch<unknown>(
            `${categoryPath}${categoryQs ? `?${categoryQs}` : ''}`
          );
          return this.normalizePaginatedPosts(raw);
        } catch {
          // Fall back to /posts/?category=... if backend does not expose category/<slug>
        }
      } else if (hasTag) {
        const matchedTag = Array.from(this.tagsMap.values()).find(
          (t) => t.slug === params.tag || String(t.id) === params.tag
        );
        const tagPath =
          matchedTag?.absolute_url?.replace(/\/+$/, '') ||
          `${this.getBlogPrefix()}/tag/${encodeURIComponent(params.tag!)}`;
        const tagQs = buildBaseQuery(false).toString();
        try {
          const raw = await this.liveFetch<unknown>(
            `${tagPath}${tagQs ? `?${tagQs}` : ''}`
          );
          return this.normalizePaginatedPosts(raw);
        } catch {
          // Fall back to /posts/?tag=... if backend does not expose tag/<slug>
        }
      }

      const qs = buildBaseQuery(true).toString();
      const raw = await this.liveFetch<unknown>(
        `${this.getBlogPrefix()}/posts/${qs ? `?${qs}` : ''}`
      );
      return this.normalizePaginatedPosts(raw);
    }

    // Realistic Django REST Framework QuerySet Filtering & Pagination Emulator
    await new Promise((r) => setTimeout(r, 120));
    let posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);

    // Filter by category slug
    if (params.category && params.category !== 'all') {
      posts = posts.filter(
        (p) =>
          p.category.slug === params.category ||
          p.categories?.some((c) => c.slug === params.category)
      );
    }

    // Filter by tag slug
    if (params.tag) {
      posts = posts.filter((p) => p.tags.some((t) => t.slug === params.tag));
    }

    // Search query filter (matches title, excerpt, content, or author)
    if (params.search && params.search.trim() !== '') {
      const q = params.search.toLowerCase().trim();
      posts = posts.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.author.first_name.toLowerCase().includes(q) ||
          p.author.last_name.toLowerCase().includes(q)
      );
    }

    // Sorting (matching DRF ?sort=newest|oldest|popular query parameter)
    if (params.ordering) {
      if (params.ordering === 'popular' || params.ordering === '-views_count') {
        posts.sort((a, b) => b.views_count - a.views_count);
      } else if (params.ordering === '-likes_count') {
        posts.sort((a, b) => b.likes_count - a.likes_count);
      } else if (params.ordering === 'oldest' || params.ordering === 'created_at') {
        posts.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      } else {
        // default 'newest' / '-created_at'
        posts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      }
    }

    const pageSize = params.page_size || 12;
    const page = params.page || 1;
    const totalCount = posts.length;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedResults = posts.slice(startIndex, endIndex);

    const baseUrl = `${this.getBlogPrefix()}/posts/`;
    const hasNext = endIndex < totalCount;
    const hasPrev = page > 1;
    const nextUrl = hasNext ? `${baseUrl}?page=${page + 1}&page_size=${pageSize}` : null;
    const prevUrl = hasPrev ? `${baseUrl}?page=${page - 1}&page_size=${pageSize}` : null;

    return {
      count: totalCount,
      next: nextUrl,
      previous: prevUrl,
      links: { next: nextUrl, previous: prevUrl },
      results: paginatedResults,
    };
  }

  public async getPostBySlug(slug: string): Promise<Post> {
    if (this.config.mode === 'live') {
      await this.ensureTaxonomyLoaded();
      const raw = await this.liveFetch<Record<string, unknown>>(
        `${this.getBlogPrefix()}/posts/${slug}/`
      );
      return this.normalizePost(raw);
    }

    await new Promise((r) => setTimeout(r, 100));
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const post = posts.find((p) => p.slug === slug || String(p.id) === slug);
    if (!post) throw new Error('Post not found (404)');

    // Increment view count optimistically
    post.views_count += 1;
    setStored(STORAGE_KEYS.POSTS, posts);

    return post;
  }

  public async toggleLikePost(slug: string): Promise<{ likes_count: number; is_liked: boolean }> {
    if (this.config.mode === 'live') {
      return this.liveFetch<{ likes_count: number; is_liked: boolean }>(
        `${this.getBlogPrefix()}/posts/${slug}/like/`,
        {
          method: 'POST',
        }
      );
    }

    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const post = posts.find((p) => p.slug === slug || String(p.id) === slug);
    if (!post) throw new Error('Post not found');

    post.is_liked = !post.is_liked;
    post.likes_count += post.is_liked ? 1 : -1;
    setStored(STORAGE_KEYS.POSTS, posts);

    return { likes_count: post.likes_count, is_liked: post.is_liked };
  }

  public async toggleBookmarkPost(postId: number): Promise<{ is_bookmarked: boolean }> {
    const bookmarks = getStored<number[]>(STORAGE_KEYS.BOOKMARKS, [1]);
    const exists = bookmarks.includes(postId);
    const updated = exists ? bookmarks.filter((id) => id !== postId) : [...bookmarks, postId];
    setStored(STORAGE_KEYS.BOOKMARKS, updated);

    // Also update post model
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    const post = posts.find((p) => p.id === postId);
    if (post) {
      post.is_bookmarked = !exists;
      setStored(STORAGE_KEYS.POSTS, posts);
    }

    return { is_bookmarked: !exists };
  }

  public async getComments(postId: number): Promise<Comment[]> {
    if (this.config.mode === 'live') {
      const raw = await this.liveFetch<unknown>(
        `${this.getBlogPrefix()}/posts/${postId}/comments/`
      );
      return this.extractList<Record<string, unknown>>(raw).map((c) =>
        this.normalizeComment(c, postId)
      );
    }

    const allComments = getStored<Comment[]>(STORAGE_KEYS.COMMENTS, INITIAL_COMMENTS);
    return allComments.filter((c) => c.post_id === postId);
  }

  public async addComment(
    postId: number,
    content: string,
    submitEndpoint?: string
  ): Promise<Comment> {
    if (this.config.mode === 'live') {
      const endpoint = submitEndpoint || `${this.getBlogPrefix()}/posts/${postId}/comments/`;
      const raw = await this.liveFetch<Record<string, unknown> | undefined>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ content }),
      });
      const normalized = this.normalizeComment(raw, postId);
      const hasAuthorInfo =
        raw &&
        typeof raw === 'object' &&
        Boolean(raw.author || raw.user_full_name || raw.author_info);
      if (!hasAuthorInfo) {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          normalized.author = currentUser;
        }
      }
      if (!normalized.content) {
        normalized.content = content;
      }
      return normalized;
    }

    const currentUser = this.getCurrentUser() || INITIAL_USERS[3];
    const newComment: Comment = {
      id: Date.now(),
      post_id: postId,
      author: currentUser,
      content,
      created_at: new Date().toISOString(),
    };

    return newComment;
  }

  public async createPost(payload: CreatePostPayload): Promise<Post> {
    if (this.config.mode === 'live') {
      const raw = await this.liveFetch<Record<string, unknown>>(
        `${this.getBlogPrefix()}/posts/`,
        {
          method: 'POST',
          body: JSON.stringify(payload),
        }
      );
      return this.normalizePost(raw);
    }

    const author = this.getCurrentUser() || INITIAL_USERS[0];
    const category = INITIAL_CATEGORIES.find((c) => c.id === payload.category_id) || INITIAL_CATEGORIES[0];
    const posts = getStored<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);

    const slug = payload.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const newPost: Post = {
      id: posts.length + 10,
      title: payload.title,
      slug: `${slug}-${Date.now().toString().slice(-4)}`,
      excerpt: payload.excerpt,
      content: payload.content,
      featured_image:
        payload.featured_image ||
        '/src/assets/images/hero_tech_architecture_1794005176181.jpg',
      category,
      tags: [INITIAL_TAGS[0], INITIAL_TAGS[1]],
      author,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      reading_time_minutes: Math.max(3, Math.ceil(payload.content.split(/\s+/).length / 220)),
      views_count: 1,
      likes_count: 0,
      comments_count: 0,
      is_liked: false,
      is_bookmarked: false,
      is_featured: false,
    };

    posts.unshift(newPost);
    setStored(STORAGE_KEYS.POSTS, posts);
    return newPost;
  }

  // --- WEBSITE APP: CONTACT & NEWSLETTER ---
  public async submitContactMessage(
    payload: ContactMessagePayload
  ): Promise<{ success: boolean; message: string }> {
    if (this.config.mode === 'live') {
      const res = await this.liveFetch<Record<string, unknown> | undefined>('/api/v1/message/', {
        method: 'POST',
        body: JSON.stringify({
          full_name: payload.full_name,
          email: payload.email,
          subject: payload.subject,
          content: payload.content,
        }),
      });
      const serverMessage =
        res && typeof res === 'object'
          ? (typeof res.message === 'string' && res.message.trim()) ||
            (typeof res.detail === 'string' && res.detail.trim()) ||
            ''
          : '';
      return {
        success: true,
        message:
          serverMessage ||
          'Your message has been received by our editorial team. We will review it within 24 hours.',
      };
    }

    await new Promise((r) => setTimeout(r, 250));
    return {
      success: true,
      message: 'Your message has been received by our editorial team. We will review it within 24 hours.',
    };
  }

  public async subscribeNewsletter(
    email: string
  ): Promise<{ success: boolean; alreadyMember?: boolean; message: string }> {
    const normalizedEmail = email.trim();
    if (this.config.mode === 'live') {
      const res = await this.liveFetch<Record<string, unknown> | string | undefined>(
        '/api/v1/newsletter/sign-up/',
        {
          method: 'POST',
          body: JSON.stringify({ email: normalizedEmail }),
        }
      );
      if (typeof res === 'string' && res.trim()) {
        return {
          success: true,
          alreadyMember: /already/i.test(res),
          message: res.trim(),
        };
      }
      const obj = res && typeof res === 'object' ? res : {};
      const alreadyMember = Boolean(obj.already_member ?? obj.is_member ?? obj.exists);
      const serverMessage =
        (typeof obj.message === 'string' && obj.message.trim()) ||
        (typeof obj.detail === 'string' && obj.detail.trim()) ||
        '';
      return {
        success: true,
        alreadyMember: alreadyMember || /already/i.test(serverMessage),
        message:
          serverMessage ||
          (alreadyMember
            ? `You're already a member of the newsletter.`
            : `You've been added as a member. Future newsletters will be sent to ${normalizedEmail}.`),
      };
    }

    await new Promise((r) => setTimeout(r, 200));
    const membersKey = 'drf_newsletter_members_v1';
    const members = getStored<string[]>(membersKey, []);
    const lowerEmail = normalizedEmail.toLowerCase();
    if (members.some((m) => m.toLowerCase() === lowerEmail)) {
      return {
        success: true,
        alreadyMember: true,
        message: `You're already a member of the newsletter.`,
      };
    }
    setStored(membersKey, [...members, normalizedEmail]);
    return {
      success: true,
      alreadyMember: false,
      message: `You've been added as a member. Future newsletters will be sent to ${normalizedEmail}.`,
    };
  }

  public resetMockDatabase(): void {
    setStored(STORAGE_KEYS.POSTS, INITIAL_POSTS);
    setStored(STORAGE_KEYS.COMMENTS, INITIAL_COMMENTS);
    setStored(STORAGE_KEYS.USERS, INITIAL_USERS);
    setStored(STORAGE_KEYS.BOOKMARKS, [1]);
  }
}

export const api = new DRFApiService();
