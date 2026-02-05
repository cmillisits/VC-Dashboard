'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const stages = [
  { value: 'identified', label: 'Identified' },
  { value: 'researching', label: 'Researching' },
  { value: 'reaching_out', label: 'Reaching Out' },
  { value: 'in_conversation', label: 'In Conversation' },
  { value: 'invested', label: 'Invested' },
  { value: 'passed', label: 'Passed' },
];

const sources = [
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'twitter', label: 'Twitter' },
  { value: 'referral', label: 'Referral' },
  { value: 'news', label: 'News' },
  { value: 'crunchbase', label: 'Crunchbase' },
  { value: 'pitchbook', label: 'PitchBook' },
  { value: 'conference', label: 'Conference' },
  { value: 'cold_inbound', label: 'Cold Inbound' },
  { value: 'other', label: 'Other' },
];

export default function DealFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(searchParams.get('q') || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (search) {
      params.set('q', search);
    } else {
      params.delete('q');
    }
    router.push(`/deals?${params.toString()}`);
  };

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/deals?${params.toString()}`);
  };

  const clearFilters = () => {
    setSearch('');
    router.push('/deals');
  };

  const hasActiveFilters = searchParams.toString().length > 0;

  return (
    <div className="mb-6">
      {/* Search and Filter Toggle */}
      <div className="flex items-center gap-4 mb-4">
        <form onSubmit={handleSearch} className="flex-1 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search deals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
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
        </form>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`px-4 py-2 border rounded-lg font-medium flex items-center gap-2 transition-colors ${
            showFilters || hasActiveFilters
              ? 'border-blue-500 text-blue-600 bg-blue-50'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
          Filters
          {hasActiveFilters && (
            <span className="w-2 h-2 bg-blue-600 rounded-full" />
          )}
        </button>

        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Stage Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Stage
              </label>
              <select
                value={searchParams.get('stage') || ''}
                onChange={(e) => handleFilterChange('stage', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All stages</option>
                {stages.map((stage) => (
                  <option key={stage.value} value={stage.value}>
                    {stage.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Source Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Source
              </label>
              <select
                value={searchParams.get('source') || ''}
                onChange={(e) => handleFilterChange('source', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All sources</option>
                {sources.map((source) => (
                  <option key={source.value} value={source.value}>
                    {source.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Funding Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Funding
              </label>
              <select
                value={searchParams.get('minFunding') || ''}
                onChange={(e) => handleFilterChange('minFunding', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Any amount</option>
                <option value="1000000">$1M+</option>
                <option value="2000000">$2M+</option>
                <option value="3000000">$3M+</option>
                <option value="5000000">$5M+</option>
                <option value="10000000">$10M+</option>
              </select>
            </div>

            {/* Network Connection Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Network
              </label>
              <select
                value={searchParams.get('hasNetworkConnection') || ''}
                onChange={(e) => handleFilterChange('hasNetworkConnection', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All deals</option>
                <option value="true">Network connected only</option>
              </select>
            </div>

            {/* Min Priority Score */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Priority Score
              </label>
              <select
                value={searchParams.get('minPriorityScore') || ''}
                onChange={(e) => handleFilterChange('minPriorityScore', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Any score</option>
                <option value="20">20+</option>
                <option value="40">40+</option>
                <option value="60">60+ (High)</option>
                <option value="80">80+ (Very High)</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
