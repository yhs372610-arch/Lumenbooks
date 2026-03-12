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
            <Link href="/about" className="hover:text-foreground transition-colors">
              소개
            </Link>
            <Link href="/how-to-use" className="hover:text-foreground transition-colors">
              사용 방법
            </Link>
            <Link href="/book" className="hover:text-foreground transition-colors">
              무료 체험
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              개인정보처리방침
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              이용약관
            </Link>
          </div>
        </div>
        <div className="mt-4 space-y-1 text-[11px]">
          <p>© {currentYear} {SERVICE_NAME}. All rights reserved.</p>
          <p>
            본 서비스의 AI 요약은 참고 및 교육 목적으로 제공되며, 원저작물을 대체하지 않습니다.
            요약 내용의 저작권은 각 원저작자에게 있습니다. 원서 구입을 권장합니다.
          </p>
        </div>
      </div>
    </footer>
  );
}
