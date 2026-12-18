import type { ButtonHTMLAttributes } from "react";
import Spinner from "./Spinner";

/** A button that shows a spinner and blocks double clicks while `loading` is true. */
export default function LoadingButton({ loading, children, className = "btn", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button {...props} disabled={loading || props.disabled} aria-busy={loading} className={`${className} disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer`}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}