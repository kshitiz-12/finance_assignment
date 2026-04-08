import { Platform } from 'react-native';

/** Space reserved for the custom bottom tab bar + FAB */
export const TAB_BAR_CONTENT_INSET = Platform.OS === 'web' ? 96 : 104;
