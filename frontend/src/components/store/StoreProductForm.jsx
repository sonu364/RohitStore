import { useState, useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { validateProductForm, normalizeProductPayload } from '../../utils/validators';
import { getCurrencyCode } from '../../utils/formatters';

export function StoreProductForm({
  mode = 'create',
  initialValues = {
    prodId: '',
    name: '',
    price: '',
    brand: '',
    description: '',
    imageUrl: '',
  },
  existingIds = [],
  submitting = false,
  apiError = null,
  onSubmit,
  onCancel,
}) {
  const isEdit = mode === 'edit';
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setValues(initialValues);
    setErrors({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialValues.prodId, initialValues.name, initialValues.price]);

  const handleChange = (field) => (e) => {
    const val = e.target.value;
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, imageUrl: 'Please select a valid image file (JPG, PNG, WEBP).' }));
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, imageUrl: 'Image size must be under 2 MB.' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setValues((prev) => ({ ...prev, imageUrl: String(reader.result || '') }));
      setErrors((prev) => ({ ...prev, imageUrl: undefined }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validateProductForm(values, { isEdit, existingIds });
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const apiPayload = normalizeProductPayload(values);
    const meta = {
      brand: values.brand?.trim() || '',
      description: values.description?.trim() || '',
      imageUrl: values.imageUrl?.trim() || '',
    };
    await onSubmit?.(apiPayload, meta);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="box-card mx-auto max-w-lg space-y-4 p-6">
      {apiError && (
        <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          <strong>{apiError.title}:</strong> {apiError.message}
        </div>
      )}

      <div>
        <label htmlFor="prodId" className="mb-1 block text-xs font-medium text-slate-700">
          Product ID *
        </label>
        <input
          id="prodId"
          type="number"
          min="1"
          step="1"
          placeholder="e.g. 101"
          value={values.prodId}
          onChange={handleChange('prodId')}
          disabled={isEdit || submitting}
          className="form-input"
        />
        {errors.prodId && <p className="mt-1 text-xs text-red-600">{errors.prodId}</p>}
      </div>

      <div>
        <label htmlFor="name" className="mb-1 block text-xs font-medium text-slate-700">
          Product Name *
        </label>
        <input
          id="name"
          type="text"
          placeholder="e.g. Wireless Mouse"
          value={values.name}
          onChange={handleChange('name')}
          disabled={submitting}
          className="form-input"
        />
        {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
      </div>

      <div>
        <label htmlFor="price" className="mb-1 block text-xs font-medium text-slate-700">
          Price ({getCurrencyCode()}) *
        </label>
        <input
          id="price"
          type="number"
          min="1"
          step="1"
          placeholder="e.g. 599"
          value={values.price}
          onChange={handleChange('price')}
          disabled={submitting}
          className="form-input"
        />
        {errors.price && <p className="mt-1 text-xs text-red-600">{errors.price}</p>}
      </div>

      <div className="space-y-4 border-t border-slate-200 pt-4">
        <p className="text-xs text-slate-500">
          Product Image &amp; Extra Details (saved in browser storage):
        </p>

        {/* Image Upload from Computer + URL */}
        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700">Product Image</span>

          <div className="flex flex-wrap items-center gap-2">
            <label className="btn-outline cursor-pointer py-1.5 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Upload from Computer
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {values.imageUrl && (
              <button
                type="button"
                onClick={() => setValues((prev) => ({ ...prev, imageUrl: '' }))}
                className="btn-outline py-1.5 text-xs text-red-600 hover:bg-red-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove Image
              </button>
            )}
          </div>

          <input
            id="imageUrl"
            type="url"
            placeholder="Or paste image URL (https://...)"
            value={values.imageUrl?.startsWith('data:') ? '' : values.imageUrl}
            onChange={handleChange('imageUrl')}
            className="form-input"
          />

          {errors.imageUrl && <p className="text-xs text-red-600">{errors.imageUrl}</p>}

          {values.imageUrl && (
            <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-50 p-2">
              <img
                src={values.imageUrl}
                alt="Product preview"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="brand" className="mb-1 block text-xs font-medium text-slate-700">
            Brand
          </label>
          <input
            id="brand"
            type="text"
            placeholder="e.g. Logitech, Sony"
            value={values.brand}
            onChange={handleChange('brand')}
            className="form-input"
          />
        </div>

        <div>
          <label htmlFor="description" className="mb-1 block text-xs font-medium text-slate-700">
            Description
          </label>
          <textarea
            id="description"
            rows={3}
            placeholder="Short product description"
            value={values.description}
            onChange={handleChange('description')}
            className="form-input resize-none"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} disabled={submitting} className="btn-outline">
          Cancel
        </button>
        <button type="submit" disabled={submitting} className="btn-blue">
          {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Save Product'}
        </button>
      </div>
    </form>
  );
}
