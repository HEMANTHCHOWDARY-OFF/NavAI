import React from 'react';

const AIDisclaimer = ({ className = '' }) => {
  return (
    <p
      role="note"
      aria-label="AI Notice"
      className={`text-xs text-[#8C968E] dark:text-[#7A857D] leading-relaxed ${className}`}
    >
      <strong className="text-[#667168] dark:text-[#A0ABA3] font-medium">AI notice:</strong> Scores, resume analysis, and interview feedback are AI-generated and may contain errors. Review all outputs before using them in real applications.
    </p>
  );
};

export default AIDisclaimer;
