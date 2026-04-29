import { OptionCard } from './OptionCard';
import { CollarStyle, CuffStyle, Fabric, getImageUrl } from '../../lib/api';

interface OptionSelectorProps {
  label: string;
  options: CollarStyle[] | CuffStyle[] | Fabric[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
  folder: string;
}

export function OptionSelector({
  label,
  options,
  selectedId,
  onSelect,
  folder,
}: OptionSelectorProps) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="font-ui text-xs uppercase tracking-widest text-muted">
        {label}
      </h3>

      <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
        {options.map((option) => (
          <OptionCard
            key={option.id}
            id={option.id}
            name={option.name}
            imageUrl={getImageUrl(folder, option.imageUrl)}
            color={'color' in option ? option.color : undefined}
            selected={selectedId === option.id}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
