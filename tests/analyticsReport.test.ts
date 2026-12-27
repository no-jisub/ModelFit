import { expect, it } from "vitest";
import { summarizeAnalytics } from "../scripts/lib/analytics-report";

it("검색 결과 없음 비율과 모델별 클릭을 집계하며 전환을 추정하지 않는다", () => {
  const result = summarizeAnalytics([
    { name: "search_results_viewed", params: { result_count: 0 }, createdAt: "2026-10-04" },
    { name: "search_no_result", params: {}, createdAt: "2026-10-04" },
    { name: "search_results_viewed", params: { result_count: 12 }, createdAt: "2026-10-04" },
    { name: "model_page_view", params: { entity_id: "lg-test" }, createdAt: "2026-10-04" },
    { name: "purchase_link_click", params: { model_id: "lg-test" }, createdAt: "2026-10-04" },
  ]);
  expect(result.noResultRate).toBe(0.5);
  expect(result.byModel).toEqual([
    { modelId: "lg-test", pageViews: 1, evidenceClicks: 0, purchaseClicks: 1 },
  ]);
  expect(summarizeAnalytics([]).noResultRate).toBeNull();
});

it("빈 결과 검색어와 많이 조회한 검색어를 별도로 집계한다", () => {
  const result = summarizeAnalytics([
    {
      name: "search_results_viewed",
      params: { search_term: "Q9", result_count: 1 },
      createdAt: "2026-10-13",
    },
    {
      name: "search_results_viewed",
      params: { search_term: "Q9", result_count: 1 },
      createdAt: "2026-10-13",
    },
    {
      name: "search_results_viewed",
      params: { search_term: "UNREGISTERED", result_count: 0 },
      createdAt: "2026-10-13",
    },
    { name: "search_no_result", params: { search_term: "UNREGISTERED" }, createdAt: "2026-10-13" },
  ]);
  expect(result.searchTerms[0]).toEqual({ term: "Q9", resultViews: 2, noResultViews: 0 });
  expect(result.noResultTerms).toEqual([{ term: "UNREGISTERED", views: 1 }]);
});

it("구매처별 클릭과 배너 및 부품 조회를 구별한다", () => {
  const result = summarizeAnalytics([
    { name: "part_page_view", params: {}, createdAt: "2026-12-27" },
    { name: "part_model_selected", params: {}, createdAt: "2026-12-27" },
    { name: "affiliate_banner_click", params: {}, createdAt: "2026-12-27" },
    { name: "purchase_link_click", params: { channel: "official" }, createdAt: "2026-12-27" },
    { name: "purchase_link_click", params: { channel: "coupang" }, createdAt: "2026-12-27" },
  ]);
  expect(result).toMatchObject({
    bannerClicks: 1,
    partPageViews: 1,
    partModelSelections: 1,
    purchaseLinkClicks: 2,
    purchaseClicksByChannel: { official: 1, coupang: 1, other: 0, unknown: 0 },
  });
});
