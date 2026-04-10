/**
 * API Client Configuration and Interceptors
 * 
 * This module sets up Axios with:
 * - Base URL from environment
 * - Request interceptor to add auth token
 * - Response interceptor to handle errors
 * - Auto logout on 401 Unauthorized
 */

export { default } from '@/lib/axiosClient';
