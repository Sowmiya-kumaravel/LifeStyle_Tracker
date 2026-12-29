import type { Metadata } from "next";
import { readTheme } from "@/components/AppFrame";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Lifestyle 2027", template: "%s | Lifestyle 2027" },
  description: "A personal tracker for moving, eating well, and taking care.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const theme = await readTheme();

  return (
    <html lang="en" data-theme={theme}>
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
