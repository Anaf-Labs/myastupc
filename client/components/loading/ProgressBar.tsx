/** An endless sliding bar, for when you don't know how long something takes. */
export default function ProgressBar({ className = "w-48" }: { className?: string }) {
  return (
    <div role="progressbar" aria-label="Loading" className={`relative h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800 ${className}`}>
      <div className="absolute inset-y-0 left-0 w-1/3 animate-[slide_1.4s_ease-in-out_infinite] rounded-full bg-teal-500 motion-reduce:animate-none dark:bg-teal-400" />
    </div>
  );
}