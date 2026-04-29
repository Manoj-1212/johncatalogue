import { useQuery } from '@tanstack/react-query';
import api, { CollarStyle, CuffStyle, Fabric } from '../lib/api';

export function useAssets() {
  const collars = useQuery({
    queryKey: ['collars'],
    queryFn: async () => {
      const { data } = await api.get<CollarStyle[]>('/collars');
      return data;
    },
  });

  const cuffs = useQuery({
    queryKey: ['cuffs'],
    queryFn: async () => {
      const { data } = await api.get<CuffStyle[]>('/cuffs');
      return data;
    },
  });

  const fabrics = useQuery({
    queryKey: ['fabrics'],
    queryFn: async () => {
      const { data } = await api.get<Fabric[]>('/fabrics');
      return data;
    },
  });

  const isLoading = collars.isLoading || cuffs.isLoading || fabrics.isLoading;
  const error = collars.error || cuffs.error || fabrics.error;

  return {
    collars: collars.data || [],
    cuffs: cuffs.data || [],
    fabrics: fabrics.data || [],
    isLoading,
    error,
  };
}
