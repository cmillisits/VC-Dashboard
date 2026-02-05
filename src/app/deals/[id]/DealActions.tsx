'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Deal, DealStage } from '@/types';

interface Props {
  deal: Deal;
}

const stages: { value: DealStage; label: string }[] = [
  { value: 'identified', label: 'Identified' },
  { value: 'researching', label: 'Researching' },
  { value: 'reaching_out', label: 'Reaching Out' },
  { value: 'in_conversation', label: 'In Conversation' },
  { value: 'passed', label: 'Passed' },
  { value: 'invested', label: 'Invested' },
];

export default function DealActions({ deal }: Props) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const updateStage = async (newStage: DealStage) => {
    setIsUpdating(true);
    try {
      const response = await fetch(`/api/deals/${deal.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: newStage }),
      });

      if (response.ok) {
        router.refresh();
      }
    } catch (error) {
      console.error('Failed to update stage:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  const deleteDeal = async () => {
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/deals/${deal.id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        router.push('/deals');
      }
    } catch (error) {
      console.error('Failed to delete deal:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {/* Stage Dropdown */}
      <div className="relative">
        <select
          value={deal.stage}
          onChange={(e) => updateStage(e.target.value as DealStage)}
          disabled={isUpdating}
          className="px-4 py-2 border border-gray-300 rounded-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 appearance-none pr-10 bg-white"
        >
          {stages.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <svg
          className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {/* Delete Button */}
      <button
        onClick={() => setShowDeleteConfirm(true)}
        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
        title="Delete deal"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Deal</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{deal.companyName}</strong>? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={deleteDeal}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
