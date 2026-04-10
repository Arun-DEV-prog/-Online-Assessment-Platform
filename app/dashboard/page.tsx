'use client';

import React, { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import { DashboardHeader, TestCard } from '@/components/dashboard';
import axiosClient from '@/lib/axiosClient';
import { OnlineTest } from '@/types/test';

interface TestWithStatus extends OnlineTest {
  completedTests?: any[];
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const router = useRouter();
  const [tests, setTests] = useState<TestWithStatus[]>([]);
  const [completedTests, setCompletedTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [startingTestId, setStartingTestId] = useState<string | null>(null);

  // Redirect to signin if not authenticated, or to employer dashboard if user is employer
  useEffect(() => {
    if (!user) {
      router.push('/signin');
      return;
    }

    // If user is employer or admin, redirect to employer dashboard
    if (user.role === 'employer' || user.role === 'admin') {
      router.push('/employer');
      return;
    }
  }, [user, router]);

  // Fetch tests and completed tests
  useEffect(() => {
    const fetchTests = async () => {
      try {
        setLoading(true);
        
        // Fetch available tests (published tests for candidates)
        const testsResponse = await axiosClient.get(`/tests?page=${currentPage}&pageSize=8`);
        const testsData = testsResponse.data.data || [];
        
        console.log('Tests fetched:', testsData);
        
        // Fetch completed tests for this user
        let results: any[] = [];
        try {
          const resultsResponse = await axiosClient.get('/test-results?page=1&pageSize=100');
          results = resultsResponse.data.data || [];
          console.log('Completed tests:', results);
        } catch (err) {
          console.warn('Could not fetch completed tests:', err);
        }

        setCompletedTests(results);

        // Map status to tests
        const testsWithStatus = testsData.map((test: OnlineTest) => {
          const completedTest = results.find(
            (r: any) => {
              const testIdStr = typeof r.testId === 'string' ? r.testId : r.testId?._id;
              return testIdStr === test._id || testIdStr === test.id;
            }
          );
          
          return {
            ...test,
            id: test._id || test.id,
            status: completedTest 
              ? 'completed' 
              : 'available',
            score: completedTest?.percentage,
            startedAt: completedTest?.startedAt,
          };
        });

        console.log('Tests with status:', testsWithStatus);
        setTests(testsWithStatus);
        setTotalPages(Math.ceil((testsResponse.data.pagination?.total || testsData.length) / 8));
      } catch (error: unknown) {
        console.error('Error fetching tests:', error);
        const errorMsg = error instanceof Error ? error.message : 'Failed to load tests';
        // Don't block UI - just log the error
        setTests([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTests();
  }, [currentPage]);

  // Handle search
  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);

    if (!query.trim()) {
      // Reset to all tests
      const response = await axiosClient.get('/tests?isEmployer=false&page=1');
      if (response.data.data) {
        setTests(response.data.data);
        setTotalPages(Math.ceil((response.data.pagination?.total || 8) / 8));
      }
      return;
    }

    try {
      const response = await axiosClient.get(`/tests/search?q=${encodeURIComponent(query)}`);
      if (response.data.data) {
        setTests(response.data.data);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  // Handle test start
  const handleStartTest = async (testId: string) => {
    try {
      setStartingTestId(testId);
      // Redirect to test page  - will start test there
      router.push(`/test/${testId}`);
    } catch (error) {
      console.error('Error starting test:', error);
      setStartingTestId(null);
    }
  };

  // Handle logout
  const handleLogout = () => {
    logout();
    router.push('/signin');
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <DashboardHeader userName={user.name} userRefId={user.id} onLogout={handleLogout} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Online Tests</h1>

        {/* Search Bar */}
        <div className="mb-12">
          <div className="relative max-w-xl">
            <input
              type="text"
              placeholder="Search by exam title"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-6 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Tests Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mb-12">
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 animate-pulse">
                <div className="h-20 bg-gray-200 rounded mb-4" />
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-4 bg-gray-200 rounded" />
              </div>
            ))
          ) : tests.length > 0 ? (
            tests.map((test) => (
              <TestCard
                key={test._id || test.id}
                test={test}
                onStart={handleStartTest}
                isLoading={startingTestId === (test._id || test.id)}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-600">No tests found</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-200 pt-6">
            {/* Previous Button */}
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>

            {/* Page Numbers */}
            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-lg font-medium transition ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            {/* Next Button */}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 text-gray-600 hover:text-gray-900 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>

            {/* Page Info */}
            <div className="text-sm text-gray-600">
              <span>Page {currentPage}</span>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm">Powered by</span>
              <div className="text-lg font-bold">AKIJ</div>
              <div className="text-xs">RESOURCE</div>
            </div>

            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="hover:text-blue-400 transition">
                Helpline
              </a>
              <a href="tel:+880801020202505" className="hover:text-blue-400 transition">
                +88 01020202505
              </a>
              <a href="mailto:support@akij.work" className="hover:text-blue-400 transition">
                support@akij.work
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
