const { Prisma } = require("@prisma/client");

const notFound = (req, res) => {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` });
};

const errorHandler = (err, _req, res, _next) => {
  console.error(err);
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return res.status(409).json({ message: "Email already in use" });
    }
    if (err.code === "P2025") {
      return res.status(404).json({ message: "Record not found" });
    }
  }
  const status = err.statusCode || 500;
  res.status(status).json({
    message: err.message || "Server error",
  });
};

module.exports = { notFound, errorHandler };
