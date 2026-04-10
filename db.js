const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "root",
  database: "women_safety",
  port: 3306
});

console.log("Connected to MySQL93 database");

module.exports = db;