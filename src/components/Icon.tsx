import type { SimpleIcon } from "simple-icons";

export function Icon({ icon }: { icon: SimpleIcon }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}
