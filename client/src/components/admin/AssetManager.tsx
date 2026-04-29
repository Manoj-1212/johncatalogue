import { useState } from 'react';
import api from '../../lib/api';

interface AssetManagerProps {
  endpoint: string;
  assetType: 'collar' | 'cuff' | 'fabric';
  onSuccess?: () => void;
}

export function AssetManager({
  endpoint,
  assetType,
  onSuccess,
}: AssetManagerProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    color: '',
  });
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      setMessage({ type: 'error', text: 'Please select an image' });
      return;
    }

    setIsLoading(true);
    try {
      const data = new FormData();
      data.append('name', formData.name);
      data.append('description', formData.description);
      if (assetType === 'fabric' && formData.color) {
        data.append('color', formData.color);
      }
      data.append('image', image);

      await api.post(`/${endpoint}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMessage({
        type: 'success',
        text: `${assetType} created successfully`,
      });
      setFormData({ name: '', description: '', color: '' });
      setImage(null);
      (e.target as HTMLFormElement).reset();
      onSuccess?.();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to create asset',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-surface-raised p-8 rounded-lg">
      <h3 className="text-xl font-display mb-6 text-gold capitalize">
        Add New {assetType}
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-ui text-muted mb-2">
            Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
            className="w-full"
          />
        </div>

        <div>
          <label className="block text-sm font-ui text-muted mb-2">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows={3}
            className="w-full"
          />
        </div>

        {assetType === 'fabric' && (
          <div>
            <label className="block text-sm font-ui text-muted mb-2">
              Color (hex)
            </label>
            <input
              type="text"
              name="color"
              placeholder="#FFFFFF"
              value={formData.color}
              onChange={handleInputChange}
              className="w-full"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-ui text-muted mb-2">
            Image *
          </label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleImageChange}
            className="w-full"
            required
          />
        </div>

        {message && (
          <div
            className={`p-3 rounded text-sm ${
              message.type === 'success'
                ? 'bg-success/20 text-success'
                : 'bg-danger/20 text-danger'
            }`}
          >
            {message.text}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-gold hover:bg-gold-light text-black font-ui font-500 py-2 px-4 rounded-md uppercase tracking-wider transition-all disabled:opacity-50"
        >
          {isLoading ? 'Uploading...' : 'Upload'}
        </button>
      </div>
    </form>
  );
}
