import express from 'express';
import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import cors from 'cors';
import sqlite3 from 'sqlite3';

const app = express();
app.use(cors());

let temperatura = null;
let umidade = null;

// Troque 'COM3' pela porta do seu Arduino
const port = new SerialPort({ path: 'COM3', baudRate: 9600 });
const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

// Cria (ou abre) o arquivo do banco
const db = new sqlite3.Database('./dados_sensor.db');

// Cria a tabela se não existir
db.run('CREATE TABLE IF NOT EXISTS medidas (id INTEGER PRIMARY KEY AUTOINCREMENT, temperatura REAL, umidade REAL, data TEXT)');

parser.on('data', (data) => {
  if (data.includes('Temperatura:')) {
    temperatura = parseFloat(data.split(':')[1]);
  }
  if (data.includes('Umidade:')) {
    umidade = parseFloat(data.split(':')[1]);
    if (temperatura !== null && umidade !== null) {
      // Gera data/hora local automaticamente
      const dataLocal = new Date().toLocaleString('sv-SE'); // formato: YYYY-MM-DD HH:mm:ss
      db.run('INSERT INTO medidas (temperatura, umidade, data) VALUES (?, ?, ?)', [temperatura, umidade, dataLocal]);
    }
  }
});

// Endpoint para dados atuais
app.get('/dados', (req, res) => {
  res.json({ temperatura, umidade });
});

// Endpoint para histórico (filtra direto no banco, sem LIMIT)
app.get('/historico', (req, res) => {
  const { dataInicio, dataFim } = req.query;
  let query = 'SELECT * FROM medidas';
  const params = [];

  if (dataInicio && dataFim) {
    query += ' WHERE data >= ? AND data <= ?';
    params.push(dataInicio, dataFim);
  } else if (dataInicio) {
    query += ' WHERE data >= ?';
    params.push(dataInicio);
  } else if (dataFim) {
    query += ' WHERE data <= ?';
    params.push(dataFim);
  }

  query += ' ORDER BY data ASC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

app.listen(3001, () => {
  console.log('API rodando em http://localhost:3001');
});