// Cloudflare Pages Edge Runtime 필수 설정
export const runtime = 'edge';

// fs 대신 prebuild 생성 JSON을 정적 import로 사용 (Edge Runtime 호환)
import registryData from '../../../../public/generated/registry.json';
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
  // 정적으로 번들된 registry 데이터 사용
  const registry = registryData as unknown as Record<string, RegistryEntry>;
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
