import { Hanken_Grotesk } from "next/font/google";
import { Gallery } from "@/components/gallery/Gallery";
import s from "@/components/gallery/Gallery.module.css";

const font = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-gallery",
  display: "swap",
});

/* The homepage: the "Gallery" look. */
export default function Home() {
  return (
    <div className={`${font.variable} ${s.shell}`}>
      <Gallery />
    </div>
  );
}
