export * from 'react-native-web';

// Mock PlatformColor which is missing in react-native-web but used by @fluentui/react-native
export const PlatformColor = (...args: any[]) => {
  return 'transparent'; // Fallback for unsupported native colors on the web
};

// Mock TurboModuleRegistry which is missing in react-native-web but used by react-native-svg
export const TurboModuleRegistry = {
  get: (name: string) => null,
  getEnforcing: (name: string) => null,
};
