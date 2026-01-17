import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Shared/Sidebar';
import Header from '../components/Shared/Header';

const MainLayout = () => {
  return (
    <div className="flex min-h-screen bg-[#FAFAFA]">
      {/* 1. Sidebar (Fixed on the left) */}
      <Sidebar />

      {/* 2. Right Side Content Wrapper */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* 🚀 Header (Fixed at the top) */}
        <Header />

        {/* 3. Main Scrollable Area */}
        <main className="flex-1 overflow-y-auto p-8 relative custom-scrollbar">
          {/* Outlet render karega aapke saare pages (Catalog, Orders, etc.) */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};


export default MainLayout;