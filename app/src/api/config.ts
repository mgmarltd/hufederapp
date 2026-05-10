import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Resolution order:
// 1. EXPO_PUBLIC_API_URL env var (set this for staging/prod builds)
// 2. The host the Metro bundler is reachable on (works for real-device + Expo Go)
// 3. Platform-specific localhost fallback (iOS sim: localhost, Android emu: 10.0.2.2)
function deriveBaseUrl(): string {
  const env = process.env.EXPO_PUBLIC_API_URL;
  if (env) return env;

  const expoConfig = (Constants as any).expoConfig || (Constants as any).manifest;
  const hostUri: string | undefined =
    expoConfig?.hostUri || (Constants as any).manifest?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host) return `http://${host}:4000`;
  }

  if (Platform.OS === 'android') return 'http://10.0.2.2:4000';
  return 'http://localhost:4000';
}

export const API_BASE = deriveBaseUrl() + '/api/v1';
