const db = require("../db");

// GET ALL ALERTS
const getAllAlerts = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM alerts ORDER BY created_at DESC"
    );
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching alerts" });
  }
};

// UPDATE STATUS
const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.query(
      "UPDATE alerts SET status = ? WHERE id = ?",
      [status, id]
    );

    res.json({ message: "Status updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error updating status" });
  }
};

module.exports = { getAllAlerts, updateStatus };