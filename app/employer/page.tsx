'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useTestManagement } from '@/hooks/useTestManagement';
import { CreateTestForm } from '@/components/forms/CreateTestForm';
import { QuestionsManagement } from '@/components/forms/QuestionsManagement';
import { EmployerTestCard } from '@/components/dashboard/EmployerTestCard';
import { CandidateResults } from '@/components/dashboard';
import { Button } from '@/components/common';
import { OnlineTest } from '@/types/test';

interface CandidateDetail {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
    referenceId?: string;
  };
  score: number;
  totalMarks: number;
  percentage: number;
  isPassed: boolean;
  status: 'completed' | 'in-progress' | 'abandoned';
  completedAt?: Date;
  createdAt: Date;
}

export default function EmployerDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [view, setView] = useState<'dashboard' | 'create' | 'edit' | 'questions' | 'candidates' | 'candidate-details'>('dashboard');
  const [selectedTest, setSelectedTest] = useState<OnlineTest | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateDetail | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  const {
    tests,
    isLoading,
    error,
    fetchTests,
    createTest,
    updateTest,
    deleteTest,
  } = useTestManagement({
    onSuccess: (message) => {
      console.log(message);
      setIsFormOpen(false);
      // For edit operations, go back to dashboard
      // For create operations, the handleFormSubmit will navigate to questions
      if (view === 'edit') {
        setView('dashboard');
        setSelectedTest(null);
      }
    },
    onError: (error) => {
      console.error(error);
    },
  });

  const handleLogout = () => {
    logout();
    router.push('/signin');
  };

  useEffect(() => {
    // Check if user is authenticated
    if (!user) {
      router.push('/signin');
      return;
    }

    // Check if user has employer or admin role
    if (user.role !== 'employer' && user.role !== 'admin') {
      router.push('/dashboard');
      return;
    }

    // Fetch tests on mount only
    fetchTests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, router]);

  const handleCreateTest = () => {
    setSelectedTest(null);
    setView('create');
    setIsFormOpen(true);
  };

  const handleEditTest = (test: OnlineTest) => {
    setSelectedTest(test);
    setView('edit');
    setIsFormOpen(true);
  };

  const handleDeleteTest = async (testId: string) => {
    if (deleteConfirm === testId) {
      await deleteTest(testId);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(testId);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  };

  const handleManageQuestions = (testId: string) => {
    const test = tests.find((t) => t._id === testId);
    if (test) {
      setSelectedTest(test);
      setView('questions');
    }
  };

  const handleViewCandidates = (testId: string) => {
    const test = tests.find((t) => t._id === testId);
    if (test) {
      setSelectedTest(test);
      setView('candidates');
    }
  };

  const handleViewCandidateDetails = (resultId: string, candidate: CandidateDetail) => {
    setSelectedCandidate(candidate);
    setView('candidate-details');
  };

  const handleFormSubmit = async (data: Partial<OnlineTest>) => {
    try {
      if (view === 'create') {
        const createdTest = await createTest(data);
        // Navigate to questions management after creation
        if (createdTest) {
          setSelectedTest(createdTest);
          setView('questions');
        }
      } else if (view === 'edit' && selectedTest) {
        await updateTest(selectedTest._id!, data);
        setView('dashboard');
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const handleBackToList = () => {
    setView('dashboard');
    setSelectedTest(null);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Manage your online exams</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{user.name || user.email}</p>
                <p className="text-xs text-gray-600">{user.referenceId ? `Ref ID: ${user.referenceId}` : ''}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors duration-200"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'dashboard' && (
          <div className="space-y-6">
            {/* Top Bar with Title and Create Button */}
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-gray-900">Online Tests</h2>
              <Button variant="primary" size="lg" onClick={handleCreateTest}>
                Create Online Test
              </Button>
            </div>

            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search by exam title"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <svg
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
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
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
                {error}
              </div>
            )}

            {/* Tests Grid */}
            {isLoading && tests.length === 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white rounded-lg p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-6" />
                    <div className="space-y-2">
                      {[...Array(4)].map((_, j) => (
                        <div key={j} className="h-3 bg-gray-200 rounded w-full" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : tests.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                <p className="text-gray-600 mb-4">No tests created yet</p>
                <Button variant="primary" onClick={handleCreateTest}>
                  Create Your First Test
                </Button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {tests.map((test) => (
                    <EmployerTestCard
                      key={test._id}
                      test={test}
                      onEdit={handleEditTest}
                      onDelete={handleDeleteTest}
                      onManageQuestions={handleManageQuestions}
                      onViewCandidates={handleViewCandidates}
                      deleteConfirmId={deleteConfirm}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between pt-6">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-2 py-1 text-gray-400 disabled:cursor-not-allowed"
                    >
                      ‹
                    </button>
                    {[1, 2].map((page) => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 rounded ${
                          currentPage === page
                            ? 'bg-gray-300 text-gray-900'
                            : 'text-gray-600 hover:text-gray-900'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="px-2 py-1 text-gray-600 hover:text-gray-900"
                    >
                      ›
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">Online Test Per Page</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(parseInt(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="4">4</option>
                      <option value="8">8</option>
                      <option value="12">12</option>
                      <option value="16">16</option>
                    </select>
                    <button className="ml-2">
                      <svg
                        className="w-5 h-5 text-gray-600 hover:text-gray-900"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h12a1 1 0 011 1v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {(view === 'create' || view === 'edit') && isFormOpen && (
          <div className="bg-white rounded-lg shadow-lg border border-gray-200">
            <CreateTestForm
              initialData={view === 'edit' ? selectedTest || undefined : undefined}
              onSubmit={handleFormSubmit}
              onCancel={() => {
                setIsFormOpen(false);
                setView('dashboard');
                setSelectedTest(null);
              }}
            />
          </div>
        )}

        {view === 'questions' && selectedTest && (
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
            <QuestionsManagement
              testId={selectedTest._id!}
              onBack={handleBackToList}
            />
          </div>
        )}

        {view === 'candidates' && selectedTest && (
          <CandidateResults 
            test={selectedTest}
            onBack={handleBackToList}
            onViewDetails={handleViewCandidateDetails}
          />
        )}

        {view === 'candidate-details' && selectedCandidate && selectedTest && (
          <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-6">
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedCandidate.userId.name}</h2>
                  <p className="text-sm text-gray-600 mt-1">Exam: {selectedTest.title}</p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setView('candidates')}
                >
                  ← Back to Results
                </Button>
              </div>

              {/* Candidate Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Name</label>
                    <p className="text-lg text-gray-900 mt-1">{selectedCandidate.userId.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Email</label>
                    <p className="text-lg text-gray-900 mt-1">{selectedCandidate.userId.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Reference ID</label>
                    <p className="text-lg text-gray-900 mt-1">{selectedCandidate.userId.referenceId || 'N/A'}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Score</label>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{selectedCandidate.percentage.toFixed(1)}%</p>
                    <p className="text-xs text-gray-500">{selectedCandidate.score}/{selectedCandidate.totalMarks} marks</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Status</label>
                    <p className={`text-lg font-semibold mt-1 ${selectedCandidate.isPassed ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedCandidate.isPassed ? '✓ Passed' : '✗ Failed'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-gray-600">Exam Status</label>
                    <div className="mt-1">
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                        selectedCandidate.status === 'completed' ? 'bg-green-100 text-green-800' :
                        selectedCandidate.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {selectedCandidate.status === 'completed' ? 'Completed' :
                         selectedCandidate.status === 'in-progress' ? 'In Progress' :
                         'Abandoned'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-6 rounded-lg border border-gray-200">
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">{selectedTest.duration} min</p>
                  <p className="text-sm text-gray-600 mt-1">Exam Duration</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">{selectedTest.totalQuestions}</p>
                  <p className="text-sm text-gray-600 mt-1">Total Questions</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-gray-900">{selectedTest.passingScore}%</p>
                  <p className="text-sm text-gray-600 mt-1">Passing Score</p>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold">Completed on:</span> {new Date(selectedCandidate.completedAt || selectedCandidate.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
