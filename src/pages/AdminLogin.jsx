import { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

export default function AdminLogin({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setError(json.error || `Login failed (${res.status}).`);
        return;
      }
      onLogin();
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex items-center justify-center bg-[#FAF7F2] px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm border border-[#E6DACB] bg-[#F3ECE1] p-8 sm:p-12 rounded-sm shadow-2xl"
      >
        <div className="mx-auto max-w-md text-center mb-8">
          <Lock className="mx-auto h-8 w-8 mb-4 text-[#8A6938]" aria-hidden="true" />
          <h2 className="font-serif text-3xl font-medium text-[#161412]">
            Studio Access
          </h2>
          <p className="mt-3 text-sm text-[#4E4842]">
            Enter the owner password to manage enquiries, photos, reviews and articles.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded border border-[#B08D57] bg-[#F3ECE1]/40 text-xs text-[#6E3E1E]">
            {error}
          </div>
        )}

        <div className="mb-6">
          <label htmlFor="studio-password" className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
            Password
          </label>
          <input
            id="studio-password" type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] placeholder:text-[#787068] focus:outline-none focus:border-[#8A6938]"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex min-h-11 items-center justify-center gap-2 bg-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FAF7F2] disabled:opacity-40 transition-colors hover:bg-[#8A6938]"
        >
          {loading ? 'Signing in…' : 'Unlock Studio'}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
