require("dotenv").config();
const bcrypt = require("bcryptjs");
const { PrismaClient, Prisma } = require("@prisma/client");

const prisma = new PrismaClient();

const products = [
  {
    name: "Custom Bouquet",
    slug: "custom-bouquet",
    description:
      "Your personalized bouquet built in our bouquet designer. Price is calculated at checkout based on your selections.",
    price: new Prisma.Decimal("0"),
    category: "Combos",
    images: ["https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=1200"],
    featured: false,
    customization: {
      wrappingStyles: ["Classic Wrap", "Luxury Korean", "Rustic Kraft"],
      extras: [
        { name: "Belgian Chocolates", price: 299 },
        { name: "Greeting Card", price: 149 },
      ],
    },
  },
  {
    name: "Rose Symphony Bouquet",
    slug: "rose-symphony",
    description: "Premium red roses with elegant wrapping for classic gifting moments.",
    price: new Prisma.Decimal("1499"),
    category: "Bouquets",
    images: ["https://images.unsplash.com/photo-1519378058457-4c29a0a2efac?w=1200"],
    featured: true,
    customization: {
      wrappingStyles: ["Classic Wrap", "Luxury Korean"],
      extras: [{ name: "Greeting Card", price: 149 }],
    },
  },
  {
    name: "Orchid Luxe Basket",
    slug: "orchid-luxe",
    description: "Fresh orchids in a handcrafted basket — refined and long-lasting.",
    price: new Prisma.Decimal("1899"),
    category: "Flowers",
    images: ["https://images.unsplash.com/photo-1591886960571-74d43a9d4166?w=1200"],
    featured: true,
    customization: {
      wrappingStyles: ["Basket", "Classic Wrap"],
      extras: [
        { name: "Chocolates", price: 299 },
        { name: "Greeting Card", price: 149 },
      ],
    },
  },
  {
    name: "Celebration Gift Box",
    slug: "celebration-box",
    description: "Curated gift box with blooms and gourmet treats.",
    price: new Prisma.Decimal("2299"),
    category: "Gifts",
    images: ["https://images.unsplash.com/photo-1549465220-4a3bfcb7c0c5?w=1200"],
    featured: true,
    customization: {
      wrappingStyles: ["Gift Box"],
      extras: [{ name: "Personalized Note", price: 99 }],
    },
  },
];

async function main() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.customBouquet.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  for (const p of products) {
    await prisma.product.create({ data: p });
  }

  const adminHash = await bcrypt.hash("Admin@123", 10);
  await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@aksa.com",
      password: adminHash,
      role: "ADMIN",
      addresses: [],
    },
  });

  console.log("Seed OK. Admin: admin@aksa.com / Admin@123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
