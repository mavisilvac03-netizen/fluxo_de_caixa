const express = require('express');
const path = require('path');

const authRoutes          = require('./routes/auth');
const usuariosRoutes      = require('./routes/usuarios');
const movimentacoesRoutes = require('./routes/movimentacoes');

// Inicializa banco (cria tabelas + admin padrão)
require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/auth',          authRoutes);
app.use('/usuarios',      usuariosRoutes);
app.use('/movimentacoes', movimentacoesRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
