export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { home, away, competition, focus } = req.body;

    const prompt = `You are an expert football analyst. Analyse the upcoming ${competition} match between ${home} (home) and ${away} (away). Focus on: ${focus}.

Respond ONLY with a valid JSON object in this exact format, no markdown, no backticks, no extra text:
{
  "homeScore": <number 0-5>,
  "awayScore": <number 0-5>,
  "confidence": <number 50-92>,
  "verdict": "<HOME WIN or AWAY WIN or DRAW>",
  "keyFactors": "<3 concise bullet points separated by \\n• starting with •>",
  "tacticalAnalysis": "<2-3 sentences on tactical matchup>",
  "fullBreakdown": "<4-5 sentences of detailed match analysis covering form, head to head, strengths and weaknesses>",
  "footyVerdict": "<2-3 sentences of confident pundit-style conclusion and what to watch for>"
}`;

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 1000,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const raw = data.content.map(i => i.text || '').join('');
    const clean = raw.replace(/```json|```/g, '').trim();
    const result = JSON.parse(clean);

    return res.status(200).json(result);

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
