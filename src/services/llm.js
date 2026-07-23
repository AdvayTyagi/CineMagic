export const analyzeMood = async (prompt) => {
  try {
    // Determine the base URL depending on whether we are in dev or prod.
    // When using Vercel, relative paths work.
    // If running Vite locally without Vercel CLI, we might need a fallback or proxy.
    // For simplicity, we assume we are using Vercel or a proxy.
    const response = await fetch('/api/mood-search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      throw new Error('Failed to analyze mood');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Mood analysis error:', error);
    throw error;
  }
};
