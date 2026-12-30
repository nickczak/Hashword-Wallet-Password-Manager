import type { CSSProperties } from "react";

export default function Command({
  children,
  animate = false,
}: {
  children: string;
  animate?: boolean;
}) {
  return (
    <div className="shell-command">
      <div aria-hidden="true" className="shell-prompt">
        [<span>user</span>@<span>hashword</span>]-[~]
      </div>
      <div className="flex items-center gap-[1ch]">
        <span aria-hidden="true" className="shell-prompt">
          &gt;&gt;&gt;
        </span>
        {animate ? (
          <span
            className="demo-command"
            style={{ "--characters": children.length } as CSSProperties}
          >
            {children}
          </span>
        ) : (
          children
        )}
      </div>
    </div>
  );
}
