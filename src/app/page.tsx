import { Sunlight } from "@/components/sunlight/Sunlight";
import s from "@/components/sunlight/Sunlight.module.css";

/* The homepage: the "Sunlight" look. */
export default function Home() {
  return (
    <div className={s.shell}>
      <Sunlight />
    </div>
  );
}
