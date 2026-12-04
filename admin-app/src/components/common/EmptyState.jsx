import React from 'react';
import { Inbox } from 'lucide-react';

export const EmptyState = ({
  icon: Icon = Inbox,
  title = 'No records found',
  description = 'There is currently no data available for this view or matching your filter criteria.',
  action = null,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl my-4">
      <div className="w-12 h-12 rounded-2xl bg-[#D8E8DC]/60 dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF7028] border border-[#2F6B4F]/15 dark:border-[#FF7028]/25 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-[#171615] dark:text-[#F5F3F0] mb-1">
        {title}
      </h3>
      <p className="text-xs text-[#66615C] dark:text-[#B2ADA7] max-w-md mb-4 leading-relaxed">
        {description}
      </p>
      {action && <div>{action}</div>}
    </div>
  );
};
