'use client';

import React, { useState } from 'react';
import MediaGrid from '@/components/media/MediaGrid';
import BookCard from '@/components/media/BookCard';
import { Book, Loader2, Search } from 'lucide-react';

export default function BooksPage() {
  // Mock data for initial structure, will be replaced by actual hooks
  const [isLoading, setIsLoading] = useState(false);
  const books: any[] = []; 
  const recentlyAdded: any[] = [];
  const continueReading: any[] = [];
  const audiobooks: any[] = [];

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-10 h-10 text-soniplex-accent animate-spin" />
        <p className="text-soniplex-text-secondary font-medium animate-pulse">Loading Books Library...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-500 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex items-end gap-4">
          <div className="p-3 bg-soniplex-accent/10 rounded-2xl">
            <Book className="w-8 h-8 text-soniplex-accent" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-white tracking-tight">Books</h1>
            <p className="text-soniplex-text-secondary font-medium">{books.length} items in your library</p>
          </div>
        </div>

        <div className="relative max-w-md w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
          <input 
            type="text" 
            placeholder="Search your library..." 
            className="w-full bg-zinc-900 border border-white/5 rounded-2xl py-3 pl-12 pr-4 text-white focus:outline-none focus:ring-2 focus:ring-soniplex-accent/50 transition-all"
          />
        </div>
      </div>

      {/* Continue Reading */}
      {continueReading.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            Continue Reading
          </h2>
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {continueReading.map((book) => (
              <div key={book.id} className="min-w-[180px] w-[180px]">
                <BookCard {...book} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recently Added Books */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Recently Added Books</h2>
        {recentlyAdded.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {recentlyAdded.map((book) => (
              <div key={book.id} className="min-w-[180px] w-[180px]">
                <BookCard {...book} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500">
            <Book className="w-10 h-10 mb-2 opacity-20" />
            <p>No recently added books</p>
          </div>
        )}
      </section>

      {/* Audiobooks Section */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Audiobooks</h2>
        {audiobooks.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-4 no-scrollbar">
            {audiobooks.map((book) => (
              <div key={book.id} className="min-w-[180px] w-[180px]">
                <BookCard {...book} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500">
            <Book className="w-10 h-10 mb-2 opacity-20" />
            <p>No audiobooks found</p>
          </div>
        )}
      </section>

      {/* Full Library */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-white">Full Library</h2>
        {books.length > 0 ? (
          <MediaGrid>
            {books.map((book) => (
              <BookCard key={book.id} {...book} />
            ))}
          </MediaGrid>
        ) : (
          <div className="py-20 bg-zinc-900/50 rounded-3xl border border-white/5 border-dashed flex flex-col items-center justify-center text-zinc-500 text-center px-4">
            <Book className="w-12 h-12 mb-4 opacity-20" />
            <h3 className="text-lg font-semibold text-zinc-400">Library is empty</h3>
            <p className="max-w-xs">Start adding books via Readarr or importing them into your media/books folder.</p>
          </div>
        )}
      </section>
    </div>
  );
}
