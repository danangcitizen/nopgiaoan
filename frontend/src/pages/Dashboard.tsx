import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

import lessonApi from "../api/lessonApi";
import dashboardApi, { RecentLessonGroup } from "../api/dashboardApi";
import authApi from "../api/authApi";
import deadlineApi from "../api/deadlineApi";

import AuthContextType, { AuthUser, useAuth } from "../context/AuthContext";

import { HEADER_HEIGHT } from "../constants/layout";

import RecentLessonCard from "../components/dashboard/RecentLessonCard";
import UnitStatsCard from "../components/dashboard/UnitStatsCard";
import RecentHistoryTable from "../components/dashboard/RecentHistoryTable";
import ActiveUsersCard from "../components/dashboard/ActiveUsersCard";

import { type StatsType } from "../components/dashboard/helpers";
import KPICards from "@/components/dashboard/KPICards";
import { UnitStat, User } from "@/types/interfaces";
import unitApi from "@/api/unitApi";

const Dashboard: React.FC = () => {
  interface DashboardStats {
    totalRequired: number;
    submitted: number;
    signed: number;
    percentApproved: number;
    percentFailed: number;
  }
  
  const EMPTY_STATS: DashboardStats = {
    totalRequired: 0,
    submitted: 0,
    signed: 0,
    percentApproved: 0,
    percentFailed: 0,
  };


  const { user } = useAuth();
  const [userAuth, setUserAuth] = useState<AuthUser>();
  const navigate = useNavigate();
  const { updateSecurity } = useAuth();
  const [recentLessons, setRecentLessons] = useState<RecentLessonGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeUsers, setActiveUsers] = useState<any[]>([]);
  const [security, setSecurity] = useState<any>(null);
  const [unitStats, setUnitStats] = useState<UnitStat[]>([]);
  const [stats, setStats] = useState<DashboardStats>(EMPTY_STATS);
  const [statsType, setStatsType] = useState<StatsType>("TIEU_DOAN");
  const [loadingStats, setLoadingStats] = useState(false);
  const latest = useMemo(() => recentLessons[0], [recentLessons]);
  const [units, setUnits] = useState<any[]>([]);

  const stat = (unitId: number, parentId: number | undefined, level: UnitStat["level"], unitName: string, total: number, submitted: number, signed: number): UnitStat => ({
    unitId,
    parentId,
    level,
    unitName,
    totalDeadlines: total,
    submittedDeadlines: submitted,
    missingDeadlines: total - submitted,
    percentCompleted: Math.round((submitted / total) * 100),
    percentSigned: signed,
  });

 
    // Filter thời gian dùng chung. Mặc định năm hiện tại.
    const [filter] = useState<{ year: number; month?: number; week?: number }>({
      year: new Date().getFullYear(),
    });
  
    const fetchStats = async (currentFilter: typeof filter) => {
      setLoadingStats(true);
      try {
        const response = await dashboardApi.getStats(currentFilter);
  
        setStats({
          totalRequired: response?.totalRequired ?? 0,
          submitted: response?.submitted ?? 0,
          signed: response?.signed ?? 0,
          percentApproved: response?.percentApproved ?? 0,
          percentFailed: response?.percentFailed ?? 0,
        });
  
        setUnitStats(Array.isArray(response?.details) ? response.details : []);
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu thống kê dashboard:", error);
        setStats(EMPTY_STATS);
        setUnitStats([]);
      } finally {
        setLoadingStats(false);
      }
    };
  
    useEffect(() => {
      fetchStats(filter);
    }, [filter]);
    const filteredUnitStats = useMemo(
      () => unitStats.filter((u) => u.level === statsType),
      [unitStats, statsType]
    );

  useEffect(() => {
    setUserAuth(user ?? null);
    if (user?.unitType) {
      setStatsType(user.unitType as StatsType);
    }
    const fetchUnits = async () => {
      try {
        const data = await unitApi.getUnits();
        const unitStats: UnitStat[] = data.map((item: any) => ({
          unitId: item.id,
          parentId: item.parentId,
          level: item.type,
          unitName: item.name,
          totalDeadlines: item.totalDeadlines ? item.totalDeadlines : null,
          submittedDeadlines: item.submittedDeadlines ? item.submittedDeadlines : null,
          missingDeadlines: item.totalDeadlines - item.submittedDeadlines,
          percentCompleted: item.totalDeadlines === 0 ? 0 : Math.round((item.submittedDeadlines / item.totalDeadlines) * 100),
          percentSigned: item.percentSigned,
        }));
        setUnitStats(unitStats);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUnits();
  }, [user]);
  // const mockUnitStats: UnitStat[] = [
  //   // ===== Lữ đoàn =====
  //   stat(1, undefined, "LU_DOAN", "Lữ đoàn 575", 150, 142, 90),

  //   // ===== Tiểu đoàn =====
  //   stat(2, 1, "TIEU_DOAN", "Tiểu đoàn 1", 50, 48, 92),
  //   stat(3, 1, "TIEU_DOAN", "Tiểu đoàn 2", 50, 43, 85),
  //   stat(4, 1, "TIEU_DOAN", "Tiểu đoàn 3", 50, 36, 70),

  //   // ===== Đại đội =====
  //   stat(5, 2, "DAI_DOI", "Đại đội 1", 30, 30, 96),
  //   stat(6, 2, "DAI_DOI", "Đại đội 2", 30, 28, 90),
  //   stat(7, 2, "DAI_DOI", "Đại đội 3", 30, 24, 82),

  //   stat(8, 3, "DAI_DOI", "Đại đội 4", 30, 29, 93),
  //   stat(9, 3, "DAI_DOI", "Đại đội 5", 30, 25, 84),
  //   stat(10, 3, "DAI_DOI", "Đại đội 6", 30, 22, 76),

  //   stat(11, 4, "DAI_DOI", "Đại đội 7", 30, 30, 98),
  //   stat(12, 4, "DAI_DOI", "Đại đội 8", 30, 27, 88),
  //   stat(13, 4, "DAI_DOI", "Đại đội 9", 30, 21, 68),

  //   // ===== Trung đội =====
  //   stat(14, 5, "TRUNG_DOI", "Trung đội 1", 10, 10, 100),
  //   stat(15, 5, "TRUNG_DOI", "Trung đội 2", 10, 9, 90),
  //   stat(16, 5, "TRUNG_DOI", "Trung đội 3", 10, 8, 80),

  //   stat(17, 6, "TRUNG_DOI", "Trung đội 4", 10, 9, 88),
  //   stat(18, 6, "TRUNG_DOI", "Trung đội 5", 10, 8, 82),

  //   stat(19, 7, "TRUNG_DOI", "Trung đội 6", 10, 10, 95),
  //   stat(20, 7, "TRUNG_DOI", "Trung đội 7", 10, 7, 70),

  //   stat(21, 8, "TRUNG_DOI", "Trung đội 8", 10, 10, 98),
  //   stat(22, 8, "TRUNG_DOI", "Trung đội 9", 10, 8, 82),

  //   stat(23, 9, "TRUNG_DOI", "Trung đội 10", 10, 9, 88),
  //   stat(24, 9, "TRUNG_DOI", "Trung đội 11", 10, 8, 78),

  //   stat(25, 10, "TRUNG_DOI", "Trung đội 12", 10, 10, 96),
  //   stat(26, 10, "TRUNG_DOI", "Trung đội 13", 10, 7, 72),

  //   stat(27, 11, "TRUNG_DOI", "Trung đội 14", 10, 10, 100),
  //   stat(28, 11, "TRUNG_DOI", "Trung đội 15", 10, 9, 90),
  //   stat(29, 11, "TRUNG_DOI", "Trung đội 16", 10, 8, 82),

  //   stat(30, 12, "TRUNG_DOI", "Trung đội 17", 10, 10, 98),
  //   stat(31, 12, "TRUNG_DOI", "Trung đội 18", 10, 8, 80),
  //   stat(32, 12, "TRUNG_DOI", "Trung đội 19", 10, 7, 70),

  //   stat(33, 13, "TRUNG_DOI", "Trung đội 20", 10, 9, 88),
  //   stat(34, 13, "TRUNG_DOI", "Trung đội 21", 10, 8, 78),
  //   stat(50, 13, "TRUNG_DOI", "Trung đội 22", 10, 7, 68),

  //   // ===== Chính ủy =====
  //   stat(51, undefined, "LU_DOAN", "Lữ đoàn 575 Chính ủy", 90, 84, 88),

  //   stat(52, 51, "TIEU_DOAN_CTV", "Tiểu đoàn 1 CTV", 30, 28, 92),
  //   stat(53, 51, "TIEU_DOAN_CTV", "Tiểu đoàn 2 CTV", 30, 24, 80),
  //   stat(54, 51, "TIEU_DOAN_CTV", "Tiểu đoàn 3 CTV", 30, 20, 68),

  //   stat(55, 52, "DAI_DOI_CTV", "Đại đội 1 CTV", 15, 15, 100),
  //   stat(56, 52, "DAI_DOI_CTV", "Đại đội 2 CTV", 15, 14, 92),
  //   stat(57, 52, "DAI_DOI_CTV", "Đại đội 3 CTV", 15, 12, 82),

  //   stat(58, 53, "DAI_DOI_CTV", "Đại đội 4 CTV", 15, 15, 98),
  //   stat(59, 53, "DAI_DOI_CTV", "Đại đội 5 CTV", 15, 13, 86),
  //   stat(60, 53, "DAI_DOI_CTV", "Đại đội 6 CTV", 15, 10, 70),

  //   stat(61, 54, "DAI_DOI_CTV", "Đại đội 7 CTV", 15, 15, 100),
  //   stat(62, 54, "DAI_DOI_CTV", "Đại đội 8 CTV", 15, 12, 80),
  //   stat(63, 54, "DAI_DOI_CTV", "Đại đội 9 CTV", 15, 9, 60),
  // ];

  useEffect(() => {
    const loadRecent = async () => {
      try {
        setLoading(true);

        const res = await lessonApi.getDashboardRecentLuDoan();

        setRecentLessons(res.data ?? []);
      } catch (err) {
        console.error("Load recent error", err);
      } finally {
        setLoading(false);
      }
    };

    loadRecent();
  }, []);

  useEffect(() => {
    authApi.getActiveUsers().then(setActiveUsers).catch(console.error);
  }, []);

  useEffect(() => {
    authApi.getSecurity().then(setSecurity).catch(console.error);
  }, []);

  useEffect(() => {
    if (security) {
      updateSecurity(security);
    }
  }, [security, updateSecurity]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        setLoadingStats(true);

        const data = await deadlineApi.getUnitStats(statsType);

        setUnitStats(data);
      } catch (err) {
        console.error("Load stats error", err);
      } finally {
        setLoadingStats(false);
      }
    };

    loadStats();
  }, [statsType]);

  return (
    <div
      className="
        relative
        min-h-screen
        overflow-hidden
        bg-slate-100
        dark:bg-[#07111d]
        text-slate-800
        dark:text-slate-100
      "
    >
      <div
        className="
          absolute
          inset-0
          pointer-events-none
          bg-[radial-gradient(circle_at_15%_20%,rgba(34,197,94,.12),transparent_40%)]
        "
      />

      <div
        className="
          relative
          z-10
          p-2
          space-y-6
        "
        style={{
          paddingTop: HEADER_HEIGHT,
        }}
      >
        <div
          className="
            grid
            grid-cols-1
            xl:grid-cols-4
            gap-6
          "
        >
          <div
            className="
              xl:col-span-4
              space-y-6
            "
          >
            <KPICards unitStats={unitStats} stats={stats} userAuth ={userAuth}/>
            <RecentLessonCard loading={loading} lesson={latest} />

            <UnitStatsCard loading={loadingStats} statsType={statsType} setStatsType={setStatsType} unitStats={unitStats} userAuth={userAuth} onFilterChange={fetchStats} />

            <RecentHistoryTable lessons={recentLessons} />
          </div>

          <div
            className="
              space-y-6
              xl:sticky
              xl:top-20
              self-start
            "
          >
            {/* <SecurityCard security={security} /> */}

            <ActiveUsersCard users={activeUsers} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
