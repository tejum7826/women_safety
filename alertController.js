const db = require("../db");
const multer = require("multer");
const cloudDB = require("../cloud");

/* --------- MULTER STORAGE --------- */

const storage = multer.diskStorage({
  destination: "uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

/* --------- CREATE ALERT --------- */

const createAlert = async (req, res) => {
  console.log("sos api called");
  try {
    const { latitude, longitude } = req.body;
    const image = req.file ? req.file.filename : null;

    await db.query(
      "INSERT INTO alerts (user_id, latitude, longitude, image, status) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, latitude, longitude, image, "pending"]
    );


    // Save AI data to Cloud
    await cloudDB.collection("alerts_ai").add({
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      time: new Date()
    });

    res.json({ message: "SOS Alert Sent Successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error saving alert" });
  }
};

/* --------- GET MY ALERTS --------- */

const getMyAlerts = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      "SELECT * FROM alerts WHERE user_id = ? ORDER BY id DESC",
      [userId]
    );

    res.json(rows);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching alerts" });
  }
};

module.exports = {
  upload,
  createAlert,
  getMyAlerts
};