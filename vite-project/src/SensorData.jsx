import React, { useEffect, useState } from 'react';

function SensorData() {
  const [dados, setDados] = useState({ temperatura: null, umidade: null });

  useEffect(() => {
    const interval = setInterval(() => {
      fetch('http://localhost:3001/dados')
        .then(res => res.json())
        .then(setDados);
    }, 2000); // Atualiza a cada 2 segundos

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      background: '#f8f8f8',
      borderRadius: '8px',
      padding: '2rem',
      maxWidth: '350px',
      margin: '2rem auto',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>
      <h2>Dashboard do Vinho</h2>
      <p><strong>Temperatura:</strong> {dados.temperatura ?? 'Carregando...'} °C</p>
      <p><strong>Umidade:</strong> {dados.umidade ?? 'Carregando...'} %</p>
    </div>
  );
}

export default SensorData;