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
      let message = `Mood search failed (status ${response.status})`;
      try {
        const errorBody = await response.json();
        if (errorBody?.error) message = errorBody.error;
      } catch {
        // response wasn't JSON, keep the default message
      }
      throw new Error(message);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Mood analysis error:', error);
    throw error;
  }
};
