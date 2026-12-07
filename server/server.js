const path = require('path');
const express = require('express');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// GET /api/presets - ดึงรายการพรีเซ็ตทั้งหมด
app.get('/api/presets', (req, res) => {
  db.all('SELECT * FROM presets ORDER BY id DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET /api/presets/:id - ดึงพรีเซ็ตตาม ID
app.get('/api/presets/:id', (req, res) => {
  const { id } = req.params;
  db.get('SELECT * FROM presets WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Preset not found' });
    }
    res.json(row);
  });
});

// POST /api/presets - เพิ่มพรีเซ็ตใหม่
app.post('/api/presets', (req, res) => {
  const { name, filter_type, center_freq_hz, gain_db, q_factor } = req.body;

  if (
    !name ||
    !filter_type ||
    center_freq_hz === undefined ||
    gain_db === undefined ||
    q_factor === undefined
  ) {
    return res.status(400).json({ error: 'Missing required preset fields' });
  }

  const sql = `
    INSERT INTO presets (name, filter_type, center_freq_hz, gain_db, q_factor, updated_at)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `;
  const params = [
    String(name).trim(),
    String(filter_type).trim(),
    Number(center_freq_hz),
    Number(gain_db),
    Number(q_factor)
  ];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    db.get('SELECT * FROM presets WHERE id = ?', [this.lastID], (getErr, created) => {
      if (getErr) {
        return res.status(500).json({ error: getErr.message });
      }
      res.status(201).json(created);
    });
  });
});

// PUT /api/presets/:id - แก้ไขพรีเซ็ตที่มีอยู่
app.put('/api/presets/:id', (req, res) => {
  const { id } = req.params;
  const { name, filter_type, center_freq_hz, gain_db, q_factor } = req.body;

  const sql = `
    UPDATE presets
    SET name = ?, filter_type = ?, center_freq_hz = ?, gain_db = ?, q_factor = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `;
  const params = [
    String(name).trim(),
    String(filter_type).trim(),
    Number(center_freq_hz),
    Number(gain_db),
    Number(q_factor),
    id
  ];

  db.run(sql, params, function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Preset not found' });
    }
    db.get('SELECT * FROM presets WHERE id = ?', [id], (getErr, updated) => {
      if (getErr) {
        return res.status(500).json({ error: getErr.message });
      }
      res.json(updated);
    });
  });
});

// DELETE /api/presets/:id - ลบพรีเซ็ต
app.delete('/api/presets/:id', (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM presets WHERE id = ?', [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Preset not found' });
    }
    res.json({ deleted: true, id: Number(id) });
  });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
