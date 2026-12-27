import type { ApplianceModel, ConsumableCompatibility, VerificationStatus } from "@/types";
import { isOfficialCompatibility } from "./compatibility";

export function getPartModels(part: ConsumableCompatibility, models: ApplianceModel[]) {
  return models
    .flatMap((model) => {
      if (model.status !== "published" || !model.consumableIds.includes(part.id)) return [];
      const relation = part.compatibilities.find((entry) => entry.modelId === model.id);
      if (!relation) return [];
      const confirmed = isOfficialCompatibility(relation) && relation.sources.length > 0;
      const status: VerificationStatus = confirmed
        ? "official"
        : relation.verificationStatus === "official"
          ? "unverified"
          : relation.verificationStatus;
      return [
        {
          model,
          relation,
          confirmed,
          status,
          href: `/model/${model.brandId}/${model.slug}#${part.id}`,
        },
      ];
    })
    .sort(
      (a, b) =>
        Number(b.confirmed) - Number(a.confirmed) ||
        a.model.modelCode.localeCompare(b.model.modelCode, "ko", { numeric: true }),
    );
}
