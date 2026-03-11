/**
 * Registry Service
 * 컴포넌트 레지스트리 데이터 관리 (Edge Runtime 호환)
 * 정적 import 대신 fetch 사용 - 대용량 JSON을 번들에 포함하지 않음
 */

import { getBaseUrl } from './base-url';
import type { RegistryEntry, ListComponentsOptions } from "../types";

export type CategoryIndex = Record<string, string[]>;
export type TagIndex = {
  functional: Record<string, string[]>;
  style: Record<string, string[]>;
  layout: Record<string, string[]>;
  industry: Record<string, string[]>;
};

// Edge Worker isolate 내 메모리 캐시 (같은 worker 내 요청 간 재사용)
let registryCache: Record<string, RegistryEntry> | null = null;
let categoryCache: CategoryIndex | null = null;
let tagCache: TagIndex | null = null;

async function loadRegistry(): Promise<Record<string, RegistryEntry>> {
  if (registryCache) return registryCache;
  const res = await fetch(`${getBaseUrl()}/generated/registry.json`);
  if (!res.ok) throw new Error('registry.json 로드 실패');
  registryCache = await res.json() as Record<string, RegistryEntry>;
  return registryCache;
}

async function loadCategoryIndex(): Promise<CategoryIndex> {
  if (categoryCache) return categoryCache;
  const res = await fetch(`${getBaseUrl()}/generated/category-index.json`);
  if (!res.ok) throw new Error('category-index.json 로드 실패');
  categoryCache = await res.json() as CategoryIndex;
  return categoryCache;
}

async function loadTagIndex(): Promise<TagIndex> {
  if (tagCache) return tagCache;
  const res = await fetch(`${getBaseUrl()}/generated/tag-index.json`);
  if (!res.ok) throw new Error('tag-index.json 로드 실패');
  tagCache = await res.json() as TagIndex;
  return tagCache;
}

class RegistryService {
  async getRegistry(): Promise<Record<string, RegistryEntry>> {
    return loadRegistry();
  }

  async getComponent(id: string): Promise<RegistryEntry | undefined> {
    const registry = await loadRegistry();
    return registry[id];
  }

  async getAllComponents(): Promise<RegistryEntry[]> {
    const registry = await loadRegistry();
    return Object.values(registry);
  }

  async getAllComponentIds(): Promise<string[]> {
    const registry = await loadRegistry();
    return Object.keys(registry);
  }

  async getCategoryIndex(): Promise<CategoryIndex> {
    return loadCategoryIndex();
  }

  async getTagIndex(): Promise<TagIndex> {
    return loadTagIndex();
  }

  async getTotalCount(): Promise<number> {
    const registry = await loadRegistry();
    return Object.keys(registry).length;
  }

  async listComponents(
    options: ListComponentsOptions = {}
  ): Promise<{ components: RegistryEntry[]; total: number }> {
    const { category, status, language, tags, offset = 0, limit = 20 } = options;
    let components = await this.getAllComponents();

    if (category) components = components.filter((c) => c.category === category);
    if (status) components = components.filter((c) => c.status === status);
    if (language) components = components.filter((c) => c.language === language);
    if (tags?.functional?.length) components = components.filter((c) => tags.functional!.every((t) => c.tags.functional.includes(t)));
    if (tags?.style?.length) components = components.filter((c) => tags.style!.every((t) => c.tags.style.includes(t)));
    if (tags?.layout?.length) components = components.filter((c) => tags.layout!.every((t) => c.tags.layout.includes(t)));
    if (tags?.industry?.length) components = components.filter((c) => tags.industry!.every((t) => c.tags.industry.includes(t)));

    const total = components.length;
    components.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });
    return { components: components.slice(offset, offset + limit), total };
  }

  async findSimilarIds(componentId: string, limit = 5): Promise<string[]> {
    const registry = await loadRegistry();
    const categoryIndex = await loadCategoryIndex();
    const component = registry[componentId];
    if (!component) return [];

    const candidates: { id: string; score: number }[] = [];
    const sameCategory = categoryIndex[component.category] || [];

    for (const id of sameCategory) {
      if (id === componentId) continue;
      const candidate = registry[id];
      if (!candidate) continue;
      let score = 0;
      const styleTags = new Set(component.tags.style);
      for (const tag of candidate.tags.style) if (styleTags.has(tag)) score += 2;
      const layoutTags = new Set(component.tags.layout);
      for (const tag of candidate.tags.layout) if (layoutTags.has(tag)) score += 1;
      candidates.push({ id, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, limit).map((c) => c.id);
  }

  async isInitialized(): Promise<boolean> {
    try {
      const registry = await loadRegistry();
      return Object.keys(registry).length > 0;
    } catch {
      return false;
    }
  }
}

export const registryService = new RegistryService();
