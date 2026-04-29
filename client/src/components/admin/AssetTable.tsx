import { CollarStyle, CuffStyle, Fabric, getImageUrl } from '../../lib/api';

interface AssetTableProps {
  assets: CollarStyle[] | CuffStyle[] | Fabric[];
  folder: string;
  onDelete: (id: string) => void;
  isLoading?: boolean;
}

export function AssetTable({
  assets,
  folder,
  onDelete,
  isLoading,
}: AssetTableProps) {
  if (isLoading) {
    return <div className="p-8 text-center text-muted">Loading assets...</div>;
  }

  if (assets.length === 0) {
    return (
      <div className="p-8 text-center text-muted">No assets yet. Create one to get started.</div>
    );
  }

  return (
    <div className="overflow-x-auto bg-surface rounded-lg">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
              Image
            </th>
            <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
              Name
            </th>
            <th className="px-6 py-4 text-left font-ui text-xs uppercase text-muted">
              Description
            </th>
            <th className="px-6 py-4 text-right font-ui text-xs uppercase text-muted">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id} className="border-b border-border hover:bg-surface-raised">
              <td className="px-6 py-4">
                <img
                  src={getImageUrl(folder, asset.imageUrl)}
                  alt={asset.name}
                  className="w-12 h-12 rounded object-cover"
                />
              </td>
              <td className="px-6 py-4 font-body">{asset.name}</td>
              <td className="px-6 py-4 text-sm text-muted">
                {asset.description || '—'}
              </td>
              <td className="px-6 py-4 text-right">
                <button
                  onClick={() => {
                    if (
                      confirm(
                        `Are you sure you want to delete "${asset.name}"?`
                      )
                    ) {
                      onDelete(asset.id);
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
  );
}
