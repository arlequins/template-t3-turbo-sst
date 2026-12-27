import type { ReactNode } from "react";
import { brand } from "~/shared/brand";
import "./styles.css";
export const metadata = { title: brand, icons: { icon: "/mark.svg" } };
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
