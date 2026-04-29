import { useState } from 'react';
import { CollarStyle, CuffStyle, Fabric, CompositeImage, getImageUrl } from '../../lib/api';
import api from '../../lib/api';

interface CompositeMapperProps {
  collars: CollarStyle[];
  cuffs: CuffStyle[];
  fabrics: Fabric[];
  composites: CompositeImage[];
  onSuccess?: () => void;
}

export function CompositeMapper({
  collars,
  cuffs,
  fabrics,
  composites,
  onSuccess,
}: CompositeMapperProps) {
  const [formData, setFormData] = useState({
    collarId: '',
    cuffId: '',
    fabricId: '',
  });
  const [image, setImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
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

    if (!formData.collarId || !formData.cuffId || !formData.fabricId || !image) {
      setMessage({ type: 'error', text: 'All fields are required' });
      return;
    }

    setIsLoading(true);
    try {
      const data = new FormData();
      data.append('collarId', formData.collarId);
      data.append('cuffId', formData.cuffId);
      data.append('fabricId', formData.fabricId);
      data.append('image', image);

      await api.post('/composites', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setMessage({ type: 'success', text: 'Composite mapping created' });
      setFormData({ collarId: '', cuffId: '', fabricId: '' });
      setImage(null);
      (e.target as HTMLFormElement).reset();
      onSuccess?.();
    } catch (error: any) {
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to create mapping',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getCollarName = (id: string) =>
    collars.find((c) => c.id === id)?.name || 'Unknown';
  const getCuffName = (id: string) =>
    cuffs.find((c) => c.id === id)?.name || 'Unknown';
  const getFabricName = (id: string) =>
    fabrics.find((f) => f.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="bg-surface-raised p-8 rounded-lg">
        <h3 className="text-xl font-display mb-6 text-gold">
          Create Composite Mapping
        </h3>

        <div className="grid grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-ui text-muted mb-2">
              Collar Style *
            </label>
            <select
              name="collarId"
              value={formData.collarId}
              onChange={handleInputChange}
              className="w-full"
              required
            >
              <option value="">Select a collar</option>
              {collars.map((collar) => (
                <option key={collar.id} value={collar.id}>
                  {collar.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-ui text-muted mb-2">
              Cuff Style *
            </label>
            <select
              name="cuffId"
              value={formData.cuffId}
              onChange={handleInputChange}
              className="w-full"
              required
            >
              <option value="">Select a cuff</option>
              {cuffs.map((cuff) => (
                <option key={cuff.id} value={cuff.id}>
                  {cuff.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-ui text-muted mb-2">
              Fabric *
            </label>
            <select
              name="fabricId"
              value={formData.fabricId}
              onChange={handleInputChange}
              className="w-full"
              required
            >
              <option value="">Select a fabric</option>
              {fabrics.map((fabric) => (
                <option key={fabric.id} value={fabric.id}>
                  {fabric.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-ui text-muted mb-2">
            Composite Image *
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
            className={`p-3 rounded text-sm mb-4 ${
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
          {isLoading ? 'Saving...' : 'Save Mapping'}
        </button>
      </form>

      <div className="bg-surface-raised rounded-lg overflow-hidden">
        <h3 className="text-xl font-display p-8 pb-4 text-gold">
          Active Mappings
        </h3>

        {composites.length === 0 ? (
          <div className="p-8 text-center text-muted">
            No composite mappings yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
                    Image
                  </th>
                  <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
                    Collar
                  </th>
                  <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
                    Cuff
                  </th>
                  <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
                    Fabric
                  </th>
                  <th className="px-6 py-4 text-right font-ui text-xs uppercase text-muted">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {composites.map((composite) => (
                  <tr
                    key={composite.id}
                    className="border-b border-border hover:bg-surface"
                  >
                    <td className="px-6 py-4">
                      <img
                        src={getImageUrl('composites', composite.imageUrl)}
                        alt="Composite"
                        className="w-12 h-16 rounded object-cover"
                      />
                    </td>
                    <td className="px-6 py-4 font-body text-sm">
                      {getCollarName(composite.collarId)}
                    </td>
                    <td className="px-6 py-4 font-body text-sm">
                      {getCuffName(composite.cuffId)}
                    </td>
                    <td className="px-6 py-4 font-body text-sm">
                      {getFabricName(composite.fabricId)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          if (confirm('Delete this mapping?')) {
                            api.delete(`/composites/${composite.id}`).then(() => {
                              onSuccess?.();
                            });
                          }
                        }}
                        className="text-danger hover:text-red-400 font-ui text-sm"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
