declare module 'vite-env' {
  interface ImportMetaEnv {
    VITE_API_URL: string;
  }

  interface ImportMeta {
    readonly env: ImportMetaEnv;
  }
}
