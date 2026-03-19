import Link from "next/link";
import { TrendingUp, BookOpen } from "lucide-react";
import { Section } from "../ui/section";
import type { PopularBook } from "@/app/api/stats/popular/route";

// 서버 컴포넌트 — Redis에서 인기 책 목록을 직접 조회
async function fetchPopularBooks(): Promise<PopularBook[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lumenbooks.pages.dev';
    const res = await fetch(`${baseUrl}/api/stats/popular`, {
      next: { revalidate: 300 }, // 5분마다 갱신
    });
    if (!res.ok) return [];
    const data = await res.json() as { books: PopularBook[] };
    return data.books ?? [];
  } catch {
    return [];
  }
}

export default async function LumenPopular() {
  const books = await fetchPopularBooks();

  // 인기 책이 3개 미만이면 섹션을 표시하지 않음 (초기 서비스 시 빈 섹션 방지)
  if (books.length < 3) return null;

  return (
    <Section className="py-16 md:py-20">
      <div className="max-w-container mx-auto">
        {/* 섹션 헤더 */}
        <div className="mb-10 text-center">
          <div className="mb-3 flex items-center justify-center gap-2">
            <TrendingUp style={{ width: '18px', height: '18px', color: '#6366f1' }} />
            <span className="text-sm font-semibold tracking-wide" style={{ color: '#6366f1' }}>
              인기 요약
            </span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            지금 많이 요약되는 책
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            다른 독자들이 가장 많이 찾아본 책들을 확인해보세요
          </p>
        </div>

        {/* 인기 책 그리드 */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {books.map((book, index) => (
            <Link
              key={book.title}
              href={`/book?title=${encodeURIComponent(book.title)}`}
              className="group relative flex flex-col gap-2 rounded-xl p-4 transition-all hover:scale-[1.02]"
              style={{
                background: 'rgba(99,102,241,0.04)',
                border: '1px solid rgba(99,102,241,0.12)',
              }}
            >
              {/* 순위 배지 */}
              <div
                className="absolute -top-2 -left-2 flex size-6 items-center justify-center rounded-full text-[11px] font-bold"
                style={{
                  background: index < 3 ? '#6366f1' : 'rgba(99,102,241,0.2)',
                  color: index < 3 ? '#ffffff' : 'rgba(99,102,241,0.8)',
                }}
              >
                {index + 1}
              </div>

              {/* 책 아이콘 */}
              <div
                className="flex size-10 items-center justify-center rounded-lg"
                style={{ background: 'rgba(99,102,241,0.08)' }}
              >
                <BookOpen style={{ width: '18px', height: '18px', color: '#6366f1' }} />
              </div>

              {/* 책 제목 */}
              <p className="text-sm font-medium leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                {book.title}
              </p>

              {/* 요약 횟수 */}
              <p className="text-xs text-muted-foreground/60">
                {book.count.toLocaleString()}회 요약
              </p>
            </Link>
          ))}
        </div>
      </div>
    </Section>
  );
}
