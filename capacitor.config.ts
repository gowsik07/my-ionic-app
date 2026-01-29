import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mountzion.connect',
  appName: 'Mount Zion Connect',
  webDir: 'out',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
    },
    Storage: {
      group: 'group.com.mountzion.connect'
    }
  }
};

export default config;
