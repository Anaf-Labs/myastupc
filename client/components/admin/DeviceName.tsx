/** True when the device has a real name. */
export const hasName = (name?: string | null) => !!name && name.trim().length > 0;

/**
 * Shows the device name. A device with no name gets an amber dashed "No name" tag with a pulsing dot,
 * so it can't be missed in a list.
 */
export default function DeviceName({ name }: { name?: string | null }) {
  if (hasName(name)) return <b>{name}</b>;
  return (
    <span
      title="This device was registered without a name"
      className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-amber-400 bg-amber-50 px-2 py-0.5 text-[13px] font-semibold italic text-amber-800 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-300"
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75 motion-reduce:animate-none" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
      </span>
      No name
    </span>
  );
}