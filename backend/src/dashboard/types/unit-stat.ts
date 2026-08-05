export interface UnitStat {
    unitId: number;
    parentId?: number;
    level:
      | "LU_DOAN"
      | "TIEU_DOAN"
      | "DAI_DOI"
      | "TRUNG_DOI"
      | "LU_DOAN_C_UY"
      | "TIEU_DOAN_CTV"
      | "DAI_DOI_CTV";
    unitName: string;
    totalRequiredLessons: number;
    submittedLessons: number;
    pendingApprovedLessons: number;
    signedLessons: number;
    percentApproved: number;
    percentFailed: number;
    averageTimeApproved: number;
    expiringDeadlines: number;
  }
  