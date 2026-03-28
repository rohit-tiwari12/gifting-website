const { Prisma } = require("@prisma/client");
const prisma = require("../prisma");
const { bouquetOut } = require("../utils/serialize");

const createCustomBouquet = async (req, res, next) => {
  try {
    const { flowerSelection = [], wrapping, addOns = [], note } = req.body;
    const flowersCost = flowerSelection.reduce((acc, f) => acc + Number(f.unitPrice) * Number(f.quantity), 0);
    const wrappingCost = wrapping?.price ? Number(wrapping.price) : 0;
    const addOnsCost = addOns.reduce((acc, item) => acc + Number(item.price), 0);
    const totalPrice = flowersCost + wrappingCost + addOnsCost;

    const details = {
      flowerSelection,
      wrapping,
      addOns,
      note,
      previewMeta: { flowerCount: flowerSelection.reduce((a, b) => a + Number(b.quantity), 0) },
    };

    const bouquet = await prisma.customBouquet.create({
      data: {
        userId: req.user.id,
        details,
        price: new Prisma.Decimal(String(totalPrice)),
      },
    });
    res.status(201).json(bouquetOut(bouquet));
  } catch (e) {
    next(e);
  }
};

const getMyBouquets = async (req, res, next) => {
  try {
    const list = await prisma.customBouquet.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(list.map(bouquetOut));
  } catch (e) {
    next(e);
  }
};

module.exports = { createCustomBouquet, getMyBouquets };
