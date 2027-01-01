  const modeloPrincipal = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const modelosAProbar = [modeloPrincipal];

  for (const modelo of modelosAProbar) {
    for (let intento = 0; intento < 2; intento++) {
      const res = await llamarGemini({ modelo, key, prompt, timeoutMs: 15000 });
      if (res.ok) {
        return {
          statusCode: 200,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: res.text, fallback: false })
        };
      }
      console.error(`Gemini error [${modelo}] intento ${intento + 1}:`, res.status, res.rawText);
      const reintentable = res.status === 503 || res.status === 429 || res.status === 408 || res.status >= 500;
      if (!reintentable) break;
      if (intento === 0) await dormir(900);
    }
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: replicaEmergencia(progreso),
      fallback: true,
      debug: 'Revisa los logs de Netlify para el último Gemini error'
    })
  };
