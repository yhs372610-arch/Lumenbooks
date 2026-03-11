// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

import { headers } from 'next/headers';
import { RegistryList } from "./registry-list";

export interface ComponentMetadata {
  name: string;
  category?: string;
  createdAt?: string;
  status?: string;
}

interface RegistryEntry {
  name: string;
  category: string;
  createdAt?: string;
  status: string;
}

export default async function RegistryPage() {
  // request origin을 헤더에서 추출하여 fetch URL 구성 (번들 크기 최적화)
  const headersList = await headers();
  const host = headersList.get('host') ?? 'localhost:3000';
  const protocol = host.startsWith('localhost') ? 'http' : 'https';
  const origin = `${protocol}://${host}`;

  let registry: Record<string, RegistryEntry> = {};
  try {
    const res = await fetch(`${origin}/generated/registry.json`);
    if (res.ok) {
      registry = await res.json() as Record<string, RegistryEntry>;
    }
  } catch {
    // 로드 실패 시 빈 목록 표시
  }

  const components = Object.entries(registry).map(([id, entry]) => ({
    name: id,
    metadata: {
      name: id,
      category: entry.category,
      createdAt: entry.createdAt,
      status: entry.status,
    } as ComponentMetadata,
  }));

  // 날짜 목록 추출 (필터링용)
  const uniqueDates = [
    ...new Set(
      components
        .map((c) => c.metadata.createdAt?.split("T")[0])
        .filter((date): date is string => !!date)
    ),
  ].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

  return (
    <RegistryList
      components={components}
      availableDates={uniqueDates}
    />
  );
}
