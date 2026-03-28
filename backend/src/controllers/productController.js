const { Prisma } = require("@prisma/client");
const cloudinary = require("../config/cloudinary");
const prisma = require("../prisma");
const { productOut } = require("../utils/serialize");

const getProducts = async (req, res, next) => {
  try {
    const {
      search = "",
      category = "all",
      sort = "newest",
      minPrice = 0,
      maxPrice = 99999999,
    } = req.query;

    const where = {
      AND: [
        { name: { contains: search, mode: "insensitive" } },
        {
          price: {
            gte: new Prisma.Decimal(minPrice),
            lte: new Prisma.Decimal(maxPrice),
          },
        },
      ],
    };
    if (category && category !== "all") {
      where.AND.push({ category });
    }

    const orderByMap = {
      newest: { createdAt: "desc" },
      price_asc: { price: "asc" },
      price_desc: { price: "desc" },
      name_asc: { name: "asc" },
    };

    const products = await prisma.product.findMany({
      where,
      orderBy: orderByMap[sort] || orderByMap.newest,
    });
    res.json(products.map(productOut));
  } catch (e) {
    next(e);
  }
};

const getFeatured = async (_req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: { featured: true },
      take: 8,
      orderBy: { createdAt: "desc" },
    });
    res.json(products.map(productOut));
  } catch (e) {
    next(e);
  }
};

const getBySlug = async (req, res, next) => {
  try {
    const product = await prisma.product.findFirst({
      where: { slug: req.params.slug },
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(productOut(product));
  } catch (e) {
    next(e);
  }
};

const getById = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(productOut(product));
  } catch (e) {
    next(e);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const body = req.body;
    const urls = [];
    if (req.files?.length) {
      for (const file of req.files) {
        const r = await cloudinary.uploader.upload(file.path, { folder: "aksa-products" });
        urls.push(r.secure_url);
      }
    }
    const imagesFromBody = body.images
      ? typeof body.images === "string"
        ? JSON.parse(body.images)
        : body.images
      : [];
    const images = urls.length ? urls : Array.isArray(imagesFromBody) ? imagesFromBody : [];

    let customization = body.customization;
    if (typeof customization === "string") customization = JSON.parse(customization || "{}");

    const product = await prisma.product.create({
      data: {
        name: body.name,
        description: body.description,
        price: new Prisma.Decimal(String(body.price)),
        category: body.category,
        images,
        featured: body.featured === "true" || body.featured === true,
        slug: body.slug || null,
        customization: customization || undefined,
      },
    });
    res.status(201).json(productOut(product));
  } catch (e) {
    next(e);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const body = req.body;
    const data = {};
    if (body.name != null) data.name = body.name;
    if (body.description != null) data.description = body.description;
    if (body.price != null) data.price = new Prisma.Decimal(String(body.price));
    if (body.category != null) data.category = body.category;
    if (body.featured != null) data.featured = body.featured === true || body.featured === "true";
    if (body.slug != null) data.slug = body.slug;
    if (body.customization != null) {
      data.customization =
        typeof body.customization === "string" ? JSON.parse(body.customization) : body.customization;
    }
    if (req.files?.length) {
      const urls = [];
      for (const file of req.files) {
        const r = await cloudinary.uploader.upload(file.path, { folder: "aksa-products" });
        urls.push(r.secure_url);
      }
      data.images = urls;
    } else if (body.existingImages != null) {
      data.images =
        typeof body.existingImages === "string"
          ? JSON.parse(body.existingImages)
          : body.existingImages;
    } else if (body.images != null && typeof body.images === "string" && body.images.startsWith("[")) {
      data.images = JSON.parse(body.images);
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });
    res.json(productOut(product));
  } catch (e) {
    next(e);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    await prisma.orderItem.deleteMany({ where: { productId: id } });
    await prisma.product.delete({ where: { id } });
    res.json({ message: "Product deleted" });
  } catch (e) {
    next(e);
  }
};

const getCategories = async (_req, res, next) => {
  try {
    const rows = await prisma.product.findMany({
      distinct: ["category"],
      select: { category: true },
    });
    res.json(rows.map((r) => r.category));
  } catch (e) {
    next(e);
  }
};

module.exports = {
  getProducts,
  getFeatured,
  getBySlug,
  getById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
};
