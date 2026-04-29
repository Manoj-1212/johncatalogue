import { useEffect } from 'react';
import { useComposite } from '../../hooks/useComposite';

interface ShirtCanvasProps {
  collarId?: string | null;
  cuffId?: string | null;
  fabricId?: string | null;
}

export function ShirtCanvas({
  collarId,
  cuffId,
  fabricId,
}: ShirtCanvasProps) {
  const { imageUrl, isLoading, notFound } = useComposite({
    collarId,
    cuffId,
    fabricId,
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="relative bg-surface rounded-lg border border-border overflow-hidden w-full aspect-[3/4]">
        {isLoading && (
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface-raised to-surface animate-pulse" />
        )}

        {notFound && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface">
            <svg
              className="w-24 h-32 text-muted mb-4 opacity-50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"
              />
            </svg>
            <p className="text-muted text-center font-body text-sm px-6">
              Preview coming soon — contact us to enquire about this combination
            </p>
          </div>
        )}

        {imageUrl && !notFound && (
          <img
            src={imageUrl}
            alt="Shirt preview"
            className="w-full h-full object-contain transition-opacity duration-300"
          />
        )}
      </div>

      {collarId && cuffId && fabricId && (
        <a
          href={`mailto:bespoke@johntailor.com?subject=Custom%20Shirt%20Enquiry`}
          className="w-full bg-gold hover:bg-gold-light text-black font-ui font-500 py-3 px-6 rounded-md uppercase tracking-wider transition-all duration-200 transform hover:scale-105"
        >
          Request This Shirt
        </a>
      )}
    </div>
  );
}
