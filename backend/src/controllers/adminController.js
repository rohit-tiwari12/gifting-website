const prisma = require("../prisma");
const { orderOut } = require("../utils/serialize");

const getDashboard = async (_req, res, next) => {
  try {
    const [totalOrders, totalUsers, revenueAgg, recentOrders] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: "USER" } }),
      prisma.order.aggregate({
        _sum: { totalPrice: true },
        where: { paymentStatus: "PAID" },
      }),
      prisma.order.findMany({
        take: 8,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
    ]);

    const raw = revenueAgg._sum.totalPrice;
    const revenueNum =
      raw != null && typeof raw.toNumber === "function" ? raw.toNumber() : Number(raw || 0);

    res.json({
      totalOrders,
      totalUsers,
      revenue: revenueNum,
      recentOrders: recentOrders.map(orderOut),
    });
  } catch (e) {
    next(e);
  }
};

const getUsers = async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    res.json(users);
  } catch (e) {
    next(e);
  }
};

module.exports = { getDashboard, getUsers };
