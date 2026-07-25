export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const GEMINI_API_KEY = process.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;

  if (!GEMINI_API_KEY) {
    return res.status(500).json({ error: 'Gemini API key is not configured' });
  }

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    // TMDb Genre IDs mapping to help Gemini
    const genreMapping = `
      Action (28), Adventure (12), Animation (16), Comedy (35), Crime (80), 
      Documentary (99), Drama (18), Family (10751), Fantasy (14), History (36), 
      Horror (27), Music (10402), Mystery (9648), Romance (10749), Science Fiction (878), 
      TV Movie (10770), Thriller (53), War (10752), Western (37)
    `;

    const systemInstruction = `
      You are a movie recommendation assistant. 
      The user will give you a mood or description of what they want to watch.
      Return ONLY a strict, valid JSON object with no markdown formatting or other text.
      The JSON object must have exactly these fields:
      - "genres": An array of TMDb genre IDs (numbers) that match the mood (max 3). Choose from: ${genreMapping}
      - "keywords": An array of short string keywords (max 3) related to the prompt.
      - "rationale": A short one-line sentence explaining your choice.
    `;

    const requestBody = {
      contents: [
        {
          parts: [{ text: `${systemInstruction}\n\nUser prompt: "${prompt}"` }]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    };

    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Gemini API Error:', errorData);
      return res.status(500).json({ error: 'Failed to fetch from Gemini API' });
    }

    const data = await response.json();
    const generatedText = data.candidates[0].content.parts[0].text;

    // Try to parse the JSON
    // Try to parse the JSON
    let resultJSON;
    try {
      resultJSON = JSON.parse(generatedText);
    } catch (e) {
      // The model sometimes wraps JSON in markdown fences or appends extra
      // text (e.g. reasoning output). Extract just the JSON object itself.
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        console.error('Could not find JSON in Gemini response:', generatedText);
        throw new Error('Gemini did not return valid JSON');
      }
      resultJSON = JSON.parse(jsonMatch[0]);
    }

    return res.status(200).json(resultJSON);

  } catch (error) {
    console.error('Error in mood-search handler:', error);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
}
