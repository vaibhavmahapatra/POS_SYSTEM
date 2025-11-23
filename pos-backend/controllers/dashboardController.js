const Order = require("../models/orderModel");
const Table = require("../models/tableModel");
const Payment = require("../models/paymentModel");

// Get Dashboard Summary with real-time metrics
const getDashboardSummary = async (req, res, next) => {
  try {
    // Calculate total earnings from completed/paid orders
    const totalEarningsResult = await Order.aggregate([
      {
        $match: {
          orderStatus: { $in: ["Completed", "Ready"] }
        }
      },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: "$totalAmount" }
        }
      }
    ]);

    const totalEarnings = totalEarningsResult.length > 0 
      ? totalEarningsResult[0].totalEarnings 
      : 0;

    // Count in-progress orders
    const inProgressCount = await Order.countDocuments({
      orderStatus: "In Progress"
    });

    // Get total orders
    const totalOrders = await Order.countDocuments();

    // Get completed orders count
    const completedOrders = await Order.countDocuments({
      orderStatus: { $in: ["Completed", "Ready"] }
    });

    // Count unique customers (based on phone number or name)
    const uniqueCustomers = await Order.aggregate([
      {
        $group: {
          _id: "$customerDetails.phone"
        }
      },
      {
        $count: "total"
      }
    ]);

    const totalCustomers = uniqueCustomers.length > 0 
      ? uniqueCustomers[0].total 
      : 0;

    // Get total tables
    const totalTables = await Table.countDocuments();

    // Get booked tables
    const bookedTables = await Table.countDocuments({
      status: "Booked"
    });

    // Get today's earnings (from today's date)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayEarnings = await Order.aggregate([
      {
        $match: {
          orderStatus: { $in: ["Completed", "Ready"] },
          createdAt: { $gte: today }
        }
      },
      {
        $group: {
          _id: null,
          todayTotal: { $sum: "$totalAmount" }
        }
      }
    ]);

    const todayTotal = todayEarnings.length > 0 
      ? todayEarnings[0].todayTotal 
      : 0;

    // Get yesterday's earnings for comparison
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const yesterdayEarnings = await Order.aggregate([
      {
        $match: {
          orderStatus: { $in: ["Completed", "Ready"] },
          createdAt: { 
            $gte: yesterday,
            $lt: today
          }
        }
      },
      {
        $group: {
          _id: null,
          yesterdayTotal: { $sum: "$totalAmount" }
        }
      }
    ]);

    const yesterdayTotal = yesterdayEarnings.length > 0 
      ? yesterdayEarnings[0].yesterdayTotal 
      : 0;

    // Calculate percentage change
    const earningsChange = yesterdayTotal > 0 
      ? ((todayTotal - yesterdayTotal) / yesterdayTotal * 100).toFixed(1)
      : 0;

    // Get today's order count
    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });

    // Get yesterday's order count
    const yesterdayOrders = await Order.countDocuments({
      createdAt: { 
        $gte: yesterday,
        $lt: today
      }
    });

    // Calculate order change percentage
    const orderChange = yesterdayOrders > 0 
      ? ((todayOrders - yesterdayOrders) / yesterdayOrders * 100).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalEarnings,
        todayEarnings: todayTotal,
        earningsChange,
        inProgressOrders: inProgressCount,
        totalOrders,
        completedOrders,
        totalCustomers,
        totalTables,
        bookedTables,
        availableTables: totalTables - bookedTables,
        todayOrders,
        orderChange
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardSummary
};
