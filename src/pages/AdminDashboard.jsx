import ReviewManager from '../components/ReviewManager';
import { checkImage, imageDescriptionError, uploadImage } from '../lib/studioImages';
import imageVariants from '../data/imageVariants.json';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  LogOut,
  Plus,
  Trash2,
  Image,
  ChevronRight,
  Save,
  Edit3,
  Upload,
  Mail,
  Phone,
  Database,
  Download,
  ExternalLink,
  MessageSquare,
  FolderPlus,
  Image as ImageIcon,
  Check,
  Copy,
  RefreshCw,
  Eye,
} from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';
import {
  normalizeMarkdownContent,
  portableTextToMarkdown,
  textToPortableText,
} from '../lib/blogUtils';
import { refreshStudioSettings } from '../hooks/useStudioSettings';

const API_BASE = '/api/admin';
const PORTFOLIO_CATEGORIES = ['Bridal', 'Engagement & Reception', 'Party & Glam'];
const INQUIRY_STATUSES = ['new', 'contacted', 'booked', 'archived'];

function slugifyText(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function emptyBlogForm() {
  return {
    title: '',
    slug: '',
    slugTouched: false,
    excerpt: '',
    mainImageUrl: '',
    mainImageAlt: '',
    category: '',
    authorName: 'Richa Chhabra',
    authorRole: 'Bridal Makeup Artist · Agra',
    authorInstagram: 'https://www.instagram.com/richa_makeovers_/',
    authorImageUrl: '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp',
    body: '',
    isPublished: true,
    isFeatured: false,
    isPopular: false,
    publishedAt: new Date().toISOString().slice(0, 16),
    seoTitle: '',
    seoDescription: '',
    canonicalUrl: '',
  };
}

export default function AdminDashboard({ onLogout }) {
  const [activeTab, setActiveTab] = useState('inquiries');
  const [inquiryFilter, setInquiryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [portfolioSearch, setPortfolioSearch] = useState('');
  const [needsAlt, setNeedsAlt] = useState(false);
  const [portfolioItems, setPortfolioItems] = useState([]);
  const [portfolioFilter, setPortfolioFilter] = useState('All');
  const [blogItems, setBlogItems] = useState([]);
  const [blogCategories, setBlogCategories] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [dbStats, setDbStats] = useState(null);
  const [mediaAssets, setMediaAssets] = useState([]);
  const [studioSettings, setStudioSettings] = useState(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  // Edit row state (portfolio)
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editCategory, setEditCategory] = useState('Bridal');
  const [editOrder, setEditOrder] = useState('10');
  const [editIsPublished, setEditIsPublished] = useState(true);
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editAlt, setEditAlt] = useState('');

  // Add row state (portfolio)
  const [addTitle, setAddTitle] = useState('');
  const [addSlug, setAddSlug] = useState('');
  const [addSlugTouched, setAddSlugTouched] = useState(false);
  const [addCategory, setAddCategory] = useState('Bridal');
  const [addOrder, setAddOrder] = useState('10');
  const [addIsPublished, setAddIsPublished] = useState(true);
  const [addImageUrl, setAddImageUrl] = useState('');
  const [addAlt, setAddAlt] = useState('');

  // Blog edit/add state
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [rawJsonMode, setRawJsonMode] = useState(false);
  const [blogEditorView, setBlogEditorView] = useState('split');
  const [blogForm, setBlogForm] = useState(emptyBlogForm);

  // Category creation state
  const [newCatTitle, setNewCatTitle] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');

  // Copied media URL indicator
  const [copiedUrl, setCopiedUrl] = useState('');

  function showNotice(text, type = 'success') {
    setMessage(text);
    setMessageType(type);
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
    if (res.status === 401) {
      onLogout();
      throw new Error('Session expired. Please sign in again.');
    }
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.ok === false) {
      throw new Error(json.error || `Request failed (${res.status}).`);
    }
    return json;
  }

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    if (activeTab === 'inquiries') {
      loadInquiries();
    } else if (activeTab === 'database') {
      loadDatabaseInfo();
      loadSettings();
    } else if (activeTab === 'blog') {
      loadBlogItems();
      loadBlogCategories();
    }
  }, [activeTab]);

  async function loadAllData() {
    setLoading(true);
    try {
      await Promise.all([
        loadItems(),
        loadBlogItems(),
        loadSettings(),
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function loadItems() {
    try {
      const json = await apiFetch(`${API_BASE}/portfolio`);
      setPortfolioItems(json.items || []);
    } catch (err) {
      showNotice(err.message || 'Could not load portfolio images.', 'error');
    }
  }

  async function loadBlogItems() {
    try {
      const json = await apiFetch(`${API_BASE}/blog`);
      setBlogItems(json.posts || []);
    } catch (err) {
      showNotice(err.message || 'Could not load blog posts.', 'error');
    }
  }

  async function loadBlogCategories() {
    try {
      const json = await apiFetch(`${API_BASE}/blog-categories`);
      setBlogCategories(json.categories || []);
    } catch (err) {
      showNotice(err.message || 'Could not load blog categories.', 'error');
    }
  }

  async function loadInquiries() {
    try {
      const json = await apiFetch(`${API_BASE}/inquiries`);
      setInquiries(json.inquiries || []);
    } catch (err) {
      showNotice(err.message || 'Could not load inquiries.', 'error');
    }
  }

  async function loadDatabaseInfo() {
    try {
      const json = await apiFetch(`${API_BASE}/database`);
      setDbStats(json.stats || null);
      setMediaAssets(json.mediaAssets || []);
    } catch (err) {
      showNotice(err.message || 'Could not load database stats.', 'error');
    }
  }

  async function loadSettings() {
    try {
      const json = await apiFetch(`${API_BASE}/settings`);
      setStudioSettings(json.settings || null);
    } catch (err) {
      showNotice(err.message || 'Could not load studio settings.', 'error');
    }
  }

  async function saveReviews(reviews) {
    const json = await apiFetch(API_BASE + '/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'testimonials', value: reviews, previous: studioSettings.testimonials }),
    });
    setStudioSettings(prev => ({ ...prev, testimonials: json.value }));
    await refreshStudioSettings();
    showNotice('Reviews saved. Only live reviews appear on the homepage.');
  }

  // ---------- Portfolio Actions ----------

  async function handleSubmitForm(e) {
    e.preventDefault();
    const resolvedSlug = addSlug.trim() || slugifyText(addTitle);
    if (!addTitle.trim() || !resolvedSlug || !addImageUrl.trim()) {
      showNotice('Title, slug, and image are required. Upload an image or paste an image URL.', 'error');
      return;
    }
    setSaving(true);
    try {
      const problem = imageDescriptionError(addAlt);
      if (problem) throw new Error(problem);
      const photo = await checkImage(addImageUrl.trim());
      const json = await apiFetch(`${API_BASE}/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: addTitle.trim(),
          slug: resolvedSlug,
          category: addCategory,
          order: Number(addOrder) || 10,
          isPublished: addIsPublished,
          imageUrl: addImageUrl.trim(),
          alt: addAlt.trim(),
          width: photo.naturalWidth,
          height: photo.naturalHeight,
        }),
      });
      setPortfolioItems((prev) =>
        [...prev, json.item].sort((a, b) => (a.order || 0) - (b.order || 0))
      );
      resetAddForm();
      loadDatabaseInfo();
      showNotice('Portfolio image added and saved to database.');
    } catch (err) {
      showNotice(err.message || 'Failed to add image.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (!editingId) return;
    setSaving(true);
    try {
      const problem = imageDescriptionError(editAlt);
      if (problem) throw new Error(problem);
      if (!editTitle.trim() || !editImageUrl.trim()) throw new Error('Enter a title and image.');
      const photo = await checkImage(editImageUrl.trim());
      const json = await apiFetch(`${API_BASE}/portfolio`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          _id: editingId,
          title: editTitle.trim(),
          slug: editSlug.trim() || slugifyText(editTitle),
          category: editCategory,
          order: Number(editOrder) || 10,
          isPublished: editIsPublished,
          imageUrl: editImageUrl.trim() || undefined,
          alt: editAlt.trim(),
          width: photo.naturalWidth,
          height: photo.naturalHeight,
        }),
      });
      setPortfolioItems((prev) =>
        prev
          .map((i) => (i._id === editingId ? json.item : i))
          .sort((a, b) => (a.order || 0) - (b.order || 0))
      );
      cancelEdit();
      showNotice('Portfolio image updated.');
    } catch (err) {
      showNotice(err.message || 'Failed to update image.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this portfolio image?')) return;
    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/portfolio`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id }),
      });
      setPortfolioItems((prev) => prev.filter((i) => i._id !== id));
      loadDatabaseInfo();
      showNotice('Portfolio image deleted.');
    } catch (err) {
      showNotice(err.message || 'Failed to delete image.', 'error');
    } finally {
      setSaving(false);
    }
  }

  // ---------- Blog Actions ----------

  function toggleJsonMode() {
    if (rawJsonMode) {
      try {
        const parsed = JSON.parse(blogForm.body || '[]');
        setBlogForm((prev) => ({ ...prev, body: portableTextToMarkdown(parsed) }));
        setRawJsonMode(false);
      } catch {
        showNotice('Current JSON is invalid; fix it or clear before switching to visual mode.', 'error');
      }
    } else {
      const blocks = textToPortableText(blogForm.body);
      setBlogForm((prev) => ({ ...prev, body: JSON.stringify(blocks, null, 2) }));
      setRawJsonMode(true);
    }
  }

  function startAddBlog() {
    setEditingBlogId(null);
    setRawJsonMode(false);
    setBlogEditorView('split');
    setBlogForm({
      ...emptyBlogForm(),
      category: blogCategories[0]?.slug || '',
    });
  }

  function startEditBlog(item) {
    setEditingBlogId(item._id);
    const bodyText = rawJsonMode
      ? JSON.stringify(item.body || [], null, 2)
      : portableTextToMarkdown(item.body || []);
    setBlogForm({
      title: item.title || '',
      slug: item.slug || '',
      slugTouched: true,
      excerpt: item.excerpt || '',
      mainImageUrl: item.mainImage?.asset?.url || item.mainImage?.fallbackPath || '',
      mainImageAlt: item.mainImage?.alt || '',
      category: item.category?.slug || '',
      authorName: item.author?.name || 'Richa Chhabra',
      authorRole: item.author?.role || 'Bridal Makeup Artist · Agra',
      authorInstagram: item.author?.instagram || 'https://www.instagram.com/richa_makeovers_/',
      authorImageUrl:
        item.author?.image?.asset?.url ||
        '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp',
      body: bodyText,
      isPublished: item.isPublished !== false,
      isFeatured: item.isFeatured === true,
      isPopular: item.isPopular === true,
      publishedAt: item.publishedAt
        ? new Date(item.publishedAt).toISOString().slice(0, 16)
        : new Date().toISOString().slice(0, 16),
      seoTitle: item.seo?.seoTitle || '',
      seoDescription: item.seo?.seoDescription || '',
      canonicalUrl: item.seo?.canonicalUrl || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditBlog() {
    setEditingBlogId(null);
    setRawJsonMode(false);
    setBlogForm(emptyBlogForm());
  }

  async function handleBlogSubmit(e) {
    e.preventDefault();
    const resolvedSlug = blogForm.slug.trim() || slugifyText(blogForm.title);
    if (!blogForm.title.trim() || !blogForm.excerpt.trim() || !blogForm.body.trim()) {
      showNotice('Title, excerpt, and article content are required.', 'error');
      return;
    }

    let bodyContent = [];
    if (rawJsonMode) {
      try {
        bodyContent = JSON.parse(blogForm.body);
        if (!Array.isArray(bodyContent)) throw new Error('Body must be an array');
      } catch {
        showNotice('Body must be a valid Portable Text JSON array.', 'error');
        return;
      }
    } else {
      bodyContent = normalizeMarkdownContent(blogForm.body);
    }

    if (blogForm.mainImageUrl.trim()) {
      const problem = imageDescriptionError(blogForm.mainImageAlt);
      if (problem) return showNotice(problem, 'error');
      try {
        await checkImage(blogForm.mainImageUrl.trim());
      } catch (err) {
        return showNotice(err.message, 'error');
      }
    }
    const mainImage = blogForm.mainImageUrl.trim()
      ? {
          alt: blogForm.mainImageAlt.trim() || blogForm.title.trim(),
          asset: { _id: `uploaded-${Date.now()}`, url: blogForm.mainImageUrl.trim() },
          fallbackPath: blogForm.mainImageUrl.trim(),
        }
      : null;

    const categoryObj = blogForm.category
      ? blogCategories.find((c) => c.slug === blogForm.category) || {
          _id: `cat-${blogForm.category}`,
          title: blogForm.category,
          slug: blogForm.category,
        }
      : null;

    const payload = {
      title: blogForm.title.trim(),
      slug: resolvedSlug,
      excerpt: blogForm.excerpt.trim(),
      mainImage,
      category: categoryObj,
      author: {
        _id: 'author-richa',
        name: blogForm.authorName || 'Richa Chhabra',
        role: blogForm.authorRole || 'Bridal Makeup Artist · Agra',
        bio: 'Founder of Richa Makeovers in Agra, specializing in personalized bridal, HD, airbrush, and party makeup.',
        instagram: blogForm.authorInstagram || '',
        image: blogForm.authorImageUrl
          ? { alt: blogForm.authorName, asset: { url: blogForm.authorImageUrl } }
          : null,
      },
      body: bodyContent,
      isPublished: blogForm.isPublished,
      isFeatured: blogForm.isFeatured,
      isPopular: blogForm.isPopular,
      relatedArticles: [],
      publishedAt: blogForm.publishedAt ? new Date(blogForm.publishedAt).toISOString() : new Date().toISOString(),
      seo: {
        seoTitle: blogForm.seoTitle || '',
        seoDescription: blogForm.seoDescription || '',
        canonicalUrl: blogForm.canonicalUrl || '',
      },
    };

    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/blog`, {
        method: editingBlogId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingBlogId ? { _id: editingBlogId, ...payload } : payload),
      });

      await loadBlogItems();
      loadDatabaseInfo();
      cancelEditBlog();
      showNotice(
        editingBlogId
          ? 'Blog post updated and live on website.'
          : 'Blog post published and saved to database.'
      );
    } catch (err) {
      showNotice(err.message || 'Failed to save blog post.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBlog(id) {
    if (!window.confirm('Delete this blog post?')) return;
    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/blog`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id }),
      });
      setBlogItems((prev) => prev.filter((i) => i._id !== id));
      loadDatabaseInfo();
      showNotice('Blog post deleted.');
    } catch (err) {
      showNotice(err.message || 'Failed to delete blog post.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    if (!newCatTitle.trim()) return;
    setSaving(true);
    try {
      const json = await apiFetch(`${API_BASE}/blog-categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newCatTitle.trim(),
          slug: slugifyText(newCatTitle),
          description: newCatDesc.trim(),
        }),
      });
      setBlogCategories((prev) => [...prev, json.category]);
      setNewCatTitle('');
      setNewCatDesc('');
      loadDatabaseInfo();
      showNotice(`Category "${json.category.title}" added.`);
    } catch (err) {
      showNotice(err.message || 'Failed to add category.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteCategory(id) {
    if (!window.confirm('Delete this blog category?')) return;
    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/blog-categories`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id }),
      });
      setBlogCategories((prev) => prev.filter((c) => c._id !== id));
      loadDatabaseInfo();
      showNotice('Category deleted.');
    } catch (err) {
      showNotice(err.message || 'Failed to delete category.', 'error');
    } finally {
      setSaving(false);
    }
  }

  // ---------- Image Upload Helper ----------

  function triggerFilePicker(inputId) {
    const el = document.getElementById(inputId);
    if (el) el.click();
  }

  async function handleFileSelected(kind, inputId) {
    const input = document.getElementById(inputId);
    const file = input?.files?.[0];
    if (!file) return;

    setSaving(true);
    try {
      const url = await uploadImage(file, kind === 'blog' ? 'blog-images' : 'portfolio-images', apiFetch);
      if (kind === 'add') {
        if (addImageUrl) setAddAlt('');
        setAddImageUrl(url);
      } else if (kind === 'edit') {
        setEditImageUrl(url);
        setEditAlt('');
      } else {
        setBlogForm(prev => ({ ...prev, mainImageUrl: url, mainImageAlt: prev.mainImageUrl ? '' : prev.mainImageAlt }));
      }
      showNotice('Image uploaded. Check the preview and alt text, then save.');
    } catch (err) {
      showNotice(err.message || 'Image upload failed.', 'error');
    } finally {
      setSaving(false);
      input.value = '';
    }
  }

  // ---------- Inquiry Actions ----------

  async function handleUpdateInquiry(id, patch) {
    setSaving(true);
    try {
      const json = await apiFetch(`${API_BASE}/inquiries`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id, ...patch }),
      });
      setInquiries((prev) => prev.map((inq) => (inq._id === id ? json.inquiry : inq)));
      loadDatabaseInfo();
      showNotice('Inquiry updated.');
    } catch (err) {
      showNotice(err.message || 'Failed to update inquiry.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteInquiry(id) {
    if (!window.confirm('Delete this client inquiry?')) return;
    setSaving(true);
    try {
      await apiFetch(`${API_BASE}/inquiries`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ _id: id }),
      });
      setInquiries((prev) => prev.filter((inq) => inq._id !== id));
      loadDatabaseInfo();
      showNotice('Inquiry deleted.');
    } catch (err) {
      showNotice(err.message || 'Failed to delete inquiry.', 'error');
    } finally {
      setSaving(false);
    }
  }

  // ---------- Settings & Database Actions ----------

  async function handleSaveBusinessSettings(e) {
    e.preventDefault();
    if (!studioSettings?.business) return;
    setSaving(true);
    try {
      const biz = { ...studioSettings.business };
      if (biz.phoneDisplay) {
        const digits = biz.phoneDisplay.replace(/[^\d+]/g, '');
        if (digits) biz.phoneHref = `tel:${digits}`;
      }
      if (biz.email) {
        biz.emailHref = `mailto:${biz.email.trim()}`;
      }
      if (biz.whatsappNumber) {
        const waDigits = biz.whatsappNumber.replace(/\D/g, '');
        biz.whatsappNumber = waDigits;
        biz.whatsappUrl = `https://wa.me/${waDigits}?text=${encodeURIComponent(
          'Hello Richa Makeovers, I would like to inquire about a makeup appointment.'
        )}`;
      }
      await apiFetch(`${API_BASE}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'business', value: biz }),
      });
      setStudioSettings((prev) => ({ ...prev, business: biz }));
      await refreshStudioSettings();
      showNotice('Studio settings saved to database and updated across the website.');
    } catch (err) {
      showNotice(err.message || 'Failed to save studio settings.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadBackup() {
    try {
      const json = await apiFetch(`${API_BASE}/database?backup=1`);
      const blob = new Blob([JSON.stringify(json.backup, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `richamakeovers-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showNotice('Content backup downloaded. Uploaded files are referenced by URL.');
    } catch (err) {
      showNotice(err.message || 'Backup export failed.', 'error');
    }
  }

  async function handleCopyUrl(url) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(''), 2000);
    } catch {
      // Ignore clipboard failure
    }
  }

  async function handleLogout(e) {
    e.preventDefault();
    try {
      await fetch(`${API_BASE}/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      onLogout();
    }
  }

  function startEdit(item) {
    setEditingId(item._id);
    setEditTitle(item.title || '');
    setEditSlug(item.slug?.current || item.slug || '');
    setEditCategory(item.category || 'Bridal');
    setEditOrder(String(item.order ?? 10));
    setEditIsPublished(item.isPublished !== false);
    setEditAlt(item.image?.alt || '');
    setEditImageUrl(item.image?.asset?.url || '');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditTitle('');
    setEditSlug('');
    setEditCategory('Bridal');
    setEditOrder('10');
    setEditIsPublished(true);
    setEditImageUrl('');
    setEditAlt('');
  }

  function resetAddForm() {
    setAddTitle('');
    setAddSlug('');
    setAddSlugTouched(false);
    setAddCategory('Bridal');
    setAddOrder('10');
    setAddIsPublished(true);
    setAddImageUrl('');
    setAddAlt('');
  }

  const sortedPortfolio = portfolioItems
    .slice()
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const needsDescription = item => !item.image?.alt || item.image.alt === item.title || imageDescriptionError(item.image.alt);
  const displayItems = sortedPortfolio.filter(item =>
    (portfolioFilter === 'All' || item.category === portfolioFilter) &&
    (!needsAlt || needsDescription(item)) &&
    [item.title, item.image?.alt, item.slug?.current].join(' ').toLowerCase().includes(portfolioSearch.trim().toLowerCase())
  );
  const visibleInquiries = inquiries.filter(item =>
    (inquiryFilter === 'all' || item.status === inquiryFilter) &&
    [item.name, item.phone, item.email, item.service, item.eventDate].join(' ').toLowerCase().includes(search.trim().toLowerCase())
  );
  const sortedBlogItems = blogItems
    .slice()
    .sort(
      (a, b) =>
        new Date(b.publishedAt || b.createdAt || 0) -
        new Date(a.publishedAt || a.createdAt || 0)
    );
  const newInquiryCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <section className="min-h-screen bg-[#FAF7F2] text-[#161412]">
      <header className="border-b border-[#E6DACB] bg-[#F3ECE1] lg:sticky lg:top-0 z-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 py-5">
            <div>
              <h1 className="font-serif text-3xl font-medium tracking-tight">
                Richa Makeovers · Studio
              </h1>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8A6938]">
                Studio dashboard
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/blog/"
                className="inline-flex min-h-10 items-center gap-1.5 border border-[#C8B49E] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
              >
                View Blog
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/portfolio/"
                className="inline-flex min-h-10 items-center gap-1.5 border border-[#C8B49E] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
              >
                View Portfolio
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex min-h-10 items-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="studio-tools mx-auto max-w-7xl px-4 sm:px-6 lg:px-10 py-8">
        {message && (
          <div
            role="status"
            className={`sticky top-2 z-20 shadow-sm mb-6 flex items-center justify-between gap-4 rounded p-4 text-sm border ${
              messageType === 'success'
                ? 'border-[#B08D57]/50 bg-[#F3ECE1] text-[#2A1E17]'
                : 'border-[#B42318]/40 bg-[#FEF3F2] text-[#B42318]'
            }`}
          >
            <span>{message}</span>
            <button
              type="button"
              onClick={() => setMessage('')}
              className="text-xs uppercase tracking-[0.14em] opacity-70 hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        <nav aria-label="Studio tools" className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {[
            ['inquiries', 'Enquiries', newInquiryCount + ' new'],
            ['portfolio', 'Portfolio', portfolioItems.length + ' images'],
            ['reviews', 'Reviews', (studioSettings?.testimonials?.length ?? '…') + ' reviews'],
            ['blog', 'Blog', blogItems.length + ' posts'],
            ['database', 'Settings', 'Media & backup'],
          ].map(([id, label, detail]) => (
            <button key={id} type="button" aria-pressed={activeTab === id} disabled={saving}
              onClick={() => { setMessage(''); setActiveTab(id); }}
              className={`rounded border border-[#E6DACB] px-4 py-3 text-left transition-colors ${activeTab === id
                ? 'bg-[#2A1E17] text-white' : 'bg-[#F3ECE1] text-[#2A1E17] hover:border-[#8A6938]'}`}>
              <span className="block font-medium">{label}</span>
              <span className="text-xs opacity-80">{detail}</span>
            </button>
          ))}
        </nav>
        <div hidden={activeTab !== 'reviews'}>
          {Array.isArray(studioSettings?.testimonials)
          ? <ReviewManager reviews={studioSettings.testimonials} apiFetch={apiFetch} onSave={saveReviews} saving={saving} setSaving={setSaving} />
          : <button onClick={loadSettings}>{loading ? 'Loading reviews…' : 'Reload reviews'}</button>}
        </div>

        {/* ==================== PORTFOLIO TAB ==================== */}
        {activeTab === 'portfolio' && (
          <>
            <section className="mb-10 border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
              <h2 className="mb-6 font-serif text-2xl font-medium text-[#161412]">
                Add Portfolio Image
              </h2>
              <form
                onSubmit={handleSubmitForm}
                className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 items-end"
              >
                <div className="lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Title *
                  </label>
                  <input
                    value={addTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAddTitle(val);
                      if (!addSlugTouched) setAddSlug(slugifyText(val));
                    }}
                    placeholder="e.g. Crimson Bridal Glamour"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div className="lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Slug (URL)
                  </label>
                  <input
                    value={addSlug}
                    onChange={(e) => {
                      setAddSlugTouched(true);
                      setAddSlug(e.target.value);
                    }}
                    placeholder="crimson-bridal-glamour"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div className="lg:col-span-1">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Category
                  </label>
                  <select
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  >
                    {PORTFOLIO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="lg:col-span-1">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={addOrder}
                    onChange={(e) => setAddOrder(e.target.value)}
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Image URL or Upload *
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={addImageUrl}
                      onChange={(e) => { setAddImageUrl(e.target.value); if (addImageUrl) setAddAlt(''); }}
                      placeholder="/uploads/... or https://..."
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                    />
                    <button
                      type="button"
                      onClick={() => triggerFilePicker('file-input-add')}
                      disabled={saving}
                      className="inline-flex shrink-0 min-h-11 items-center justify-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#2A1E17] disabled:opacity-40 hover:border-[#8A6938] transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload
                    </button>
                    <input
                      id="file-input-add"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={() => handleFileSelected('add', 'file-input-add')}
                    />
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Alt text * — describe the visible look
                  </label>
                  <input
                    required aria-label="Portfolio alt text"
                    value={addAlt}
                    onChange={(e) => setAddAlt(e.target.value)}
                    placeholder="Describe the bridal look"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>

                <div className="lg:col-span-1 flex items-center min-h-11">
                  <label className="flex items-center gap-2 text-xs text-[#4E4842] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={addIsPublished}
                      onChange={(e) => setAddIsPublished(e.target.checked)}
                    />
                    Published
                  </label>
                </div>

                <div className="lg:col-span-1 flex items-center justify-end gap-3">
                  {addImageUrl && (
                    <img
                      src={addImageUrl}
                      alt={addAlt || "Portfolio preview"}
                      className="h-11 w-11 rounded border border-[#C8B49E] object-cover object-top"
                    />
                  )}
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#161412] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] disabled:opacity-40 transition-colors hover:bg-[#8A6938]"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" /> Add Image
                  </button>
                </div>
              </form>
            </section>

            {/* Portfolio list */}
            <section className="border border-[#E6DACB] bg-[#F3ECE1] rounded-sm shadow-sm overflow-hidden">
              <div className="border-b border-[#E6DACB] bg-[#FAF7F2] px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <h2 className="font-serif text-xl font-medium text-[#161412]">
                  Portfolio Images ({displayItems.length})
                </h2>
                <div className="flex flex-wrap gap-2">
                  {['All', ...PORTFOLIO_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setPortfolioFilter(cat)}
                      className={`px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
                        portfolioFilter === cat
                          ? 'bg-[#161412] text-[#FAF7F2]'
                          : 'border border-[#E6DACB] bg-[#FAF7F2] text-[#4E4842] hover:border-[#161412]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 p-4">
                <input type="search" className="min-w-0 flex-1 rounded border border-[#C8B49E] bg-white p-3" placeholder="Find a photo by title or alt text" aria-label="Search portfolio" value={portfolioSearch} onChange={e => setPortfolioSearch(e.target.value)} />
                <label className="text-sm"><input type="checkbox" checked={needsAlt} onChange={e => setNeedsAlt(e.target.checked)} /> Check alt text ({portfolioItems.filter(needsDescription).length})</label>
              </div>
              {loading && portfolioItems.length === 0 ? (
                <div className="p-8 text-center text-[#4E4842]">Loading portfolio images…</div>
              ) : displayItems.length === 0 ? (
                <div className="p-8 text-center text-[#4E4842]">
                  No images match these filters.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="studio-list w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E6DACB] bg-[#F3ECE1]/60">
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Preview
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Title
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Slug
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Category
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Order
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Status
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayItems.map((item) => {
                        const isEditing = editingId === item._id;
                        return (
                          <tr
                            key={item._id}
                            className="border-b border-[#E6DACB] bg-[#FAF7F2] transition-colors hover:bg-[#F3ECE1]/60"
                          >
                            {isEditing ? (
                              <EditRow
                                item={item}
                                editTitle={editTitle}
                                editSlug={editSlug}
                                editCategory={editCategory}
                                editOrder={editOrder}
                                editIsPublished={editIsPublished}
                                editImageUrl={editImageUrl}
                                editAlt={editAlt}
                                setEditTitle={setEditTitle}
                                setEditSlug={setEditSlug}
                                setEditCategory={setEditCategory}
                                setEditOrder={setEditOrder}
                                setEditIsPublished={setEditIsPublished}
                                setEditImageUrl={setEditImageUrl}
                                setEditAlt={setEditAlt}
                                onSubmit={handleEditSubmit}
                                onCancel={cancelEdit}
                                onTriggerUpload={() => triggerFilePicker(`file-input-edit-${item._id}`)}
                                onFileSelected={() =>
                                  handleFileSelected('edit', `file-input-edit-${item._id}`)
                                }
                                saving={saving}
                                categories={PORTFOLIO_CATEGORIES}
                                inputIdPrefix={`edit-${item._id}`}
                              />
                            ) : (
                              <ViewRow
                                item={item}
                                onEdit={() => startEdit(item)}
                                onDelete={() => handleDelete(item._id)}
                              />
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {/* ==================== BLOG TAB ==================== */}
        {activeTab === 'blog' && (
          <>
            <section className="mb-10 border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="mb-1 font-serif text-2xl font-medium text-[#161412]">
                    {editingBlogId ? 'Edit Blog Post' : 'Write New Blog Post'}
                  </h2>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8A6938]">
                    Published posts appear live on /blog/ immediately
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={toggleJsonMode}
                    className="inline-flex min-h-10 items-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#2A1E17] hover:border-[#8A6938]"
                  >
                    {rawJsonMode ? 'Switch to Easy Text Editor' : 'Switch to Portable Text JSON'}
                  </button>
                  <button
                    type="button"
                    onClick={editingBlogId ? cancelEditBlog : startAddBlog}
                    disabled={saving}
                    className="inline-flex min-h-10 items-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] disabled:opacity-40 hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
                  >
                    {editingBlogId ? (
                      <span>Cancel Edit</span>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Reset Form
                      </>
                    )}
                  </button>
                </div>
              </div>

              <form onSubmit={handleBlogSubmit} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 items-end">
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Article Title *
                  </label>
                  <input
                    value={blogForm.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setBlogForm((prev) => ({
                        ...prev,
                        title: val,
                        slug: prev.slugTouched ? prev.slug : slugifyText(val),
                      }));
                    }}
                    placeholder="e.g. HD vs. Airbrush Makeup: Which Is Right for You?"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div className="sm:col-span-1 lg:col-span-1">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    URL Slug
                  </label>
                  <input
                    value={blogForm.slug}
                    onChange={(e) =>
                      setBlogForm((prev) => ({
                        ...prev,
                        slugTouched: true,
                        slug: e.target.value,
                      }))
                    }
                    placeholder="hd-vs-airbrush-makeup-agra"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Excerpt *
                  </label>
                  <textarea
                    value={blogForm.excerpt}
                    onChange={(e) => setBlogForm((prev) => ({ ...prev, excerpt: e.target.value }))}
                    rows={3}
                    placeholder="Short introduction shown on blog cards"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div className="sm:col-span-1 lg:col-span-1">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Category
                  </label>
                  <select
                    value={blogForm.category}
                    onChange={(e) => setBlogForm((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  >
                    <option value="">Select a category</option>
                    {blogCategories.map((cat) => (
                      <option key={cat._id} value={cat.slug}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 lg:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Featured Image URL or Upload
                  </label>
                  <div className="flex gap-2 items-center">
                    {blogForm.mainImageUrl && (
                      <img
                        src={blogForm.mainImageUrl}
                        alt={blogForm.mainImageAlt || "Featured preview"}
                        className="h-11 w-11 shrink-0 rounded border border-[#C8B49E] object-cover object-top"
                      />
                    )}
                    <input
                      value={blogForm.mainImageUrl}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, mainImageUrl: e.target.value, mainImageAlt: prev.mainImageUrl ? '' : prev.mainImageAlt }))
                      }
                      placeholder="/uploads/... or /wp-content/uploads/..."
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                    />
                    <button
                      type="button"
                      onClick={() => triggerFilePicker('file-input-blog')}
                      disabled={saving}
                      className="inline-flex shrink-0 min-h-11 items-center justify-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#2A1E17] disabled:opacity-40 hover:border-[#8A6938] transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Upload
                    </button>
                    <input
                      id="file-input-blog"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={() => handleFileSelected('blog', 'file-input-blog')}
                    />
                  </div>
                </div>

                <div className="sm:col-span-1 lg:col-span-1">
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Image Alt Text
                  </label>
                  <input
                    required={Boolean(blogForm.mainImageUrl.trim())} aria-label="Featured image alt text"
                    value={blogForm.mainImageAlt}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, mainImageAlt: e.target.value }))
                    }
                    placeholder="Describe the featured image"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Author Name
                  </label>
                  <input
                    value={blogForm.authorName}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, authorName: e.target.value }))
                    }
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Author Role
                  </label>
                  <input
                    value={blogForm.authorRole}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, authorRole: e.target.value }))
                    }
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    Published At
                  </label>
                  <input
                    type="datetime-local"
                    value={blogForm.publishedAt}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, publishedAt: e.target.value }))
                    }
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938]">
                      {rawJsonMode
                        ? 'Article Body (Portable Text JSON Array) *'
                        : 'Article Content (Markdown) * — Supports #, ##, **bold**, *italic*, [links](url), lists, > quote, ---, tables, code'}
                    </label>
                    <div
                      className="inline-flex border border-[#C8B49E] bg-[#FAF7F2]"
                      role="group"
                      aria-label="Article editor view mode"
                    >
                      {[
                        { id: 'write', label: 'Write' },
                        { id: 'split', label: 'Split' },
                        { id: 'preview', label: 'Preview' },
                      ].map((mode) => (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() => setBlogEditorView(mode.id)}
                          aria-pressed={blogEditorView === mode.id}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition-colors ${
                            blogEditorView === mode.id
                              ? 'bg-[#161412] text-[#FAF7F2]'
                              : 'text-[#4E4842] hover:text-[#161412]'
                          }`}
                        >
                          {mode.id === 'preview' && <Eye className="h-3 w-3" aria-hidden="true" />}
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`grid gap-4 ${
                      blogEditorView === 'split' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {blogEditorView !== 'preview' && (
                      <textarea
                        value={blogForm.body}
                        onChange={(e) => setBlogForm((prev) => ({ ...prev, body: e.target.value }))}
                        rows={12}
                        placeholder={
                          rawJsonMode
                            ? '[{"_type":"block","style":"h2","children":[{"_key":"c1","text":"Heading"}]}]'
                            : '## Bridal Makeup Guide\n\nWrite with **bold text**, *italics*, and clickable links like [Portfolio](https://richamakeovers.com/portfolio/).\n\n- First item\n- Second item\n\n> Tip from Richa Chhabra'
                        }
                        className={`w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938] ${
                          rawJsonMode ? 'font-mono' : 'font-mono text-[13px]'
                        }`}
                      />
                    )}

                    {blogEditorView !== 'write' && (
                      <div className="min-h-[280px] max-h-[420px] overflow-y-auto border border-[#C8B49E] bg-[#FAF7F2] px-5 py-4">
                        <p className="mb-3 border-b border-[#E6DACB] pb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#8A6938]">
                          Live Article Preview
                        </p>
                        {(() => {
                          let previewSource = blogForm.body;
                          if (rawJsonMode) {
                            try {
                              previewSource = JSON.parse(blogForm.body || '[]');
                            } catch {
                              return (
                                <p className="text-xs text-[#9C2F2F]">
                                  Enter valid Portable Text JSON to preview.
                                </p>
                              );
                            }
                          }
                          return previewSource && String(previewSource).trim() ? (
                            <MarkdownRenderer content={previewSource} />
                          ) : (
                            <p className="text-sm italic text-[#787068]">
                              Start writing Markdown on the left to preview headings, bold text, links, lists, quotes, and tables here.
                            </p>
                          );
                        })()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-6 sm:col-span-2 lg:col-span-3 py-1">
                  <label className="flex items-center gap-2 text-xs text-[#4E4842] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blogForm.isPublished}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, isPublished: e.target.checked }))
                      }
                    />
                    Published on website
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[#4E4842] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blogForm.isFeatured}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, isFeatured: e.target.checked }))
                      }
                    />
                    Featured Story
                  </label>
                  <label className="flex items-center gap-2 text-xs text-[#4E4842] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={blogForm.isPopular}
                      onChange={(e) =>
                        setBlogForm((prev) => ({ ...prev, isPopular: e.target.checked }))
                      }
                    />
                    Popular Guide
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    SEO Title
                  </label>
                  <input
                    value={blogForm.seoTitle}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                    }
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                    SEO Description
                  </label>
                  <input
                    value={blogForm.seoDescription}
                    onChange={(e) =>
                      setBlogForm((prev) => ({ ...prev, seoDescription: e.target.value }))
                    }
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
                  />
                </div>

                <div className="flex items-end gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] disabled:opacity-40 transition-colors hover:bg-[#8A6938]"
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {editingBlogId ? 'Save Post' : 'Publish Post'}
                  </button>
                  {editingBlogId && (
                    <button
                      type="button"
                      onClick={cancelEditBlog}
                      disabled={saving}
                      className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </section>

            {/* Blog posts list */}
            <section className="mb-10 border border-[#E6DACB] bg-[#F3ECE1] rounded-sm shadow-sm overflow-hidden">
              <div className="border-b border-[#E6DACB] bg-[#FAF7F2] px-6 py-4 flex items-center justify-between">
                <h2 className="font-serif text-xl font-medium text-[#161412]">
                  Blog Posts ({sortedBlogItems.length})
                </h2>
              </div>

              {sortedBlogItems.length === 0 ? (
                <div className="p-8 text-center text-[#4E4842]">No blog posts yet. Add one above.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="studio-list w-full text-left">
                    <thead>
                      <tr className="border-b border-[#E6DACB] bg-[#F3ECE1]/60">
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Preview
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Title
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Category
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Status
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Published
                        </th>
                        <th className="px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-[#8A6938] font-medium">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedBlogItems.map((item) => (
                        <tr
                          key={item._id}
                          className="border-b border-[#E6DACB] bg-[#FAF7F2] transition-colors hover:bg-[#F3ECE1]/60"
                        >
                          <td className="px-6 py-4">
                            {item.mainImage?.asset?.url ? (
                              <img
                                src={item.mainImage.asset.url}
                                alt={item.mainImage?.alt || item.title}
                                className="h-16 w-16 object-cover object-top rounded border border-[#E6DACB]"
                              />
                            ) : (
                              <div className="h-16 w-16 flex items-center justify-center rounded border border-[#E6DACB] bg-[#F3ECE1]/50 text-[#B08D57]">
                                <ImageIcon className="h-5 w-5" aria-hidden="true" />
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-[#161412]">
                            <div>{item.title}</div>
                            <div className="mt-1 text-xs text-[#787068]">/blog/{item.slug}/</div>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {item.isFeatured && (
                                <span className="text-[9px] bg-[#8A6938] text-[#FAF7F2] px-1.5 py-0.5 rounded uppercase tracking-[0.1em]">
                                  Featured
                                </span>
                              )}
                              {item.isPopular && (
                                <span className="text-[9px] bg-[#2A1E17] text-[#FAF7F2] px-1.5 py-0.5 rounded uppercase tracking-[0.1em]">
                                  Popular
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-[#4E4842]">
                            {item.category?.title || '—'}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-medium uppercase tracking-[0.1em] ${
                                item.isPublished
                                  ? 'border border-[#B08D57]/40 bg-[#F3ECE1]/40 text-[#6E3E1E]'
                                  : 'border border-[#8A6938]/40 bg-[#FAF7F2]/40 text-[#4E4842]'
                              }`}
                            >
                              {item.isPublished ? 'Live' : 'Hidden'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm text-[#4E4842]">
                            {item.publishedAt
                              ? new Date(item.publishedAt).toLocaleDateString('en-IN', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                })
                              : '—'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-wrap gap-2">
                              {item.isPublished && (
                                <Link
                                  to={`/blog/${item.slug}/`}
                                  className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" aria-hidden="true" /> View
                                </Link>
                              )}
                              <button
                                onClick={() => startEditBlog(item)}
                                className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
                              >
                                <Edit3 className="h-3 w-3 mr-1" aria-hidden="true" /> Edit
                              </button>
                              <button
                                onClick={() => handleDeleteBlog(item._id)}
                                className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
                              >
                                <Trash2 className="h-3 w-3 mr-1" aria-hidden="true" /> Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Blog Categories Manager */}
            <section className="border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
              <h2 className="font-serif text-xl font-medium text-[#161412] mb-4">
                Blog Categories ({blogCategories.length})
              </h2>
              <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 items-end">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-1.5">
                    New Category Name
                  </label>
                  <input
                    value={newCatTitle}
                    onChange={(e) => setNewCatTitle(e.target.value)}
                    placeholder="e.g. Bridal Hairstyles"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#161412]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-1.5">
                    Description
                  </label>
                  <input
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short category summary"
                    className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#161412]"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={saving || !newCatTitle.trim()}
                    className="inline-flex min-h-10 items-center gap-2 bg-[#161412] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] disabled:opacity-40 hover:bg-[#8A6938]"
                  >
                    <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" /> Add Category
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap gap-2">
                {blogCategories.map((cat) => (
                  <div
                    key={cat._id}
                    className="inline-flex items-center gap-2 border border-[#C8B49E] bg-[#FAF7F2] px-3.5 py-2 text-xs text-[#2A1E17]"
                  >
                    <span className="font-medium">{cat.title}</span>
                    <span className="text-[#787068]">({cat.slug})</span>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat._id)}
                      aria-label={`Delete ${cat.title}`}
                      className="text-[#787068] hover:text-[#B42318]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* ==================== INQUIRIES TAB ==================== */}
        {activeTab === 'inquiries' && (
          <section className="border border-[#E6DACB] bg-[#F3ECE1] rounded-sm shadow-sm overflow-hidden">
            <div className="border-b border-[#E6DACB] bg-[#FAF7F2] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-medium text-[#161412]">
                  Client Booking Inquiries ({inquiries.length})
                </h2>
                <p className="text-xs text-[#787068]">
                  Search bookings and update follow-ups.
                </p>
              </div>
              <button
                type="button"
                onClick={() => loadInquiries()}
                className="inline-flex min-h-9 items-center gap-1.5 border border-[#C8B49E] bg-[#FAF7F2] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Refresh
              </button>
            </div>

            <div className="flex flex-wrap gap-3 px-5 py-4">
              <input type="search" aria-label="Find enquiries" value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, phone, service or date" className="min-w-0 flex-1 rounded border border-[#C8B49E] bg-white p-3" />
              <select className="rounded border border-[#C8B49E] bg-white p-3 capitalize" aria-label="Filter enquiries by status" value={inquiryFilter} onChange={e => setInquiryFilter(e.target.value)}>
                <option value="all">All enquiries</option>
                {INQUIRY_STATUSES.map(status => <option key={status} value={status}>{status} ({inquiries.filter(i => i.status === status).length})</option>)}
              </select>
            </div>
            {visibleInquiries.length === 0 ? (
              <div className="p-8 text-center text-[#4E4842]">
                {inquiries.length ? 'No enquiries match these filters.' : 'New booking enquiries will appear here.'}
              </div>
            ) : (
              <div className="divide-y divide-[#E6DACB] bg-[#FAF7F2]">
                {visibleInquiries.map((inq) => (
                  <div key={inq._id} className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-serif text-xl font-medium text-[#161412]">{inq.name}</h3>
                        <span className="border border-[#B08D57]/40 bg-[#F3ECE1] px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8A6938]">
                          {inq.service || 'General Inquiry'}
                        </span>
                        {inq.eventDate && (
                          <span className="text-xs text-[#4E4842]">
                            Event: <strong>{inq.eventDate}</strong>
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs text-[#4E4842]">
                        <a href={`tel:${inq.phone}`} className="inline-flex items-center gap-1 hover:text-[#8A6938]">
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" /> {inq.phone}
                        </a>
                        <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1 hover:text-[#8A6938]">
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {inq.email}
                        </a>
                        <span>
                          Received{' '}
                          {new Date(inq.createdAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      {inq.notes && (
                        <p className="text-sm font-medium text-[#B42318]">{inq.notes}</p>
                      )}
                      {inq.message && (
                        <p className="mt-2 text-sm text-[#3D2B22] bg-[#F3ECE1]/60 p-3 border border-[#E6DACB]">
                          {inq.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={inq.status}
                        onChange={(e) => handleUpdateInquiry(inq._id, { status: e.target.value })}
                        className="border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-xs uppercase tracking-[0.14em] text-[#161412]"
                      >
                        {INQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleDeleteInquiry(inq._id)}
                        className="inline-flex min-h-9 items-center gap-1 border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ==================== DATABASE & SETTINGS TAB ==================== */}
        {activeTab === 'database' && (
          <div className="space-y-8">
            <section className="border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-serif text-2xl font-medium text-[#161412]">
                    Website Database Overview
                  </h2>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8A6938]">
                    {dbStats?.engine || 'Turso (libSQL)'} · {dbStats?.dbPath || 'Turso Cloud'}
                    {dbStats?.fileSizeBytes
                      ? ` (${Math.max(1, Math.round(dbStats.fileSizeBytes / 1024))} KB)`
                      : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="inline-flex min-h-10 items-center gap-2 bg-[#161412] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#8A6938]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Export content (JSON)
                </button>
              </div>

              {dbStats?.counts && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <StatCard label="Portfolio Looks" value={dbStats.counts.portfolio} sub={`${dbStats.counts.publishedPortfolio} live`} />
                  <StatCard label="Blog Posts" value={dbStats.counts.posts} sub={`${dbStats.counts.publishedPosts} live`} />
                  <StatCard label="Categories" value={dbStats.counts.categories} sub="Blog topics" />
                  <StatCard label="Inquiries" value={dbStats.counts.inquiries} sub={`${dbStats.counts.newInquiries} new`} />
                  <StatCard label="Media Assets" value={dbStats.counts.mediaAssets} sub="Uploaded files" />
                  <StatCard
                    label="Storage Engine"
                    value={dbStats.engine?.includes('Turso') ? 'Turso' : 'libSQL'}
                    sub="Cloud Edge DB"
                  />
                </div>
              )}
            </section>

            {studioSettings?.business && (
              <section className="border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
                <h2 className="font-serif text-2xl font-medium text-[#161412] mb-2">
                  Studio Details &amp; Promo Banner
                </h2>
                <p className="text-xs text-[#4E4842] mb-6">
                  Stored in the <code className="bg-[#FAF7F2] px-1.5 py-0.5">site_settings</code> database table.
                </p>

                <form onSubmit={handleSaveBusinessSettings} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                      Seasonal Offer / Promo Banner
                    </label>
                    <input
                      value={studioSettings.business.promoBanner || ''}
                      onChange={(e) =>
                        setStudioSettings((prev) => ({
                          ...prev,
                          business: { ...prev.business, promoBanner: e.target.value },
                        }))
                      }
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                      Phone Display
                    </label>
                    <input
                      value={studioSettings.business.phoneDisplay || ''}
                      onChange={(e) =>
                        setStudioSettings((prev) => ({
                          ...prev,
                          business: { ...prev.business, phoneDisplay: e.target.value },
                        }))
                      }
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                      Studio Hours
                    </label>
                    <input
                      value={studioSettings.business.hours || ''}
                      onChange={(e) =>
                        setStudioSettings((prev) => ({
                          ...prev,
                          business: { ...prev.business, hours: e.target.value },
                        }))
                      }
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] uppercase tracking-[0.2em] text-[#8A6938] mb-2">
                      Studio Address
                    </label>
                    <input
                      value={studioSettings.business.address || ''}
                      onChange={(e) =>
                        setStudioSettings((prev) => ({
                          ...prev,
                          business: { ...prev.business, address: e.target.value },
                        }))
                      }
                      className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-4 py-3 text-sm text-[#161412]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-11 items-center gap-2 bg-[#161412] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#FAF7F2] hover:bg-[#8A6938] disabled:opacity-40"
                    >
                      <Save className="h-3.5 w-3.5" aria-hidden="true" /> Save Studio Settings
                    </button>
                  </div>
                </form>
              </section>
            )}

            <section className="border border-[#E6DACB] bg-[#F3ECE1] p-6 sm:p-8 rounded-sm shadow-sm">
              <h2 className="font-serif text-xl font-medium text-[#161412] mb-4">
                Uploaded Media Library ({mediaAssets.length})
              </h2>
              {mediaAssets.length === 0 ? (
                <p className="text-sm text-[#4E4842]">No uploaded media files recorded yet.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
                  {mediaAssets.map((asset) => (
                    <div key={asset.id} className="border border-[#E6DACB] bg-[#FAF7F2] p-2">
                      <img
                        src={asset.url}
                        alt={asset.alt || "Uploaded media preview"} loading="lazy"
                        className="aspect-square w-full object-cover object-top"
                      />
                      <p className="mt-2 truncate text-[11px] text-[#4E4842]">{asset.filename}</p>
                      <button
                        type="button"
                        onClick={() => handleCopyUrl(asset.url)}
                        className="mt-1.5 inline-flex w-full items-center justify-center gap-1 border border-[#C8B49E] py-1 text-[10px] uppercase tracking-[0.12em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2]"
                      >
                        {copiedUrl === asset.url ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" /> Copy URL
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </section>
  );
}

function StatCard({ label, value, sub }) {
  return (
    <div className="border border-[#E6DACB] bg-[#FAF7F2] p-4">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8A6938]">{label}</p>
      <p className="mt-1 font-serif text-2xl font-medium text-[#161412]">{value}</p>
      <p className="mt-0.5 text-[11px] text-[#787068]">{sub}</p>
    </div>
  );
}

function ViewRow({ item, onEdit, onDelete }) {
  return (
    <>
      <td className="px-6 py-4">
        {item.image?.asset?.url ? (
          <img
            src={item.image.asset.url}
            srcSet={imageVariants[item.image.asset.url]} sizes="64px" loading="lazy"
            alt={item.image?.alt || item.title}
            className="h-16 w-16 object-cover object-top rounded border border-[#E6DACB]"
          />
        ) : (
          <div className="h-16 w-16 flex items-center justify-center rounded border border-[#E6DACB] bg-[#F3ECE1]/50 text-[#B08D57]">
            <Image className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      </td>
      <td className="px-6 py-4 text-sm font-medium text-[#161412]">{item.title}
        <span className="mt-1 block text-xs font-normal text-[#645345]">Alt text · {item.image?.alt || 'Missing'}</span>
      </td>
      <td className="px-6 py-4 text-sm text-[#4E4842]">{item.slug?.current || item.slug || '—'}</td>
      <td className="px-6 py-4 text-sm text-[#161412]">{item.category}</td>
      <td className="px-6 py-4 text-sm text-[#4E4842]">{item.order}</td>
      <td className="px-6 py-4">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-[10px] font-medium uppercase tracking-[0.1em] ${
            item.isPublished
              ? 'border border-[#B08D57]/40 bg-[#F3ECE1]/40 text-[#6E3E1E]'
              : 'border border-[#8A6938]/40 bg-[#FAF7F2]/40 text-[#4E4842]'
          }`}
        >
          {item.isPublished ? 'Live' : 'Hidden'}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
          >
            <Edit3 className="h-3 w-3 mr-1" aria-hidden="true" /> Edit
          </button>
          <button
            onClick={onDelete}
            className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
          >
            <Trash2 className="h-3 w-3 mr-1" aria-hidden="true" /> Delete
          </button>
        </div>
      </td>
    </>
  );
}

function EditRow({
  item,
  editTitle,
  editSlug,
  editCategory,
  editOrder,
  editIsPublished,
  editImageUrl,
  editAlt,
  setEditTitle,
  setEditSlug,
  setEditCategory,
  setEditOrder,
  setEditIsPublished,
  setEditImageUrl,
  setEditAlt,
  onSubmit,
  onCancel,
  onTriggerUpload,
  onFileSelected,
  saving,
  categories,
  inputIdPrefix,
}) {
  const previewUrl = editImageUrl || item.image?.asset?.url || '';
  return (
    <>
      <td className="px-6 py-4">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt={editAlt || item.title}
            className="h-16 w-16 object-cover object-top rounded border border-[#E6DACB]"
          />
        ) : (
          <div className="h-16 w-16 flex items-center justify-center rounded border border-[#E6DACB] bg-[#F3ECE1]/50 text-[#B08D57]">
            <Image className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
        <div className="mt-2 space-y-1">
          <button
            type="button"
            onClick={onTriggerUpload}
            disabled={saving}
            className="inline-flex w-full items-center justify-center min-h-8 px-2 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.14em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] disabled:opacity-40 transition-colors"
          >
            <Upload className="h-3 w-3 mr-1" aria-hidden="true" /> Replace
          </button>
          <input
            id={`file-input-${inputIdPrefix}`}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFileSelected}
          />
        </div>
      </td>
      <td className="px-6 py-4 space-y-1.5">
        <input
          aria-label="Photo title"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          placeholder="Title"
          className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
        />
        <input
          aria-label="Edit portfolio alt text"
          value={editAlt}
          onChange={(e) => setEditAlt(e.target.value)}
          placeholder="Describe the image"
          className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#4E4842] focus:outline-none focus:border-[#8A6938]"
        />
      </td>
      <td className="px-6 py-4 space-y-1.5">
        <input
          aria-label="Photo slug"
          value={editSlug}
          onChange={(e) => setEditSlug(e.target.value)}
          placeholder="Slug"
          className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
        />
        <input
          value={editImageUrl}
          onChange={(e) => { setEditImageUrl(e.target.value); setEditAlt(''); }}
          placeholder="Image URL"
          className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-1.5 text-xs text-[#4E4842] focus:outline-none focus:border-[#8A6938]"
        />
      </td>
      <td className="px-6 py-4">
        <select
          aria-label="Photo category"
          value={editCategory}
          onChange={(e) => setEditCategory(e.target.value)}
          className="w-full border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </td>
      <td className="px-6 py-4">
        <input
          type="number"
          aria-label="Display order"
          value={editOrder}
          onChange={(e) => setEditOrder(e.target.value)}
          className="w-20 border border-[#C8B49E] bg-[#FAF7F2] px-3 py-2 text-sm text-[#161412] focus:outline-none focus:border-[#8A6938]"
        />
      </td>
      <td className="px-6 py-4">
        <label className="flex items-center gap-2 text-xs text-[#4E4842] cursor-pointer">
          <input
            type="checkbox"
            checked={editIsPublished}
            onChange={(e) => setEditIsPublished(e.target.checked)}
          />
          {editIsPublished ? 'Live' : 'Hidden'}
        </label>
      </td>
      <td className="px-6 py-4">
        <div className="flex gap-2">
          <button
            onClick={onSubmit}
            disabled={saving}
            className="inline-flex items-center min-h-9 px-3 py-1.5 border border-[#161412] bg-[#161412] text-[10px] font-medium uppercase tracking-[0.16em] text-[#FAF7F2] disabled:opacity-40 hover:bg-[#8A6938] transition-colors"
          >
            <Save className="h-3 w-3 mr-1" aria-hidden="true" /> Save
          </button>
          <button
            onClick={onCancel}
            className="min-h-9 px-3 py-1.5 border border-[#C8B49E] bg-[#FAF7F2] text-[10px] font-medium uppercase tracking-[0.16em] text-[#2A1E17] hover:bg-[#161412] hover:text-[#FAF7F2] transition-colors"
          >
            Cancel
          </button>
        </div>
      </td>
    </>
  );
}
