import Image from "next/image";
import { processSteps } from "@/data/portfolio";
import s from "./Gallery.module.css";

const LIME = "#bfff12"; // Vireon's own colour. The steps after the grade have it.

/* One real project, Vireon, shown at each step. The pictures go with the step
   titles in src/data/portfolio.ts; a step without one is shown as text. */

const Shot = ({ src, alt }: { src: string; alt: string }) => (
  <Image
    src={`/gallery/${src}.jpg`}
    alt={alt}
    fill
    sizes="(max-width: 800px) 100vw, 25vw"
  />
);

const pictures: Record<string, React.ReactNode> = {
  Brief: (
    <dl className={s.note}>
      <div>
        <dt>Project</dt>
        <dd>Vireon opener</dd>
      </div>
      <div>
        <dt>Length</dt>
        <dd>14 seconds</dd>
      </div>
      <div>
        <dt>Sizes</dt>
        <dd>16:9 and 9:16</dd>
      </div>
      <div>
        <dt>Feel</dt>
        <dd>Fast, biotech, lime</dd>
      </div>
    </dl>
  ),
  Plan: <Shot src="plan" alt="Four storyboard sketches" />,
  "First cut": <Shot src="first-cut" alt="The plain footage, before colour" />,
  Polish: (
    <Shot src="polish" alt="The same shot in lime green with graphics added" />
  ),
  Delivery: (
    <div className={s.sizes}>
      {[16 / 9, 9 / 16, 1].map((ratio) => (
        <span key={ratio} style={{ "--ratio": ratio } as React.CSSProperties}>
          <Shot src="delivery" alt="" />
        </span>
      ))}
    </div>
  ),
};

export function Process() {
  return (
    <section className={s.process} aria-labelledby="process-title">
      <div className={s.head}>
        <h2 id="process-title">How a project runs</h2>
        <p>Here is the same Vireon opener at every step.</p>
      </div>
      <ol>
        {processSteps.map((step, i) => (
          <li key={step.title}>
            {pictures[step.title] && (
              <div
                className={s.stage}
                data-in
                data-light={i > 2 ? LIME : undefined}
              >
                {pictures[step.title]}
              </div>
            )}
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
