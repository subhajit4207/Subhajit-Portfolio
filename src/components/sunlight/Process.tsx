import { processSteps } from "@/data/portfolio";
import { Frame } from "./Frame";
import { day } from "./wall/days";
import s from "./Sunlight.module.css";

/* One real project, Vireon, shown at each step, each in the light of its own
   window. The pictures go with the step titles in src/data/portfolio.ts. */

const shot = (name: string, alt: string) => (
  <Frame
    still={`/gallery/${name}`}
    alt={alt}
    sizes="(max-width: 760px) 80vw, 20vw"
  />
);

const pictures: Record<string, React.ReactNode> = {
  Brief: (
    <div className={s.note} data-picture="paper">
      <dl data-ink>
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
    </div>
  ),
  Plan: shot("plan", "Four storyboard sketches"),
  "First cut": shot("first-cut", "The plain footage, before colour"),
  Polish: shot("polish", "The same shot in lime green with graphics added"),
  Delivery: (
    <div className={s.sizes}>
      {[16 / 9, 9 / 16, 1].map((ratio, i) => (
        <Frame
          key={ratio}
          still="/gallery/delivery"
          alt={i ? "" : "The finished opener in three sizes"}
          sizes="(max-width: 760px) 40vw, 12vw"
          style={{ "--ratio": ratio } as React.CSSProperties}
        />
      ))}
    </div>
  ),
};

export function Process() {
  return (
    <section
      className={s.process}
      {...day("process")}
      aria-labelledby="process-title"
    >
      <div className={s.head}>
        <div data-ink>
          <h2 id="process-title">How a project runs</h2>
          <p>Here is the same Vireon opener at every step.</p>
        </div>
        <i data-spot />
      </div>
      <div className={s.steps}>
        <ol data-fit>
          {processSteps.map((step) => (
            <li key={step.title}>
              <div className={s.stage}>{pictures[step.title]}</div>
              <div data-ink>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
