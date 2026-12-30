'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminSidebar } from '@/app/components/admin/AdminSidebar';
import { addProduct } from '@/app/services/productService';
import { uploadImage } from '@/app/services/uploadService';
import { Plus, X, Upload, Trash2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';

const PRESET_CATEGORIES = ['Dresses', 'Bags', 'Shoes', 'Accessories', 'Jewelry'];

type Feedback = { type: 'success' | 'error'; message: string } | null;

export default function AdminProductsPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
    sizes: [] as string[],
    colors: [] as string[],
    inStock: true,
    featured: false,
  });
  const [newSize, setNewSize] = useState('');
  const [newColor, setNewColor] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState('');
  const [feedback, setFeedback] = useState<Feedback>(null);

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    } else {
      router.push('/admin');
    }
  }, [router]);

  // Auto-dismiss feedback
  useEffect(() => {
    if (!feedback) return;
    const t = setTimeout(() => setFeedback(null), 4000);
    return () => clearTimeout(t);
  }, [feedback]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', message: 'Please select an image file.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback({ type: 'error', message: 'Image must be under 5MB.' });
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleUploadImage = async () => {
    if (!imageFile) {
      setFeedback({ type: 'error', message: 'Select an image first.' });
      return;
    }
    setUploadingImage(true);
    try {
      const url = await uploadImage(imageFile);
      setFormData((f) => ({ ...f, image: url }));
      setImageFile(null);
      setImagePreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setFeedback({ type: 'success', message: 'Image uploaded.' });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: `Upload failed: ${err?.message || 'Unknown error'}`,
      });
    }
    setUploadingImage(false);
  };

  const handleAddSize = () => {
    const v = newSize.trim();
    if (v && !formData.sizes.includes(v)) {
      setFormData((f) => ({ ...f, sizes: [...f.sizes, v] }));
      setNewSize('');
    }
  };

  const handleRemoveSize = (size: string) => {
    setFormData((f) => ({ ...f, sizes: f.sizes.filter((s) => s !== size) }));
  };

  const handleAddColor = () => {
    const v = newColor.trim();
    if (v && !formData.colors.includes(v)) {
      setFormData((f) => ({ ...f, colors: [...f.colors, v] }));
      setNewColor('');
    }
  };

  const handleRemoveColor = (color: string) => {
    setFormData((f) => ({ ...f, colors: f.colors.filter((c) => c !== color) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.category || !formData.price || !formData.description) {
      setFeedback({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }
    if (!formData.image) {
      setFeedback({ type: 'error', message: 'Upload a product image first.' });
      return;
    }

    setSaving(true);
    try {
      const result = await addProduct({
        name: formData.name.trim(),
        category: formData.category,
        price: parseInt(formData.price, 10) || 0,
        description: formData.description.trim(),
        image: formData.image,
        sizes: formData.sizes,
        colors: formData.colors,
        inStock: formData.inStock,
        featured: formData.featured,
      });

      if (result.success) {
        setFormData({
          name: '',
          category: '',
          price: '',
          description: '',
          image: '',
          sizes: [],
          colors: [],
          inStock: true,
          featured: false,
        });
        setImagePreview('');
        setImageFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setFeedback({ type: 'success', message: 'Product added.' });
      } else {
        setFeedback({ type: 'error', message: 'Could not save product. Try again.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Unexpected error.' });
    }
    setSaving(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/admin');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar onLogout={handleLogout} />

      <main className="lg:ml-64 p-6">
        <div className="max-w-3xl mx-auto">
          <Link
            href="/admin-products/list"
            className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900 transition-colors mb-4"
          >
            <ArrowLeft size={14} />
            Back to products
          </Link>

          <div className="mb-6">
            <h1 className="text-2xl font-semibold text-ink-900">Add product</h1>
            <p className="mt-1 text-sm text-ink-500">
              Fill in the details below. Fields marked * are required.
            </p>
          </div>

          {/* Feedback banner */}
          {feedback && (
            <div
              role={feedback.type === 'error' ? 'alert' : 'status'}
              className={`mb-4 flex items-start gap-2.5 p-3 rounded-lg border text-sm ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle size={16} className="flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-surface rounded-xl border border-border p-5 sm:p-6 space-y-5"
          >
            {/* Name */}
            <div>
              <label htmlFor="p-name" className="block text-sm font-medium text-ink-800 mb-1.5">
                Product name *
              </label>
              <input
                id="p-name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                placeholder="e.g. Canvas tote bag"
                required
              />
            </div>

            {/* Category + Price */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="p-category" className="block text-sm font-medium text-ink-800 mb-1.5">
                  Category *
                </label>
                <select
                  id="p-category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-border bg-surface focus:border-brand-500 focus:outline-none transition-colors text-ink-800"
                  required
                >
                  <option value="">Select…</option>
                  {PRESET_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="p-price" className="block text-sm font-medium text-ink-800 mb-1.5">
                  Price (₦) *
                </label>
                <input
                  id="p-price"
                  type="number"
                  min="0"
                  step="1"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400 tabular-nums"
                  placeholder="e.g. 25000"
                  required
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label htmlFor="p-desc" className="block text-sm font-medium text-ink-800 mb-1.5">
                Description *
              </label>
              <textarea
                id="p-desc"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400 resize-y"
                placeholder="What should a customer know about it?"
                required
              />
            </div>

            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-ink-800 mb-1.5">
                Product image *
              </label>

              {formData.image ? (
                <div className="relative rounded-lg border border-border overflow-hidden bg-ink-50">
                  <img
                    src={formData.image}
                    alt="Product preview"
                    className="w-full h-56 object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: '' })}
                    aria-label="Remove image"
                    className="absolute top-2 right-2 p-1.5 bg-surface border border-border text-ink-700 hover:text-red-600 hover:border-red-200 rounded-md shadow-soft transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border bg-ink-50/50 p-6">
                  {imagePreview ? (
                    <div className="space-y-3">
                      <img
                        src={imagePreview}
                        alt="Selected preview"
                        className="w-full h-44 object-contain rounded-md bg-surface"
                      />
                      <div className="flex gap-2 justify-center">
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview('');
                            setImageFile(null);
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="px-3 py-1.5 text-sm rounded-md border border-border text-ink-700 hover:bg-surface transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleUploadImage}
                          disabled={uploadingImage}
                          className="px-3 py-1.5 text-sm font-medium rounded-md bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
                        >
                          {uploadingImage ? 'Uploading…' : 'Upload image'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-6 flex flex-col items-center gap-2 text-center"
                      >
                        <Upload size={22} className="text-ink-400" />
                        <span className="text-sm font-medium text-ink-700">
                          Choose an image
                        </span>
                        <span className="text-xs text-ink-500">
                          PNG, JPG or WEBP — up to 5MB
                        </span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Sizes */}
            <div>
              <label className="block text-sm font-medium text-ink-800 mb-1.5">
                Sizes
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSize}
                  onChange={(e) => setNewSize(e.target.value)}
                  placeholder="e.g. M"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSize();
                    }
                  }}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                />
                <button
                  type="button"
                  onClick={handleAddSize}
                  aria-label="Add size"
                  className="px-3 py-2 rounded-lg border border-border text-ink-700 hover:bg-ink-50 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              {formData.sizes.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 mt-2">
                  {formData.sizes.map((size) => (
                    <li
                      key={size}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-ink-100 text-ink-700 rounded-md text-xs font-medium"
                    >
                      {size}
                      <button
                        type="button"
                        onClick={() => handleRemoveSize(size)}
                        aria-label={`Remove size ${size}`}
                        className="text-ink-500 hover:text-red-600 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Colors */}
            <div>
              <label className="block text-sm font-medium text-ink-800 mb-1.5">
                Colors
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  placeholder="e.g. Red"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddColor();
                    }
                  }}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-border focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                />
                <button
                  type="button"
                  onClick={handleAddColor}
                  aria-label="Add color"
                  className="px-3 py-2 rounded-lg border border-border text-ink-700 hover:bg-ink-50 transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
              {formData.colors.length > 0 && (
                <ul className="flex flex-wrap gap-1.5 mt-2">
                  {formData.colors.map((color) => (
                    <li
                      key={color}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-ink-100 text-ink-700 rounded-md text-xs font-medium"
                    >
                      {color}
                      <button
                        type="button"
                        onClick={() => handleRemoveColor(color)}
                        aria-label={`Remove color ${color}`}
                        className="text-ink-500 hover:text-red-600 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Toggles */}
            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.inStock}
                  onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                  className="w-4 h-4 accent-brand-600"
                />
                <span className="text-sm text-ink-700">In stock</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 accent-brand-600"
                />
                <span className="text-sm text-ink-700">Featured on homepage</span>
              </label>
            </div>

            {/* Submit */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {saving ? 'Saving…' : 'Add product'}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}