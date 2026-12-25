import Image from "next/image";
import s from "./Sunlight.module.css";

/* A picture, and a silent video over it if there is one. The wall behind the
   page finds these by data-picture and draws them itself. */
export function Frame({
  still,
  clip,
  alt = "",
  at = "50 50",
  kind = "plain",
  service,
  sizes,
  from,
  small,
  style,
}: {
  still: string;
  /** Path of the video, without .mp4. */
  clip?: string;
  alt?: string;
  /** Which part stays in view when it is cropped, in %. */
  at?: string;
  kind?: "plain" | "raw" | "final" | "service";
  service?: number;
  sizes: string;
  /** Where the video starts the first time, in seconds. */
  from?: number;
  /** There is a lighter <clip>-small.mp4 for phones. */
  small?: boolean;
  style?: React.CSSProperties;
}) {
  const [x, y] = at.split(" ");
  const position = { objectPosition: `${x}% ${y}%` };
  const at0 = from ? `#t=${from}` : "";
  return (
    <span
      className={s.frame}
      data-picture={kind}
      data-at={at}
      data-service={service}
      style={style}
    >
      <Image
        src={`${still}.jpg`}
        alt={alt}
        fill
        sizes={sizes}
        draggable={false}
        style={position}
      />
      {clip && (
        <video
          src={small ? undefined : `${clip}.mp4${at0}`}
          muted
          loop
          playsInline
          preload="none"
          tabIndex={-1}
          aria-hidden
          style={position}
          onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
        >
          {small && (
            <>
              <source
                src={`${clip}-small.mp4${at0}`}
                type="video/mp4"
                media="(max-width: 760px)"
              />
              <source src={`${clip}.mp4${at0}`} type="video/mp4" />
            </>
          )}
        </video>
      )}
    </span>
  );
}
