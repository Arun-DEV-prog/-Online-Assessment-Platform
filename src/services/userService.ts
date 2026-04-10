import axiosClient from '@/lib/axiosClient';
import { User, UserProfile } from '@/types/user';
import { ApiResponse } from '@/types/api';
import { TestsResponse } from '@/types/test';
import { LoginFormData, RegisterFormData } from '@/validation/userSchemas';

export const userService = {
  // Authentication
  login: async (data: LoginFormData): Promise<ApiResponse<{ user: User; token: string }>> => {
    const response = await axiosClient.post('/auth/login', data);
    return response.data;
  },

  register: async (data: RegisterFormData): Promise<ApiResponse<User>> => {
    const response = await axiosClient.post('/auth/register', data);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await axiosClient.post('/auth/logout');
  },

  // User profile
  getProfile: async (): Promise<ApiResponse<UserProfile>> => {
    const response = await axiosClient.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<ApiResponse<UserProfile>> => {
    const response = await axiosClient.put('/users/profile', data);
    return response.data;
  },

  getUserById: async (id: string): Promise<ApiResponse<User>> => {
    const response = await axiosClient.get(`/users/${id}`);
    return response.data;
  },

  // Tests
  getTests: async (page = 1, pageSize = 8): Promise<ApiResponse<TestsResponse>> => {
    const response = await axiosClient.get('/tests', {
      params: { page, pageSize },
    });
    return response.data;
  },

  searchTests: async (query: string, page = 1, pageSize = 8): Promise<ApiResponse<TestsResponse>> => {
    const response = await axiosClient.get('/tests/search', {
      params: { q: query, page, pageSize },
    });
    return response.data;
  },

  startTest: async (testId: string): Promise<ApiResponse> => {
    const response = await axiosClient.post(`/tests/${testId}/start`);
    return response.data;
  },

  // Employer - Test Management
  getEmployerTests: async (page = 1, pageSize = 10): Promise<ApiResponse<TestsResponse>> => {
    const response = await axiosClient.get('/tests', {
      params: { page, pageSize, isEmployer: true },
    });
    return response.data;
  },

  createTest: async (data: any): Promise<ApiResponse> => {
    const response = await axiosClient.post('/tests', data);
    return response.data;
  },

  getTest: async (testId: string): Promise<ApiResponse> => {
    const response = await axiosClient.get(`/tests/${testId}`);
    return response.data;
  },

  updateTest: async (testId: string, data: any): Promise<ApiResponse> => {
    const response = await axiosClient.put(`/tests/${testId}`, data);
    return response.data;
  },

  deleteTest: async (testId: string): Promise<ApiResponse> => {
    const response = await axiosClient.delete(`/tests/${testId}`);
    return response.data;
  },

  // Question Management
  getQuestions: async (testId: string): Promise<ApiResponse> => {
    const response = await axiosClient.get(`/tests/${testId}/questions`);
    return response.data;
  },

  addQuestion: async (testId: string, data: any): Promise<ApiResponse> => {
    const response = await axiosClient.post(`/tests/${testId}/questions`, data);
    return response.data;
  },

  updateQuestion: async (testId: string, questionId: string, data: any): Promise<ApiResponse> => {
    const response = await axiosClient.put(`/tests/${testId}/questions/${questionId}`, data);
    return response.data;
  },

  deleteQuestion: async (testId: string, questionId: string): Promise<ApiResponse> => {
    const response = await axiosClient.delete(`/tests/${testId}/questions/${questionId}`);
    return response.data;
  },
};
