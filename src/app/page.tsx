import Link from 'next/link';
import { getDashboardStats, getDeals } from '@/lib/storage';
import StatCard from '@/components/StatCard';
import PriorityBadge from '@/components/PriorityBadge';
import StageBadge from '@/components/StageBadge';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const stats = await getDashboardStats();
  const deals = await getDeals();

  // Get top priority deals
  const topDeals = deals
    .sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0))
    .slice(0, 5);

  // Get recent deals
  const recentDeals = deals
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Track your deal flow and prioritize outreach</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Deals"
          value={stats.totalDeals}
          subtitle="In pipeline"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
        />
        <StatCard
          title="Avg Priority Score"
          value={stats.avgPriorityScore}
          subtitle="Out of 100"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          }
        />
        <StatCard
          title="Network Connected"
          value={stats.networkConnectedDeals}
          subtitle="1st or 2nd degree"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          }
        />
        <StatCard
          title="Added This Month"
          value={stats.dealsThisMonth}
          subtitle="New deals"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
      </div>

      {/* Pipeline Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pipeline Overview</h2>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {[
            { key: 'identified', label: 'Identified', color: 'bg-gray-500' },
            { key: 'researching', label: 'Researching', color: 'bg-purple-500' },
            { key: 'reaching_out', label: 'Reaching Out', color: 'bg-blue-500' },
            { key: 'in_conversation', label: 'In Conversation', color: 'bg-yellow-500' },
            { key: 'invested', label: 'Invested', color: 'bg-green-500' },
            { key: 'passed', label: 'Passed', color: 'bg-red-500' },
          ].map((stage) => (
            <div
              key={stage.key}
              className="flex-1 min-w-[120px] bg-gray-50 rounded-lg p-4 text-center"
            >
              <div className={`w-3 h-3 rounded-full ${stage.color} mx-auto mb-2`} />
              <p className="text-sm text-gray-600">{stage.label}</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.dealsByStage[stage.key as keyof typeof stats.dealsByStage] || 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Layout for Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Priority Deals */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Top Priority Deals</h2>
            <Link href="/deals" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View all
            </Link>
          </div>

          {topDeals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No deals yet</p>
              <Link
                href="/deals/new"
                className="inline-block mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add your first deal
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {topDeals.map((deal) => (
                <Link
                  key={deal.id}
                  href={`/deals/${deal.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{deal.companyName}</p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        {deal.fundingRounds.length > 0
                          ? `$${(deal.fundingRounds[deal.fundingRounds.length - 1].amount / 1000000).toFixed(1)}M ${deal.fundingRounds[deal.fundingRounds.length - 1].roundType}`
                          : 'No funding info'}
                      </p>
                    </div>
                    <PriorityBadge score={deal.priorityScore || 0} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent Deals */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recently Added</h2>
            <Link href="/deals/new" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              + Add Deal
            </Link>
          </div>

          {recentDeals.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No deals yet</p>
              <p className="text-sm text-gray-400 mt-1">Start tracking deals to see them here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentDeals.map((deal) => (
                <Link
                  key={deal.id}
                  href={`/deals/${deal.id}`}
                  className="block p-3 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{deal.companyName}</p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        Added {new Date(deal.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <StageBadge stage={deal.stage} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
        <h2 className="text-lg font-semibold mb-2">Quick Actions</h2>
        <p className="text-blue-100 mb-4">Start building your deal pipeline</p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/deals/new"
            className="px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
          >
            Add New Deal
          </Link>
          <Link
            href="/founders/new"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-400 transition-colors"
          >
            Add Founder
          </Link>
          <Link
            href="/investors/new"
            className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-400 transition-colors"
          >
            Track Investor
          </Link>
        </div>
      </div>
    </div>
  );
}
