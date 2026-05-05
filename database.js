const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'financeiro.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao SQLite.');
  }
});

db.serialize(() => {
  // Tabela de usuários (criada ANTES de movimentacoes por causa da FK)
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      nome           TEXT NOT NULL,
      email          TEXT NOT NULL UNIQUE,
      senha          TEXT NOT NULL,
      tipo           TEXT NOT NULL DEFAULT 'usuario' CHECK(tipo IN ('admin', 'usuario')),
      data_criacao   TEXT NOT NULL DEFAULT (datetime('now','localtime'))
    )
  `, () => {
    // Cria admin padrão se não existir
    db.get(`SELECT id FROM usuarios WHERE email = 'admin@admin.com'`, [], (err, row) => {
      if (!row) {
        const hash = bcrypt.hashSync('admin123', 10);
        db.run(
          `INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, ?)`,
          ['Administrador', 'admin@admin.com', hash, 'admin'],
          () => console.log('Admin padrão criado: admin@admin.com / admin123')
        );
      }
    });
  });

  // Tabela de movimentações
  db.run(`
    CREATE TABLE IF NOT EXISTS movimentacoes (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      descricao   TEXT NOT NULL,
      valor       REAL NOT NULL,
      data        TEXT NOT NULL,
      tipo        TEXT NOT NULL CHECK(tipo IN ('entrada', 'saida')),
      usuario_id  INTEGER,
      FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )
  `);

  // Migração: adiciona usuario_id se a tabela já existia sem ela
  db.run(`ALTER TABLE movimentacoes ADD COLUMN usuario_id INTEGER`, (err) => {
    // Ignora erro "duplicate column" — significa que a coluna já existe
  });
});

module.exports = db;
