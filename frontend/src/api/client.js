import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// We dynamically get the base URL. If running in Expo Go from iPhone, it needs the PC's local IP on the same network.
export const API_BASE_URL = 'http://172.20.10.3:3000/api';
export const API_ROOT_URL = 'http://172.20.10.3:3000'; // For images

const client = axios.create({
    baseURL: API_BASE_URL,
});

// Interceptor to add JWT
client.interceptors.request.use(async (config) => {
    const token = await SecureStore.getItemAsync('jwt_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default client;
