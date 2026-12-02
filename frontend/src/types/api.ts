export interface DRFPaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  links?: {
    next: string | null;
    previous: string | null;
  };
  results: T[];
}

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name?: string;
  avatar: string;
  profile_photo?: string;
  bio: string;
  role?: 'author' | 'reader' | 'staff' | 'admin';
  joined_date: string;
  created_date?: string;
  author_page?: string;
  social_links?: {
    github?: string;
    twitter?: string;
    linkedin?: string;
    website?: string;
  };
}

export interface JWTTokens {
  access: string;
  refresh: string;
}

export interface RegisterResult {
  user?: User;
  tokens?: JWTTokens;
  requiresActivation: boolean;
  message?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  post_count?: number;
  icon?: string;
  full_url?: string;
  absolute_url?: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
  full_url?: string;
  absolute_url?: string;
}

export interface Comment {
  id: number;
  post_id: number;
  author: User;
  content: string;
  created_at: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  post_snippet?: string;
  content: string;
  featured_image: string;
  image?: string | null;
  is_published?: boolean;
  category: Category;
  categories?: Category[];
  tags: Tag[];
  author: User;
  author_info?: {
    full_name?: string;
    username?: string;
    profile_photo?: string;
  };
  created_at: string;
  updated_at: string;
  reading_time_minutes: number;
  reading_time?: number;
  views_count: number;
  views?: number;
  likes_count: number;
  comments_count: number;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  is_featured?: boolean;
  full_url?: string;
  absolute_url?: string;
  comments?: Comment[];
  comment_submit_absolute_url?: string;
  comment_submit_absolute_uri?: string;
}

export interface PostFilterParams {
  category?: string;
  tag?: string;
  search?: string;
  ordering?:
    | 'newest'
    | 'oldest'
    | 'popular'
    | '-created_at'
    | 'created_at'
    | '-views_count'
    | '-likes_count';
  page?: number;
  page_size?: number;
}

export interface ContactMessagePayload {
  full_name: string;
  email: string;
  subject: string;
  content: string;
}

export interface CreatePostPayload {
  title: string;
  category_id: number;
  excerpt: string;
  content: string;
  featured_image?: string;
  tag_ids?: number[];
}

export interface LandingPageData {
  hot_post: Post | null;
  trend_posts: Post[];
  the_feed: Post[];
  categories: Category[];
}
