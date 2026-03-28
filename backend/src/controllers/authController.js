const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const prisma = require("../prisma");
const generateToken = require("../utils/generateToken");

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, password: hash, role: "USER" },
      select: { id: true, name: true, email: true, role: true, addresses: true },
    });
    res.status(201).json({
      token: generateToken(user),
      user: { ...user, addresses: user.addresses || [] },
    });
  } catch (e) {
    next(e);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });
    const safe = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      addresses: user.addresses || [],
    };
    res.json({ token: generateToken(safe), user: safe });
  } catch (e) {
    next(e);
  }
};

const me = async (req, res) => {
  res.json(req.user);
};

const updateAddresses = async (req, res, next) => {
  try {
    const { addresses } = req.body;
    if (!Array.isArray(addresses)) {
      return res.status(400).json({ message: "addresses must be an array" });
    }
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { addresses },
      select: { id: true, name: true, email: true, role: true, addresses: true },
    });
    res.json(updated);
  } catch (e) {
    next(e);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: "Email is required" });

    const user = await prisma.user.findUnique({ where: { email } });
    // Always return success-like response to avoid account enumeration.
    if (!user) {
      return res.json({ message: "If that email exists, a reset link has been generated." });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiry = new Date(Date.now() + 1000 * 60 * 20); // 20 minutes

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: expiry,
      },
    });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const resetLink = `${clientUrl}/reset-password/${rawToken}`;
    console.log(`Password reset link for ${email}: ${resetLink}`);

    res.json({
      message: "If that email exists, a reset link has been generated.",
      // keep for dev visibility; remove in production if needed
      resetLink,
    });
  } catch (e) {
    next(e);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ message: "Token and new password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { gt: new Date() },
      },
    });
    if (!user) {
      return res.status(400).json({ message: "Invalid or expired reset token" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: passwordHash,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    res.json({ message: "Password reset successful" });
  } catch (e) {
    next(e);
  }
};

module.exports = { register, login, me, updateAddresses, forgotPassword, resetPassword };
