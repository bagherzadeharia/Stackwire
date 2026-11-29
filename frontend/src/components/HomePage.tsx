import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  Send,
  TrendingUp,
} from 'lucide-react';
import { api } from '../services/apiClient';
import { Category, Post, User } from '../types/api';
import { SafeImage } from './SafeImage';

interface HomePageProps {
  featuredPost: Post;
  trendingPosts: Post[];
  recentPosts: Post[];
  categories: Category[];
  onSelectPost: (post: Post) => void;
  onSelectAuthor?: (author: User) => void;
  onNavigateToPosts: (categorySlug?: string) => void;
  onNavigateToAbout: () => void;
  onNavigateToContact: () => void;
}

interface CarouselRowProps {
  children: React.ReactNode;
  gapClass?: string;
  itemCount: number;
  ariaLabel: string;
}

const CarouselRow: React.FC<CarouselRowProps> = ({
  children,
  gapClass = 'gap-6',
  itemCount,
  ariaLabel,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    const overflow = maxScrollLeft > 2;
    setHasOverflow(overflow);
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < maxScrollLeft - 2);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    updateScrollState();

    const handleScroll = () => updateScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => updateScrollState());
    resizeObserver.observe(el);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
    };
  }, [updateScrollState, itemCount]);

  const scrollByDirection = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const items = Array.from(el.children) as HTMLElement[];
    const step =
      items.length >= 2
        ? items[1].offsetLeft - items[0].offsetLeft
        : Math.max(el.clientWidth * 0.5, 280);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="relative group/carousel">
      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByDirection(-1)}
          disabled={!canScrollLeft}
          aria-label={`Scroll ${ariaLabel} left`}
          className={`hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 shadow-md backdrop-blur-xs items-center justify-center transition-all ${
            canScrollLeft
              ? 'text-zinc-800 dark:text-zinc-100 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer'
              : 'text-zinc-300 dark:text-zinc-600 opacity-50 cursor-not-allowed'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      )}

      <div
        ref={scrollRef}
        className={`flex ${gapClass} overflow-x-auto no-scrollbar scroll-smooth py-1`}
      >
        {children}
      </div>

      {hasOverflow && (
        <button
          type="button"
          onClick={() => scrollByDirection(1)}
          disabled={!canScrollRight}
          aria-label={`Scroll ${ariaLabel} right`}
          className={`hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white/95 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700 shadow-md backdrop-blur-xs items-center justify-center transition-all ${
            canScrollRight
              ? 'text-zinc-800 dark:text-zinc-100 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer'
              : 'text-zinc-300 dark:text-zinc-600 opacity-50 cursor-not-allowed'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

interface HomePostCardProps {
  post: Post;
  onSelectPost: (post: Post) => void;
  onSelectAuthor?: (author: User) => void;
  onSelectCategory?: (categorySlug: string) => void;
}

const HomePostCard: React.FC<HomePostCardProps> = ({
  post,
  onSelectPost,
  onSelectAuthor,
  onSelectCategory,
}) => {
  const postHref = `/posts/${encodeURIComponent(post.slug)}`;
  const categoryHref = `/posts?category=${encodeURIComponent(post.category.slug)}`;
  const authorHref = `/author/${encodeURIComponent(post.author.username)}`;

  return (
    <div
      onClick={() => onSelectPost(post)}
      className="w-[85%] sm:w-[calc((100%-1.5rem)/2)] md:w-[calc((100%-3rem)/3)] lg:w-[calc((100%-4.5rem)/4)] shrink-0 group cursor-pointer flex flex-col justify-between rounded-xl overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all shadow-xs"
    >
      <div>
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
          <SafeImage
            src={post.featured_image}
            alt={post.title}
            fallbackVariant="cover"
            fallbackText={post.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </div>

        <div className="p-4">
          <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-2">
            <a
              href={categoryHref}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  e.stopPropagation();
                  return;
                }
                e.preventDefault();
                e.stopPropagation();
                if (onSelectCategory) {
                  onSelectCategory(post.category.slug);
                } else {
                  window.history.pushState({}, '', categoryHref);
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
              className="text-indigo-600 dark:text-indigo-400 font-semibold uppercase"
            >
              {post.category.name}
            </a>
          </div>

          <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2 leading-snug">
            <a
              href={postHref}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                  e.stopPropagation();
                  return;
                }
                e.preventDefault();
                e.stopPropagation();
                onSelectPost(post);
              }}
              className="block"
            >
              {post.title}
            </a>
          </h3>

          <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        </div>
      </div>

      <div className="p-4 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex items-center justify-between gap-2 text-[11px] text-zinc-500">
        <a
          href={authorHref}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
              e.stopPropagation();
              return;
            }
            e.preventDefault();
            e.stopPropagation();
            if (onSelectAuthor) {
              onSelectAuthor(post.author);
            } else {
              window.history.pushState({}, '', authorHref);
              window.dispatchEvent(new PopStateEvent('popstate'));
            }
          }}
          className="text-zinc-700 dark:text-zinc-300 font-medium hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left truncate min-w-0"
        >
          {post.author.first_name} {post.author.last_name}
        </a>
        {post.views_count > 0 && (
          <span className="flex items-center gap-1 tabular-nums text-zinc-400 shrink-0">
            <Eye className="w-3 h-3" />
            {post.views_count.toLocaleString()}
          </span>
        )}
      </div>
    </div>
  );
};

export const HomePage: React.FC<HomePageProps> = ({
  featuredPost,
  trendingPosts,
  recentPosts,
  categories,
  onSelectPost,
  onSelectAuthor,
  onNavigateToPosts,
  onNavigateToAbout: _onNavigateToAbout,
  onNavigateToContact: _onNavigateToContact,
}) => {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'success' | 'info' | 'error';
    message: string;
  } | null>(null);
  const [isSubscribing, setIsSubscribing] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newsletterEmail.trim();
    if (isSubscribing || !trimmedEmail || !trimmedEmail.includes('@')) return;
    setIsSubscribing(true);
    setNewsletterStatus(null);
    try {
      const res = await api.subscribeNewsletter(trimmedEmail);
      setNewsletterStatus({
        type: res.alreadyMember ? 'info' : 'success',
        message: res.message,
      });
      if (!res.alreadyMember) {
        setNewsletterEmail('');
      }
    } catch (err: any) {
      const msg =
        (typeof err?.message === 'string' && err.message.trim()) ||
        'Subscription failed. Please check your address.';
      const isAlreadyMember = /already/i.test(msg);
      setNewsletterStatus({
        type: isAlreadyMember ? 'info' : 'error',
        message: isAlreadyMember ? "You're already a member of the newsletter." : msg,
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  const featuredPostHref = `/posts/${encodeURIComponent(featuredPost.slug)}`;

  return (
    <div className="space-y-16 lg:space-y-24 py-8">
      {/* 1. HERO LEAD SECTION (Front Page Marquee) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-2xl overflow-hidden border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 group shadow-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Narrative Column */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between">
              <div>
                {/* Hero Headline */}
                <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer balance-text leading-[1.15]">
                  <a
                    href={featuredPostHref}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                        return;
                      }
                      e.preventDefault();
                      onSelectPost(featuredPost);
                    }}
                    className="block"
                  >
                    {featuredPost.title}
                  </a>
                </h1>

                {/* Excerpt */}
                <p className="mt-5 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-3">
                  {featuredPost.excerpt}
                </p>
              </div>

              {/* Author & Action button */}
              <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={`/author/${encodeURIComponent(featuredPost.author.username)}`}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    if (onSelectAuthor) {
                      onSelectAuthor(featuredPost.author);
                    } else {
                      window.history.pushState(
                        {},
                        '',
                        `/author/${encodeURIComponent(featuredPost.author.username)}`
                      );
                      window.dispatchEvent(new PopStateEvent('popstate'));
                    }
                  }}
                  className="flex items-center gap-3 text-left group/author hover:opacity-85 transition-opacity"
                >
                  <SafeImage
                    src={featuredPost.author.avatar}
                    alt={featuredPost.author.first_name}
                    fallbackVariant="avatar"
                    fallbackText={`${featuredPost.author.first_name} ${featuredPost.author.last_name}`.trim() || featuredPost.author.username}
                    className="w-10 h-10 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
                  />
                  <div>
                    <p className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover/author:text-indigo-600 dark:group-hover/author:text-indigo-400 transition-colors">
                      {featuredPost.author.first_name} {featuredPost.author.last_name}
                    </p>
                    <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                      @{featuredPost.author.username}
                    </p>
                  </div>
                </a>

                <a
                  href={featuredPostHref}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                      return;
                    }
                    e.preventDefault();
                    onSelectPost(featuredPost);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900"
                >
                  <span>Read Article</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right Media Column */}
            <div
              onClick={() => onSelectPost(featuredPost)}
              className="lg:col-span-5 relative min-h-[280px] lg:min-h-full overflow-hidden cursor-pointer bg-zinc-100 dark:bg-zinc-800"
            >
              <SafeImage
                src={featuredPost.featured_image}
                alt={featuredPost.title}
                fallbackVariant="cover"
                fallbackText={featuredPost.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. TREND POSTS (4 cards cover desktop row, arrow buttons on overflow) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Trend Posts
            </h2>
          </div>
          <a
            href="/posts"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
              }
              e.preventDefault();
              onNavigateToPosts();
            }}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 group cursor-pointer"
          >
            <span>View All Posts</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        <CarouselRow gapClass="gap-6" itemCount={trendingPosts.length} ariaLabel="Trend Posts">
          {trendingPosts.map((post) => (
            <HomePostCard
              key={`trend-${post.slug}-${post.id}`}
              post={post}
              onSelectPost={onSelectPost}
              onSelectAuthor={onSelectAuthor}
              onSelectCategory={onNavigateToPosts}
            />
          ))}
        </CarouselRow>
      </section>

      {/* 3. EXPLORE BY CATEGORY (4 cards cover desktop row, arrow buttons on overflow) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-6 sm:p-8 lg:p-10 rounded-2xl bg-zinc-100/70 dark:bg-zinc-900/60 border border-zinc-200/80 dark:border-zinc-800/80">
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Explore by Category
            </h2>
          </div>

          <CarouselRow gapClass="gap-4" itemCount={categories.length} ariaLabel="Explore by Category">
            {categories.map((cat) => (
              <a
                key={cat.id}
                href={`/posts?category=${encodeURIComponent(cat.slug)}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                    return;
                  }
                  e.preventDefault();
                  onNavigateToPosts(cat.slug);
                }}
                className="relative overflow-hidden w-[78%] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)] shrink-0 group p-5 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 hover:border-indigo-600 dark:hover:border-indigo-500 transition-all duration-300 text-left flex flex-col justify-between shadow-2xs hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-950"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-indigo-600 [clip-path:circle(0%_at_0_0)] group-hover:[clip-path:circle(150%_at_0_0)] group-focus-visible:[clip-path:circle(150%_at_0_0)] transition-[clip-path] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                />
                <h3 className="relative z-10 text-sm font-bold capitalize text-zinc-900 dark:text-zinc-100 group-hover:text-white group-focus-visible:text-white transition-colors duration-300">
                  {cat.name}
                </h3>
                <div className="relative z-10 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/60 group-hover:border-indigo-500/60 group-focus-visible:border-indigo-500/60 flex items-center justify-between text-xs transition-colors duration-300">
                  <span className="font-medium text-zinc-500 dark:text-zinc-400 group-hover:text-indigo-100 group-focus-visible:text-indigo-100 transition-colors duration-300">
                    Browse
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-focus-visible:text-white group-hover:translate-x-0.5 transition-all duration-300" />
                </div>
              </a>
            ))}
          </CarouselRow>
        </div>
      </section>

      {/* 4. THE FEED SECTION (4 cards cover desktop row, arrow buttons on overflow) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            The Feed
          </h2>
          <a
            href="/posts"
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
                return;
              }
              e.preventDefault();
              onNavigateToPosts();
            }}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 group cursor-pointer"
          >
            <span>All Posts</span>
            <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
          </a>
        </div>

        <CarouselRow gapClass="gap-6" itemCount={recentPosts.length} ariaLabel="The Feed">
          {recentPosts.map((post) => (
            <HomePostCard
              key={`feed-${post.slug}-${post.id}`}
              post={post}
              onSelectPost={onSelectPost}
              onSelectAuthor={onSelectAuthor}
              onSelectCategory={onNavigateToPosts}
            />
          ))}
        </CarouselRow>
      </section>

      {/* 5. NEWSLETTER SIGNUP SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 sm:p-12 rounded-2xl bg-indigo-600 text-white border border-indigo-500/40 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl space-y-2.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white balance-text">
              Newsletter
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 leading-relaxed">
              Curated architectural post-mortems and benchmark studies. Strictly zero marketing noise.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto lg:min-w-[380px] max-w-md space-y-2">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                value={newsletterEmail}
                onChange={(e) => {
                  setNewsletterEmail(e.target.value);
                  if (newsletterStatus) setNewsletterStatus(null);
                }}
                placeholder="engineer@domain.com"
                className="w-full px-4 py-2.5 text-xs sm:text-sm bg-white text-zinc-900 placeholder-zinc-400 rounded-lg border border-white/20 focus:outline-none focus:ring-2 focus:ring-white/80"
              />
              <button
                type="submit"
                disabled={isSubscribing}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold bg-zinc-950 text-white hover:bg-zinc-900 active:bg-black disabled:opacity-60 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                <span>{isSubscribing ? 'Subscribing...' : 'Subscribe'}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
            {newsletterStatus && (
              <p
                className={`text-xs font-medium ${
                  newsletterStatus.type === 'error'
                    ? 'text-red-100'
                    : newsletterStatus.type === 'info'
                    ? 'text-amber-100'
                    : 'text-indigo-50'
                }`}
              >
                {newsletterStatus.message}
              </p>
            )}
          </form>
        </div>
      </section>
    </div>
  );
};

