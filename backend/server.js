require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');

const app = express();
app.use(cors());          // permite o front (em outra VM) chamar esta API
app.use(express.json());  // permite ler JSON enviado no body

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
const TABELA = 'produtos';

// Rota de teste
app.get('/', (req, res) => res.json({ status: 'API no ar' }));

// 1) GET /produtos -> lista todos
app.get('/produtos', async (req, res) => {
  const { data, error } = await supabase.from(TABELA).select('*').order('id');
  if (error) return res.status(500).json({ erro: error.message });
  res.json(data);
});

// 2) GET /produtos/:id -> busca um
app.get('/produtos/:id', async (req, res) => {
  const { data, error } = await supabase.from(TABELA).select('*').eq('id', req.params.id).single();
  if (error || !data) return res.status(404).json({ erro: 'Produto não encontrado' });
  res.json(data);
});

// 3) POST /produtos -> cadastra
app.post('/produtos', async (req, res) => {
  const { nome, preco, descricao } = req.body;
  if (!nome || preco === undefined || preco === '') {
    return res.status(400).json({ erro: 'nome e preco são obrigatórios' });
  }
  const { data, error } = await supabase.from(TABELA).insert([{ nome, preco, descricao }]).select().single();
  if (error) return res.status(500).json({ erro: error.message });
  res.status(201).json(data);
});

// 4) PUT /produtos/:id -> altera
app.put('/produtos/:id', async (req, res) => {
  const { nome, preco, descricao } = req.body;
  const { data, error } = await supabase.from(TABELA).update({ nome, preco, descricao })
    .eq('id', req.params.id).select().single();
  if (error) return res.status(500).json({ erro: error.message });
  res.json(data);
});

// 5) DELETE /produtos/:id -> remove
app.delete('/produtos/:id', async (req, res) => {
  const { error } = await supabase.from(TABELA).delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ erro: error.message });
  res.json({ mensagem: 'Produto deletado' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`API rodando na porta ${PORT}`));
