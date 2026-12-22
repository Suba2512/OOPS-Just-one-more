// Optional Firebase cloud-sync adapter.
// Game works 100% locally without any Firebase account or env vars.
// Never hardcode API keys or secrets here — configure via Vite env vars.

export interface CloudSyncStatus {
  configured: boolean;
  provider: 'firebase' | 'local';
}

export function getCloudSyncStatus(): CloudSyncStatus {
  const configured = Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
      import.meta.env.VITE_FIREBASE_PROJECT_ID &&
      import.meta.env.VITE_FIREBASE_APP_ID
  );
  return {
    configured,
    provider: configured ? 'firebase' : 'local',
  };
}
