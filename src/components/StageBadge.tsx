import { DealStage } from '@/types';

interface StageBadgeProps {
  stage: DealStage;
}

const stageConfig: Record<DealStage, { label: string; color: string }> = {
  identified: { label: 'Identified', color: 'bg-gray-100 text-gray-700' },
  researching: { label: 'Researching', color: 'bg-purple-100 text-purple-700' },
  reaching_out: { label: 'Reaching Out', color: 'bg-blue-100 text-blue-700' },
  in_conversation: { label: 'In Conversation', color: 'bg-yellow-100 text-yellow-700' },
  passed: { label: 'Passed', color: 'bg-red-100 text-red-700' },
  invested: { label: 'Invested', color: 'bg-green-100 text-green-700' },
};

export default function StageBadge({ stage }: StageBadgeProps) {
  const { label, color } = stageConfig[stage];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${color}`}>
      {label}
    </span>
  );
}
