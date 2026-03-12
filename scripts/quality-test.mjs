/**
 * Lumen Books AI 요약 품질 검증 스크립트
 * 실제 책 10권을 프로덕션 API에 요청해서 저자/내용 정확도를 검증합니다.
 */

const API_URL = 'https://lumenbooks.pages.dev/api/generate';

// 테스트할 책 목록 (정답 저자 포함)
const TEST_BOOKS = [
  { title: 'Atomic Habits',                    correctAuthor: 'James Clear',            lang: 'en' },
  { title: 'Sapiens',                          correctAuthor: 'Yuval Noah Harari',       lang: 'en' },
  { title: 'Deep Work',                        correctAuthor: 'Cal Newport',             lang: 'en' },
  { title: 'The Lean Startup',                 correctAuthor: 'Eric Ries',              lang: 'en' },
  { title: 'Rich Dad Poor Dad',                correctAuthor: 'Robert Kiyosaki',        lang: 'en' },
  { title: 'The Power of Now',                 correctAuthor: 'Eckhart Tolle',          lang: 'en' },
  { title: 'Thinking, Fast and Slow',          correctAuthor: 'Daniel Kahneman',        lang: 'en' },
  { title: '부의 추월차선',                    correctAuthor: 'MJ DeMarco',             lang: 'ko' },
  { title: '넛지',                             correctAuthor: 'Richard Thaler',         lang: 'ko' },
  { title: '미움받을 용기',                    correctAuthor: '기시미 이치로',           lang: 'ko' },
];

// 필수 슬라이드 타입 및 개수 검증
const EXPECTED_SLIDE_STRUCTURE = {
  cover:   { count: 1 },
  summary: { count: 3 },
  core:    { count: 1 },
  emotion: { count: 1 },
  action:  { count: 1 },
};

function checkAuthor(returned, correct) {
  const r = returned.toLowerCase();
  const c = correct.toLowerCase();
  // 성 또는 이름 중 하나라도 포함되면 통과
  const parts = c.split(/\s+/);
  return parts.some(part => r.includes(part));
}

function checkSlideStructure(slides) {
  const issues = [];
  const typeCounts = {};

  for (const slide of slides) {
    typeCounts[slide.type] = (typeCounts[slide.type] || 0) + 1;

    // 내용 비어있는지 확인
    if (!slide.title?.trim()) issues.push(`[${slide.id}] title 비어있음`);
    if (!slide.content?.trim()) issues.push(`[${slide.id}] content 비어있음`);

    // 슬라이드별 필수 필드 확인
    if (slide.type === 'cover' && !slide.author?.trim()) issues.push(`[${slide.id}] cover.author 없음`);
    if (slide.type === 'emotion' && (!slide.keywords || slide.keywords.length === 0)) issues.push(`[${slide.id}] emotion.keywords 없음`);
    if (slide.type === 'action' && (!slide.actions || slide.actions.length === 0)) issues.push(`[${slide.id}] action.actions 없음`);
  }

  // 슬라이드 타입 개수 확인
  for (const [type, expected] of Object.entries(EXPECTED_SLIDE_STRUCTURE)) {
    const actual = typeCounts[type] || 0;
    if (actual !== expected.count) {
      issues.push(`${type} 슬라이드: 기대 ${expected.count}개, 실제 ${actual}개`);
    }
  }

  // 전체 슬라이드 수
  if (slides.length !== 7) {
    issues.push(`전체 슬라이드 수: 기대 7개, 실제 ${slides.length}개`);
  }

  return issues;
}

async function testBook(book, index) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`[${index + 1}/10] 📖 "${book.title}" 테스트 중...`);

  const startTime = Date.now();

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookTitle: book.title, language: book.lang, theme: 'cosmic' }),
    });

    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

    if (res.status === 429) {
      console.log(`  ⚠️  Rate Limit 초과 — ${elapsed}s`);
      return { book, status: 'rate_limited', elapsed };
    }

    if (!res.ok) {
      const text = await res.text();
      console.log(`  ❌ HTTP ${res.status} 오류 — ${elapsed}s`);
      console.log(`     ${text.slice(0, 200)}`);
      return { book, status: 'error', httpStatus: res.status, elapsed };
    }

    const json = await res.json();

    if (!json.success || !json.data) {
      console.log(`  ❌ API 실패: ${json.error} — ${elapsed}s`);
      return { book, status: 'api_error', error: json.error, elapsed };
    }

    const { bookTitle, author, slides } = json.data;

    // 저자 정확도 확인
    const authorOk = checkAuthor(author, book.correctAuthor);

    // 슬라이드 구조 확인
    const structureIssues = checkSlideStructure(slides);

    const passed = authorOk && structureIssues.length === 0;

    console.log(`  ${passed ? '✅' : '⚠️ '} 응답시간: ${elapsed}s`);
    console.log(`  📌 반환된 제목: "${bookTitle}"`);
    console.log(`  👤 반환된 저자: "${author}" (정답: "${book.correctAuthor}") ${authorOk ? '✅' : '❌ 불일치!'}`);
    console.log(`  🗂️  슬라이드 수: ${slides.length}개`);

    if (structureIssues.length > 0) {
      console.log(`  ⚠️  구조 문제:`);
      structureIssues.forEach(issue => console.log(`     - ${issue}`));
    } else {
      console.log(`  ✅ 슬라이드 구조 정상`);
    }

    // summary 슬라이드 제목 미리보기
    const summarySlides = slides.filter(s => s.type === 'summary');
    if (summarySlides.length > 0) {
      console.log(`  📄 요약 슬라이드 제목:`);
      summarySlides.forEach((s, i) => console.log(`     ${i+1}. [${s.chapterLabel || '?'}] ${s.title}`));
    }

    return {
      book,
      status: passed ? 'pass' : 'warn',
      authorOk,
      structureIssues,
      elapsed,
      returnedAuthor: author,
      slideCount: slides.length,
    };

  } catch (err) {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`  ❌ 네트워크 오류: ${err.message} — ${elapsed}s`);
    return { book, status: 'error', error: err.message, elapsed };
  }
}

async function main() {
  console.log('🔍 Lumen Books AI 요약 품질 검증 시작');
  console.log(`📡 대상: ${API_URL}`);
  console.log(`📚 테스트 책: ${TEST_BOOKS.length}권`);
  console.log('⏱️  각 요청 사이 3초 간격 (Rate Limit 방지)\n');

  const results = [];

  for (let i = 0; i < TEST_BOOKS.length; i++) {
    const result = await testBook(TEST_BOOKS[i], i);
    results.push(result);

    // Rate Limit 방지 — 마지막 요청 제외하고 3초 대기
    if (i < TEST_BOOKS.length - 1) {
      process.stdout.write(`  ⏳ 다음 테스트까지 3초 대기...`);
      await new Promise(r => setTimeout(r, 3000));
      process.stdout.write('\r' + ' '.repeat(40) + '\r');
    }
  }

  // ── 최종 결과 요약 ──────────────────────────────────────
  console.log(`\n${'═'.repeat(60)}`);
  console.log('📊 최종 결과 요약');
  console.log('═'.repeat(60));

  const pass       = results.filter(r => r.status === 'pass').length;
  const warn       = results.filter(r => r.status === 'warn').length;
  const error      = results.filter(r => r.status === 'error' || r.status === 'api_error').length;
  const rateLimited = results.filter(r => r.status === 'rate_limited').length;

  console.log(`✅ 통과:       ${pass}권`);
  console.log(`⚠️  경고:       ${warn}권`);
  console.log(`❌ 오류:       ${error}권`);
  console.log(`🚫 Rate Limit: ${rateLimited}권`);

  // 저자 오류 목록
  const authorErrors = results.filter(r => r.status !== 'rate_limited' && r.authorOk === false);
  if (authorErrors.length > 0) {
    console.log(`\n❌ 저자 오류 (${authorErrors.length}건):`);
    authorErrors.forEach(r => {
      console.log(`   "${r.book.title}" → AI: "${r.returnedAuthor}" | 정답: "${r.book.correctAuthor}"`);
    });
  }

  // 구조 문제 목록
  const structureErrors = results.filter(r => r.structureIssues?.length > 0);
  if (structureErrors.length > 0) {
    console.log(`\n⚠️  슬라이드 구조 문제 (${structureErrors.length}건):`);
    structureErrors.forEach(r => {
      console.log(`   "${r.book.title}":`);
      r.structureIssues.forEach(issue => console.log(`     - ${issue}`));
    });
  }

  // 응답 속도 통계
  const timings = results.filter(r => r.elapsed).map(r => parseFloat(r.elapsed));
  if (timings.length > 0) {
    const avg = (timings.reduce((a, b) => a + b, 0) / timings.length).toFixed(1);
    const max = Math.max(...timings).toFixed(1);
    const min = Math.min(...timings).toFixed(1);
    console.log(`\n⏱️  응답 속도: 평균 ${avg}s / 최소 ${min}s / 최대 ${max}s`);
  }

  const score = Math.round((pass / TEST_BOOKS.length) * 100);
  console.log(`\n🎯 품질 점수: ${score}점 / 100점`);
  console.log('═'.repeat(60));
}

main().catch(console.error);
