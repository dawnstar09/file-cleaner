import { Check, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Reveal } from "./ui";

/** One feature row: copy on one side, a live demo on the other. */
export function Feature({
  icon: Icon,
  tag,
  title,
  body,
  points = [],
  extra,
  demo,
  flip = false,
  id,
}: {
  icon: LucideIcon;
  tag: string;
  title: ReactNode;
  body: ReactNode;
  points?: string[];
  extra?: ReactNode;
  demo: ReactNode;
  flip?: boolean;
  id?: string;
}) {
  return (
    <div className={`feature${flip ? " flip" : ""}`} id={id}>
      <Reveal className="feature-copy">
        <div className="feature-tag">
          <span className="dot">
            <Icon size={17} aria-hidden />
          </span>
          {tag}
        </div>
        <h3>{title}</h3>
        <p>{body}</p>
        {points.length > 0 && (
          <ul className="feature-points">
            {points.map((p) => (
              <li key={p}>
                <Check size={16} aria-hidden />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        )}
        {extra}
      </Reveal>
      <Reveal delay={120}>{demo}</Reveal>
    </div>
  );
}
