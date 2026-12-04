import React, { useEffect, useState } from 'react';
import { AboutView } from './components/AboutView';
import { ActivationConfirmPage } from './components/ActivationConfirmPage';
import { ArticleDetailView } from './components/ArticleDetailView';
import { AuthorProfilePage } from './components/AuthorProfilePage';
import { CategoriesView } from './components/CategoriesView';
import { ContactView } from './components/ContactView';
import { CopyrightPolicyView } from './components/CopyrightPolicyView';
import { AppErrorBoundary, ErrorPage } from './components/ErrorPage';
import { Footer } from './components/Footer';
import { ForgotPasswordPage } from './components/ForgotPasswordPage';
import { HomePage } from './components/HomePage';
import { LoginPage } from './components/LoginPage';
import { AppRouteTab, Navbar } from './components/Navbar';
import { PostsListPage } from './components/PostsListPage';
import { PrivacyPolicyView } from './components/PrivacyPolicyView';
import { ProfilePage } from './components/ProfilePage';
import { SearchModal } from './components/SearchModal';
import { SeoHelmet } from './components/SeoHelmet';
import { SignupPage } from './components/SignupPage';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { api } from './services/apiClient';
import { Category, DRFPaginatedResponse, LandingPageData, Post, PostFilterParams, User } from './types/api';

function extractAuthorUsernameFromPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = normalized.match(/^\/author\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function extractPostSlugFromPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = normalized.match(/^\/posts\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function extractActivationTokenFromPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = normalized.match(
    /^\/(?:accounts\/(?:api\/v1\/)?)?activation\/confirm\/([^/]+)$/
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function extractResetPasswordTokenFromPath(pathname: string): string | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = normalized.match(
    /^\/(?:accounts\/(?:api\/v1\/)?)?(?:reset-password|reset\/password|forgot-password)\/confirm\/([^/]+)$/
  );
  return match ? decodeURIComponent(match[1]) : null;
}

function resolveInitialRoute(): AppRouteTab {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (extractAuthorUsernameFromPath(path)) {
    return 'home';
  }
  if (extractPostSlugFromPath(path)) {
    return 'posts';
  }
  if (extractActivationTokenFromPath(path)) {
    return 'activation-confirm';
  }
  if (extractResetPasswordTokenFromPath(path)) {
    return 'reset-password-confirm';
  }
  switch (path) {
    case '/':
    case '/index.html':
      return 'home';
    case '/posts':
      return 'posts';
    case '/categories':
      return 'categories';
    case '/about':
    case '/about-us':
      return 'about';
    case '/contact':
    case '/contact-us':
      return 'contact';
    case '/privacy':
    case '/privacy-policy':
      return 'privacy';
    case '/copyright':
    case '/copyright-policy':
      return 'copyright';
    case '/login':
      return 'login';
    case '/signup':
      return 'signup';
    case '/forgot-password':
    case '/reset-password':
      return 'forgot-password';
    case '/user-profile':
      return 'profile';
    default:
      return 'error';
  }
}

const MainAppContent: React.FC = () => {
  // Navigation states: 'home' is the first page to load when user visits the site!
  const [activeTab, setActiveTab] = useState<AppRouteTab>(() => resolveInitialRoute());
  const [requestedPostSlug, setRequestedPostSlug] = useState<string | null>(() =>
    extractPostSlugFromPath(window.location.pathname)
  );
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [postLookupNotFound, setPostLookupNotFound] = useState<boolean>(false);
  const [requestedAuthorUsername, setRequestedAuthorUsername] = useState<string | null>(() =>
    extractAuthorUsernameFromPath(window.location.pathname)
  );
  const [selectedAuthor, setSelectedAuthor] = useState<User | null>(() => {
    const initialUsername = extractAuthorUsernameFromPath(window.location.pathname);
    return initialUsername ? api.findAuthorByUsername(initialUsername) : null;
  });
  const [initialPostsLoaded, setInitialPostsLoaded] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [activationToken, setActivationToken] = useState<string | null>(() =>
    extractActivationTokenFromPath(window.location.pathname)
  );
  const [resetPasswordToken, setResetPasswordToken] = useState<string | null>(() =>
    extractResetPasswordTokenFromPath(window.location.pathname)
  );

  // DRF State
  const [categories, setCategories] = useState<Category[]>([]);
  const [landingData, setLandingData] = useState<LandingPageData | null>(null);
  const [allPostsList, setAllPostsList] = useState<Post[]>([]);
  const [paginatedData, setPaginatedData] = useState<DRFPaginatedResponse<Post>>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [filters, setFilters] = useState<PostFilterParams>(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const initialCategory = searchParams.get('category') || 'all';
    const initialTag = searchParams.get('tag') || undefined;
    const rawSort = searchParams.get('sort');
    const initialOrdering: PostFilterParams['ordering'] =
      rawSort === 'oldest' || rawSort === 'popular' || rawSort === 'newest'
        ? rawSort
        : 'newest';
    return {
      category: initialCategory,
      tag: initialTag,
      search: '',
      ordering: initialOrdering,
      page: 1,
      page_size: 12,
    };
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modals state
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  // Sync browser back/forward navigation
  useEffect(() => {
    const handlePopState = () => {
      const authorUsername = extractAuthorUsernameFromPath(window.location.pathname);
      const postSlug = extractPostSlugFromPath(window.location.pathname);
      const searchParams = new URLSearchParams(window.location.search);
      const urlCategory = searchParams.get('category') || 'all';
      const urlTag = searchParams.get('tag') || undefined;
      const rawSort = searchParams.get('sort');
      const urlSort: PostFilterParams['ordering'] =
        rawSort === 'oldest' || rawSort === 'popular' || rawSort === 'newest'
          ? rawSort
          : 'newest';
      setRequestedAuthorUsername(authorUsername);
      setSelectedAuthor(authorUsername ? api.findAuthorByUsername(authorUsername) : null);
      setRequestedPostSlug(postSlug);
      setPostLookupNotFound(false);
      if (!postSlug) {
        setSelectedPost(null);
      }
      setActivationToken(extractActivationTokenFromPath(window.location.pathname));
      setResetPasswordToken(extractResetPasswordTokenFromPath(window.location.pathname));
      setApiError(null);
      const nextTab = resolveInitialRoute();
      setActiveTab(nextTab);
      if (nextTab === 'posts' && !postSlug) {
        setFilters((prev) =>
          prev.category === urlCategory &&
          prev.tag === urlTag &&
          prev.ordering === urlSort
            ? prev
            : { ...prev, category: urlCategory, tag: urlTag, ordering: urlSort, page: 1 }
        );
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const loadInitialData = () => {
    setApiError(null);
    api
      .getLandingPage()
      .then((data) => {
        setLandingData(data);
        if (data.categories.length > 0) {
          setCategories((prev) => (prev.length > 0 ? prev : data.categories));
        }
      })
      .catch((err) => {
        console.error('Error fetching landing data from DRF:', err);
      });
    api
      .getCategories()
      .then((cats) => {
        if (cats.length > 0) {
          setCategories(cats);
        }
      })
      .catch((err) => {
        console.error('Error fetching categories from DRF:', err);
      });
    api
      .getPosts({ page_size: 50 })
      .then((res) => setAllPostsList(res.results))
      .catch((err) => {
        console.error('Error fetching posts from DRF:', err);
        setApiError(err?.message || 'Unable to load posts from the API.');
      })
      .finally(() => {
        setInitialPostsLoaded(true);
      });
  };

  // Initial load
  useEffect(() => {
    loadInitialData();
  }, []);

  // Resolve author from /author/:username once posts are loaded
  useEffect(() => {
    if (!requestedAuthorUsername) return;
    const target = requestedAuthorUsername.trim().toLowerCase();
    if (selectedAuthor && selectedAuthor.username.toLowerCase() === target) {
      return;
    }
    const matchedPost =
      allPostsList.find((p) => p.author.username.toLowerCase() === target) ||
      paginatedData.results.find((p) => p.author.username.toLowerCase() === target);
    const resolved = matchedPost?.author || api.findAuthorByUsername(requestedAuthorUsername);
    if (resolved) {
      setSelectedAuthor(resolved);
    }
  }, [requestedAuthorUsername, selectedAuthor, allPostsList, paginatedData.results]);

  // Resolve post from /posts/:slug
  useEffect(() => {
    if (!requestedPostSlug) return;
    if (selectedPost && selectedPost.slug === requestedPostSlug) {
      return;
    }

    const matched =
      allPostsList.find((p) => p.slug === requestedPostSlug) ||
      paginatedData.results.find((p) => p.slug === requestedPostSlug);
    if (matched) {
      setSelectedPost(matched);
      setPostLookupNotFound(false);
      return;
    }

    let cancelled = false;
    setPostLookupNotFound(false);
    api
      .getPostBySlug(requestedPostSlug)
      .then((post) => {
        if (!cancelled) {
          setSelectedPost(post);
          setPostLookupNotFound(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPostLookupNotFound(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [requestedPostSlug, selectedPost, allPostsList, paginatedData.results]);

  // Fetch paginated posts when filters change
  const fetchPosts = async () => {
    setIsLoading(true);
    try {
      const res = await api.getPosts(filters);
      setPaginatedData(res);
      setApiError(null);
    } catch (err: any) {
      console.error('Error fetching posts from DRF:', err);
      setApiError(err?.message || 'Unable to fetch posts from the API.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [filters]);

  const handleFilterChange = (newFilters: Partial<PostFilterParams>) => {
    setFilters((prev) => {
      const next = { ...prev, ...newFilters };
      if (
        activeTab === 'posts' &&
        !selectedPost &&
        !selectedAuthor &&
        (newFilters.category !== undefined ||
          'tag' in newFilters ||
          newFilters.ordering !== undefined)
      ) {
        const query = new URLSearchParams();
        if (next.category && next.category !== 'all') {
          query.set('category', next.category);
        }
        if (next.tag) {
          query.set('tag', next.tag);
        }
        if (next.ordering) {
          const mappedSort =
            next.ordering === 'oldest' || next.ordering === 'created_at'
              ? 'oldest'
              : next.ordering === 'popular' || next.ordering === '-views_count'
              ? 'popular'
              : 'newest';
          query.set('sort', mappedSort);
        }
        const qs = query.toString();
        const targetUrl = qs ? `/posts?${qs}` : '/posts';
        if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
          window.history.pushState({}, '', targetUrl);
        }
      }
      return next;
    });
  };

  const handleSelectPost = (post: Post) => {
    setRequestedAuthorUsername(null);
    setSelectedAuthor(null);
    setRequestedPostSlug(post.slug);
    setPostLookupNotFound(false);
    setSelectedPost(post);
    const targetPath = `/posts/${encodeURIComponent(post.slug)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAuthor = (author: User) => {
    setRequestedAuthorUsername(author.username);
    setSelectedAuthor(author);
    setRequestedPostSlug(null);
    setPostLookupNotFound(false);
    setSelectedPost(null);
    const targetPath = `/author/${encodeURIComponent(author.username)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToTab = (tab: AppRouteTab) => {
    setRequestedAuthorUsername(null);
    setSelectedAuthor(null);
    setRequestedPostSlug(null);
    setPostLookupNotFound(false);
    setSelectedPost(null);
    setActivationToken(null);
    setResetPasswordToken(null);
    setApiError(null);
    setActiveTab(tab);
    if (tab !== 'error' && tab !== 'activation-confirm' && tab !== 'reset-password-confirm') {
      const routeMap: Record<
        Exclude<AppRouteTab, 'error' | 'activation-confirm' | 'reset-password-confirm'>,
        string
      > = {
        home: '/',
        posts: '/posts',
        categories: '/categories',
        about: '/about-us',
        contact: '/contact-us',
        privacy: '/privacy-policy',
        copyright: '/copyright-policy',
        login: '/login',
        signup: '/signup',
        'forgot-password': '/forgot-password',
        profile: '/user-profile',
      };
      const targetPath = routeMap[tab];
      if (`${window.location.pathname}${window.location.search}` !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToPosts = (categorySlug?: string, tagSlug?: string) => {
    setRequestedAuthorUsername(null);
    setSelectedAuthor(null);
    setRequestedPostSlug(null);
    setPostLookupNotFound(false);
    setSelectedPost(null);
    setApiError(null);
    setActiveTab('posts');
    if ((categorySlug && categorySlug !== 'all') || tagSlug) {
      const nextCategory = categorySlug || 'all';
      const nextTag = tagSlug || undefined;
      setFilters((prev) => ({ ...prev, category: nextCategory, tag: nextTag, page: 1 }));
      const query = new URLSearchParams();
      if (nextCategory && nextCategory !== 'all') {
        query.set('category', nextCategory);
      }
      if (nextTag) {
        query.set('tag', nextTag);
      }
      const targetPath = `/posts?${query.toString()}`;
      if (`${window.location.pathname}${window.location.search}` !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    } else {
      navigateToTab('posts');
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Lead featured post for homepage
  const featuredPost =
    landingData?.hot_post || allPostsList.find((p) => p.is_featured) || allPostsList[0];
  // Trending posts (from landing API trend_posts or top 6 by views)
  const trendingPosts =
    landingData?.trend_posts && landingData.trend_posts.length > 0
      ? landingData.trend_posts
      : [...allPostsList].sort((a, b) => b.views_count - a.views_count).slice(0, 6);
  // Recent posts for homepage preview (from landing API the_feed or excluding featured)
  const recentPosts =
    landingData?.the_feed && landingData.the_feed.length > 0
      ? landingData.the_feed
      : allPostsList.filter((p) => !p.is_featured).slice(0, 8);
  const homeCategories =
    landingData?.categories && landingData.categories.length > 0
      ? landingData.categories
      : categories;

  const isAuthPage =
    !selectedPost &&
    !selectedAuthor &&
    !requestedAuthorUsername &&
    !requestedPostSlug &&
    (activeTab === 'login' ||
      activeTab === 'signup' ||
      activeTab === 'forgot-password' ||
      activeTab === 'reset-password-confirm' ||
      activeTab === 'activation-confirm');

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors">
      <SeoHelmet
        activeTab={activeTab}
        selectedPost={selectedPost}
        requestedPostSlug={requestedPostSlug}
        postLookupNotFound={postLookupNotFound}
        selectedAuthor={selectedAuthor}
        requestedAuthorUsername={requestedAuthorUsername}
        initialPostsLoaded={initialPostsLoaded}
        categories={categories}
        filters={filters}
        apiError={apiError}
      />

      {/* 3-Zone Top Bar Contract Navbar */}
      {!isAuthPage && (
        <Navbar
          activeTab={activeTab}
          setActiveTab={(tab) => navigateToTab(tab)}
          onOpenSearch={() => setSearchModalOpen(true)}
        />
      )}

      {/* Main Routed Content Area */}
      <main className="flex-1">
        {apiError &&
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
        activeTab !== 'profile' ? (
          <ErrorPage
            statusCode={503}
            title="Unable to Connect to Backend API"
            message={apiError}
            onRetry={() => {
              loadInitialData();
              fetchPosts();
            }}
            onGoHome={() => {
              window.history.replaceState({}, '', '/');
              navigateToTab('home');
            }}
          />
        ) : selectedAuthor ? (
          /* ===================================================
             AUTHOR PROFILE PAGE (/author/:username)
             Shows profile picture, name, username, bio & authored posts
             =================================================== */
          <AuthorProfilePage
            author={selectedAuthor}
            posts={allPostsList}
            onBack={() => {
              setRequestedAuthorUsername(null);
              setSelectedAuthor(null);
              navigateToTab('home');
            }}
            onSelectPost={handleSelectPost}
          />
        ) : requestedAuthorUsername ? (
          initialPostsLoaded ? (
            <ErrorPage
              statusCode={404}
              title="Author Not Found"
              message={`We could not find an author with username "@${requestedAuthorUsername}".`}
              onGoHome={() => {
                window.history.replaceState({}, '', '/');
                navigateToTab('home');
              }}
              onGoToPosts={() => handleNavigateToPosts()}
            />
          ) : (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            </div>
          )
        ) : selectedPost ? (
          /* ===================================================
             PAGE 3: POST DETAIL PAGE (PDP) (/posts/:slug)
             Single post reading page with full content & comments
             =================================================== */
          <ArticleDetailView
            post={selectedPost}
            onBack={() => {
              setRequestedPostSlug(null);
              setPostLookupNotFound(false);
              setSelectedPost(null);
              if (extractPostSlugFromPath(window.location.pathname)) {
                navigateToTab('posts');
              } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            onSelectRelated={handleSelectPost}
            onRequireAuth={() => navigateToTab('login')}
            onSelectAuthor={handleSelectAuthor}
            onSelectCategory={(slug) => handleNavigateToPosts(slug)}
            onSelectTag={(slug) => handleNavigateToPosts(undefined, slug)}
            allPosts={allPostsList}
          />
        ) : requestedPostSlug ? (
          postLookupNotFound ? (
            <ErrorPage
              statusCode={404}
              title="Post Not Found"
              message={`We could not find an article matching "${requestedPostSlug}".`}
              onGoHome={() => {
                window.history.replaceState({}, '', '/');
                navigateToTab('home');
              }}
              onGoToPosts={() => handleNavigateToPosts()}
            />
          ) : (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex items-center justify-center">
              <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
            </div>
          )
        ) : activeTab === 'home' ? (
          /* ===================================================
             PAGE 1: HOMEPAGE (LANDING PAGE)
             First thing to load when user enters URL!
             =================================================== */
          featuredPost && (
            <HomePage
              featuredPost={featuredPost}
              trendingPosts={trendingPosts}
              recentPosts={recentPosts}
              categories={homeCategories}
              onSelectPost={handleSelectPost}
              onSelectAuthor={handleSelectAuthor}
              onNavigateToPosts={handleNavigateToPosts}
              onNavigateToAbout={() => navigateToTab('about')}
              onNavigateToContact={() => navigateToTab('contact')}
            />
          )
        ) : activeTab === 'posts' ? (
          /* ===================================================
             PAGE 2: POSTS CATALOG PAGE (PLP)
             All posts section with filters, search & DRF pagination
             =================================================== */
          <PostsListPage
            paginatedData={paginatedData}
            categories={categories}
            filters={filters}
            onFilterChange={handleFilterChange}
            onSelectPost={handleSelectPost}
            onSelectAuthor={handleSelectAuthor}
            isLoading={isLoading}
          />
        ) : activeTab === 'categories' ? (
          /* Categories / Taxonomy View */
          <CategoriesView
            categories={categories}
            onSelectCategory={(slug) => {
              handleNavigateToPosts(slug);
            }}
          />
        ) : activeTab === 'about' ? (
          /* About Us Page */
          <AboutView />
        ) : activeTab === 'contact' ? (
          /* Contact Us Page */
          <ContactView />
        ) : activeTab === 'privacy' ? (
          /* Privacy Policy Page */
          <PrivacyPolicyView
            onNavigateToContact={() => navigateToTab('contact')}
            onExplorePosts={() => handleNavigateToPosts()}
          />
        ) : activeTab === 'copyright' ? (
          /* Copyright Policy Page */
          <CopyrightPolicyView
            onNavigateToContact={() => navigateToTab('contact')}
            onExplorePosts={() => handleNavigateToPosts()}
          />
        ) : activeTab === 'login' ? (
          /* Login Page */
          <LoginPage
            onSuccess={() => navigateToTab('home')}
            onNavigateToSignup={() => navigateToTab('signup')}
            onNavigateToForgotPassword={() => navigateToTab('forgot-password')}
          />
        ) : activeTab === 'signup' ? (
          /* Signup Page */
          <SignupPage
            onSuccess={() => navigateToTab('profile')}
            onNavigateToLogin={() => navigateToTab('login')}
          />
        ) : activeTab === 'forgot-password' || activeTab === 'reset-password-confirm' ? (
          /* Forgot Password / Reset Password Confirm Page */
          <ForgotPasswordPage
            resetToken={activeTab === 'reset-password-confirm' ? resetPasswordToken : null}
            onNavigateToLogin={() => navigateToTab('login')}
          />
        ) : activeTab === 'activation-confirm' ? (
          /* Account Activation Confirm Page */
          <ActivationConfirmPage
            token={activationToken}
            onNavigateToLogin={() => navigateToTab('login')}
            onNavigateToHome={() => navigateToTab('home')}
          />
        ) : activeTab === 'profile' ? (
          /* User Profile Page */
          <ProfilePage
            onNavigateToLogin={() => navigateToTab('login')}
            onNavigateToSignup={() => navigateToTab('signup')}
            onLoggedOut={() => navigateToTab('home')}
          />
        ) : (
          /* Error Page (404 / Unknown Route) */
          <ErrorPage
            statusCode={404}
            onGoHome={() => {
              window.history.replaceState({}, '', '/');
              navigateToTab('home');
            }}
            onGoToPosts={() => handleNavigateToPosts()}
          />
        )}
      </main>

      {/* Editorial Footer */}
      {!isAuthPage && <Footer onNavigate={(tab) => navigateToTab(tab)} />}

      {/* Search Modal */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        posts={allPostsList}
        onSelectPost={handleSelectPost}
      />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AppErrorBoundary>
        <AuthProvider>
          <MainAppContent />
        </AuthProvider>
      </AppErrorBoundary>
    </ThemeProvider>
  );
}
