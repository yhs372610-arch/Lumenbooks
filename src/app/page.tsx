import { Suspense } from "react";
import LumenHero from "@/components/sections/lumen-hero";
import LumenHowItWorks from "@/components/sections/lumen-how-it-works";
import LumenFeatures from "@/components/sections/lumen-features";
import LumenPopular from "@/components/sections/lumen-popular";
import LumenCta from "@/components/sections/lumen-cta";

export default function Home() {
  return (
    <>
      <LumenHero />
      <LumenHowItWorks />
      <LumenFeatures />
      {/* 인기 책 섹션 — Redis 조회 실패 시 null 반환하므로 Suspense로 감싸기 */}
      <Suspense fallback={null}>
        <LumenPopular />
      </Suspense>
      <LumenCta />
    </>
  );
}
