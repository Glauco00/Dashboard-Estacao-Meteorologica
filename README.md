# Dashboard de Monitoramento de Temperatura e Umidade

## Sobre o Projeto

Este projeto é um dashboard web para monitoramento de sensores de temperatura e umidade, com visualização em tempo real e filtros por período. Os dados são coletados por um Arduino, enviados para um backend Node.js e armazenados em um banco de dados SQLite. O frontend exibe os dados em gráficos interativos e cards informativos.

---

## Tecnologias Utilizadas

- **Arduino (DHT22)**: Coleta os dados dos sensores e envia para o backend.
- **Node.js + Express**: Backend que recebe os dados do Arduino e salva no banco de dados.
- **SQLite**: Banco de dados leve e fácil de configurar, utilizado para armazenar os registros.
- **React + Vite**: Interface web moderna, rápida e responsiva.
- **Recharts**: Biblioteca para gráficos interativos no React.
- **CSS**: Estilização customizada para o dashboard.

---

## Como Funciona

1. **Coleta de Dados**: O Arduino lê os sensores a cada minuto e envia os dados via Serial ou HTTP para o backend.
2. **Armazenamento**: O backend salva os dados recebidos no banco SQLite, garantindo apenas um registro por minuto.
3. **Visualização**: O frontend consome a API `/historico` e exibe os dados em gráficos e cards.
4. **Filtros**: O usuário pode filtrar os dados por intervalo de datas e visualizar apenas o período desejado.
5. **Limpar Filtro**: Um botão permite restaurar a visualização para os últimos 10 dados mais recentes.

---

## Como Baixar e Executar

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/dashboard.git
```

### 2. Instale as dependências do backend

```bash
cd dashboard/backend
npm install
```

### 3. Instale as dependências do frontend

```bash
cd ../vite-project
npm install
```

### 4. Configure o banco de dados SQLite

O backend já está preparado para criar o banco `database.sqlite` automaticamente.  
Se necessário, instale o SQLite em sua máquina:  
https://www.sqlite.org/download.html

### 5. Execute o backend

```bash
npm start
```
O backend ficará disponível em `http://localhost:3001`.

### 6. Execute o frontend

```bash
npm run dev
```
O frontend ficará disponível em `http://localhost:5173` (ou conforme informado no terminal).

---

## Estrutura do Banco de Dados (SQLite)

Tabela: `historico`

| id | temperatura | umidade | data                |
|----|-------------|---------|---------------------|
| 1  | 22.9        | 69.2    | 2025-10-14 22:47:05 |
| ...| ...         | ...     | ...                 |

---

## Principais Funcionalidades

- Visualização dos últimos 10 dados por padrão.
- Filtro por intervalo de datas, incluindo o minuto final.
- Cards com valores atuais, máximos e mínimos.
- Gráficos de linha, área, barras e pizza.
- Layout responsivo e estilizado.
- Botão para limpar o filtro e restaurar a visualização padrão.

---

## Personalização

- Para alterar o número de registros exibidos por padrão, ajuste `data.slice(-10)` no arquivo `App.jsx`.
- Para adicionar novos gráficos ou modificar o layout, edite os arquivos `App.jsx` e `App.css`.
- Para mudar o intervalo de coleta do Arduino, ajuste o valor de `intervalo` no código.

---


## Créditos

Projeto desenvolvido por [Glauco Pedrosa](https://www.linkedin.com/in/glauco-pedrosa-85b8971a4/), utilizando Arduino, Node.js, SQLite, React, Vite e Recharts.

---
