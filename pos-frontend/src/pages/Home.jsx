import React, { useEffect } from "react";
import BottomNav from "../components/shared/BottomNav";
import Greetings from "../components/home/Greetings";
import { BsCashCoin } from "react-icons/bs";
import { GrInProgress } from "react-icons/gr";
import MiniCard from "../components/home/MiniCard";
import RecentOrders from "../components/home/RecentOrders";
import PopularDishes from "../components/home/PopularDishes";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "../https";
import { useSnackbar } from "notistack";

const Home = () => {
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    document.title = "POS | Home"
  }, [])

  const { data: dashboardData, isError, isLoading } = useQuery({
    queryKey: ["dashboardSummary"],
    queryFn: async () => {
      return await getDashboardSummary();
    },
    placeholderData: keepPreviousData,
    refetchInterval: 30000 // Refetch every 30 seconds for real-time updates
  });

  if (isError) {
    enqueueSnackbar("Failed to load dashboard data", { variant: "error" });
  }

  const totalEarnings = dashboardData?.data?.data?.totalEarnings || 0;
  const inProgressOrders = dashboardData?.data?.data?.inProgressOrders || 0;
  const earningsChange = dashboardData?.data?.data?.earningsChange || 0;
  const orderChange = dashboardData?.data?.data?.orderChange || 0;

  return (
    <section className="bg-[#1f1f1f]  h-[calc(100vh-5rem)] overflow-hidden flex gap-3">
      {/* Left Div */}
      <div className="flex-[3]">
        <Greetings />
        <div className="flex items-center w-full gap-3 px-8 mt-8">
          <MiniCard 
            title="Total Earnings" 
            icon={<BsCashCoin />} 
            number={totalEarnings} 
            footerNum={earningsChange}
            isLoading={isLoading}
          />
          <MiniCard 
            title="In Progress" 
            icon={<GrInProgress />} 
            number={inProgressOrders} 
            footerNum={orderChange}
            isLoading={isLoading}
          />
        </div>
        <RecentOrders />
      </div>
      {/* Right Div */}
      <div className="flex-[2]">
        <PopularDishes />
      </div>
      <BottomNav />
    </section>
  );
};

export default Home;
