import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "./globals.css";
const site = process.env.NEXT_PUBLIC_SITE_URL;
export const metadata = {
  ...(site ? { metadataBase: new URL(site) } : {}),
  title: "Claire Leader Global Group | Our Home Taste",
  description:
    "Discover White Pepper from Penja, Cameroon and Chili Pepper Oil. Create a personalized quotation for your kitchen or business.",
  openGraph: {
    title: "From African Roots to Your Table",
    description: "Discover the flavors of Our Home Taste.",
    images: ["/images/hero/hero-desktop.webp"],
  },
};
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
