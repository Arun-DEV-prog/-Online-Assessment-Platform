'use client';

import React, { useState, useEffect } from 'react';
import axiosClient from '@/lib/axiosClient';
import { OnlineTest } from '@/types/test';

interface CandidateResult {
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
  startedAt: Date;
}

interface CandidateResultsProps {
  test: OnlineTest;
  onBack: () => void;
  onViewDetails?: (resultId: string, candidate: CandidateResult) => void;
}

export default function CandidateResults({ test, onBack, onViewDetails }: CandidateResultsProps) {
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    fetchResults();
  }, [test._id, currentPage]);

  const fetchResults = async () => {
    try {
      setIsLoading(true);
      const response = await axiosClient.get(
        `/tests/${test._id}/results?page=${currentPage}&pageSize=${pageSize}`
      );

      if (response.data.data) {
        setResults(response.data.data);
        setTotalPages(response.data.pagination?.pages || 1);
        setError(null);
      }
    } catch (err) {
      console.error('Error fetching results:', err);
      setError('Failed to load candidate results');
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">Completed</span>;
      case 'in-progress':
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">In Progress</span>;
      case 'abandoned':
        return <span className="px-3 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">Abandoned</span>;
      default:
        return null;
    }
  };

  const getPassStatusBadge = (isPassed: boolean) => {
    return isPassed ? (
      <span className="text-green-600 font-semibold">✓ Passed</span>
    ) : (
      <span className="text-red-600 font-semibold">✗ Failed</span>
    );
  };

  const formatDate = (date: string | Date | undefined) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{test.title}</h2>
          <p className="text-sm text-gray-600 mt-1">Candidates who took this exam</p>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
        >
          ← Back to Tests
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <div className="text-3xl font-bold text-blue-600">{results.length}</div>
          <div className="text-sm text-gray-600 mt-1">Total Candidates</div>
        </div>
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <div className="text-3xl font-bold text-green-600">{results.filter(r => r.isPassed).length}</div>
          <div className="text-sm text-gray-600 mt-1">Passed</div>
        </div>
        <div className="bg-red-50 p-4 rounded-lg border border-red-200">
          <div className="text-3xl font-bold text-red-600">{results.filter(r => !r.isPassed && r.status === 'completed').length}</div>
          <div className="text-sm text-gray-600 mt-1">Failed</div>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <div className="text-3xl font-bold text-purple-600">
            {results.length > 0 
              ? (results.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.percentage, 0) / results.filter(r => r.status === 'completed').length).toFixed(1)
              : 0}%
          </div>
          <div className="text-sm text-gray-600 mt-1">Avg Score</div>
        </div>
      </div>

      {/* Candidates List Table */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        {isLoading ? (
          <div className="p-6 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading candidate results...</p>
          </div>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-red-600">{error}</p>
            <button
              onClick={fetchResults}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Try Again
            </button>
          </div>
        ) : results.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-600">No candidates have taken this exam yet</p>
          </div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Candidate</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Score</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Result</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Completed</th>
                  <th className="px-6 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result, idx) => (
                  <tr key={result._id} className={`border-b border-gray-100 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'} hover:bg-blue-50 transition`}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      <div>{result.userId.name}</div>
                      <div className="text-xs text-gray-500">{result.userId.referenceId ? `ID: ${result.userId.referenceId}` : ''}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{result.userId.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <div className="font-semibold text-gray-900">{result.percentage.toFixed(1)}%</div>
                      <div className="text-xs text-gray-500">{result.score}/{result.totalMarks} marks</div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {getPassStatusBadge(result.isPassed)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {getStatusBadge(result.status)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {formatDate(result.completedAt || result.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <button
                        onClick={() => onViewDetails?.(result._id, result)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
                <div className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 rounded hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 rounded hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
