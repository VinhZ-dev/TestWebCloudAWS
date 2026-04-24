const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/employees', async (req, res) => {
  try {
    const employees = await db.all('SELECT * FROM employees ORDER BY hired_at DESC', []);
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: 'Không thể tải danh sách nhân viên.' });
  }
});

app.post('/api/employees', async (req, res) => {
  const { full_name, position, department, email, phone, location, hired_at, status, salary } = req.body;
  if (!full_name || !position || !department || !email || !hired_at || !status) {
    return res.status(400).json({ error: 'Vui lòng cung cấp đủ thông tin bắt buộc.' });
  }

  try {
    const result = await db.run(
      `INSERT INTO employees (full_name, position, department, email, phone, location, hired_at, status, salary)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [full_name, position, department, email, phone || '', location || '', hired_at, status, salary || 0]
    );
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [result.lastID]);
    res.status(201).json(employee);
  } catch (error) {
    res.status(500).json({ error: 'Không thể thêm nhân viên.' });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { full_name, position, department, email, phone, location, hired_at, status, salary } = req.body;
  if (!full_name || !position || !department || !email || !hired_at || !status) {
    return res.status(400).json({ error: 'Vui lòng cung cấp đủ thông tin bắt buộc.' });
  }

  try {
    await db.run(
      `UPDATE employees SET full_name = ?, position = ?, department = ?, email = ?, phone = ?, location = ?, hired_at = ?, status = ?, salary = ? WHERE id = ?`,
      [full_name, position, department, email, phone || '', location || '', hired_at, status, salary || 0, id]
    );
    const employee = await db.get('SELECT * FROM employees WHERE id = ?', [id]);
    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: 'Không thể cập nhật nhân viên.' });
  }
});

app.delete('/api/employees/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM employees WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Không thể xóa nhân viên.' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;

db.init().then(() => {
  app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
  });
}).catch((error) => {
  console.error('Khởi tạo database thất bại:', error);
});
