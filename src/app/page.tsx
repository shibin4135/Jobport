"use client";

import { useSession } from "next-auth/react";
import React from "react";

const Home = () => {
  const { data } = useSession();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 p-4">
      <div className="bg-white p-10 rounded-3xl shadow-xl text-center max-w-md w-full">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Welcome, {data?.user?.name} 
        </h1>
        <p className="text-gray-600 mb-6">
          Ready to explore new career opportunities?
        </p>
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full text-lg font-medium transition shadow"
          onClick={() => {
            window.location.href = "/jobs"; 
          }}
        >
          View Jobs
        </button>
      </div>
    </div>
  );
};

export default Home;
