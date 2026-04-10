function policeOnly(req, res, next) {
  if (req.user.role !== "police") {
    return res.status(403).json({ message: "Access denied. Police only." });
  }
  next();
}

module.exports = policeOnly;