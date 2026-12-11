/** A visible placeholder for information that still needs to be supplied. Shown in every build on purpose. */
export default function Todo({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span
      data-todo
      className={`inline-block px-3 py-1.5 rounded-lg border border-dashed border-[#FF5B2E]/70 font-mono text-[13px] leading-snug text-[#FF9C7A] ${className}`}
    >
      TODO: {children}
    </span>
  );
}
