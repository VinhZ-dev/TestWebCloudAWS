const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, 'data');
const databasePath = path.join(dataDir, 'employees.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(databasePath);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

async function init() {
  await run(`CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    position TEXT NOT NULL,
    department TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    location TEXT,
    hired_at TEXT NOT NULL,
    status TEXT NOT NULL,
    salary REAL DEFAULT 0
  )`);

  try {
    await run(`ALTER TABLE employees ADD COLUMN salary REAL DEFAULT 0`);
  } catch (error) {
    // Column might already exist
  }

  const row = await get('SELECT COUNT(*) AS count FROM employees');
  if (row && row.count === 0) {
    const sample = [
      ['Phạm Minh Tuấn', 'Trưởng phòng Kinh doanh', 'Kinh doanh', 'tuan.pm@example.com', '0912 345 678', 'Hà Nội', '2022-07-18', 'Active'],
      ['Lê Thùy Ngân', 'Chuyên viên Marketing', 'Marketing', 'ngan.lt@example.com', '0987 654 321', 'TP. Hồ Chí Minh', '2023-01-12', 'Active'],
      ['Vũ Hoàng Anh', 'Kỹ sư Phần mềm', 'Công nghệ', 'hoanganh.vu@example.com', '0901 234 567', 'Đà Nẵng', '2022-11-05', 'Active'],
      ['Nguyễn Thuỳ Linh', 'Nhân viên Hành chính', 'Hành chính', 'linh.nt@example.com', '0933 221 110', 'Hải Phòng', '2024-03-04', 'Inactive']
    ];

    for (const item of sample) {
      await run(`INSERT INTO employees (full_name, position, department, email, phone, location, hired_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, item);
    }
  }
}

module.exports = {
  init,
  run,
  all,
  get,
};
