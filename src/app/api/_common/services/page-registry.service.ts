/**
 * Page Registry Service
 * 페이지 레지스트리 데이터 관리 (Edge Runtime 호환)
 * 정적 import 대신 fetch를 사용 - 대용량 JSON을 번들에 포함하지 않음
 */

import type { PageRegistryEntry, ListPagesOptions, RegistryEntry } from "../types";
import { getBaseUrl } from './base-url';

export type PageIndex = Record<string, string[]>;
export type SectionToPageIndex = Record<string, string>;

// Edge Worker 내 모듈 레벨 캐시
let pageRegistryCache: Record<string, PageRegistryEntry> | null = null;
let pageIndexCache: PageIndex | null = null;
let sectionToPageCache: SectionToPageIndex | null = null;
let sectionRegistryCache: Record<string, RegistryEntry> | null = null;

async function loadPageRegistry(): Promise<Record<string, PageRegistryEntry>> {
  if (pageRegistryCache) return pageRegistryCache;
  const res = await fetch(`${getBaseUrl()}/generated/page-registry.json`);
  pageRegistryCache = res.ok ? await res.json() as Record<string, PageRegistryEntry> : {};
  return pageRegistryCache;
}

async function loadPageIndex(): Promise<PageIndex> {
  if (pageIndexCache) return pageIndexCache;
  const res = await fetch(`${getBaseUrl()}/generated/page-index.json`);
  pageIndexCache = res.ok ? await res.json() as PageIndex : {};
  return pageIndexCache;
}

async function loadSectionToPage(): Promise<SectionToPageIndex> {
  if (sectionToPageCache) return sectionToPageCache;
  const res = await fetch(`${getBaseUrl()}/generated/section-to-page.json`);
  sectionToPageCache = res.ok ? await res.json() as SectionToPageIndex : {};
  return sectionToPageCache;
}

async function loadSectionRegistry(): Promise<Record<string, RegistryEntry>> {
  if (sectionRegistryCache) return sectionRegistryCache;
  const res = await fetch(`${getBaseUrl()}/generated/registry.json`);
  sectionRegistryCache = res.ok ? await res.json() as Record<string, RegistryEntry> : {};
  return sectionRegistryCache;
}

class PageRegistryService {
  async getPageRegistry(): Promise<Record<string, PageRegistryEntry>> {
    return loadPageRegistry();
  }

  async getPage(id: string): Promise<PageRegistryEntry | undefined> {
    const registry = await loadPageRegistry();
    return registry[id];
  }

  async getAllPages(): Promise<PageRegistryEntry[]> {
    const registry = await loadPageRegistry();
    return Object.values(registry);
  }

  async getAllPageIds(): Promise<string[]> {
    const registry = await loadPageRegistry();
    return Object.keys(registry);
  }

  async getPageIndex(): Promise<PageIndex> {
    return loadPageIndex();
  }

  async getSectionToPageIndex(): Promise<SectionToPageIndex> {
    return loadSectionToPage();
  }

  async getParentPage(
    sectionId: string
  ): Promise<{ pageId: string; page: PageRegistryEntry; order: number } | null> {
    const sectionToPage = await loadSectionToPage();
    const pageId = sectionToPage[sectionId];
    if (!pageId) return null;

    const page = await this.getPage(pageId);
    if (!page) return null;

    const sectionRef = page.sections.find((s) => s.id === sectionId);
    return { pageId, page, order: sectionRef?.order ?? -1 };
  }

  async getSectionDetails(sectionId: string): Promise<RegistryEntry | undefined> {
    const registry = await loadSectionRegistry();
    return registry[sectionId];
  }

  async getTotalCount(): Promise<number> {
    const registry = await loadPageRegistry();
    return Object.keys(registry).length;
  }

  async listPages(
    options: ListPagesOptions = {}
  ): Promise<{ pages: PageRegistryEntry[]; total: number }> {
    const { pageType, status, language, sortBy = "created_at", sortOrder = "desc", offset = 0, limit = 20 } = options;

    let pages = await this.getAllPages();

    if (pageType) pages = pages.filter((p) => p.pageType === pageType);
    if (status) pages = pages.filter((p) => p.status === status);
    if (language) pages = pages.filter((p) => p.language === language);

    const total = pages.length;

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

    return { pages: pages.slice(offset, offset + limit), total };
  }

  async findSimilarPages(pageId: string, limit = 3): Promise<string[]> {
    const registry = await loadPageRegistry();
    const page = registry[pageId];
    if (!page) return [];

    const pageCategories = new Set(page.sections.map((s) => s.category));
    const candidates: { id: string; score: number }[] = [];

    for (const [id, candidate] of Object.entries(registry)) {
      if (id === pageId) continue;
      let score = 0;
      const candidateCategories = new Set(candidate.sections.map((s) => s.category));
      for (const cat of candidateCategories) {
        if (pageCategories.has(cat)) score += 1;
      }
      const sizeDiff = Math.abs(page.pageInfo.totalSections - candidate.pageInfo.totalSections);
      if (sizeDiff <= 2) score += 1;
      if (score > 0) candidates.push({ id, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, limit).map((c) => c.id);
  }

  async getStats() {
    const pages = await this.getAllPages();
    const totalPages = pages.length;

    if (totalPages === 0) {
      return { totalPages: 0, totalSections: 0, avgSectionsPerPage: 0, sectionCategories: [], sources: { url: 0, manual: 0 } };
    }

    const totalSections = pages.reduce((sum, p) => sum + p.pageInfo.totalSections, 0);
    const avgSectionsPerPage = Math.round((totalSections / totalPages) * 10) / 10;

    const categoryMap = new Map<string, number>();
    for (const page of pages) {
      for (const section of page.sections) {
        categoryMap.set(section.category, (categoryMap.get(section.category) || 0) + 1);
      }
    }

    const sectionCategories = Array.from(categoryMap.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count);

    const sources = { url: 0, manual: 0 };
    for (const page of pages) {
      if (page.source?.type === "url") sources.url++;
      else sources.manual++;
    }

    return { totalPages, totalSections, avgSectionsPerPage, sectionCategories, sources };
  }

  async isInitialized(): Promise<boolean> {
    try {
      const registry = await loadPageRegistry();
      return Object.keys(registry).length > 0;
    } catch {
      return false;
    }
  }
}

export const pageRegistryService = new PageRegistryService();
