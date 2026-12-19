import type { DeliveryUnitPreviewRecord, UnitEvidence, UnitGate, UnitGateProjection } from "./types";

// Read-only preview evidence. Backend owns transitions, capacity checks and atomic lock claims.
export function projectUnitGates(unit: DeliveryUnitPreviewRecord, evidence: UnitEvidence): UnitGateProjection {
  const scope = evidence.scope?.versionId === unit.scope_version_id ? evidence.scope : undefined;
  const plan = evidence.plan?.scopeVersionId === unit.scope_version_id && evidence.plan?.versionId === unit.plan_version_id ? evidence.plan : undefined;
  const schedule = evidence.schedule?.versionId === unit.schedule_version_id ? evidence.schedule : undefined;
  const gate = (label: string, value: boolean | null | undefined, detail: string): UnitGate => ({
    label, result: value === true ? "TERPENUHI" : value === false ? "BELUM_TERPENUHI" : "BELUM_TERVERIFIKASI", detail,
  });
  const allMet = (gates: UnitGate[]) => gates.every((entry) => entry.result === "TERPENUHI");
  const aggregate = (gates: UnitGate[]) => gates.some((entry) => entry.result === "BELUM_TERPENUHI") ? false
    : gates.every((entry) => entry.result === "TERPENUHI") ? true : null;
  const schedulingGates = [
    gate("Scope baseline versi aktif", scope ? scope.status === "APPROVED" && scope.businessApprovedVersionId === scope.versionId && scope.itApprovedVersionId === scope.versionId : null, "Business Owner dan IT menyetujui versi scope aktif yang sama."),
    gate("Requirement dan acceptance criteria", scope ? scope.requirementsComplete && scope.acceptanceCriteriaComplete : null, "Kebutuhan wajib lengkap pada baseline aktif."),
    gate("Technical plan dan WBS", plan ? plan.technicalComplete && plan.wbsComplete : null, "Plan terkait scope aktif memuat desain dan rincian kerja."),
    gate("Estimasi FE/BE dan PIC", plan ? plan.feHours !== null && plan.beHours !== null && plan.picAssigned : null, "Effort per peran dan penanggung jawab tersedia; estimasi bukan tanggal komitmen."),
    gate("Dependency feasible", plan?.dependenciesFeasible ?? null, "Dependency perencanaan harus feasible."),
  ];
  const commitmentGates = [
    gate("Ready for Scheduling", aggregate(schedulingGates), "Gate scope dan technical planning wajib lulus sebelum komitmen."),
    gate("Kalender dan fase", schedule ? schedule.calendarReady && schedule.phasesReady : null, "Kalender dan seluruh fase relevan diperiksa."),
    gate("Kapasitas dan dependency jadwal", schedule ? schedule.capacityChecked == null || schedule.dependencyChecked == null ? null : schedule.capacityChecked && schedule.dependencyChecked : null, "Alokasi FE/BE dan predecessor diperiksa pada versi jadwal."),
    gate("Konflik jadwal", schedule?.conflictChecked ?? null, "Konflik rencana diperiksa sebelum Manager berkomitmen."),
    gate("Otorisasi komitmen", schedule?.approvalValid ?? null, "Manager menyetujui versi dan alasan komitmen."),
    gate("Committed schedule", schedule ? Boolean(schedule.committed) : null, "Forecast dan estimasi tidak menggantikan baseline committed."),
  ];
  const commitmentResult = aggregate(commitmentGates);
  const scheduleCommitted = commitmentResult === true;
  const startGates = [
    gate("Ready for Scheduling", aggregate(schedulingGates), "Scope aktif dan plan tetap valid saat start."),
    gate("Committed schedule", commitmentResult, "Unit memerlukan jadwal committed yang sah."),
    gate("Blocker dan kebijakan tanggal", evidence.resource ? evidence.resource.blockerFree == null || evidence.resource.datePolicyValid == null ? null : evidence.resource.blockerFree && evidence.resource.datePolicyValid : null, "Periksa blocker, dependency aktual, dan tanggal start."),
    gate("Ketersediaan resource", evidence.resource?.conflictCleared ?? null, "Availability diperiksa saat start; klaim lock dibuat atomik oleh backend."),
  ];
  return {
    schedulingGates, commitmentGates, startGates,
    readyForScheduling: allMet(schedulingGates), scheduleCommitted,
    readyToStart: allMet(startGates),
    lockHeld: Boolean(evidence.resource?.lockClaimId && evidence.resource.lockState === "HELD"),
  };
}
