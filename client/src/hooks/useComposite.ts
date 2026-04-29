import { useQuery } from '@tanstack/react-query';
import api, { CompositeImage, getImageUrl } from '../lib/api';

export interface UseCompositeProps {
  collarId?: string | null;
  cuffId?: string | null;
  fabricId?: string | null;
}

export function useComposite({
  collarId,
  cuffId,
  fabricId,
}: UseCompositeProps) {
  const enabled = !!(collarId && cuffId && fabricId);

  const query = useQuery({
    queryKey: ['composite', collarId, cuffId, fabricId],
    queryFn: async () => {
      const { data } = await api.get<CompositeImage>('/composites', {
        params: { collarId, cuffId, fabricId },
      });
      return getImageUrl('composites', data.imageUrl);
    },
    enabled,
    retry: false,
  });

  return {
    imageUrl: query.data || null,
    isLoading: query.isLoading,
    notFound: query.isError,
    error: query.error,
  };
}
