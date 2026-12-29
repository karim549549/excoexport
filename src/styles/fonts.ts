import localFont from "next/font/local";

/** Free stand-in for Gilroy, scaled and lifted so its text sits where the text in the design does. */
export const urbanist = localFont({
  src: [
    { path: "./fonts/urbanist-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/urbanist-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-urbanist",
  declarations: [
    { prop: "size-adjust", value: "102.8%" },
    { prop: "ascent-override", value: "89%" },
    { prop: "descent-override", value: "31%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});
