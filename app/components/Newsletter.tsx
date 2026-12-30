'use client';

import { useState } from 'react';
import { Send } from 'lucide-react';

export const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-surface border-t border-border">
      <div className="container-page max-w-2xl text-center">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-ink-900">
          Get updates
        </h2>
        <p className="mt-2 text-ink-500">
          New products and restocks, sent occasionally. No spam.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Email address"
            required
            className="flex-1 px-3 py-2.5 text-sm rounded-lg border border-border bg-surface focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
          >
            <Send size={14} />
            Subscribe
          </button>
        </form>

        {subscribed && (
          <p className="mt-3 text-sm text-emerald-700" role="status">
            You&apos;re subscribed. Check your inbox.
          </p>
        )}
      </div>
    </section>
  );
};