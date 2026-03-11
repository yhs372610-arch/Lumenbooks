import Link from "next/link";
import { SERVICE_NAME } from "@/lib/constants";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background py-8 text-xs text-muted-foreground">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          {/* 로고 */}
          <div className="flex items-center gap-2">
            <div className="flex size-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <span className="text-xs font-bold">L</span>
            </div>
            <span className="font-semibold text-foreground">{SERVICE_NAME}</span>
          </div>

          {/* 푸터 링크 */}
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/how-to-use" className="hover:text-foreground transition-colors">
              사용 방법
            </Link>
            <Link href="/book" className="hover:text-foreground transition-colors">
              무료 체험
            </Link>
          </div>
        </div>
        <p className="mt-4 text-[11px]">
          © {currentYear} {SERVICE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
