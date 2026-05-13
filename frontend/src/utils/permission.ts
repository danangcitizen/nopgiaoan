// utils/permission.ts
export function canAssignDeadline(unitType: string) {
  return ["LU_DOAN", "TIEU_DOAN", "DAI_DOI"].includes(unitType);
}
