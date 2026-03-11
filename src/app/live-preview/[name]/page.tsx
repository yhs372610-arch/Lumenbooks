// Edge Runtime 필수 - generateStaticParams 비활성화 → 1007개 정적 페이지 대신 단일 Edge Function
export const runtime = 'edge';

import dynamic from "next/dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function ComponentPage({ params }: PageProps) {
  const { name: componentName } = await params;

  const Component = dynamic(() =>
    import(`@/components/registry/${componentName}/index`).catch(() => {
      return () => <div>Failed to load component</div>;
    })
  );

  return (
    <>
      <style>{`
        #app-root { min-height: 0 !important; display: block !important; }
      `}</style>
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Component />
      </div>
    </>
  );
}
