require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'keotha',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;

async function initDB() {
  let retries = 5;
  while (retries) {
    try {
      const tempPool = mysql.createPool({
        host: dbConfig.host,
        user: dbConfig.user,
        password: dbConfig.password,
      });
      await tempPool.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
      await tempPool.end();

      pool = mysql.createPool(dbConfig);

      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS scores (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          score INT NOT NULL,
          timeTaken INT NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `;
      await pool.query(createTableQuery);
      console.log("Database initialized successfully!");
      break;
    } catch (err) {
      console.error("Failed to initialize database, retrying in 5s...", err.message);
      retries -= 1;
      await new Promise(res => setTimeout(res, 5000));
      if (retries === 0) {
        console.error("Could not connect to database.");
      }
    }
  }
}

initDB();

app.post('/scores', async (req, res) => {
  try {
    const { name, score, timeTaken } = req.body;
    if (!name || score === undefined || timeTaken === undefined) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const [result] = await pool.query(
      'INSERT INTO scores (name, score, timeTaken) VALUES (?, ?, ?)',
      [name, score, timeTaken]
    );

    res.status(201).json({ id: result.insertId, name, score, timeTaken });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/scores', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT name, score, timeTaken, created_at FROM scores ORDER BY score DESC, timeTaken ASC LIMIT 100'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'giaovien123';

app.post('/login', (req, res) => {
  const { password } = req.body;
  if (password === ADMIN_PASSWORD) {
    res.json({ success: true, token: 'fake-jwt-token-123' });
  } else {
    res.status(401).json({ success: false, error: 'Sai mật khẩu' });
  }
});

app.delete('/scores', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader !== 'Bearer fake-jwt-token-123') {
      return res.status(403).json({ error: 'Unauthorized' });
    }
    await pool.query('TRUNCATE TABLE scores');
    res.json({ success: true, message: 'Đã xoá toàn bộ bảng xếp hạng' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
