/**
 * Code Reader Service
 * 컴포넌트 소스코드 읽기 (Edge Runtime 호환)
 * fs 대신 shadcn 빌드 생성 파일(/r/[id].json)을 fetch로 읽음
 */

import type { ComponentCode, CodeInfo } from "../types";

// shadcn 레지스트리 파일 형식
interface ShadcnRegistryFile {
  files?: Array<{
    path?: string;
    content?: string;
    type?: string;
  }>;
}

class CodeReaderService {
  /**
   * 컴포넌트 소스코드 읽기 (baseUrl은 요청 origin 사용)
   */
  async readComponentCode(componentId: string, baseUrl: string): Promise<ComponentCode> {
    // shadcn build가 생성한 /r/[id].json 파일에서 코드 읽기
    const registryUrl = `${baseUrl}/r/${componentId}.json`;

    const res = await fetch(registryUrl);
    if (!res.ok) {
      throw new Error(`컴포넌트 코드 파일을 찾을 수 없음: ${componentId}`);
    }

    const data: ShadcnRegistryFile = await res.json();
    const fileEntry = data.files?.[0];
    const code = fileEntry?.content ?? '';

    if (!code) {
      throw new Error(`컴포넌트 코드 내용이 비어 있음: ${componentId}`);
    }

    const info = this.analyzeCode(code);
    const dependencies = this.extractDependencies(code);

    return { code, info, dependencies };
  }

  /**
   * 코드 분석 - 라인 수, 지시어, export/import 추출
   */
  analyzeCode(code: string): CodeInfo {
    const lines = code.split("\n");
    const hasClientDirective =
      code.includes('"use client"') || code.includes("'use client'");

    // export 추출
    const exports: string[] = [];
    const exportDefaultMatch = code.match(
      /export\s+default\s+function\s+(\w+)/
    );
    if (exportDefaultMatch) {
      exports.push("default");
    }
    const namedExports = code.matchAll(
      /export\s+(?:const|function|interface|type)\s+(\w+)/g
    );
    for (const match of namedExports) {
      exports.push(match[1]);
    }

    // import 추출
    const imports: { package: string; items: string[] }[] = [];
    const importMatches = code.matchAll(
      /import\s+(?:{([^}]+)}|(\w+))\s+from\s+["']([^"']+)["']/g
    );
    for (const match of importMatches) {
      const items = match[1]
        ? match[1].split(",").map((s) => s.trim().split(" as ")[0])
        : match[2]
          ? [match[2]]
          : [];
      imports.push({
        package: match[3],
        items: items.filter(Boolean),
      });
    }

    return {
      line_count: lines.length,
      has_client_directive: hasClientDirective,
      exports,
      imports,
    };
  }

  /**
   * 코드에서 npm/내부 의존성 추출
   */
  private extractDependencies(code: string): {
    npm: string[];
    internal: string[];
  } {
    const npm: Set<string> = new Set();
    const internal: Set<string> = new Set();

    const importMatches = code.matchAll(/from\s+["']([^"']+)["']/g);

    for (const match of importMatches) {
      const pkg = match[1];

      if (
        pkg.startsWith("@/") ||
        pkg.startsWith("./") ||
        pkg.startsWith("../")
      ) {
        internal.add(pkg);
      } else if (pkg.startsWith("@")) {
        // 스코프 패키지 (예: @radix-ui/react-dialog)
        const scopedPkg = pkg.split("/").slice(0, 2).join("/");
        npm.add(scopedPkg);
      } else if (!pkg.startsWith("react") && !pkg.startsWith("next")) {
        // 외부 패키지 (react/next 제외)
        const pkgName = pkg.split("/")[0];
        npm.add(pkgName);
      }
    }

    return {
      npm: Array.from(npm),
      internal: Array.from(internal),
    };
  }

  /**
   * 컴포넌트 통합 가이드 생성
   */
  getIntegrationGuide(
    componentId: string,
    componentName: string
  ): { import_statement: string; basic_usage: string } {
    return {
      import_statement: `import ${componentName} from "@/components/registry/${componentId}"`,
      basic_usage: `<${componentName} />`,
    };
  }
}

// 싱글톤 인스턴스
export const codeReaderService = new CodeReaderService();
