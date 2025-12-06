const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Папки
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DATA_FILE = path.join(__dirname, 'data', 'profile.json');

// Убедимся, что папки существуют
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(path.dirname(DATA_FILE))) fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

// Настройка multer для загрузки файлов
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar${ext}`); // всегда перезаписываем как avatar.jpg/png и т.д.
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Только изображения!'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // макс 5 МБ
});

// Middleware
app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Получить профиль
app.get('/api/profile', (req, res) => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    const profile = JSON.parse(data);
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка чтения профиля' });
  }
});

// Обновить профиль (без аватара)
app.put('/api/profile', (req, res) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: 'Имя и email обязательны' });
    }

    const profile = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    profile.name = name.trim();
    profile.email = email.trim();

    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка сохранения профиля' });
  }
});

// Обновить аватар
app.post('/api/profile/avatar', upload.single('avatar'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' });
    }

    const profile = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    const ext = path.extname(req.file.originalname);
    profile.avatar = `avatar${ext}`;

    fs.writeFileSync(DATA_FILE, JSON.stringify(profile, null, 2));
    res.json({ avatar: profile.avatar });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Ошибка загрузки аватара' });
  }
});

// Сервим аватары
app.use('/uploads', express.static(UPLOAD_DIR));

// Главная страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Запуск сервера
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен: http://localhost:${PORT}`);
});