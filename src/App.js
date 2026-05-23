import React, { useState } from 'react';

export default function VSMApp() {
  const [mode, setMode] = useState('home');
  const [n8nURL, setN8nURL] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processSteps, setProcessSteps] = useState([]);
  const [wastes, setWastes] = useState([]);
  const [error, setError] = useState('');

  // Dados de DEMO (cenário que descreveu)
  const demoData = {
    steps: [
      { id: 1, name: 'Chegada', actor: 'Doente', duration: 8, type: 'value-adding' },
      { id: 2, name: 'Tirar Senha', actor: 'Receção', duration: 2, type: 'value-adding' },
      { id: 3, name: 'Espera Admissão', actor: 'Doente', duration: 8, type: 'non-value-adding' },
      { id: 4, name: 'Admissão', actor: 'Admin', duration: 0, type: 'necessary-non-value' },
      { id: 5, name: 'Espera Consulta', actor: 'Doente', duration: 27, type: 'non-value-adding' },
      { id: 6, name: 'Consulta', actor: 'Médico', duration: 17, type: 'value-adding' },
      { id: 7, name: 'Tirar Nova Senha', actor: 'Receção', duration: 3, type: 'necessary-non-value' },
      { id: 8, name: 'Espera Documento', actor: 'Doente', duration: 12, type: 'non-value-adding' },
      { id: 9, name: 'Declaração Presença', actor: 'Admin', duration: 5, type: 'value-adding' }
    ],
    wastes: [
      {
        stepId: 3,
        name: 'Espera Admissão',
        description: 'Doente esperou 8 minutos entre tirar a senha e admissão',
        suggestion: 'Melhorar fluxo - aumentar staff de admissão ou automatizar'
      },
      {
        stepId: 5,
        name: 'Espera Consulta (CRÍTICA)',
        description: '27 minutos de espera (MAIOR DESPERDÍCIO - 33% do tempo total)',
        suggestion: 'Otimizar agendamento, aumentar consultórios, ou triagem mais eficiente'
      },
      {
        stepId: 8,
        name: 'Espera Documento',
        description: '12 minutos para obter declaração de presença',
        suggestion: 'Gerar declaração automaticamente ou ter pré-impressas disponíveis'
      }
    ]
  };

  const loadDemoData = () => {
    setProcessSteps(demoData.steps);
    setWastes(demoData.wastes);
    setMode('vsm');
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setError('');

    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.readAsDataURL(file);
      });

      const response = await fetch(n8nURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: base64 })
      });

      if (!response.ok) throw new Error('Erro ao processar');

      const data = await response.json();
      setProcessSteps(data.steps || []);
      setWastes(data.wastes || []);
      setMode('vsm');
    } catch (err) {
      setError('Erro: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  // HOME
  if (mode === 'home') {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <h1>🏥 VSM Clínico</h1>
          <p>Upload áudio → n8n processa → VSM com desperdícios</p>
        </div>

        <div style={styles.card}>
          <h2>⚙️ Opções</h2>

          {/* Demo */}
          <div style={{ marginBottom: '20px' }}>
            <button 
              onClick={loadDemoData}
              style={{...styles.btnPrimary, background: '#27ae60', width: '100%'}}
            >
              ▶️ VER DEMO (Cenário: Urgência)
            </button>
            <p style={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
              Clica aqui para ver como funciona com dados de exemplo
            </p>
          </div>

          <div style={{ borderTop: '1px solid #ddd', paddingTop: '20px' }}>
            <h3 style={{ marginTop: 0 }}>Ou usar Áudio Real</h3>
            <input 
              type="text" 
              value={n8nURL} 
              onChange={(e) => setN8nURL(e.target.value)}
              placeholder="https://n8n.lhpt.dev/webhook-test/vsm-audio-v2"
              style={styles.input}
            />
            <button onClick={() => {
              if (n8nURL.trim()) setMode('record');
              else setError('Preenche a URL');
            }} style={styles.btnPrimary}>
              Continuar →
            </button>
          </div>

          {error && <div style={styles.error}>{error}</div>}
        </div>
      </div>
    );
  }

  // RECORD (Upload)
  if (mode === 'record') {
    return (
      <div style={styles.container}>
        <button onClick={() => setMode('home')} style={styles.btnBack}>← Voltar</button>

        <h2>📁 Upload de Áudio</h2>

        <div style={styles.card}>
          <p style={{ marginTop: 0, color: '#666', fontSize: '13px', marginBottom: '16px' }}>
            Seleciona um ficheiro de áudio para processar
          </p>
          <label style={{ 
            display: 'block',
            padding: '24px',
            border: '2px dashed #0066cc',
            borderRadius: '6px',
            textAlign: 'center',
            cursor: isProcessing ? 'not-allowed' : 'pointer',
            background: isProcessing ? '#f5f5f5' : '#fafafa',
            opacity: isProcessing ? 0.6 : 1
          }}>
            <span style={{ fontSize: '24px', display: 'block', marginBottom: '8px' }}>📁</span>
            <span style={{ fontSize: '13px', fontWeight: '500' }}>
              {isProcessing ? '⏳ Processando...' : 'Clica para selecionar áudio'}
            </span>
            <input 
              type="file" 
              accept="audio/*"
              onChange={handleFileUpload}
              disabled={isProcessing}
              style={{ display: 'none' }}
            />
          </label>
          <p style={{ marginTop: '12px', fontSize: '12px', color: '#999' }}>
            Formatos: MP3, WAV, OGG, WebM, M4A, etc
          </p>
        </div>

        {error && <div style={styles.error}>{error}</div>}
      </div>
    );
  }

  // VSM
  if (mode === 'vsm') {
    const totalTime = processSteps.reduce((sum, s) => sum + (s.duration || 0), 0);
    const valueTime = processSteps.filter(s => s.type === 'value-adding').reduce((sum, s) => sum + (s.duration || 0), 0);
    const efficiency = totalTime > 0 ? ((valueTime / totalTime) * 100).toFixed(1) : 0;

    return (
      <div style={styles.container}>
        <button onClick={() => setMode('home')} style={styles.btnBack}>← Voltar</button>

        <h2>📊 VSM + Desperdícios</h2>

        {/* Métricas */}
        <div style={styles.metricsGrid}>
          <div style={styles.metricCard}>
            <div style={styles.metricLabel}>Total</div>
            <div style={styles.metricValue}>{totalTime}min</div>
          </div>
          <div style={styles.metricCard}>
            <div style={{...styles.metricLabel, color: '#27ae60'}}>Valor</div>
            <div style={{...styles.metricValue, color: '#27ae60'}}>{valueTime}min</div>
          </div>
          <div style={styles.metricCard}>
            <div style={{...styles.metricLabel, color: '#e74c3c'}}>Desperdício</div>
            <div style={{...styles.metricValue, color: '#e74c3c'}}>{totalTime - valueTime}min</div>
          </div>
          <div style={styles.metricCard}>
            <div style={{...styles.metricLabel, color: '#f39c12'}}>Eficiência</div>
            <div style={{...styles.metricValue, color: '#f39c12'}}>{efficiency}%</div>
          </div>
        </div>

        {/* Diagrama VSM */}
        <div style={styles.card}>
          <svg width="100%" height="320" viewBox="0 0 1200 320" style={{ backgroundColor: '#fafafa', borderRadius: '8px' }}>
            {processSteps.map((step, idx) => {
              const x = 60 + (idx / Math.max(processSteps.length - 1, 1)) * 1080;
              const colors = {
                'value-adding': '#27ae60',
                'necessary-non-value': '#f39c12',
                'non-value-adding': '#e74c3c'
              };
              const color = colors[step.type] || '#3498db';
              const isWaste = wastes.some(w => w.stepId === step.id);
              
              return (
                <g key={step.id}>
                  <rect 
                    x={x - 40} 
                    y="50" 
                    width="80" 
                    height="90" 
                    rx="6" 
                    fill={color} 
                    opacity={isWaste ? 0.3 : 0.15} 
                    stroke={isWaste ? '#e74c3c' : color} 
                    strokeWidth={isWaste ? 3 : 2} 
                  />
                  
                  {isWaste && (
                    <text x={x + 30} y="55" style={{ fontSize: '18px', fontWeight: 'bold' }}>⚠️</text>
                  )}
                  
                  <circle cx={x} cy="35" r="13" fill={color} />
                  <text 
                    x={x} 
                    y="41" 
                    textAnchor="middle" 
                    style={{ fontSize: '11px', fontWeight: 'bold', fill: 'white' }}
                  >
                    {idx + 1}
                  </text>
                  
                  <text 
                    x={x} 
                    y="115" 
                    textAnchor="middle" 
                    style={{ fontSize: '10px', fontWeight: '500', maxWidth: '70px' }}
                  >
                    {step.name?.substring(0, 10) || ''}
                  </text>
                  <text 
                    x={x} 
                    y="132" 
                    textAnchor="middle" 
                    style={{ fontSize: '9px', fill: '#666' }}
                  >
                    {step.duration}m
                  </text>
                  
                  {idx < processSteps.length - 1 && (
                    <line 
                      x1={x + 40} 
                      y1="95" 
                      x2={x + 50} 
                      y2="95" 
                      stroke={color} 
                      strokeWidth="2" 
                      opacity="0.4" 
                    />
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Desperdícios */}
        {wastes && wastes.length > 0 && (
          <div style={styles.card}>
            <h3 style={{ marginTop: 0, color: '#e74c3c' }}>⚠️ Desperdícios Identificados</h3>
            {wastes.map((w, i) => (
              <div key={i} style={{
                ...styles.wasteItem,
                borderLeft: '4px solid #e74c3c'
              }}>
                <strong style={{ color: '#e74c3c', fontSize: '14px' }}>
                  Passo {w.stepId}: {w.name}
                </strong>
                <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#555' }}>
                  {w.description}
                </p>
                <p style={{ margin: '6px 0 0', fontSize: '12px', color: '#27ae60', fontWeight: '600' }}>
                  💡 {w.suggestion}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Lista de Passos */}
        {processSteps && processSteps.length > 0 && (
          <div style={styles.card}>
            <h3 style={{ marginTop: 0 }}>Detalhes do Processo</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #ddd', backgroundColor: '#f5f5f5' }}>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Passo</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Atividade</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Executado por</th>
                    <th style={{ padding: '8px', textAlign: 'center' }}>Tempo</th>
                    <th style={{ padding: '8px', textAlign: 'left' }}>Tipo</th>
                  </tr>
                </thead>
                <tbody>
                  {processSteps.map((step, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '8px', fontWeight: 'bold' }}>{i + 1}</td>
                      <td style={{ padding: '8px' }}>{step.name || ''}</td>
                      <td style={{ padding: '8px', color: '#666' }}>{step.actor || ''}</td>
                      <td style={{ padding: '8px', textAlign: 'center', fontWeight: '500' }}>{step.duration}m</td>
                      <td style={{ padding: '8px' }}>
                        <span style={{ 
                          padding: '2px 6px', 
                          borderRadius: '3px', 
                          fontSize: '11px',
                          background: step.type === 'value-adding' ? '#d4edda' : step.type === 'necessary-non-value' ? '#fff3cd' : '#f8d7da',
                          color: step.type === 'value-adding' ? '#27ae60' : step.type === 'necessary-non-value' ? '#f39c12' : '#e74c3c'
                        }}>
                          {step.type === 'value-adding' ? '✓ Valor' : step.type === 'necessary-non-value' ? '○ Necessário' : '✗ Waste'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }
}

const styles = {
  container: { maxWidth: '1000px', margin: '0 auto', padding: '24px', fontFamily: 'system-ui', background: '#f9f9f9', minHeight: '100vh' },
  header: { textAlign: 'center', marginBottom: '40px', paddingBottom: '20px', borderBottom: '2px solid #0066cc', background: 'white', padding: '20px', borderRadius: '8px' },
  card: { backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '24px', marginBottom: '16px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  input: { width: '100%', padding: '10px', border: '1px solid #ddd', borderRadius: '6px', fontSize: '13px', marginBottom: '12px', boxSizing: 'border-box' },
  btnPrimary: { padding: '10px 24px', border: 'none', borderRadius: '6px', background: '#0066cc', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500' },
  btnBack: { padding: '6px 12px', border: '1px solid #ddd', borderRadius: '4px', background: '#f0f0f0', cursor: 'pointer', fontSize: '12px', marginBottom: '16px' },
  error: { backgroundColor: '#fadbd8', border: '1px solid #e74c3c', color: '#c0392b', padding: '12px', borderRadius: '6px', marginTop: '12px', fontSize: '13px' },
  metricsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '20px' },
  metricCard: { backgroundColor: '#f9f9f9', border: '1px solid #e0e0e0', borderRadius: '6px', padding: '16px', textAlign: 'center' },
  metricLabel: { fontSize: '12px', color: '#666', marginBottom: '8px' },
  metricValue: { fontSize: '28px', fontWeight: 'bold', color: '#0066cc' },
  wasteItem: { backgroundColor: '#fff3cd', border: '1px solid #f39c12', borderRadius: '6px', padding: '12px', marginBottom: '12px' }
};

