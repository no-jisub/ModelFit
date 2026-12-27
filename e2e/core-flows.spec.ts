import { expect, test } from "@playwright/test";

test("홈에서 화면 크기에 맞는 쿠팡 배너와 광고 고지를 제공한다", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "모델번호로 호환 소모품 찾기" })).toBeVisible();
  const isMobile = (page.viewportSize()?.width ?? 0) <= 767;
  const banner = page.locator("[data-coupang-category-banner]");
  const expectedHref = isMobile
    ? "https://link.coupang.com/a/glypBvXwVE"
    : "https://link.coupang.com/a/glymSz5RDg";
  const expectedImageId = isMobile ? "1019540" : "1019534";

  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute("href", expectedHref);
  await expect(banner).toHaveAttribute("rel", /sponsored/);
  const imageSource = isMobile
    ? banner.locator("source[media='(max-width: 767px)']")
    : banner.locator("img");
  await expect(imageSource).toHaveAttribute(
    isMobile ? "srcset" : "src",
    new RegExp(expectedImageId),
  );
  await expect(page.locator(".coupang-banner-inner .affiliate-disclosure")).toContainText(
    "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
  );
});

test("홈 브랜드 전체 보기는 추가 브랜드를 이어 붙이고 닫기를 마지막에 둔다", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("tab", { name: "브랜드로 찾기" }).click();
  const directory = page.locator(".brand-directory");
  const toggle = directory.locator("summary");
  const featuredCards = page.locator("#brands > .brand-grid > .brand-card");
  const additionalCards = directory.locator(".brand-grid-secondary > .brand-card");

  await toggle.click();
  await expect(directory).toHaveAttribute("open", "");
  await expect(toggle).toContainText("브랜드 목록 닫기");

  const lastFeatured = await featuredCards.last().boundingBox();
  const firstAdditional = await additionalCards.first().boundingBox();
  const lastAdditional = await additionalCards.last().boundingBox();
  const toggleBox = await toggle.boundingBox();
  const expectedGap = (page.viewportSize()?.width ?? 0) <= 700 ? 12 : 16;
  const actualGap =
    (firstAdditional?.y ?? 0) - ((lastFeatured?.y ?? 0) + (lastFeatured?.height ?? 0));

  expect(Math.abs(actualGap - expectedGap)).toBeLessThanOrEqual(1);
  expect(toggleBox?.y).toBeGreaterThan((lastAdditional?.y ?? 0) + (lastAdditional?.height ?? 0));
});

test("카테고리에서 브랜드와 모델번호를 바로 필터링한다", async ({ page }) => {
  await page.goto("/category/air-purifier");

  await expect(page.getByRole("link", { name: "검색에서 필터링 →" })).toHaveCount(0);
  const filter = page.locator("[data-category-model-filter]");
  const result = filter.locator("[data-filter-result]");
  await expect(result).toHaveText("52개 모델");
  await expect(filter.getByText("소모품 연결", { exact: true })).toHaveCount(0);

  const isOpen = await filter.evaluate((element) => (element as HTMLDetailsElement).open);
  if (!isOpen) {
    await filter.locator("summary").click();
  }

  if ((page.viewportSize()?.width ?? 0) > 700) {
    const filterBox = await filter.boundingBox();
    const brandLabelBox = await filter.locator("#category-brand-filter-label").boundingBox();
    const brandChipBox = await filter.locator(".category-filter-chips").first().boundingBox();
    const brandLabelCenter = (brandLabelBox?.y ?? 0) + (brandLabelBox?.height ?? 0) / 2;
    const brandChipCenter = (brandChipBox?.y ?? 0) + (brandChipBox?.height ?? 0) / 2;
    expect(filterBox?.height).toBeLessThanOrEqual(160);
    expect(brandChipBox?.height).toBeLessThanOrEqual(40);
    expect(Math.abs(brandLabelCenter - brandChipCenter)).toBeLessThanOrEqual(1);
  }

  await filter.getByRole("button", { name: "LG", exact: true }).click();
  await expect(filter.getByRole("button", { name: "LG", exact: true })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  const lgItems = page.locator(".category-model-filter-item:not([hidden])");
  expect(await lgItems.count()).toBeGreaterThan(0);
  const visibleBrandIds = await lgItems.evaluateAll((items) =>
    items.map((item) => (item as HTMLElement).dataset.brandId),
  );
  expect(new Set(visibleBrandIds)).toEqual(new Set(["lg"]));

  await filter.getByRole("searchbox", { name: "모델번호" }).fill("AS205NGJA");
  await expect(result).toHaveText("1개 모델");
  await expect(page.locator(".category-model-filter-item:not([hidden])")).toHaveCount(1);

  await filter.getByRole("searchbox", { name: "모델번호" }).fill("없는모델번호");
  await expect(page.locator("[data-filter-empty]")).toBeVisible();
});
test("검색에서 소모품의 연결 모델과 개별 호환 상태를 확인한다", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  const header = page.locator("header");
  await header.getByRole("combobox", { name: "모델번호·부품번호 검색" }).fill("ADQ30041405");
  await header.getByRole("button", { name: "소모품 찾기" }).click();

  await expect(page).toHaveURL(/\/find\?q=ADQ30041405/);
  await expect(page.getByRole("tab", { name: "소모품", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("heading", { name: "일치하는 소모품" })).toBeVisible();
  const partCard = page.locator(".search-part-card").filter({
    hasText: "LG 퓨리탈취청정 M 필터",
  });
  const compatibleModels = partCard.getByText(/연결 모델 \d+개 보기/);
  await compatibleModels.click();
  await partCard.getByRole("link", { name: "LG AS355NSNA" }).click();

  await expect(page).toHaveURL(/\/model\/lg\/as355nsna#lg-puricare-m-filter$/);
  await expect(page.locator("#compatible-parts")).toBeVisible();
});

test("헤더 검색 인덱스는 첫 상호작용 전에는 내려받지 않는다", async ({ page }) => {
  const indexRequests: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/search-index.json")) indexRequests.push(request.url());
  });
  await page.goto("/", { waitUntil: "networkidle" });

  expect(indexRequests).toHaveLength(0);
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/search-index.json") && response.ok(),
  );
  await page
    .locator("header")
    .getByRole("combobox", { name: "모델번호·부품번호 검색" })
    .fill("AS355NSNA");
  await responsePromise;

  await expect(page.locator("header").getByRole("option").first()).toContainText("AS355NSNA");
  expect(indexRequests).toHaveLength(1);
});

test("검색 결과 화면에서도 헤더 검색으로 다시 검색한다", async ({ page }) => {
  await page.goto("/find?q=필터", { waitUntil: "networkidle" });

  const header = page.locator("header");
  const searchInput = header.getByRole("combobox", { name: "모델번호·부품번호 검색" });
  await expect(searchInput).toHaveAttribute("placeholder", "모델번호·부품번호 검색");
  await searchInput.fill("AS355NSNA");
  await header.getByRole("button", { name: "소모품 찾기" }).click();

  await expect(page).toHaveURL(/\/find\?q=AS355NSNA/);
});

test("품번 상세에서 호환 모델을 직접 선택해 해당 필터로 이동한다", async ({ page }) => {
  const path = "/part/lg-puricare-m-filter-adq30041405";
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.locator("h1")).toContainText("ADQ30041405");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    new RegExp(path + "$"),
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "index,follow");
  await expect(page.locator("body")).toHaveAttribute("data-entity-type", "part");
  expect(
    await page.evaluate(() => window.modelfitAnalyticsQueue?.map((item) => item.name)),
  ).toContain("part_page_view");
  await page.getByRole("link", { name: "AS355NSNA 부품 상세 보기" }).click();
  await expect(page).toHaveURL(/\/model\/lg\/as355nsna#lg-puricare-m-filter$/);
  await expect(page.locator("#compatible-parts")).toBeVisible();
  await page.locator(`a[href="${path}"]`).first().click();
  await expect(page).toHaveURL(new RegExp(path + "$"));
});

test("SK매직 기존 세트 주소에서 분리된 두 교체 필터를 확인한다", async ({ page }) => {
  await page.goto("/part/skmagic-acl130z-filter");
  await expect(page).toHaveURL(/\/model\/skmagic\/acl130z0skpn#compatible-parts$/);
  const parts = page.locator("#compatible-parts");
  await expect(parts.getByRole("heading", { name: /활성탄 탈취필터/, level: 3 })).toBeVisible();
  await expect(parts.getByRole("heading", { name: /초미세먼지 집진필터/, level: 3 })).toBeVisible();
});

test("통합검색 결과를 모델과 소모품 탭으로 전환한다", async ({ page }) => {
  await page.goto("/find?q=필터");

  const modelTab = page.getByRole("tab", { name: /모델/ });
  const partTab = page.getByRole("tab", { name: /소모품/ });
  await expect(partTab).toHaveAttribute("aria-selected", "true");

  await modelTab.click();
  await expect(page).toHaveURL(/type=models/);
  await expect(modelTab).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel", { name: /모델/ })).toBeVisible();
});

test("검색 첫 화면은 모델을 나눠 표시하고 더 보기로 확장한다", async ({ page }) => {
  await page.goto("/find", { waitUntil: "networkidle" });

  const cards = page.getByRole("tabpanel", { name: "모델" }).locator(".model-card");
  await expect(cards).toHaveCount(12);
  const moreButton = page.getByRole("button", { name: "모델 더 보기" });
  await expect(moreButton).toBeEnabled();
  await moreButton.click();
  await expect(cards).toHaveCount(24);
});
test("모델 카드 전체를 클릭해 상세 페이지로 이동한다", async ({ page }) => {
  await page.goto("/category/air-purifier");

  const modelCard = page.locator(".model-card").filter({ hasText: "노블 공기청정기" }).first();
  await expect(modelCard).toHaveRole("link");
  await expect(modelCard).toHaveAccessibleName(/노블 공기청정기 모델 상세 보기/);
  await expect(modelCard).toHaveAttribute("href", /\/model\/coway\/[^/]+#compatible-parts$/);
  await expect(modelCard.getByRole("link", { name: /상세 보기/ })).toHaveCount(0);

  await modelCard.click({ position: { x: 20, y: 20 } });
  await expect(page).toHaveURL(/\/model\/coway\/[^/]+#compatible-parts$/);
  await expect(page.locator("#compatible-parts")).toBeVisible();
});

test("모델별 카드에서 해당 모델 상세로 직접 이동한다", async ({ page }) => {
  await page.goto("/category/air-purifier");
  const green = page.locator('a.model-card[href="/model/lg/as205ngja#compatible-parts"]');
  const beige = page.locator('a.model-card[href="/model/lg/as205nsja#compatible-parts"]');
  await expect(green).toContainText("네이처 그린");
  await expect(beige).toContainText("샌드 베이지");
  await green.click();
  await expect(page).toHaveURL(/\/model\/lg\/as205ngja#compatible-parts$/);
  await expect(page.locator("[data-model-detail-selector]")).toHaveCount(0);
  await expect(page.locator(".model-identity .model-code")).toHaveText("AS205NGJA");
  await page.goto("/brand/lg");
  await page.locator('a.model-card[href="/model/lg/as205nsja#compatible-parts"]').click();
  await expect(page.locator(".model-identity .model-code")).toHaveText("AS205NSJA");
  await expect(page.locator("h1")).toContainText("샌드 베이지");
});

test("모델 상세 상단에서 모델 번호와 확인 방법을 제공한다", async ({ page }) => {
  await page.goto("/model/lg/as355nsna");

  const identity = page.locator(".model-identity");
  await expect(identity.getByText("모델 번호", { exact: true })).toBeVisible();
  await expect(identity.locator(".model-code")).toHaveText("AS355NSNA");
  await expect(identity.locator(".status-badge")).toHaveCount(0);
  await expect(identity.getByText(/모델 정보 확인:/)).toHaveCount(0);
  await expect(identity.locator("time")).toHaveCount(0);
  await expect(page.locator(".model-detail-image figcaption")).not.toContainText(
    /\d{4}-\d{2}-\d{2}/,
  );
  await expect(identity.getByRole("link", { name: "모델번호 확인 방법" })).toBeVisible();
  await expect(page.locator(".model-verification-summary")).toHaveCount(0);
});

test("LG 360 모델은 공통 필터와 단수에 맞는 무빙휠을 제공한다", async ({ page }) => {
  await page.goto("/model/lg/as355nsna");

  const section = page.locator("#compatible-parts");
  await expect(section.getByRole("heading", { name: "호환 소모품·부품" })).toBeVisible();
  await expect(section.getByText("등록 3개", { exact: true })).toHaveCount(1);
  await expect(section.getByRole("navigation", { name: "소모품 바로가기" })).toHaveCount(0);
  await expect(section.locator("article.consumable-group")).toHaveCount(3);
  const mainFilter = page.locator("article#lg-puricare-m-filter");
  await expect(mainFilter.getByRole("heading", { name: "메인 필터", exact: true })).toBeVisible();
  await expect(mainFilter.locator(".product-option-card")).toHaveCount(3);
  const filterGuides = mainFilter.locator(".product-selection-guide");
  await expect(filterGuides).toHaveCount(3);
  await expect(filterGuides.nth(0).getByText("강", { exact: true })).toBeVisible();
  await expect(filterGuides.nth(1).getByText("중", { exact: true })).toBeVisible();
  await expect(filterGuides.nth(2).getByText("중", { exact: true })).toBeVisible();
  await expect(filterGuides.nth(2)).toContainText("냄새가 비교적 적은 거실·침실");
  await expect(filterGuides.nth(2)).toContainText("약 1년");
  const wheel = page.locator("#lg-360-moving-wheel-dual");
  await expect(wheel).toContainText("선택 액세서리");
  await expect(wheel.getByRole("link", { name: /공식몰에서 구매하기/ })).toHaveAttribute(
    "href",
    "https://www.lge.co.kr/care-accessories/360-air-purifier/aaa77724705",
  );
  await expect(page.locator("#lg-360-moving-wheel-single")).toHaveCount(0);
  const firstPart = page.locator("#lg-puricare-m-filter");
  await expect(firstPart).toBeVisible();
  await expect(firstPart.getByRole("heading", { name: "구매 가능한 상품" })).toBeVisible();
  await expect(firstPart.getByText("구매 링크 있음", { exact: true })).toHaveCount(0);
  await expect(firstPart.getByText(/번 소모품|구매 선택지|소개할 상품|추가 조사 중/)).toHaveCount(
    0,
  );
  await page.goto("/model/lg/as205ngja");
  await expect(page.locator("#lg-360-moving-wheel-single")).toBeVisible();
  await expect(page.locator("#lg-360-moving-wheel-dual")).toHaveCount(0);
  const greenMainFilter = page.locator("article#lg-puricare-g-filter");
  await expect(greenMainFilter).toContainText("아래 상품 중 한 종류를 선택하세요.");
  await expect(greenMainFilter.locator(".product-option-card")).toHaveCount(5);
  for (const guide of await greenMainFilter
    .locator(".is-compatible .product-selection-guide")
    .all()) {
    await expect(guide.getByText("없음", { exact: true })).toBeVisible();
    await expect(guide).toContainText("판매자 안내 기준");
  }
  await page.goto("/model/lg/as336nslc");
  const m5 = page
    .locator("article.product-option-card")
    .filter({ hasText: "LG 360° 강력탈취청정 M5 필터" });
  await expect(m5.locator(".product-selection-guide")).toContainText("강 · V2 대비 약 2배");
});

test("현재 모델에 필요한 상품 구성만 표시한다", async ({ page }) => {
  await page.goto("/model/lg/as205ngja");

  const filter = page.locator("#lg-puricare-g-filter");
  await expect(
    filter.locator(".purchase-quantity-summary").getByText("제품 1대 필요 수량", { exact: true }),
  ).toBeVisible();
  await expect(
    filter.locator(".purchase-quantity-summary").getByText("1개 필요", { exact: true }),
  ).toBeVisible();
  await filter.locator(".part-details > summary").click();
  await expect(
    filter.locator(".product-option-card").getByText("ADQ30041403", { exact: true }),
  ).toBeVisible();
  await expect(filter.getByText(/AS355NSAH는 2개/)).toHaveCount(0);
  await expect(filter.getByText(/1-1|1-2|1-3/)).toHaveCount(0);
});

test("소모품 카드는 호환 상태·복사·관리·구매·근거를 분리해 제공한다", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/model/lg/as355nsna");

  const card = page.locator(".consumable-group").first();
  await expect(card.locator('[aria-label="AS355NSNA 호환 상태"]')).toBeVisible();
  await expect(card.getByTitle("공식 호환 확인 상태")).toBeVisible();
  const copyButton = card.getByRole("button", { name: "ADQ30041405 부품번호 복사", exact: true });
  await expect(copyButton).toBeVisible();
  await copyButton.click();
  await expect(copyButton).toContainText("복사됨");
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe("ADQ30041405");
  await expect(card.getByText("관리 방식", { exact: true })).not.toBeVisible();
  await card.locator(".part-details > summary").click();
  await expect(card.getByText("관리 방법", { exact: true })).toBeVisible();
  await expect(
    card.getByText("정품 필터: 메인 필터는 물로 세척하지 마세요.", { exact: true }),
  ).toBeVisible();
  const coupangLink = card.getByRole("link", { name: /쿠팡에서 구매하기/ });
  await expect(coupangLink).toHaveCount(2);
  for (const link of await coupangLink.all())
    await expect(link).toHaveAttribute("rel", /sponsored/);
  await expect(card.locator(".part-evidence").getByRole("link")).not.toHaveCount(0);
  await expect(card.locator(".part-purchase-warning")).toHaveCount(0);
  await expect(card.getByText(/쿠팡 상품명만으로/)).toHaveCount(0);
  await expect(card.locator("details")).toHaveCount(1);
  await expect(card.getByText("공식 자료·호환 근거", { exact: true })).toBeVisible();
  await expect(card.getByText("교체주기 참고")).toHaveCount(0);
  await expect(card.getByText("부품번호 상태")).toHaveCount(0);
  await expect(card.getByText("검증 상태")).toHaveCount(0);
  await expect(card.getByText(/가격:/)).toHaveCount(0);
  await expect(card.getByText(/재고:/)).toHaveCount(0);
  await expect(card.locator(".coupang-link-status")).toHaveCount(0);
  await expect(card.locator(".affiliate-disclosure")).toContainText(
    "이 포스팅은 쿠팡 파트너스 활동의 일환으로",
  );
  const purchaseDates = card.getByText(/구매 링크 확인: \d{4}-\d{2}-\d{2}/);
  await expect(purchaseDates).toHaveCount(0);
  await expect(card.getByText(/상품 원문 표기|자료 확인:/)).toHaveCount(0);
  await expect(card.locator(".product-option-details")).toContainText([
    "수량은 구매처에서 확인",
    "수량은 구매처에서 확인",
    "수량은 구매처에서 확인",
  ]);
  const affiliateDisclosureLineCount = await card
    .locator(".affiliate-disclosure")
    .evaluate((element) => {
      const style = window.getComputedStyle(element);
      return Math.round(
        element.getBoundingClientRect().height / Number.parseFloat(style.lineHeight),
      );
    });
  expect(affiliateDisclosureLineCount).toBeLessThanOrEqual(2);
  await expect(card.getByRole("link", { name: /구매처 확인하기/ })).toHaveCount(0);
  await expect(card.getByRole("link", { name: /호환품 검색/ })).toHaveCount(0);
});

test("다수 부품 모델은 바로가기를 제공하고 구매처 누락은 텍스트로 안내한다", async ({ page }) => {
  await page.goto("/model/coway/ap-2021a");
  const section = page.locator("#compatible-parts");
  await expect(section.getByRole("navigation", { name: "소모품 바로가기" })).toBeVisible();
  await expect(
    section.getByRole("navigation", { name: "소모품 바로가기" }).getByRole("link"),
  ).toHaveCount(7);

  await page.goto("/model/coway/ap-1521b");
  const noPurchaseCard = page.locator("#coway-4d-pre-filter");
  await expect(noPurchaseCard.locator('a[data-link-status="direct-product"]')).toHaveCount(0);
  await expect(
    noPurchaseCard.locator(
      ".product-options-section > .product-option-list .purchase-unavailable > strong",
    ),
  ).toBeVisible();
  await expect(noPurchaseCard.locator(".part-number-inline code")).toHaveCount(0);
  await noPurchaseCard.locator(".part-details > summary").click();
  await expect(noPurchaseCard.getByText("세척 후 재사용", { exact: true })).toBeVisible();
});

test("모델 확인 자료는 면책 안내 바로 위에 간결하게 제공한다", async ({ page }) => {
  await page.goto("/model/coway/ap-1521b");

  const references = page.getByRole("region", { name: "모델 확인 자료" });
  await expect(references.getByText("제조사 공식 출처")).toBeVisible();
  await expect(references.getByText("모델번호 확인 위치")).toBeVisible();
  await expect(page.getByText("같은 카테고리의 다른 모델")).toHaveCount(0);
  await expect(page.getByText("구매 전 확인 가이드")).toHaveCount(0);

  const sectionOrder = await page
    .locator(".model-reference-section, .model-disclaimer-section")
    .evaluateAll((sections) => sections.map((section) => section.className));
  expect(sectionOrder).toEqual([
    "detail-section model-reference-section",
    "detail-section model-disclaimer-section",
  ]);
});
test("제휴 안내에서 광고 위치와 운영 연락처를 공개한다", async ({ page }) => {
  await page.goto("/affiliate-disclosure");

  await expect(page.getByRole("heading", { name: "모델핏과 쿠팡의 관계" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "현재 광고 위치와 형식" })).toBeVisible();
  await expect(
    page.locator("main").getByRole("link", { name: "shwltjq1@gmail.com" }),
  ).toHaveAttribute("href", "mailto:shwltjq1@gmail.com");
});

test("검색 결과가 없을 때 재검색 안내를 제공한다", async ({ page }) => {
  await page.goto("/find?q=존재하지않는모델9999");

  await expect(page.getByRole("heading", { name: "검색 결과를 찾지 못했습니다" })).toBeVisible();
  await expect(
    page.getByText("모델번호, 소모품 상품명 또는 정품 부품번호", { exact: false }),
  ).toBeVisible();
});

test("모델 상세에서 개인정보 없는 오류 제보 화면으로 이동한다", async ({ page }) => {
  await page.goto("/model/lg/as355nsna");
  const reportLink = page.locator("main").getByRole("link", { name: "정보 수정 제보하기" });
  await expect(reportLink).toBeVisible();
  await reportLink.click();

  await expect(page).toHaveURL(/\/report\?.*model=AS355NSNA/);
  await expect(page.getByRole("heading", { name: "잘못된 정보를 알려주세요" })).toBeVisible();
  await expect(page.getByLabel("제품명 또는 모델명")).toHaveValue(/AS355NSNA/);
  await expect(page.getByText("사이트 제보 양식은 이름과 이메일을 받지 않습니다.")).toBeVisible();
  await expect(page.getByRole("link", { name: "이메일로 제보하기" })).toHaveAttribute(
    "href",
    /^mailto:/,
  );
  if (!process.env.PUBLIC_FIREBASE_APP_CHECK_SITE_KEY) {
    await expect(page.getByRole("button", { name: "오류 제보 보내기" })).toBeDisabled();
  }
});

test("로그인하지 않은 방문자에게 관리자 제보 목록을 노출하지 않는다", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "오류 제보 관리" })).toBeVisible();
  const configured = Boolean(process.env.PUBLIC_FIREBASE_API_KEY);
  await expect(
    page.getByRole("heading", {
      name: configured ? "관리자 로그인" : "관리자 인증 설정을 준비 중입니다",
    }),
  ).toBeVisible();
  await expect(page.locator(".admin-reports-table, .admin-report-card")).toHaveCount(0);
});

test("모델 카드는 동일한 비율에서 제품 전체 이미지를 표시한다", async ({ page }) => {
  await page.goto("/category/air-purifier");

  const images = page.locator(".model-card-image img");
  expect(await images.count()).toBeGreaterThan(0);
  const presentations = await images.evaluateAll((items) =>
    items.map((item) => {
      const image = item as HTMLImageElement;
      const frame = image.closest(".model-card-image")!.getBoundingClientRect();
      return {
        declaredWidth: image.getAttribute("width"),
        declaredHeight: image.getAttribute("height"),
        objectFit: window.getComputedStyle(image).objectFit,
        frameRatio: frame.width / frame.height,
      };
    }),
  );

  for (const presentation of presentations) {
    expect(presentation.declaredWidth).toBe("720");
    expect(presentation.declaredHeight).toBe("720");
    expect(presentation.objectFit).toBe("contain");
    expect(presentation.frameRatio).toBeCloseTo(4 / 3, 1);
  }
});

test("적용 목록을 검증한 관계는 검색과 상품 카드에 공식 호환으로 표시한다", async ({ page }) => {
  await page.goto("/find?q=DustMagnet&type=parts", { waitUntil: "networkidle" });
  const result = page
    .locator(".search-part-card")
    .filter({ hasText: "Blueair DustMagnet 5200 시리즈 ComboFilter" });
  await result.getByText("연결 모델 2개 보기").click();
  await expect(result.getByText("호환 확인 필요", { exact: false })).toHaveCount(0);
  await expect(result.getByText("공식 호환 확인", { exact: false })).toHaveCount(2);
  await result.getByRole("link", { name: /5210i/ }).click();
  const part = page.locator("#blueair-dustmagnet-5200-combofilter");
  await expect(part.getByTitle("미검증 상태")).toHaveCount(0);
  await expect(part.getByTitle("공식 호환 확인 상태")).toBeVisible();
  await expect(part.locator('[data-purchase-channel="coupang"]')).toHaveCount(0);
  await expect(part.getByRole("link", { name: /공식 호환 근거/ })).toHaveCount(0);
});
