import localFont from "next/font/local";

/** Free stand-in for Gilroy, scaled so its text is as wide as the text in the design. */
export const urbanist = localFont({
  src: [
    { path: "./fonts/urbanist-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fonts/urbanist-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  variable: "--font-urbanist",
  declarations: [{ prop: "size-adjust", value: "102.8%" }],
});
