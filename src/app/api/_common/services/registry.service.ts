/**
 * Registry Service
 * 컴포넌트 레지스트리 데이터 관리 (Edge Runtime 호환)
 * fs 대신 빌드 시 번들링된 정적 JSON import 사용
 */

// 빌드 시 prebuild 스크립트가 생성한 정적 JSON 파일을 import
import registryData from '../../../../../public/generated/registry.json';
import categoryIndexData from '../../../../../public/generated/category-index.json';
import tagIndexData from '../../../../../public/generated/tag-index.json';
import type { RegistryEntry, ListComponentsOptions } from "../types";

export type CategoryIndex = Record<string, string[]>;
export type TagIndex = {
  functional: Record<string, string[]>;
  style: Record<string, string[]>;
  layout: Record<string, string[]>;
  industry: Record<string, string[]>;
};

class RegistryService {
  /**
   * 전체 레지스트리 반환
   */
  async getRegistry(): Promise<Record<string, RegistryEntry>> {
    return registryData as unknown as Record<string, RegistryEntry>;
  }

  /**
   * ID로 특정 컴포넌트 조회
   */
  async getComponent(id: string): Promise<RegistryEntry | undefined> {
    return (registryData as unknown as Record<string, RegistryEntry>)[id];
  }

  /**
   * 전체 컴포넌트 배열로 반환
   */
  async getAllComponents(): Promise<RegistryEntry[]> {
    return Object.values(registryData as unknown as Record<string, RegistryEntry>);
  }

  /**
   * 전체 컴포넌트 ID 목록 반환
   */
  async getAllComponentIds(): Promise<string[]> {
    return Object.keys(registryData as unknown as Record<string, RegistryEntry>);
  }

  /**
   * 카테고리 인덱스 반환
   */
  async getCategoryIndex(): Promise<CategoryIndex> {
    return categoryIndexData as unknown as CategoryIndex;
  }

  /**
   * 태그 인덱스 반환
   */
  async getTagIndex(): Promise<TagIndex> {
    return tagIndexData as unknown as TagIndex;
  }

  /**
   * 전체 컴포넌트 수 반환
   */
  async getTotalCount(): Promise<number> {
    return Object.keys(registryData).length;
  }

  /**
   * 필터 및 페이지네이션이 적용된 컴포넌트 목록 반환
   */
  async listComponents(
    options: ListComponentsOptions = {}
  ): Promise<{ components: RegistryEntry[]; total: number }> {
    const { category, status, language, tags, offset = 0, limit = 20 } = options;

    let components = Object.values(registryData as unknown as Record<string, RegistryEntry>);

    // 카테고리 필터
    if (category) {
      components = components.filter((c) => c.category === category);
    }

    // 상태 필터
    if (status) {
      components = components.filter((c) => c.status === status);
    }

    // 언어 필터
    if (language) {
      components = components.filter((c) => c.language === language);
    }

    // 태그 필터 (AND 로직 - 모든 지정 태그 포함해야 함)
    if (tags?.functional?.length) {
      components = components.filter((c) =>
        tags.functional!.every((t) => c.tags.functional.includes(t))
      );
    }

    if (tags?.style?.length) {
      components = components.filter((c) =>
        tags.style!.every((t) => c.tags.style.includes(t))
      );
    }

    if (tags?.layout?.length) {
      components = components.filter((c) =>
        tags.layout!.every((t) => c.tags.layout.includes(t))
      );
    }

    if (tags?.industry?.length) {
      components = components.filter((c) =>
        tags.industry!.every((t) => c.tags.industry.includes(t))
      );
    }

    const total = components.length;

    // 생성일 기준 내림차순 정렬
    components.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    // 페이지네이션 적용
    const paginated = components.slice(offset, offset + limit);

    return { components: paginated, total };
  }

  /**
   * 카테고리/태그 기반으로 유사 컴포넌트 ID 목록 반환
   */
  async findSimilarIds(componentId: string, limit = 5): Promise<string[]> {
    const registry = registryData as unknown as Record<string, RegistryEntry>;
    const categoryIndex = categoryIndexData as unknown as CategoryIndex;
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
      for (const tag of candidate.tags.style) {
        if (styleTags.has(tag)) score += 2;
      }

      const layoutTags = new Set(component.tags.layout);
      for (const tag of candidate.tags.layout) {
        if (layoutTags.has(tag)) score += 1;
      }

      candidates.push({ id, score });
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, limit).map((c) => c.id);
  }

  /**
   * 레지스트리 초기화 여부 확인
   */
  async isInitialized(): Promise<boolean> {
    return Object.keys(registryData).length > 0;
  }
}

// 싱글톤 인스턴스
export const registryService = new RegistryService();
