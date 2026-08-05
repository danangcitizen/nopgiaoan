import { Outlet } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-200 dark:bg-[#07111d]">
      <Sidebar />

      <Topbar />

      <main
        className="
          pt-0
          md:ml-64
          transition-all
          duration-300
        "
      >
        <div
          className="
            min-h-[calc(100vh-56px)]
             m-0
            md:p-2
            lg:p-2
          "
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}
