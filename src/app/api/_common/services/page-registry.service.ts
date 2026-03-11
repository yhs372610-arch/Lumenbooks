/**
 * Page Registry Service
 * 페이지 레지스트리 데이터 관리 (Edge Runtime 호환)
 * fs 대신 빌드 시 번들링된 정적 JSON import 사용
 */

// 빌드 시 prebuild 스크립트가 생성한 정적 JSON 파일을 import
import pageRegistryData from '../../../../../public/generated/page-registry.json';
import pageIndexData from '../../../../../public/generated/page-index.json';
import sectionToPageData from '../../../../../public/generated/section-to-page.json';
import registryData from '../../../../../public/generated/registry.json';
import type {
  PageRegistryEntry,
  ListPagesOptions,
  RegistryEntry,
} from "../types";

export type PageIndex = Record<string, string[]>;
export type SectionToPageIndex = Record<string, string>;

class PageRegistryService {
  /**
   * 전체 페이지 레지스트리 반환
   */
  async getPageRegistry(): Promise<Record<string, PageRegistryEntry>> {
    return pageRegistryData as unknown as Record<string, PageRegistryEntry>;
  }

  /**
   * ID로 특정 페이지 조회
   */
  async getPage(id: string): Promise<PageRegistryEntry | undefined> {
    return (pageRegistryData as unknown as Record<string, PageRegistryEntry>)[id];
  }

  /**
   * 전체 페이지 배열로 반환
   */
  async getAllPages(): Promise<PageRegistryEntry[]> {
    return Object.values(pageRegistryData as unknown as Record<string, PageRegistryEntry>);
  }

  /**
   * 전체 페이지 ID 목록 반환
   */
  async getAllPageIds(): Promise<string[]> {
    return Object.keys(pageRegistryData as unknown as Record<string, PageRegistryEntry>);
  }

  /**
   * 페이지 인덱스 반환 (페이지 → 섹션 매핑)
   */
  async getPageIndex(): Promise<PageIndex> {
    return pageIndexData as unknown as PageIndex;
  }

  /**
   * 섹션 → 페이지 매핑 반환
   */
  async getSectionToPageIndex(): Promise<SectionToPageIndex> {
    return sectionToPageData as unknown as SectionToPageIndex;
  }

  /**
   * 섹션의 상위 페이지 정보 반환
   */
  async getParentPage(
    sectionId: string
  ): Promise<{ pageId: string; page: PageRegistryEntry; order: number } | null> {
    const sectionToPage = sectionToPageData as unknown as SectionToPageIndex;
    const pageId = sectionToPage[sectionId];

    if (!pageId) return null;

    const page = await this.getPage(pageId);
    if (!page) return null;

    const sectionRef = page.sections.find((s) => s.id === sectionId);
    const order = sectionRef?.order ?? -1;

    return { pageId, page, order };
  }

  /**
   * 레지스트리에서 섹션 컴포넌트 상세정보 반환
   */
  async getSectionDetails(sectionId: string): Promise<RegistryEntry | undefined> {
    return (registryData as unknown as Record<string, RegistryEntry>)[sectionId];
  }

  /**
   * 전체 페이지 수 반환
   */
  async getTotalCount(): Promise<number> {
    return Object.keys(pageRegistryData).length;
  }

  /**
   * 필터 및 페이지네이션이 적용된 페이지 목록 반환
   */
  async listPages(
    options: ListPagesOptions = {}
  ): Promise<{ pages: PageRegistryEntry[]; total: number }> {
    const {
      pageType,
      status,
      language,
      sortBy = "created_at",
      sortOrder = "desc",
      offset = 0,
      limit = 20,
    } = options;

    let pages = Object.values(pageRegistryData as unknown as Record<string, PageRegistryEntry>);

    // pageType 필터
    if (pageType) {
      pages = pages.filter((p) => p.pageType === pageType);
    }

    // 상태 필터
    if (status) {
      pages = pages.filter((p) => p.status === status);
    }

    // 언어 필터
    if (language) {
      pages = pages.filter((p) => p.language === language);
    }

    const total = pages.length;

    // 정렬
    pages.sort((a, b) => {
      let comparison = 0;

      if (sortBy === "created_at") {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        comparison = dateA - dateB;
      } else if (sortBy === "sections_count") {
        comparison = a.pageInfo.totalSections - b.pageInfo.totalSections;
      }

      return sortOrder === "desc" ? -comparison : comparison;
    });

    // 페이지네이션 적용
    const paginated = pages.slice(offset, offset + limit);

    return { pages: paginated, total };
  }

  /**
   * 섹션 구성 기반으로 유사 페이지 ID 목록 반환
   */
  async findSimilarPages(pageId: string, limit = 3): Promise<string[]> {
    const registry = pageRegistryData as unknown as Record<string, PageRegistryEntry>;
    const page = registry[pageId];

    if (!page) return [];

    const pageCategories = new Set(page.sections.map((s) => s.category));
    const candidates: { id: string; score: number }[] = [];

    for (const [id, candidate] of Object.entries(registry)) {
      if (id === pageId) continue;

      let score = 0;
      const candidateCategories = new Set(
        candidate.sections.map((s) => s.category)
      );

      // 섹션 카테고리 겹침 점수
      for (const cat of candidateCategories) {
        if (pageCategories.has(cat)) score += 1;
      }

      // 섹션 수 유사도 보너스
      const sizeDiff = Math.abs(
        page.pageInfo.totalSections - candidate.pageInfo.totalSections
      );
      if (sizeDiff <= 2) score += 1;

      if (score > 0) {
        candidates.push({ id, score });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, limit).map((c) => c.id);
  }

  /**
   * 페이지 통계 반환
   */
  async getStats(): Promise<{
    totalPages: number;
    totalSections: number;
    avgSectionsPerPage: number;
    sectionCategories: { category: string; count: number }[];
    sources: { url: number; manual: number };
  }> {
    const pages = await this.getAllPages();
    const totalPages = pages.length;

    if (totalPages === 0) {
      return {
        totalPages: 0,
        totalSections: 0,
        avgSectionsPerPage: 0,
        sectionCategories: [],
        sources: { url: 0, manual: 0 },
      };
    }

    const totalSections = pages.reduce(
      (sum, p) => sum + p.pageInfo.totalSections,
      0
    );
    const avgSectionsPerPage = Math.round((totalSections / totalPages) * 10) / 10;

    // 섹션 카테고리별 카운트
    const categoryMap = new Map<string, number>();
    for (const page of pages) {
      for (const section of page.sections) {
        const count = categoryMap.get(section.category) || 0;
        categoryMap.set(section.category, count + 1);
      }
    }

    const sectionCategories = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    // 출처별 카운트
    const sources = { url: 0, manual: 0 };
    for (const page of pages) {
      if (page.source?.type === "url") {
        sources.url++;
      } else {
        sources.manual++;
      }
    }

    return {
      totalPages,
      totalSections,
      avgSectionsPerPage,
      sectionCategories,
      sources,
    };
  }

  /**
   * 레지스트리 초기화 여부 확인
   */
  async isInitialized(): Promise<boolean> {
    return Object.keys(pageRegistryData).length > 0;
  }
}

// 싱글톤 인스턴스
export const pageRegistryService = new PageRegistryService();
