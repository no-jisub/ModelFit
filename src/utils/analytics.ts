export type AnalyticsParams = Record<string, string | number | boolean>;

export interface AnalyticsQueueItem {
  name: string;
  params: AnalyticsParams;
  createdAt: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    modelfitAnalyticsQueue?: AnalyticsQueueItem[];
  }
}

export interface SearchAnalyticsAdapter {
  trackSearch(query: string, resultCount: number): void;
  trackNoResult(query: string): void;
}

export function sendAnalyticsEvent(name: string, params: AnalyticsParams = {}): void {
  if (typeof window === "undefined") return;

  const event = { name, params, createdAt: new Date().toISOString() };
  window.modelfitAnalyticsQueue ??= [];
  window.modelfitAnalyticsQueue.push(event);
  if (window.modelfitAnalyticsQueue.length > 200) window.modelfitAnalyticsQueue.shift();
  window.dispatchEvent(new CustomEvent("modelfit:analytics", { detail: event }));

  if (typeof window.gtag === "function") {
    const safe = { ...params };
    if (typeof safe.search_term === "string") {
      const term = safe.search_term.trim();
      // Keep model queries useful without forwarding free-form contact details.
      safe.search_term =
        /^[가-힣a-zA-Z0-9 .+_-]{1,60}$/.test(term) && !/(?:\d[ .-]?){9}/.test(term)
          ? term
          : "(redacted)";
    }
    window.gtag("event", name, safe);
  }
}

function destinationHost(anchor: HTMLAnchorElement) {
  try {
    return new URL(anchor.href).hostname;
  } catch {
    return "";
  }
}

export function bindAnalyticsInteractions(): () => void {
  if (typeof document === "undefined") return () => undefined;

  const entityType = document.body.dataset.entityType;
  const entityId = document.body.dataset.entityId;
  if ((entityType === "model" || entityType === "part") && entityId) {
    analytics.trackEntityPageView(entityType, entityId);
  }

  const onClick = (event: MouseEvent) => {
    const anchor = (event.target as Element | null)?.closest<HTMLAnchorElement>("a[href]");
    if (!anchor) return;

    const partId = anchor.dataset.partId ?? (entityType === "part" ? entityId : "") ?? "";
    const productKind = anchor.dataset.productKind;
    const purchaseChannel = anchor.dataset.purchaseChannel;
    const sourceType = anchor.dataset.sourceType;
    const reportChannel = anchor.dataset.reportChannel;
    const url = new URL(anchor.href, window.location.origin);

    if (anchor.hasAttribute("data-coupang-category-banner")) {
      sendAnalyticsEvent("affiliate_banner_click", { channel: "coupang" });
      return;
    }
    if (entityType === "part" && anchor.dataset.compatibleModelId) {
      sendAnalyticsEvent("part_model_selected", {
        part_id: partId,
        model_id: anchor.dataset.compatibleModelId,
      });
      return;
    }
    if (
      purchaseChannel &&
      (productKind === "genuine" || productKind === "compatible") &&
      anchor.dataset.linkStatus === "direct-product"
    ) {
      analytics.trackPurchaseClick(
        purchaseChannel,
        productKind,
        partId,
        "direct-product",
        anchor.dataset.productOptionId ?? "",
        entityType === "model" ? (entityId ?? "") : "",
      );
      return;
    }

    if (sourceType) {
      analytics.trackSourceClick(
        sourceType,
        partId,
        destinationHost(anchor),
        entityType === "model" ? (entityId ?? "") : "",
      );
      return;
    }

    if (reportChannel) {
      analytics.trackReportSubmit(reportChannel);
      return;
    }

    if (anchor.dataset.searchModelId) {
      sendAnalyticsEvent("search_model_selected", { model_id: anchor.dataset.searchModelId });
    }

    if (url.origin === window.location.origin && url.pathname.startsWith("/part/")) {
      analytics.trackPartClick(
        anchor.dataset.partId || url.pathname.split("/").filter(Boolean)[1] || "unknown",
      );
    }

    if (url.origin === window.location.origin && url.pathname.startsWith("/report")) {
      analytics.trackReportClick();
    }
  };

  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}

export const analytics = {
  trackSearch(query: string, resultCount: number, filters: AnalyticsParams = {}) {
    sendAnalyticsEvent("search_results_viewed", {
      search_term: query,
      result_count: resultCount,
      ...filters,
    });
  },
  trackSearchSubmit(query: string, placement: "header" | "page" | "popular") {
    sendAnalyticsEvent("search_submitted", { search_term: query, placement });
  },
  trackNoResult(query: string) {
    sendAnalyticsEvent("search_no_result", { search_term: query });
  },
  trackAutocompleteSelect(
    query: string,
    resultType: "model" | "part",
    resultId: string,
    position: number,
  ) {
    sendAnalyticsEvent("autocomplete_selected", {
      search_term: query,
      result_type: resultType,
      result_id: resultId,
      position,
    });
  },
  trackRelatedResults(open: boolean, modelCount: number, partCount: number) {
    sendAnalyticsEvent("related_results_toggled", {
      state: open ? "open" : "closed",
      model_count: modelCount,
      part_count: partCount,
    });
  },
  trackEntityPageView(entityType: "model" | "part", entityId: string) {
    sendAnalyticsEvent(`${entityType}_page_view`, { entity_id: entityId });
  },
  trackPartClick(partId: string) {
    sendAnalyticsEvent("consumable_click", { part_id: partId });
  },
  trackSourceClick(sourceType: string, partId: string, destination: string, modelId = "") {
    sendAnalyticsEvent("official_source_click", {
      source_type: sourceType,
      part_id: partId || "not-set",
      destination,
      model_id: modelId || "not-set",
    });
  },
  trackPurchaseClick(
    channel: string,
    kind: "genuine" | "compatible",
    partId: string,
    linkStatus: string,
    optionId: string,
    modelId = "",
  ) {
    sendAnalyticsEvent("purchase_link_click", {
      channel,
      product_kind: kind,
      part_id: partId,
      link_status: linkStatus,
      product_option_id: optionId,
      model_id: modelId || "not-set",
    });
  },
  trackAffiliateClick(kind: "genuine" | "compatible", partId: string, linkStatus: string) {
    sendAnalyticsEvent("purchase_link_click", {
      channel: "coupang",
      product_kind: kind,
      part_id: partId,
      link_status: linkStatus,
    });
  },
  trackReportClick() {
    sendAnalyticsEvent("report_error_click");
  },
  trackReportSubmit(channel: string) {
    sendAnalyticsEvent("report_error_submit", { channel });
  },
} satisfies SearchAnalyticsAdapter & Record<string, unknown>;
