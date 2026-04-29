import { create } from 'zustand';

interface ConfigState {
  selectedCollarId: string | null;
  selectedCuffId: string | null;
  selectedFabricId: string | null;
  compositeImageUrl: string | null;
  isLoading: boolean;

  setCollar: (id: string) => void;
  setCuff: (id: string) => void;
  setFabric: (id: string) => void;
  setCompositeImageUrl: (url: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  resetConfig: () => void;
}

export const useConfigStore = create<ConfigState>((set) => ({
  selectedCollarId: null,
  selectedCuffId: null,
  selectedFabricId: null,
  compositeImageUrl: null,
  isLoading: false,

  setCollar: (id) => set({ selectedCollarId: id }),
  setCuff: (id) => set({ selectedCuffId: id }),
  setFabric: (id) => set({ selectedFabricId: id }),
  setCompositeImageUrl: (url) => set({ compositeImageUrl: url }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  resetConfig: () =>
    set({
      selectedCollarId: null,
      selectedCuffId: null,
      selectedFabricId: null,
      compositeImageUrl: null,
      isLoading: false,
    }),
}));
