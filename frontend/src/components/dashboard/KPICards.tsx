import React, { useEffect, useMemo, useState } from "react";
import { FileText, Users, CheckCircle, ShieldCheck, CalendarClock } from "lucide-react";
import AnimatedNumber from "@/components/dashboard/AnimatedNumber";
import { UnitStat } from "@/types/interfaces";
import { AuthUser } from "@/context/AuthContext";
import Units from "@/pages/units/Units";

interface DashboardStats {
  totalRequired: number;
  submitted: number;
  signed: number;
  percentApproved: number;
  percentFailed: number;
}

interface KPICardsProps {
  userAuth: AuthUser;
  unitStats: UnitStat[];
  stats: DashboardStats; // 👈 nhận thêm số liệu tổng (root) từ API getStats
}

const KPICards: React.FC<KPICardsProps> = ({ unitStats, stats, userAuth }) => {
  const unitCurrent = useMemo(() => unitStats.find((u) => u.unitId === userAuth.unitId), [unitStats, userAuth]);
  const parentIds = new Set(unitStats.map((u) => u.parentId).filter((id): id is number => id != null));
  const leafUnits = unitStats.filter((u) => !parentIds.has(u.unitId));

  const totalPending = leafUnits.reduce((acc, u) => acc + u.pendingApprovedLessons, 0);
  const totalExpiring = leafUnits.reduce((acc, u) => acc + u.expiringDeadlines, 0);

  const cards: {
    title: string;
    value: number;
    desc: string;
    icon: typeof FileText;
    color: string;
  }[] = [
    {
      title: "Tổng định mức",
      value: unitCurrent?.totalRequiredLessons ?? 0,
      desc: " giáo án yêu cầu",
      icon: FileText,
      color: "emerald",
    },
    {
      title: "Đã nộp",
      value: unitCurrent?.submittedLessons ?? 0,
      desc: " Giáo án đã nộp",
      icon: Users,
      color: "blue",
    },
    {
      title: "Đã ký duyệt",
      value: unitCurrent?.signedLessons ?? 0,
      desc: "Được duyệt",
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Chưa ký duyệt",
      value: unitCurrent?.pendingApprovedLessons ?? 0,
      desc: "Giáo án chờ duyệt",
      icon: ShieldCheck,
      color: "orange",
    },
    {
      title: "Sắp hết hạn",
      value: unitCurrent?.expiringDeadlines ?? 0,
      desc: "Hạn còn ≤ 3 ngày",
      icon: CalendarClock,
      color: "red",
    },
  ];

  return (
    <div
      className="
        grid
        grid-cols-2
        gap-4
        md:grid-cols-3
        xl:grid-cols-5
        mb-6
      "
    >
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <div
            key={card.title}
            className="
              group
              relative
              overflow-hidden
              rounded-2xl
              border
              border-slate-200
              bg-white
              p-5
              shadow-sm
              transition-all
              duration-300
              hover:-translate-y-1
              hover:shadow-xl
              dark:border-gray-700
              dark:bg-gray-800
            "
          >
            {/* Background */}
            <div
              className={`
                absolute
                -top-10
                -right-10
                h-28
                w-28
                rounded-full
                bg-${card.color}-100
                opacity-30
                transition-transform
                duration-300
                group-hover:scale-110
                dark:bg-${card.color}-500/10
              `}
            />

            {/* Header */}
            <div className="relative flex items-center justify-between">
              <div
                className={`
                  flex
                  h-12
                  w-12
                  items-center
                  justify-center
                  rounded-xl
                  bg-${card.color}-100
                  dark:bg-${card.color}-500/15
                `}
              >
                <Icon
                  size={22}
                  className={`
                    text-${card.color}-600
                    dark:text-${card.color}-400
                  `}
                />
              </div>
            </div>

            {/* Body */}
            <div className="relative mt-5">
              <p className="text-sm font-medium text-slate-500 dark:text-gray-400">{card.title}</p>

              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
                <AnimatedNumber value={card.value} />
              </h2>

              <p className="mt-2 text-xs text-slate-500 dark:text-gray-400">{card.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default KPICards;
