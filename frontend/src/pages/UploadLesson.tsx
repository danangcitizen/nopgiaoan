import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

import { Upload, Clock, CalendarClock, History, FileDown, ListChecks, FileCheck, FileClock, FileArchive } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import unitApi from "../api/unitApi";
import lessonApi from "../api/lessonApi";
import deadlineApi from "../api/deadlineApi";

// Tabs
import UploadTab from "./UploadTab";
import DeadlineTab from "./DeadlineTab";
import SetDeadlineTab from "./SetDeadlineTab";
import HistoryTab from "./HistoryTab";
import TemplateTab from "./TemplateTab";
import SubordinateLessonsTab from "./SubordinateLessonsTab";
import LessonPlanApprovalTab from "./approvals/LessonPlanApproval";
import LessonPlanApproval from "./approvals/LessonPlanApproval";
import HistoryTabA from "./SubordinateLessonsTab";

type Tab = "upload" | "deadline" | "setDeadline" | "history" | "template" | "subordinate" | "approvalPending" | "approvalHistory" | "historyA";

export default function UploadLesson() {
  const { user } = useAuth();
  const location = useLocation();

  // ================= TAB LIST (THEO QUYỀN) =================
  const TAB_LIST = [
    { id: "upload", label: "Nộp giáo án", icon: Upload },
    { id: "deadline", label: "Xem hạn nộp", icon: Clock },

    ...(user && ["LU_DOAN", "TIEU_DOAN", "DAI_DOI", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType) ? [{ id: "setDeadline", label: "Giao hạn", icon: CalendarClock }] : []),

    ...(user && ["LU_DOAN", "DAI_DOI", "TIEU_DOAN", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType)
      ? [
          {
            id: "subordinate",
            label: "Giáo án cấp dưới",
            icon: ListChecks,
          },
        ]
      : []),
    ...(user && ["LU_DOAN", "DAI_DOI", "TRUNG_DOI", "TIEU_DOAN", "LU_DOAN_C_UY", "TIEU_DOAN_CTV", "DAI_DOI_CTV"].includes(user.unitType)
      ? [
          {
            id: "history",
            label: "Lịch sử nộp",
            icon: History,
          },
        ]
      : []),
    // ...(user && ["LU_DOAN", "DAI_DOI", "TIEU_DOAN", "TRUNG_DOI"].includes(user.unitType)
    // ? [
    //   {
    //     id: "historyA",
    //     label: "Giáo án cấp dưới",
    //     icon: History,
    //   },
    // ]
    // : []),
    ...(user && ["LU_DOAN", "DAI_DOI", "TIEU_DOAN", "LU_DOAN_C_UY", "TIEU_DOAN_CTV"].includes(user.unitType)
      ? // [
        //   {
        //     id: "approvalPending",
        //     label: "phê duyệt",
        //     icon: FileCheck,
        //   },
        // ]
        // : []),
        // ...(user && ["DAI_DOI", "TIEU_DOAN", "LU_DOAN"].includes(user.unitType)
        // ?
        [
          {
            id: "approvalHistory",
            label: "Lịch sử phê duyệt",
            icon: FileClock,
          },
        ]
      : []),
    { id: "template", label: "Tải mẫu", icon: FileArchive },
  ];

  // ================= ACTIVE TAB (URL LÀ NGUỒN SỰ THẬT) =================
  const [activeTab, setActiveTab] = useState<Tab>("upload");

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = (params.get("tab") as Tab) || "upload";
    setActiveTab(tab);
  }, [location.search]);

  // ================= STATE =================
  const [units, setUnits] = useState<any[]>([]);
  const [childUnits, setChildUnits] = useState<any[]>([]);
  const [deadlines, setDeadlines] = useState<any[]>([]);
  const [lessons, setLessons] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState("");
  useEffect(() => {
    const FIVE_MINUTES = 5 * 60 * 1000;

    const refresh = async () => {
      const d = await deadlineApi.getMine();
      setDeadlines(d);
    };

    refresh();

    const id = setInterval(refresh, FIVE_MINUTES);
    return () => clearInterval(id);
  }, []);

  // ================= LOAD DEADLINES =================
  async function loadDeadlinesByRole(user: any) {
    if (!user) return [];

    try {
      if (user.role === "ADMIN") {
        return await deadlineApi.getAll();
      }
      return await deadlineApi.getMine();
    } catch (err) {
      console.error("Load deadline error:", err);
      return [];
    }
  }

  // ================= LOAD ALL DATA =================
  useEffect(() => {
    const loadAll = async () => {
      try {
        const u = await unitApi.getUnitTree();
        const children = user?.unitId ? await unitApi.getChildrenUnits() : [];

        const d = await loadDeadlinesByRole(user);
        const l = await lessonApi.getVisible();

        setUnits(Array.isArray(u) ? u : []);
        setChildUnits(Array.isArray(children) ? children : []);
        setDeadlines(Array.isArray(d) ? d : []);
        setLessons(Array.isArray(l) ? l : []);
      } catch (err) {
        setErrorMsg("Không tải được dữ liệu.");
      }
    };

    loadAll();
  }, [user]);

  // ================= CLICK TAB → UPDATE URL =================
  const handleTabClick = (tabId: Tab) => {
    const params = new URLSearchParams(location.search);
    params.set("tab", tabId);
    window.history.pushState({}, "", `/upload?${params.toString()}`);
    setActiveTab(tabId);
  };

  // ================= RENDER =================
  return (
    <div className="w-full   space-y-8">
      {/* ========== TAB MENU ========== */}
      <div className="flex gap-3 border-b pb-2 mb-6 pt-2 ">
        {TAB_LIST.map((t) => (
          <button
            key={t.id}
            onClick={() => handleTabClick(t.id as Tab)}
            className={`px-2 py-2 rounded-t-lg flex items-center gap-2 ${activeTab === t.id ? "bg-green-700 text-white font-semibold" : "bg-gray-100 text-gray-600"}`}
          >
            <t.icon size={16} />
            {t.label}
          </button>
        ))}
      </div>

      {/* ========== TAB CONTENT ========== */}
      {activeTab === "upload" && <UploadTab user={user} deadlines={deadlines} lessons={lessons} setLessons={setLessons} setDeadlines={setDeadlines} />}

      {activeTab === "deadline" && <DeadlineTab deadlines={deadlines} units={units} user={user} />}

      {activeTab === "setDeadline" && <SetDeadlineTab user={user} units={units} childUnits={childUnits} setDeadlines={setDeadlines} />}

      {activeTab === "history" && (
        <HistoryTab
          onRefreshDeadline={async () => {
            const d = await loadDeadlinesByRole(user);
            setDeadlines(d);
          }}
        />
      )}

      {activeTab === "template" && <TemplateTab />}

      {activeTab === "subordinate" && (
        <SubordinateLessonsTab
          onRefreshDeadline={async () => {
            const d = await loadDeadlinesByRole(user);
            setDeadlines(d);
          }}
        />
      )}
      {activeTab === "approvalHistory" && (
        <SubordinateLessonsTab
          onRefreshDeadline={async () => {
            const d = await loadDeadlinesByRole(user);
            setDeadlines(d);
          }}
        />
      )}

      {errorMsg && <p className="text-red-600 text-center text-lg font-medium">{errorMsg}</p>}
    </div>
  );
}
