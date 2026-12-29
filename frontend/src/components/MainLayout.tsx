import React from "react";
import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex w-full max-w-[1400px] mx-auto">
        <Sidebar />

        <main className="flex-1 p-3.5 sm:p-5 md:p-8 w-full min-w-0">
          <div className="max-w-6xl mx-auto"><Outlet /></div>
        </main>
      </div>
    </div>
  );
};
