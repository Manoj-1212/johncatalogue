import { useEffect } from 'react';
import { useConfigStore } from '../store/configStore';
import { useAssets } from '../hooks/useAssets';
import { ShirtCanvas } from '../components/catalogue/ShirtCanvas';
import { OptionSelector } from '../components/catalogue/OptionSelector';

export function Catalogue() {
  const {
    selectedCollarId,
    selectedCuffId,
    selectedFabricId,
    setCollar,
    setCuff,
    setFabric,
  } = useConfigStore();

  const { collars, cuffs, fabrics, isLoading } = useAssets();

  // Auto-select first items on load
  useEffect(() => {
    if (!selectedCollarId && collars.length > 0) {
      setCollar(collars[0].id);
    }
    if (!selectedCuffId && cuffs.length > 0) {
      setCuff(cuffs[0].id);
    }
    if (!selectedFabricId && fabrics.length > 0) {
      setFabric(fabrics[0].id);
    }
  }, [collars, cuffs, fabrics]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-muted">Loading catalogue...</div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      {/* Hero strip */}
      <div className="bg-surface border-b border-border py-4 mt-18">
        <div className="max-w-7xl mx-auto px-8 text-center">
          <h1 className="font-ui text-sm uppercase tracking-widest text-gold">
            Bespoke Shirt Configurator
          </h1>
        </div>
      </div>

      {/* Two-column layout */}
      <div className="max-w-7xl mx-auto px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left: Shirt Canvas */}
          <div className="lg:col-span-1">
            <ShirtCanvas
              collarId={selectedCollarId}
              cuffId={selectedCuffId}
              fabricId={selectedFabricId}
            />
          </div>

          {/* Right: Selectors and Summary */}
          <div className="lg:col-span-2 space-y-8">
            <OptionSelector
              label="Collar Style"
              options={collars}
              selectedId={selectedCollarId}
              onSelect={setCollar}
              folder="collars"
            />

            <OptionSelector
              label="Cuff Style"
              options={cuffs}
              selectedId={selectedCuffId}
              onSelect={setCuff}
              folder="cuffs"
            />

            <OptionSelector
              label="Fabric"
              options={fabrics}
              selectedId={selectedFabricId}
              onSelect={setFabric}
              folder="fabrics"
            />

            {/* Summary bar */}
            {selectedCollarId && selectedCuffId && selectedFabricId && (
              <div className="bg-surface-raised rounded-lg p-6 border border-border">
                <p className="font-body text-sm text-muted text-center">
                  <span className="text-cream">Collar:</span>{' '}
                  {collars.find((c) => c.id === selectedCollarId)?.name} ·{' '}
                  <span className="text-cream">Cuff:</span>{' '}
                  {cuffs.find((c) => c.id === selectedCuffId)?.name} ·{' '}
                  <span className="text-cream">Fabric:</span>{' '}
                  {fabrics.find((f) => f.id === selectedFabricId)?.name}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
