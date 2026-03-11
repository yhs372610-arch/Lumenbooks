// Edge Runtime 필수 - generateStaticParams 비활성화 → 28개 정적 페이지 대신 단일 Edge Function
export const runtime = 'edge';

import dynamic from "next/dynamic";

interface PageProps {
  params: Promise<{ name: string }>;
}

export default async function PageLivePreview({ params }: PageProps) {
  const { name: pageName } = await params;

  const PageComponent = dynamic(
    () =>
      import(`@/components/pages/${pageName}/index`).catch(() => {
        return () => <div>Failed to load page component</div>;
      })
  );

  return (
    <>
      <style>{`
        #app-root { min-height: 0 !important; display: block !important; }
      `}</style>
      <div className="min-h-screen bg-white">
        <PageComponent />
      </div>
    </>
  );
}
