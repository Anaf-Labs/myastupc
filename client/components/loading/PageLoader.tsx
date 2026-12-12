import { Icon } from "@/components/admin/ui";
import Dots from "./Dots";
import ProgressBar from "./ProgressBar";

/**
 * The main loading screen: a laptop being "scanned", pulsing rings, bouncing dots and a sliding bar.
 *   <PageLoader />                                   fills the page area
 *   <PageLoader fullscreen title="Saving…" />        covers the whole screen (blocks clicks while it runs)
 */
export default function PageLoader({
  title = "Loading",
  message = "Getting the latest data",
  fullscreen = false,
}: { title?: string; message?: string; fullscreen?: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-6 px-4 text-center ${
        fullscreen ? "fixed inset-0 z-50 bg-slate-100/90 backdrop-blur-sm dark:bg-slate-950/90" : "min-h-[60vh]"
      }`}
    >
      <div className="relative grid h-24 w-24 place-items-center">
        <span className="absolute inset-0 animate-ping rounded-3xl bg-teal-500/20 motion-reduce:animate-none" />
        <span className="absolute inset-2 animate-ping rounded-2xl bg-teal-500/20 [animation-delay:400ms] motion-reduce:animate-none" />
        <span className="relative grid h-full w-full place-items-center overflow-hidden rounded-3xl border border-teal-200 bg-white text-teal-600 shadow-lg dark:border-teal-900 dark:bg-slate-900 dark:text-teal-300">
          <Icon name="laptop" className="h-10 w-10" />
          <span className="absolute inset-x-3 top-2 h-0.5 animate-[scan_1.8s_ease-in-out_infinite] rounded-full bg-teal-400 shadow-[0_0_12px_2px_rgba(45,212,191,0.7)] motion-reduce:hidden" />
        </span>
      </div>

      <div>
        <p className="flex items-center justify-center gap-2 text-lg font-bold">{title}<Dots /></p>
        <p className="muted mt-1 text-sm">{message}</p>
      </div>

      <ProgressBar />
    </div>
  );
}