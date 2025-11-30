// API configuration
// Change this to your backend URL
// For Android emulator, use 'http://10.0.2.2:3000' instead of localhost
// For iOS simulator, use 'http://localhost:3000'
// For physical device, use your computer's IP address
import { Platform } from 'react-native';

const getApiBaseUrl = () => {
  if (__DEV__) {
    // For web browser, use 127.0.0.1 instead of localhost
    if (Platform.OS === 'web') {
      return 'http://127.0.0.1:3000';
    }
    // For Android emulator, use 10.0.2.2
    // For physical Android device, you'll need to use your computer's IP address
    // To find your IP: Windows: ipconfig, Mac/Linux: ifconfig
    // Then update this line: return 'http://YOUR_IP_ADDRESS:3000';
    if (Platform.OS === 'android') {
      // For physical Android device, use your computer's IP address
      // For Android emulator, use 'http://10.0.2.2:3000'
      return 'http://192.168.100.157:3000';
    }
    // iOS simulator
    return 'http://127.0.0.1:3000';
  }
  return 'https://api.faresmart.com';
};

export const API_BASE_URL = getApiBaseUrl();

export const API_TIMEOUT = 10000;

