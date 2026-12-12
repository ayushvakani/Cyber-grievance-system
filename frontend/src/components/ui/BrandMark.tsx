export default function BrandMark({ className = "w-[34px] h-[34px] flex-shrink-0" }: { className?: string }) {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      aria-hidden="true"
      className={className}
    >
      <rect width="34" height="34" rx="6" fill="#17365D" />
      <path d="M10 8h10l4 4v14H10z" fill="#ffffff" />
      <path d="M13 16h8M13 20h8" stroke="#17365D" strokeWidth="1.6" />
      <rect x="10" y="26" width="14" height="3" fill="#C77818" />
    </svg>
  );
}
