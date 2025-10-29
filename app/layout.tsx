import "./globals.css";
import React from "react";
import { AuthProvider } from "@/lib/hooks/useAuth";
import { settings } from "@/lib/data";

export const metadata = {
  title: settings.siteTitle,
  description: "Collaborative expense tracker with Books (spaces)",
};

// Client shim to apply brand color from localStorage settings
function BrandColorScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `
        (function() {
          try {
            var s = JSON.parse(localStorage.getItem("ebm:settings") || "{}");
            if (s.brandColor) document.documentElement.style.setProperty("--brand", s.brandColor);
            if (s.background) document.documentElement.style.setProperty("--bg", s.background);
            // ensure class-based theming can react tailwind arbitrary colors via var()
          } catch(e) {}
        })();
      `,
      }}
    />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <BrandColorScript />
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
