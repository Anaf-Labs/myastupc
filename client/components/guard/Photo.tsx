import { Avatar } from "@/components/admin/ui";

/** The person's photo if there is one, otherwise their initials. */
export default function Photo({ name, src, large }: { name: string; src?: string | null; large?: boolean }) {
  if (!src) return <Avatar name={name} large={large} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={name} className={`shrink-0 rounded-full object-cover ${large ? "h-16 w-16" : "h-9 w-9"}`} />
  );
}