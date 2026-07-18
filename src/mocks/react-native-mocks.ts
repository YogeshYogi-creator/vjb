// Mocks for deep react-native imports used by @fluentui/react-native that react-native-web does not provide

export default function usePressability() {
  return null;
}

export function codegenNativeComponent() {
  return 'div';
}

export function codegenNativeCommands() {
  return {};
}
