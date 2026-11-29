import React, { useEffect } from 'react';
import { Category, Post, PostFilterParams, User } from '../types/api';
import { AppRouteTab } from './Navbar';

interface SeoHelmetProps {
  activeTab: AppRouteTab;
  selectedPost: Post | null;
  requestedPostSlug: string | null;
  postLookupNotFound: boolean;
  selectedAuthor: User | null;
  requestedAuthorUsername: string | null;
  initialPostsLoaded: boolean;
  categories: Category[];
  filters: PostFilterParams;
  apiError: string | null;
}

interface HeadMetaSpec {
  name?: string;
  property?: string;
  content: string;
}

interface ManagedHeadProps {
  title: string;
  metas: HeadMetaSpec[];
  canonicalUrl?: string;
  jsonLd?: Record<string, unknown>;
}

const ManagedHead: React.FC<ManagedHeadProps> = ({
  title,
  metas,
  canonicalUrl,
  jsonLd,
}) => {
  const metasJson = JSON.stringify(metas);
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = title;

    const existing = document.head.querySelectorAll('[data-rh="true"]');
    existing.forEach((node) => node.parentNode?.removeChild(node));

    const parsedMetas = JSON.parse(metasJson) as HeadMetaSpec[];
    for (const meta of parsedMetas) {
      if (!meta.content) continue;
      const el = document.createElement('meta');
      if (meta.name) el.setAttribute('name', meta.name);
      if (meta.property) el.setAttribute('property', meta.property);
      el.setAttribute('content', meta.content);
      el.setAttribute('data-rh', 'true');
      document.head.appendChild(el);
    }

    if (canonicalUrl) {
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', canonicalUrl);
      link.setAttribute('data-rh', 'true');
      document.head.appendChild(link);
    }

    if (jsonLdString) {
      const script = document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-rh', 'true');
      script.textContent = jsonLdString;
      document.head.appendChild(script);
    }
  }, [title, metasJson, canonicalUrl, jsonLdString]);

  return null;
};

const SITE_NAME = 'Stackwire';
const DEFAULT_TITLE = 'Stackwire – Engineering Tech Blog & Architecture Insights';
const DEFAULT_DESCRIPTION =
  'Deep technical post-mortems, Django REST Framework patterns, distributed systems benchmarks, and production engineering essays on Stackwire.';

function getOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return '';
}

function toAbsoluteUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const origin = getOrigin();
  if (!origin) return trimmed;
  return `${origin}${trimmed.startsWith('/') ? trimmed : `/${trimmed}`}`;
}

function truncateDescription(text?: string | null, maxLength = 158): string {
  if (!text) return DEFAULT_DESCRIPTION;
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return DEFAULT_DESCRIPTION;
  if (normalized.length <= maxLength) return normalized;
  const sliced = normalized.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

function getAuthorDisplayName(user: User): string {
  return (
    user.full_name?.trim() ||
    [user.first_name, user.last_name].filter(Boolean).join(' ').trim() ||
    `@${user.username}`
  );
}

export const SeoHelmet: React.FC<SeoHelmetProps> = ({
  activeTab,
  selectedPost,
  requestedPostSlug,
  postLookupNotFound,
  selectedAuthor,
  requestedAuthorUsername,
  initialPostsLoaded,
  categories,
  filters,
  apiError,
}) => {
  const origin = getOrigin();

  // 1. Author Profile Page (/author/:username)
  if (selectedAuthor) {
    const authorName = getAuthorDisplayName(selectedAuthor);
    const title = `${authorName} (@${selectedAuthor.username}) | ${SITE_NAME}`;
    const description = truncateDescription(
      selectedAuthor.bio ||
        `Read technical articles, engineering essays, and architecture guides by ${authorName} (@${selectedAuthor.username}) on ${SITE_NAME}.`
    );
    const canonicalUrl = `${origin}/author/${encodeURIComponent(selectedAuthor.username)}`;
    const imageUrl = toAbsoluteUrl(selectedAuthor.avatar || selectedAuthor.profile_photo);
    const sameAs = Object.values(selectedAuthor.social_links || {}).filter(
      (link): link is string => Boolean(link && link.trim())
    );

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      url: canonicalUrl,
      name: title,
      description,
      mainEntity: {
        '@type': 'Person',
        name: authorName,
        alternateName: `@${selectedAuthor.username}`,
        description,
        url: canonicalUrl,
        ...(imageUrl ? { image: imageUrl } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
      },
    };

    const metas: HeadMetaSpec[] = [
      { name: 'description', content: description },
      { property: 'og:type', content: 'profile' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonicalUrl },
      ...(imageUrl ? [{ property: 'og:image', content: imageUrl }] : []),
      { property: 'profile:username', content: selectedAuthor.username },
      ...(selectedAuthor.first_name
        ? [{ property: 'profile:first_name', content: selectedAuthor.first_name }]
        : []),
      ...(selectedAuthor.last_name
        ? [{ property: 'profile:last_name', content: selectedAuthor.last_name }]
        : []),
      { name: 'twitter:card', content: imageUrl ? 'summary_large_image' : 'summary' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      ...(imageUrl ? [{ name: 'twitter:image', content: imageUrl }] : []),
    ];

    return (
      <ManagedHead
        title={title}
        metas={metas}
        canonicalUrl={canonicalUrl}
        jsonLd={jsonLd}
      />
    );
  }

  // 2. Post Detail Page (/posts/:slug)
  if (selectedPost) {
    const authorName = getAuthorDisplayName(selectedPost.author);
    const title = `${selectedPost.title} | ${SITE_NAME}`;
    const description = truncateDescription(
      selectedPost.excerpt || selectedPost.post_snippet || selectedPost.content
    );
    const canonicalUrl = `${origin}/posts/${encodeURIComponent(selectedPost.slug)}`;
    const imageUrl = toAbsoluteUrl(selectedPost.featured_image || selectedPost.image);
    const authorUrl = `${origin}/author/${encodeURIComponent(selectedPost.author.username)}`;
    const keywords = [
      selectedPost.category?.name,
      ...(selectedPost.tags || []).map((t) => t.name),
    ]
      .filter(Boolean)
      .join(', ');

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: selectedPost.title,
      description,
      url: canonicalUrl,
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
      datePublished: selectedPost.created_at,
      dateModified: selectedPost.updated_at || selectedPost.created_at,
      ...(imageUrl ? { image: [imageUrl] } : {}),
      ...(selectedPost.category?.name ? { articleSection: selectedPost.category.name } : {}),
      ...(keywords ? { keywords } : {}),
      author: {
        '@type': 'Person',
        name: authorName,
        url: authorUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: SITE_NAME,
        url: origin || undefined,
      },
    };

    const metas: HeadMetaSpec[] = [
      { name: 'description', content: description },
      ...(keywords ? [{ name: 'keywords', content: keywords }] : []),
      { name: 'author', content: authorName },
      { property: 'og:type', content: 'article' },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:title', content: selectedPost.title },
      { property: 'og:description', content: description },
      { property: 'og:url', content: canonicalUrl },
      ...(imageUrl
        ? [
            { property: 'og:image', content: imageUrl },
            { property: 'og:image:alt', content: selectedPost.title },
          ]
        : []),
      { property: 'article:published_time', content: selectedPost.created_at },
      ...(selectedPost.updated_at
        ? [{ property: 'article:modified_time', content: selectedPost.updated_at }]
        : []),
      { property: 'article:author', content: authorName },
      ...(selectedPost.category?.name
        ? [{ property: 'article:section', content: selectedPost.category.name }]
        : []),
      ...(selectedPost.tags || []).map((tag) => ({
        property: 'article:tag',
        content: tag.name,
      })),
      { name: 'twitter:card', content: imageUrl ? 'summary_large_image' : 'summary' },
      { name: 'twitter:title', content: selectedPost.title },
      { name: 'twitter:description', content: description },
      ...(imageUrl ? [{ name: 'twitter:image', content: imageUrl }] : []),
    ];

    return (
      <ManagedHead
        title={title}
        metas={metas}
        canonicalUrl={canonicalUrl}
        jsonLd={jsonLd}
      />
    );
  }

  // 3. Error / Not Found States
  const isAuthorNotFound = Boolean(requestedAuthorUsername && initialPostsLoaded);
  const isPostNotFound = Boolean(requestedPostSlug && postLookupNotFound);
  const isApiBlockingError = Boolean(
    apiError &&
      !selectedPost &&
      !selectedAuthor &&
      activeTab !== 'privacy' &&
      activeTab !== 'copyright' &&
      activeTab !== 'about' &&
      activeTab !== 'contact' &&
      activeTab !== 'login' &&
      activeTab !== 'signup' &&
      activeTab !== 'forgot-password' &&
      activeTab !== 'reset-password-confirm' &&
      activeTab !== 'activation-confirm' &&
      activeTab !== 'profile'
  );

  if (isAuthorNotFound || isPostNotFound || isApiBlockingError || activeTab === 'error') {
    const title = isAuthorNotFound
      ? `Author Not Found | ${SITE_NAME}`
      : isPostNotFound
        ? `Article Not Found | ${SITE_NAME}`
        : isApiBlockingError
          ? `Service Unavailable | ${SITE_NAME}`
          : `Page Not Found | ${SITE_NAME}`;
    const description = isApiBlockingError
      ? 'Stackwire is temporarily unable to reach the backend API.'
      : 'The requested resource could not be found on Stackwire.';

    return (
      <ManagedHead
        title={title}
        metas={[
          { name: 'description', content: description },
          { name: 'robots', content: 'noindex, nofollow' },
          { property: 'og:type', content: 'website' },
          { property: 'og:site_name', content: SITE_NAME },
          { property: 'og:title', content: title },
          { property: 'og:description', content: description },
        ]}
      />
    );
  }

  // 4. Posts Catalog & Filtered Views (/posts, /posts?category=..., /posts?tag=...)
  if (activeTab === 'posts') {
    const activeCategory =
      filters.category && filters.category !== 'all'
        ? categories.find((c) => c.slug === filters.category)
        : undefined;
    const activeTag = filters.tag?.trim();

    const query = new URLSearchParams();
    if (filters.category && filters.category !== 'all') {
      query.set('category', filters.category);
    }
    if (activeTag) {
      query.set('tag', activeTag);
    }
    const qs = query.toString();
    const canonicalUrl = `${origin}/posts${qs ? `?${qs}` : ''}`;

    let title = `All Engineering Articles | ${SITE_NAME}`;
    let description =
      'Browse all technical articles, architecture guides, and Django REST Framework tutorials published on Stackwire.';

    if (activeCategory && activeTag) {
      title = `${activeCategory.name} (#${activeTag}) Articles | ${SITE_NAME}`;
      description = truncateDescription(
        `Explore ${activeCategory.name} engineering articles tagged #${activeTag} on ${SITE_NAME}.`
      );
    } else if (activeCategory) {
      title = `${activeCategory.name} Articles | ${SITE_NAME}`;
      description = truncateDescription(
        activeCategory.description ||
          `Explore ${activeCategory.name} engineering guides, benchmarks, and tutorials on ${SITE_NAME}.`
      );
    } else if (activeTag) {
      title = `#${activeTag} Articles | ${SITE_NAME}`;
      description = truncateDescription(
        `Browse engineering articles and technical deep-dives tagged #${activeTag} on ${SITE_NAME}.`
      );
    }

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description,
      url: canonicalUrl,
      isPartOf: {
        '@type': 'Blog',
        name: SITE_NAME,
        url: `${origin}/`,
      },
    };

    return (
      <ManagedHead
        title={title}
        canonicalUrl={canonicalUrl}
        jsonLd={jsonLd}
        metas={[
          { name: 'description', content: description },
          { property: 'og:type', content: 'website' },
          { property: 'og:site_name', content: SITE_NAME },
          { property: 'og:title', content: title },
          { property: 'og:description', content: description },
          { property: 'og:url', content: canonicalUrl },
          { name: 'twitter:card', content: 'summary_large_image' },
          { name: 'twitter:title', content: title },
          { name: 'twitter:description', content: description },
        ]}
      />
    );
  }

  // 5. Remaining Static / Account Views
  const routePath =
    typeof window !== 'undefined' && window.location?.pathname ? window.location.pathname : '/';
  const canonicalUrl = `${origin}${routePath === '/index.html' ? '/' : routePath}`;

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let noIndex = false;
  let schemaType: 'Blog' | 'CollectionPage' | 'AboutPage' | 'ContactPage' | 'WebPage' = 'WebPage';

  switch (activeTab) {
    case 'home':
      title = DEFAULT_TITLE;
      description = DEFAULT_DESCRIPTION;
      schemaType = 'Blog';
      break;
    case 'categories':
      title = `Topics & Engineering Categories | ${SITE_NAME}`;
      description =
        'Explore technical topics on Stackwire including backend architecture, Django REST Framework, databases, and frontend systems.';
      schemaType = 'CollectionPage';
      break;
    case 'about':
      title = `About Us | ${SITE_NAME}`;
      description =
        'Learn about Stackwire, our editorial standards, and the engineers sharing practical production insights.';
      schemaType = 'AboutPage';
      break;
    case 'contact':
      title = `Contact Us | ${SITE_NAME}`;
      description =
        'Get in touch with the Stackwire editorial team for technical inquiries, submissions, or sponsorship questions.';
      schemaType = 'ContactPage';
      break;
    case 'privacy':
      title = `Privacy Policy | ${SITE_NAME}`;
      description =
        'Read the Stackwire Privacy Policy covering account data, reader analytics, and data protection practices.';
      break;
    case 'copyright':
      title = `Copyright Policy | ${SITE_NAME}`;
      description =
        'Review Stackwire copyright guidelines, content licensing terms, and attribution standards.';
      break;
    case 'login':
      title = `Sign In | ${SITE_NAME}`;
      description = 'Sign in to your Stackwire account to bookmark posts and join discussions.';
      noIndex = true;
      break;
    case 'signup':
      title = `Create Account | ${SITE_NAME}`;
      description = 'Create a Stackwire account to follow authors, save posts, and comment.';
      noIndex = true;
      break;
    case 'forgot-password':
    case 'reset-password-confirm':
      title = `Reset Password | ${SITE_NAME}`;
      description = 'Reset your Stackwire account password securely.';
      noIndex = true;
      break;
    case 'activation-confirm':
      title = `Activate Account | ${SITE_NAME}`;
      description = 'Confirm and activate your Stackwire account.';
      noIndex = true;
      break;
    case 'profile':
      title = `Account Profile | ${SITE_NAME}`;
      description = 'Manage your Stackwire profile, preferences, and account settings.';
      noIndex = true;
      break;
  }

  const jsonLd =
    schemaType === 'Blog'
      ? {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: SITE_NAME,
          description,
          url: `${origin}/`,
        }
      : {
          '@context': 'https://schema.org',
          '@type': schemaType,
          name: title,
          description,
          url: canonicalUrl,
        };

  return (
    <ManagedHead
      title={title}
      canonicalUrl={noIndex ? undefined : canonicalUrl}
      jsonLd={noIndex ? undefined : jsonLd}
      metas={[
        { name: 'description', content: description },
        ...(noIndex ? [{ name: 'robots', content: 'noindex, nofollow' }] : []),
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: SITE_NAME },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { property: 'og:url', content: canonicalUrl },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ]}
    />
  );
};
