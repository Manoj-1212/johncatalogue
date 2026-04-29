import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { useAdminStore } from '../store/adminStore';
import { AssetManager } from '../components/admin/AssetManager';
import { AssetTable } from '../components/admin/AssetTable';
import { CompositeMapper } from '../components/admin/CompositeMapper';
import { CollarStyle, CuffStyle, Fabric, CompositeImage } from '../lib/api';

type TabType = 'collars' | 'cuffs' | 'fabrics' | 'composites';

export function AdminPortal() {
  const navigate = useNavigate();
  const logout = useAdminStore((state) => state.logout);
  const [activeTab, setActiveTab] = useState<TabType>('collars');
  const [refreshKey, setRefreshKey] = useState(0);

  const collarsQuery = useQuery({
    queryKey: ['collars', refreshKey],
    queryFn: async () => {
      const { data } = await api.get<CollarStyle[]>('/collars');
      return data;
    },
  });

  const cuffsQuery = useQuery({
    queryKey: ['cuffs', refreshKey],
    queryFn: async () => {
      const { data } = await api.get<CuffStyle[]>('/cuffs');
      return data;
    },
  });

  const fabricsQuery = useQuery({
    queryKey: ['fabrics', refreshKey],
    queryFn: async () => {
      const { data } = await api.get<Fabric[]>('/fabrics');
      return data;
    },
  });

  const compositesQuery = useQuery({
    queryKey: ['composites', refreshKey],
    queryFn: async () => {
      const { data } = await api.get<CompositeImage[]>('/composites');
      return data;
    },
  });

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleDeleteCollar = async (id: string) => {
    try {
      await api.delete(`/collars/${id}`);
      handleRefresh();
    } catch (error) {
      alert('Failed to delete collar');
    }
  };

  const handleDeleteCuff = async (id: string) => {
    try {
      await api.delete(`/cuffs/${id}`);
      handleRefresh();
    } catch (error) {
      alert('Failed to delete cuff');
    }
  };

  const handleDeleteFabric = async (id: string) => {
    try {
      await api.delete(`/fabrics/${id}`);
      handleRefresh();
    } catch (error) {
      alert('Failed to delete fabric');
    }
  };

  return (
    <div className="flex-1 flex flex-col lg:flex-row gap-0">
      {/* Sidebar */}
      <div className="bg-surface border-b lg:border-b-0 lg:border-r border-border w-full lg:w-64 flex-shrink-0">
        <div className="p-6 border-b border-border">
          <div className="text-center">
            <h2 className="font-display text-lg text-gold">Admin Portal</h2>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {[
            { id: 'collars' as TabType, label: 'Collar Styles' },
            { id: 'cuffs' as TabType, label: 'Cuff Styles' },
            { id: 'fabrics' as TabType, label: 'Fabrics' },
            { id: 'composites' as TabType, label: 'Composite Mappings' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full text-left px-4 py-2 rounded font-ui text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-surface-raised border-l-2 border-gold text-gold'
                  : 'text-muted hover:text-cream'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 rounded font-ui text-sm text-muted hover:text-danger transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 p-8 overflow-y-auto">
        {activeTab === 'collars' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl text-gold mb-6">
                Collar Styles
              </h2>
              <AssetManager
                endpoint="collars"
                assetType="collar"
                onSuccess={handleRefresh}
              />
            </div>
            <div>
              <h2 className="font-display text-xl text-gold mb-4">
                Existing Collars
              </h2>
              <AssetTable
                assets={collarsQuery.data || []}
                folder="collars"
                onDelete={handleDeleteCollar}
                isLoading={collarsQuery.isLoading}
              />
            </div>
          </div>
        )}

        {activeTab === 'cuffs' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl text-gold mb-6">Cuff Styles</h2>
              <AssetManager
                endpoint="cuffs"
                assetType="cuff"
                onSuccess={handleRefresh}
              />
            </div>
            <div>
              <h2 className="font-display text-xl text-gold mb-4">
                Existing Cuffs
              </h2>
              <AssetTable
                assets={cuffsQuery.data || []}
                folder="cuffs"
                onDelete={handleDeleteCuff}
                isLoading={cuffsQuery.isLoading}
              />
            </div>
          </div>
        )}

        {activeTab === 'fabrics' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-2xl text-gold mb-6">Fabrics</h2>
              <AssetManager
                endpoint="fabrics"
                assetType="fabric"
                onSuccess={handleRefresh}
              />
            </div>
            <div>
              <h2 className="font-display text-xl text-gold mb-4">
                Existing Fabrics
              </h2>
              <AssetTable
                assets={fabricsQuery.data || []}
                folder="fabrics"
                onDelete={handleDeleteFabric}
                isLoading={fabricsQuery.isLoading}
              />
            </div>
          </div>
        )}

        {activeTab === 'composites' && (
          <div>
            <h2 className="font-display text-2xl text-gold mb-6">
              Composite Mappings
            </h2>
            <CompositeMapper
              collars={collarsQuery.data || []}
              cuffs={cuffsQuery.data || []}
              fabrics={fabricsQuery.data || []}
              composites={compositesQuery.data || []}
              onSuccess={handleRefresh}
            />
          </div>
        )}
      </div>
    </div>
  );
}
