export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { home, away, competition, focus } = req.body;

  if (!home || !away) return res.status(400).json({ error: 'Missing teams' });

  const prompt = `You are an expert football analyst. Analyse: ${home} (home) vs ${away} (away) in the ${competition}. Focus: ${focus}.

Reply ONLY with this exact JSON structure, no markdown, no backticks, nothing else:
{"homeScore":2,"awayScore":1,"confidence":74,"verdict":"Home win","keyFactors":"• Factor one\n• Factor two\n• Factor three","tacticalAnalysis":"2-3 sentences about tactics.","fullBreakdown":"4-5 sentences of full analysis.","footyVerdict":"2-3 sentences verdict."}`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 800,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({ error: data.error?.message || 'Anthropic error' });
    }

    const text = data.content.map(i => i.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    return res.status(200).json(result);

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
