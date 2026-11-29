import React from 'react';
import { ArticleCard } from './ArticleCard';
import { Post, User } from '../types/api';
import { SafeImage } from './SafeImage';

interface AuthorProfilePageProps {
  author: User;
  posts: Post[];
  onBack: () => void;
  onSelectPost: (post: Post) => void;
}

export const AuthorProfilePage: React.FC<AuthorProfilePageProps> = ({
  author,
  posts,
  onBack: _onBack,
  onSelectPost,
}) => {
  const authoredPosts = posts.filter((p) => p.author.id === author.id || p.author.username === author.username);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Author Header Card */}
      <section className="p-8 sm:p-10 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 sm:gap-8">
          {/* Profile Picture */}
          <div className="relative shrink-0">
            <SafeImage
              src={author.avatar}
              alt={`${author.first_name} ${author.last_name}`}
              fallbackVariant="avatar"
              fallbackText={`${author.first_name} ${author.last_name}`.trim() || author.username}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-indigo-500 shadow-md"
            />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-3">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 font-['Space_Grotesk']">
                {author.first_name} {author.last_name}
              </h1>
              <p className="text-xs font-mono text-zinc-400 dark:text-zinc-500">
                @{author.username}
              </p>
            </div>

            {/* Bio */}
            {author.bio && (
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
                {author.bio}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Authored Posts Section */}
      <section className="space-y-6">

        {authoredPosts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-500 text-sm">
            No published posts by this author yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {authoredPosts.map((post) => (
              <ArticleCard key={post.id} post={post} onSelect={onSelectPost} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
