interface OptionCardProps {
  id: string;
  name: string;
  imageUrl: string;
  color?: string;
  selected: boolean;
  onSelect: (id: string) => void;
}

export function OptionCard({
  id,
  name,
  imageUrl,
  color,
  selected,
  onSelect,
}: OptionCardProps) {
  return (
    <button
      onClick={() => onSelect(id)}
      className={`flex-shrink-0 flex flex-col rounded-md overflow-hidden transition-all duration-200 transform hover:scale-103 ${
        selected
          ? 'border-2 border-gold shadow-[0_0_12px_rgba(201,168,76,0.25)]'
          : 'border border-border'
      }`}
      style={{
        width: '120px',
      }}
    >
      <div className="h-24 bg-surface overflow-hidden">
        {color ? (
          <div
            className="w-full h-full"
            style={{ backgroundColor: color }}
            title={name}
          />
        ) : (
          <img
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="px-2 py-2 bg-surface">
        <p className="font-body text-xs text-cream text-center leading-tight">
          {name}
        </p>
      </div>
    </button>
  );
}
