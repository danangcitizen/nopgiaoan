import React, { useEffect, useMemo, useState } from "react";
import { STATS_LABELS, type StatsType } from "./helpers";
import ApprovalPieChart from "@/components/dashboard/ApprovalPieChart";
import SubmissionBarChart from "@/components/dashboard/SubmissionBarChart";
import SignatureQualityChart from "@/components/dashboard/SignatureQualityChart";
import UnitRankingChart from "@/components/dashboard/UnitRankingChart";
import { ILessonPlan, UnitStat } from "@/types/interfaces";
import { MoreVertical, Search } from "lucide-react";
import AuthContextType, { AuthUser } from "@/context/AuthContext";

interface Props {
  loading: boolean;
  statsType: StatsType;
  setStatsType: React.Dispatch<React.SetStateAction<StatsType>>;
  unitStats: UnitStat[]; //
  userAuth: AuthUser;
  onFilterChange: (filter: { year?: number; month?: number; week?: number }) => void; // ✨ Đã sửa: Thêm type cho onFilterChange
}

const UnitStatsCard: React.FC<Props> = ({ loading, statsType, setStatsType, unitStats, userAuth, onFilterChange }) => {
  const signedLessons = unitStats.reduce((acc, u) => acc + u.signedLessons, 0);
  const unSignedCount = unitStats.reduce((acc, u) => acc + u.pendingApprovedLessons, 0);
  // 1. GOM TOÀN BỘ HOOKS LÊN ĐẦU
  const [selectedUnit, setSelectedUnit] = useState<UnitStat | null>(null);
  const [currentUnits, setCurrentUnits] = useState<UnitStat[]>([]);
  const [breadcrumbs, setBreadcrumbs] = useState<UnitStat[]>([]);
  const [openModal, setOpenModal] = useState(false);

  // Bộ lọc dữ liệu
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [filterWeek, setFilterWeek] = useState<number | string>("all");
  const [filterMonth, setFilterMonth] = useState<number | string>("all");
  const [filterYear, setFilterYear] = useState<number | string>("all");
  const [plans, setPlans] = useState<ILessonPlan[]>([]);

  const levelMap: Record<string, string> = {
    LU_DOAN: "TIEU_DOAN",
    TIEU_DOAN: "DAI_DOI",
    DAI_DOI: "TRUNG_DOI",
    LU_DOAN_C_UY: "TIEU_DOAN_CTV",
    TIEU_DOAN_CTV: "DAI_DOI_CTV",
  };

  useEffect(() => {
    if (userAuth) {
      onFilterChange({
        year: filterYear === "all" ? 2026 : Number(filterYear),
        month: filterMonth === "all" ? undefined : Number(filterMonth),
        week: filterWeek === "all" ? undefined : Number(filterWeek),
      });
    }
  }, [filterYear, filterMonth, filterWeek, userAuth]);

  const rootUnits = useMemo(() => {
    if (!userAuth) return [];

    // ADMIN xem từ đơn vị gốc
    if (userAuth.role === "ADMIN") {
      return unitStats.filter((u) => u.parentId === userAuth.unitId);
    }

    // Các user khác xem các đơn vị con trực tiếp
    return unitStats.filter((u) => u.parentId === userAuth.unitId);
  }, [unitStats, userAuth]);

  // 2. CÂU LỆNH ĐIỀU KIỆN RETURN SỚM ĐẶT Ở ĐÂY
  let adminId = 0;
  if (!userAuth) {
    return null;
  }
  if (userAuth.role === "ADMIN") {
    adminId = userAuth.unitId;
  }

  const getChildren = (parentId: number) => {
    return unitStats.filter((u) => u.parentId === parentId);
  };

  const handleOpenUnit = (unit: UnitStat) => {
    setSelectedUnit(unit);
    setCurrentUnits(getChildren(unit.unitId));
    setBreadcrumbs([unit]);
    setOpenModal(true);
  };

  const handleDrillDown = (unit: UnitStat) => {
    const children = getChildren(unit.unitId);

    if (children.length === 0) return;

    setCurrentUnits(children);
    setBreadcrumbs((prev) => [...prev, unit]);
  };

  const handleBack = () => {
    if (breadcrumbs.length <= 1) {
      setCurrentUnits(rootUnits);
      setBreadcrumbs([]);
      setSelectedUnit(null);
      return;
    }

    const newBreadcrumbs = breadcrumbs.slice(0, -1);
    const parent = newBreadcrumbs[newBreadcrumbs.length - 1];

    setBreadcrumbs(newBreadcrumbs);
    setCurrentUnits(getChildren(parent.unitId));
  };
  // useEffect(() => {
  //   console.log(currentUnits);
  // }, [currentUnits]);
  return (
    <div
      className="
        rounded-xl
        border
        border-emerald-500/40
        bg-white
        dark:bg-gray-800
        p-6
        transition-colors
      "
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2
              className="
                text-lg
                font-bold
                text-emerald-600
                dark:text-emerald-300
              "
            >
              📊 Theo dõi định mức nộp bài
            </h2>
          </div>

          <div className="flex flex-wrap justify-between items-end gap-4">
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={14} />
                <input
                  type="text"
                  placeholder="Tìm kiếm tên giáo án..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="
                w-full sm:w-56 rounded px-3 py-1.5 pl-8 text-xs
                bg-white dark:bg-slate-800/80
                border border-slate-300 dark:border-slate-700/60
                text-slate-700 dark:text-slate-200
                placeholder-slate-400 dark:placeholder-slate-500
                focus:outline-none focus:border-emerald-500
                transition-colors
              "
                />
              </div>

              <select
                value={filterWeek}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilterWeek(val === "all" ? "all" : Number(val));
                }}
                className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
              >
                <option value="all">Tất cả tuần</option>
                {Array.from({ length: 4 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Tuần {i + 1}
                  </option>
                ))}
              </select>

              <select
                value={filterMonth}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilterMonth(val === "all" ? "all" : Number(val));
                }}
                className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
              >
                <option value="all">Tất cả tháng</option>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    Tháng {i + 1}
                  </option>
                ))}
              </select>

              <select
                value={filterYear}
                onChange={(e) => {
                  const val = e.target.value;
                  setFilterYear(val === "all" ? "all" : Number(val));
                }}
                className="
              rounded px-3 py-1.5 text-xs cursor-pointer
              bg-white dark:bg-slate-800/80
              border border-slate-300 dark:border-slate-700/60
              text-slate-700 dark:text-slate-200
              focus:outline-none focus:border-emerald-500
              transition-colors
            "
              >
                <option value="all">Tất cả các năm</option>
                {(() => {
                  const currentYear = new Date().getFullYear();
                  return Array.from({ length: 80 }, (_, i) => {
                    const yearValue = currentYear - 5 + i;
                    return (
                      <option key={yearValue} value={yearValue}>
                        Năm {yearValue}
                      </option>
                    );
                  });
                })()}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="
                  animate-pulse
                  rounded-lg
                  border
                  border-slate-200
                  dark:border-gray-700
                  p-4
                "
              >
                <div className="h-4 w-40 rounded bg-slate-200 dark:bg-gray-700" />
                <div className="mt-4 h-2 rounded bg-slate-200 dark:bg-gray-700" />
                <div className="mt-3 h-2 rounded bg-slate-200 dark:bg-gray-700" />
              </div>
            ))}
          </div>
        ) : unitStats.length === 0 ? (
          <div className="py-10 text-center">
            <div className="text-5xl">📊</div>
            <p className="mt-3 text-sm text-slate-500 dark:text-gray-400">Không có dữ liệu thống kê.</p>
          </div>
        ) : (
          <div
            className="
              space-y-4
              max-h-[450px]
              overflow-y-auto
              pr-2
              custom-scroll
            "
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {rootUnits.map((item) => (
                <button
                  key={item.unitId}
                  type="button"
                  onClick={() => handleOpenUnit(item)}
                  className="group rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 text-left transition hover:border-emerald-400 hover:shadow-md w-full"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-row justify-between">
                      <div className="flex flex-row gap-24 justify-between w-full ">
                        <h3 className="font-semibold text-slate-800 dark:text-white">{item.unitName}</h3>
                        <p className="mt-1 text-xs text-slate-400 mr-0 text-center">Chỉ tiêu {item.totalRequiredLessons} bài</p>
                      </div>
                      <MoreVertical className="h-4 w-auto text-emerald-600 shrink-0" />
                    </div>

                    {/* Đã nộp */}
                    <div className="">
                      <div className=" flex flex-row justify-between text-xs">
                        <span className="text-sky-600">Đã nộp {item.submittedLessons}</span>
                        <span>{item.totalRequiredLessons > 0 ? `${Math.round((item.submittedLessons / item.totalRequiredLessons) * 100)}%` : "0%"}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-sky-500"
                          style={{
                            width: `${
                              item.totalRequiredLessons > 0
                                ? Math.round((item.submittedLessons / item.totalRequiredLessons) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Đã ký */}
                    <div>
                      <div className="flex flex-row justify-between text-xs">
                        <span className="text-emerald-600">Đã ký duyệt {item.signedLessons}</span>
                        <span>{item.submittedLessons > 0 ? `${Math.round((item.signedLessons / item.submittedLessons) * 100)}%` : "0%"}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${
                              item.submittedLessons > 0
                                ? Math.round((item.signedLessons / item.submittedLessons) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <ApprovalPieChart
          data={[
            { name: "Đã ký", value: signedLessons },
            { name: "Chưa ký", value: unSignedCount },
          ]}
        />
        {/* <SubmissionBarChart data={weeklyStats} /> */}
      </div>

      {openModal && selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpenModal(false)} />
          <div className="relative z-10 flex w-11/12 max-w-6xl h-auto flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-900 ml-72">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-gray-700">
              <div>
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">{selectedUnit.unitName}</h2>
                <p className="mt-1 text-xs text-slate-500">Theo dõi tiến độ các đơn vị cấp dưới</p>
              </div>
              <button onClick={() => setOpenModal(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-500 dark:hover:bg-gray-800">
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-6 flex flex-wrap items-center gap-2 text-sm">
                {breadcrumbs.length > 1 && (
                  <button onClick={handleBack} className="rounded-md bg-emerald-50 px-3 py-1 font-medium text-emerald-600 hover:bg-emerald-100">
                    ← Quay lại
                  </button>
                )}
                {breadcrumbs.map((item, index) => (
                  <React.Fragment key={item.unitId}>
                    {index > 0 && <span className="text-slate-400">/</span>}

                    <span
                      className={`rounded-md px-2 py-1 ${index === breadcrumbs.length - 1 ? "bg-emerald-100 font-semibold text-emerald-700" : "text-slate-500"}`}
                      onClick={() => {
                        setBreadcrumbs(breadcrumbs.slice(0, index + 1));
                        setCurrentUnits(getChildren(item.unitId));
                      }}
                    >
                      {item.unitName}
                    </span>
                  </React.Fragment>
                ))}
              </div>

              {currentUnits.length === 0 ? (
                <div className="flex h-60 items-center justify-center rounded-xl border border-dashed border-slate-300 text-slate-500">Không còn đơn vị cấp dưới</div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {currentUnits.map((item) => (
                    <button
                      key={item.unitId}
                      onClick={() => handleDrillDown(item)}
                      className="rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-lg dark:border-gray-700 dark:bg-gray-800"
                    >
                                 <button
                  key={item.unitId}
                  type="button"
                  onClick={() => handleOpenUnit(item)}
                  className="group rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 text-left transition hover:border-emerald-400 hover:shadow-md w-full"
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-row justify-between">
                      <div className="flex flex-row gap-24 justify-between w-full ">
                        <h3 className="font-semibold text-slate-800 dark:text-white">{item.unitName}</h3>
                        <p className="mt-1 text-xs text-slate-400 mr-0 text-center">Chỉ tiêu {item.totalRequiredLessons} bài</p>
                      </div>
                      <MoreVertical className="h-4 w-auto text-emerald-600 shrink-0" />
                    </div>

                    {/* Đã nộp */}
                    <div className="">
                      <div className=" flex flex-row justify-between text-xs">
                        <span className="text-sky-600">Đã nộp {item.submittedLessons}</span>
                        <span>{item.totalRequiredLessons > 0 ? `${Math.round((item.submittedLessons / item.totalRequiredLessons) * 100)}%` : "0%"}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-sky-500"
                          style={{
                            width: `${
                              item.totalRequiredLessons > 0
                                ? Math.round((item.submittedLessons / item.totalRequiredLessons) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>

                    {/* Đã ký */}
                    <div>
                      <div className="flex flex-row justify-between text-xs">
                        <span className="text-emerald-600">Đã ký duyệt {item.signedLessons}</span>
                        <span>{item.submittedLessons > 0 ? `${Math.round((item.signedLessons / item.submittedLessons) * 100)}%` : "0%"}</span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-gray-700">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{
                            width: `${
                              item.submittedLessons > 0
                                ? Math.round((item.signedLessons / item.submittedLessons) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </button>

                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(UnitStatsCard);
