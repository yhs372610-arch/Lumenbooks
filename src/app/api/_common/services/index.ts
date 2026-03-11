/**
 * 서비스 re-export
 */
export { setBaseUrl, getBaseUrl } from "./base-url";

export { registryService } from "./registry.service";
export type { CategoryIndex, TagIndex } from "./registry.service";

export { searchService } from "./search.service";

export { codeReaderService } from "./code-reader.service";

export { pageRegistryService } from "./page-registry.service";
export type { PageIndex, SectionToPageIndex } from "./page-registry.service";

export { pageSearchService } from "./page-search.service";
