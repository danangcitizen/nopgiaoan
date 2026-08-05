import React from "react";

interface StatusBadgeProps {
  status: string;
  className?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  className = "",
}) => {
  const isSigned = status === "DA_KY";

  return (
    <span
      className={`
        inline-flex
        items-center
        gap-1
        rounded-full
        px-3
        py-1
        text-[11px]
        font-semibold
        transition-colors
        ${
          isSigned
            ? "bg-green-100 text-green-700 border border-green-300 dark:bg-green-900/40 dark:text-green-300 dark:border-green-700"
            : "bg-slate-100 text-slate-700 border border-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:border-slate-600"
        }
        ${className}
      `}
    >
      <span>{isSigned ? "✔" : "📄"}</span>

      <span>{isSigned ? "ĐÃ KÝ" : "ĐÃ NỘP"}</span>
    </span>
  );
};

export default React.memo(StatusBadge);