import { useState } from 'react';
import { uploadImage, checkImage, imageDescriptionError } from '../lib/studioImages';

const field = 'mt-1 block w-full min-w-0 rounded border border-[#C8B49E] bg-white px-3 py-2.5 text-base';
const button = 'min-h-11 rounded border border-[#C8B49E] px-4 text-sm hover:bg-[#F3ECE1] disabled:opacity-50';
const primary = 'min-h-11 rounded bg-[#2A1E17] px-5 text-sm text-white hover:bg-[#694E34] disabled:opacity-50';

export default function ReviewManager({ reviews, apiFetch, onSave, saving, setSaving }) {
  const [draft, setDraft] = useState(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const list = reviews.filter(r => [r.name, r.quote, r.source].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const update = patch => setDraft(prev => ({ ...prev, ...patch }));
  const edit = review => {
    setError('');
    setDraft(review ? { ...review, alt: review.alt || (review.screenshot ? 'Review by ' + review.name + ' for Richa Makeovers' : '') }
      : { name: '', date: '', quote: '', headline: '', rating: 5, source: 'Client Review', screenshot: '', alt: '' });
  };

  async function run(action) {
    setError('');
    setSaving(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function save(event) {
    event.preventDefault();
    const published = event.nativeEvent.submitter?.value === 'publish';
    run(async () => {
      const next = { ...draft, name: draft.name.trim(), quote: draft.quote.trim(), alt: draft.alt.trim(), isPublished: published };
      if (!next.name || !next.quote) throw new Error('Enter a client name and review.');
      if (next.screenshot) {
        const problem = imageDescriptionError(next.alt);
        if (problem) throw new Error(problem);
        await checkImage(next.screenshot);
      }
      await onSave(next.id ? reviews.map(r => r.id === next.id ? next : r)
        : [{ ...next, id: crypto.randomUUID() }, ...reviews]);
      setDraft(null);
    });
  }

  return (
    <section className="space-y-5 text-sm text-[#2A1E17]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-3xl">Client reviews</h2>
          <p>{reviews.filter(r => r.isPublished !== false).length} on the homepage · {reviews.filter(r => r.isPublished === false).length} hidden</p>
        </div>
        {!draft && <button className={primary} disabled={saving} onClick={() => edit(null)}>+ Add review</button>}
      </div>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {draft ? (
        <form onSubmit={save} className="rounded border border-[#E6DACB] bg-[#F3ECE1] p-5">
          <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
            <legend className="mb-4 font-serif text-2xl">{draft.id ? 'Edit review' : 'New review'}</legend>
            <label>Client display name *
              <input autoFocus required maxLength={100} className={field} value={draft.name} onChange={e => update({ name: e.target.value })} />
            </label>
            <label>Rating
              <select className={field} value={draft.rating} onChange={e => update({ rating: Number(e.target.value) })}>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{'★'.repeat(n)} ({n}/5)</option>)}
              </select>
            </label>
            <label>Source
              <input className={field} maxLength={80} value={draft.source || ''} onChange={e => update({ source: e.target.value })} />
            </label>
            <label>Review date
              <input className={field} maxLength={40} placeholder="18 Dec 2026" value={draft.date || ''} onChange={e => update({ date: e.target.value })} />
            </label>
            <label className="sm:col-span-2">Headline (optional)
              <input className={field} maxLength={150} value={draft.headline || ''} onChange={e => update({ headline: e.target.value })} />
            </label>
            <label className="sm:col-span-2">Client’s review *
              <textarea required className={field} rows={4} maxLength={4000} value={draft.quote} onChange={e => update({ quote: e.target.value })} />
            </label>
            <div>
              <label>Review screenshot (optional)
                <input type="file" accept="image/*" className="mt-2 block w-full file:mr-2 file:rounded file:bg-white file:p-3"
                  onChange={e => {
                    const file = e.target.files[0];
                    e.target.value = '';
                    if (file) run(async () => update({ screenshot: await uploadImage(file, 'review-images', apiFetch), alt: '' }));
                  }} />
              </label>
              <p className="my-2 text-xs">Up to 12 MB. Crop out phone numbers and private messages before upload. Anyone with the image link can view it.</p>
              {draft.screenshot && <label>Screenshot alt text *
                <input required className={field} maxLength={300} value={draft.alt} placeholder="Review from Asha about her bridal look" onChange={e => update({ alt: e.target.value })} />
              </label>}
            </div>
            <div className="min-w-0 break-words rounded bg-white p-4">
              <p className="text-[#846331]">{'★'.repeat(draft.rating)} {draft.date}</p>
              <strong>{draft.headline}</strong>
              <p className="my-2">{draft.quote || 'Review preview'}</p>
              <p>{draft.name} · {draft.source}</p>
              {draft.screenshot && <>
                <img className="my-3 max-h-52 object-contain" src={draft.screenshot} alt={draft.alt} />
                <button type="button" className="underline" onClick={() => update({ screenshot: '', alt: '' })}>Remove screenshot</button>
              </>}
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <button className={primary} value="publish">{saving ? 'Working…' : 'Save and publish'}</button>
              <button className={button} value="hide">Save hidden</button>
              <button type="button" className={button} onClick={() => { setDraft(null); setError(''); }}>Cancel</button>
            </div>
          </fieldset>
        </form>
      ) : <>
        <input type="search" aria-label="Search reviews" className={field} placeholder="Search by client, source or review" value={query} onChange={e => setQuery(e.target.value)} />
        {!list.length && <p>{query ? 'No matching reviews.' : 'Add your first client review.'}</p>}
        {list.map(review => (
          <article key={review.id} className="flex flex-wrap items-center gap-4 rounded border border-[#E6DACB] bg-white p-4">
            {review.screenshot && <img loading="lazy" className="h-20 w-20 rounded object-contain" src={review.screenshot} alt={review.alt || 'Review by ' + review.name} />}
            <div className="min-w-0 flex-1 basis-56 break-words">
              <h3 className="font-serif text-2xl">{review.name}</h3>
              <p className="text-[#846331]">{'★'.repeat(review.rating)} · {review.date} · {review.isPublished === false ? 'Hidden' : 'Live'}</p>
              <p className="mt-1 line-clamp-2">{review.quote}</p>
            </div>
            <fieldset className="flex flex-wrap gap-2" disabled={saving}>
              <button className={button} onClick={() => edit(review)}>Edit</button>
              <button className={button} onClick={() => run(() => onSave(reviews.map(r => r.id === review.id ? { ...r, isPublished: r.isPublished === false } : r)))}>
                {review.isPublished === false ? 'Publish' : 'Hide'}
              </button>
              <button className={button} onClick={() => {
                if (window.confirm('Delete the review by ' + review.name + '? This cannot be undone.')) {
                  run(() => onSave(reviews.filter(r => r.id !== review.id)));
                }
              }}>Delete</button>
            </fieldset>
          </article>
        ))}
      </>}
    </section>
  );
}
