import './App.css';
import React, { useEffect, useState } from 'react';
import {
  LineChart, Line,
  BarChart, Bar,
  AreaChart, Area,
  PieChart, Pie, Cell,
  Tooltip, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';

const API_URL = 'http://localhost:3001/historico';

function App() {
  const [data, setData] = useState([]);
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [filtro, setFiltro] = useState({ dataInicio: '', dataFim: '' });
  const [filtrando, setFiltrando] = useState(false);

  useEffect(() => {
    // Converte "YYYY-MM-DDTHH:mm" -> "YYYY-MM-DD HH:mm:ss"
    // Para dataInicio => adiciona :00
    // Para dataFim => adiciona :59 (inclui todo o minuto selecionado)
    const ajusta = (s, isFim = false) => {
      if (!s) return null;
      // se já tiver segundos (comprimento maior), apenas normaliza o T para espaço
      if (s.length > 16) return s.replace('T', ' ');
      return s.replace('T', ' ') + (isFim ? ':59' : ':00');
    };

    let url = API_URL;
    if (filtrando && (filtro.dataInicio || filtro.dataFim)) {
      const params = [];
      if (filtro.dataInicio) params.push(`dataInicio=${encodeURIComponent(ajusta(filtro.dataInicio, false))}`);
      if (filtro.dataFim) params.push(`dataFim=${encodeURIComponent(ajusta(filtro.dataFim, true))}`);
      url += '?' + params.join('&');
    }

    fetch(url)
      .then(res => res.json())
      .then(json => {
        const ordenado = [...json].sort((a, b) => new Date(a.data.replace(' ', 'T')) - new Date(b.data.replace(' ', 'T')));
        setData(ordenado);
      })
      .catch(() => setData([]));
  }, [filtrando, filtro]);

  // Remova a filtragem por data no frontend — backend já retorna filtrado.
  let filtrado = data;
  if (!filtrando) {
    filtrado = data.slice(-10);
  }

  const chartData = filtrado.map(item => ({
    name: item.data.slice(11, 19),
    temperatura: item.temperatura,
    umidade: item.umidade,
  }));

  if (!chartData || chartData.length === 0) {
    return (
      <div className="dashboard-bg">
        <h1 className="dashboard-title">Estação Meteorológica</h1>
        <div style={{ textAlign: 'center', color: '#888' }}>
          <Filtros
            dataInicio={dataInicio}
            setDataInicio={setDataInicio}
            dataFim={dataFim}
            setDataFim={setDataFim}
            onFiltrar={() => {
              setFiltro({ dataInicio, dataFim });
              setFiltrando(true);
            }}
            onLimpar={() => {
              setFiltro({ dataInicio: '', dataFim: '' });
              setDataInicio('');
              setDataFim('');
              setFiltrando(false);
            }}
            filtrando={filtrando}
          />
          <p>Nenhum dado encontrado para o filtro selecionado.<br />Tente ajustar o intervalo de datas.</p>
        </div>
      </div>
    );
  }

  // Variação entre horários
  const variacoes = chartData.map((item, idx, arr) => {
    if (idx === 0) return { name: item.name, tempVar: 0, umidVar: 0 };
    return {
      name: item.name,
      tempVar: item.temperatura - arr[idx - 1].temperatura,
      umidVar: item.umidade - arr[idx - 1].umidade,
    };
  });

  // Dados para gráfico de pizza (média dos valores)
  const mediaTemp = (chartData.reduce((acc, cur) => acc + cur.temperatura, 0) / chartData.length).toFixed(1);
  const mediaUmid = (chartData.reduce((acc, cur) => acc + cur.umidade, 0) / chartData.length).toFixed(1);
  const pieData = [
    { name: 'Temperatura Média', value: Number(mediaTemp) },
    { name: 'Umidade Média', value: Number(mediaUmid) },
  ];
  const pieColors = ['#ff7043', '#42a5f5'];

  // Máximo e mínimo
  const maxTemp = Math.max(...chartData.map(d => d.temperatura));
  const minTemp = Math.min(...chartData.map(d => d.temperatura));
  const maxUmid = Math.max(...chartData.map(d => d.umidade));
  const minUmid = Math.min(...chartData.map(d => d.umidade));

  const ultimaLeitura = chartData[chartData.length - 1];

  return (
    <div className="dashboard-bg">
      <h1 className="dashboard-title">Estação Meteorológica</h1>
      <Filtros
        dataInicio={dataInicio}
        setDataInicio={setDataInicio}
        dataFim={dataFim}
        setDataFim={setDataFim}
        onFiltrar={() => {
          setFiltro({ dataInicio, dataFim });
          setFiltrando(true);
        }}
        onLimpar={() => {
          setFiltro({ dataInicio: '', dataFim: '' });
          setDataInicio('');
          setDataFim('');
          setFiltrando(false);
        }}
        filtrando={filtrando}
      />
      <div className="dashboard-cards">
        <div className="dashboard-card">
          <h2 className="dashboard-card-title">Temperatura</h2>
          <span className="dashboard-card-value temperatura">
            {ultimaLeitura.temperatura}°C
          </span>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            <span style={{ color: '#ff7043' }}>Máx: {maxTemp}°C</span> | <span style={{ color: '#888' }}>Mín: {minTemp}°C</span>
          </div>
        </div>
        <div className="dashboard-card">
          <h2 className="dashboard-card-title">Umidade</h2>
          <span className="dashboard-card-value umidade">
            {ultimaLeitura.umidade}%
          </span>
          <div style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
            <span style={{ color: '#42a5f5' }}>Máx: {maxUmid}%</span> | <span style={{ color: '#888' }}>Mín: {minUmid}%</span>
          </div>
        </div>
      </div>

      {/* Gráfico de Linha */}
      <div className="dashboard-chart-container">
        <h2 className="dashboard-chart-title">Histórico</h2>
        <LineChart width={650} height={300} data={chartData}>
          <CartesianGrid stroke="#eee" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="temperatura" stroke="#ff7043" strokeWidth={2} name="Temperatura (°C)" />
          <Line type="monotone" dataKey="umidade" stroke="#42a5f5" strokeWidth={2} name="Umidade (%)" />
        </LineChart>
      </div>

      {/* Gráfico de Área */}
      <div className="dashboard-chart-container">
        <h2 className="dashboard-chart-title">Tendência (Área)</h2>
        <AreaChart width={650} height={250} data={chartData}>
          <CartesianGrid stroke="#eee" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area type="monotone" dataKey="temperatura" stroke="#ff7043" fill="#ff7043" fillOpacity={0.2} name="Temperatura (°C)" />
          <Area type="monotone" dataKey="umidade" stroke="#42a5f5" fill="#42a5f5" fillOpacity={0.2} name="Umidade (%)" />
        </AreaChart>
      </div>

      {/* Gráfico de Barras */}
      <div className="dashboard-chart-container">
        <h2 className="dashboard-chart-title">Variação por horário</h2>
        <BarChart width={650} height={250} data={variacoes}>
          <CartesianGrid stroke="#eee" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="tempVar" fill="#ff7043" name="Variação Temperatura (°C)" />
          <Bar dataKey="umidVar" fill="#42a5f5" name="Variação Umidade (%)" />
        </BarChart>
      </div>

      {/* Gráfico de Pizza */}
      <div className="dashboard-chart-container">
        <h2 className="dashboard-chart-title">Proporção Média</h2>
        <PieChart width={400} height={250}>
          <Pie
            data={pieData}
            cx="50%"
            cy="50%"
            outerRadius={80}
            label
            dataKey="value"
            nameKey="name"
          >
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
            ))}
          </Pie>
          <Legend />
          <Tooltip />
        </PieChart>
      </div>
    </div>
  );
}

// Componente de filtros (sem quantidade)
function Filtros({ dataInicio, setDataInicio, dataFim, setDataFim, onFiltrar, onLimpar, filtrando }) {
  return (
    <form
      className="filtros-container"
      onSubmit={e => {
        e.preventDefault();
        onFiltrar();
      }}
    >
      <div className="filtro-item">
        <label htmlFor="data-inicio">Data início:</label>
        <input
          id="data-inicio"
          type="datetime-local"
          value={dataInicio}
          onChange={e => setDataInicio(e.target.value)}
        />
      </div>
      <div className="filtro-item">
        <label htmlFor="data-fim">Data fim:</label>
        <input
          id="data-fim"
          type="datetime-local"
          value={dataFim}
          onChange={e => setDataFim(e.target.value)}
        />
      </div>
      <button className="filtro-btn" type="submit">Filtrar</button>
      {filtrando && (
        <button
          className="filtro-btn limpar-btn"
          type="button"
          onClick={onLimpar}
        >
          Limpar filtro
        </button>
      )}
    </form>
  );
}

export default App;