import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDealById } from '@/lib/storage';
import PriorityBadge from '@/components/PriorityBadge';
import StageBadge from '@/components/StageBadge';
import DealActions from './DealActions';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function DealDetailPage({ params }: Props) {
  const { id } = await params;
  const deal = await getDealById(id);

  if (!deal) {
    notFound();
  }

  const latestRound = deal.fundingRounds[deal.fundingRounds.length - 1];
  const hasNetworkConnection = deal.founders.some(
    (f) => f.connectionDegree === 1 || f.connectionDegree === 2
  );

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <Link
          href="/deals"
          className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1 mb-4"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Deals
        </Link>

        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold text-gray-900">{deal.companyName}</h1>
              <StageBadge stage={deal.stage} />
            </div>
            {deal.description && (
              <p className="text-gray-600 mt-1 max-w-2xl">{deal.description}</p>
            )}
            <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
              {deal.sector && <span>{deal.sector}</span>}
              {deal.location && <span>{deal.location}</span>}
              {deal.website && (
                <a
                  href={deal.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Website
                </a>
              )}
            </div>
          </div>

          <DealActions deal={deal} />
        </div>
      </div>

      {/* Priority Score Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white mb-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-100 text-sm font-medium">Priority Score</p>
            <p className="text-4xl font-bold mt-1">{deal.priorityScore || 0}</p>
            <p className="text-blue-100 text-sm mt-1">out of 100</p>
          </div>
          <div className="text-right">
            <PriorityBadge score={deal.priorityScore || 0} showScore={false} />
            <div className="mt-4 space-y-1 text-sm">
              {hasNetworkConnection && (
                <p className="flex items-center gap-1 justify-end">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Network Connected
                </p>
              )}
              {latestRound && latestRound.amount >= 3000000 && (
                <p className="flex items-center gap-1 justify-end">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Strong Funding
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-8">
          {/* Funding Info */}
          {deal.fundingRounds.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Funding Rounds</h2>
              <div className="space-y-4">
                {deal.fundingRounds.map((round, index) => (
                  <div key={index} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900 capitalize">
                        {round.roundType.replace('-', ' ')}
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {new Date(round.date).toLocaleDateString('en-US', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </p>
                      {round.leadInvestors.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-400 uppercase tracking-wide">Lead Investors</p>
                          <p className="text-sm text-gray-700">{round.leadInvestors.join(', ')}</p>
                        </div>
                      )}
                      {round.otherInvestors && round.otherInvestors.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs text-gray-400 uppercase tracking-wide">Other Investors</p>
                          <p className="text-sm text-gray-700">{round.otherInvestors.join(', ')}</p>
                        </div>
                      )}
                    </div>
                    <p className="text-2xl font-bold text-gray-900">
                      ${(round.amount / 1000000).toFixed(1)}M
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Founders */}
          {deal.founders.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Founders</h2>
              <div className="space-y-3">
                {deal.founders.map((founder, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-medium">
                        {founder.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{founder.name}</p>
                        {founder.role && (
                          <p className="text-sm text-gray-500">{founder.role}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {founder.connectionDegree !== 'none' && (
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          founder.connectionDegree === 1
                            ? 'bg-green-100 text-green-700'
                            : founder.connectionDegree === 2
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}>
                          {founder.connectionDegree === 1 ? '1st' : founder.connectionDegree === 2 ? '2nd' : '3rd'} degree
                        </span>
                      )}
                      {founder.linkedinUrl && (
                        <a
                          href={founder.linkedinUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-700"
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                          </svg>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Signals */}
          {deal.signals.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Signals</h2>
              <div className="space-y-2">
                {deal.signals.map((signal, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      signal.strength === 'high'
                        ? 'bg-green-100 text-green-700'
                        : signal.strength === 'medium'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {signal.strength}
                    </span>
                    <p className="text-sm text-gray-700">{signal.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          {deal.notes && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Notes</h2>
              <p className="text-gray-700 whitespace-pre-wrap">{deal.notes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Source Info */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Source</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Found via</p>
                <p className="text-gray-900 capitalize">{deal.source.replace('_', ' ')}</p>
              </div>
              {deal.sourceContact && (
                <div>
                  <p className="text-gray-500">Referred by</p>
                  <p className="text-gray-900">{deal.sourceContact}</p>
                </div>
              )}
              {deal.sourceUrl && (
                <div>
                  <a
                    href={deal.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    View source
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          {deal.tags && deal.tags.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-sm font-semibold text-gray-900 mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {deal.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Timeline</h3>
            <div className="space-y-3 text-sm">
              <div>
                <p className="text-gray-500">Added</p>
                <p className="text-gray-900">
                  {new Date(deal.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Last updated</p>
                <p className="text-gray-900">
                  {new Date(deal.updatedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
              {deal.lastContactDate && (
                <div>
                  <p className="text-gray-500">Last contact</p>
                  <p className="text-gray-900">
                    {new Date(deal.lastContactDate).toLocaleDateString('en-US', {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
