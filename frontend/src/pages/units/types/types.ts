export type UnitType = "LU_DOAN" | "TIEU_DOAN" | "DAI_DOI" | "TRUNG_DOI" | "LU_DOAN_C_UY" | "TIEU_DOAN_CTV" | "DAI_DOI_CTV";
export interface UnitNode {
  id: number;
  name: string;
  type: UnitType;
  parentId: number | null;
  children?: UnitNode[];
}

export const CHILD_TYPE: Partial<Record<UnitType, UnitType>> = {
  LU_DOAN: "TIEU_DOAN",
  TIEU_DOAN: "DAI_DOI",
  DAI_DOI: "TRUNG_DOI",
};
export const TYPE_LABEL: Record<UnitType, string> = {
  LU_DOAN: "Lữ đoàn",
  TIEU_DOAN: "Tiểu đoàn",
  DAI_DOI: "Đại đội",
  TRUNG_DOI: "Trung đội",
  LU_DOAN_C_UY: " Chính ủy Lữ đoàn",
  TIEU_DOAN_CTV: "Chính trị viên Tiểu đoàn",
  DAI_DOI_CTV: "Chính trị viên Đại đội",
};
