/**
 * Lightweight TF-IDF and Cosine Similarity implementation in pure JS.
 * Used for offline content-based recommendations.
 */

// Basic stop words to filter out common English words
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'but', 'by', 'for', 'if', 'in', 
  'into', 'is', 'it', 'no', 'not', 'of', 'on', 'or', 'such', 'that', 'the', 
  'their', 'then', 'there', 'these', 'they', 'this', 'to', 'was', 'will', 'with'
]);

function tokenize(text) {
  if (!text) return [];
  // Lowercase, remove punctuation, split by whitespace
  const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
  return words.filter(w => w.length > 2 && !STOP_WORDS.has(w));
}

export class TFIDFRecommender {
  constructor(documents) {
    this.documents = documents; // Array of movie objects containing combined_text
    this.tf = [];
    this.idf = {};
    this.numDocs = documents.length;
    this.vocabulary = new Set();
    
    this._buildModel();
  }

  _buildModel() {
    // 1. Calculate Term Frequency (TF) for each document
    const docTermCounts = [];
    
    this.documents.forEach((doc, idx) => {
      const tokens = tokenize(doc.combined_text);
      const termCount = {};
      let totalTerms = 0;
      
      tokens.forEach(token => {
        termCount[token] = (termCount[token] || 0) + 1;
        this.vocabulary.add(token);
        totalTerms++;
      });
      
      docTermCounts.push({ termCount, totalTerms });
    });

    // 2. Calculate Document Frequency (DF) for each term
    const docFrequency = {};
    this.vocabulary.forEach(term => {
      docFrequency[term] = 0;
      docTermCounts.forEach(doc => {
        if (doc.termCount[term]) {
          docFrequency[term]++;
        }
      });
    });

    // 3. Calculate Inverse Document Frequency (IDF)
    this.vocabulary.forEach(term => {
      // idf(t) = log(N / (df(t) + 1))
      this.idf[term] = Math.log(this.numDocs / (1 + docFrequency[term]));
    });

    // 4. Calculate TF-IDF vectors for each document
    docTermCounts.forEach((doc, idx) => {
      const vector = {};
      let magnitudeSq = 0;
      
      for (const term in doc.termCount) {
        // TF: term count / total terms
        const tf = doc.termCount[term] / doc.totalTerms;
        const tfidf = tf * this.idf[term];
        vector[term] = tfidf;
        magnitudeSq += tfidf * tfidf;
      }
      
      this.tf.push({ 
        vector, 
        magnitude: Math.sqrt(magnitudeSq),
        movieId: this.documents[idx].id 
      });
    });
  }

  // Calculate cosine similarity between two TF-IDF vectors
  _cosineSimilarity(vecA, magA, vecB, magB) {
    if (magA === 0 || magB === 0) return 0;
    
    let dotProduct = 0;
    for (const term in vecA) {
      if (vecB[term]) {
        dotProduct += vecA[term] * vecB[term];
      }
    }
    
    return dotProduct / (magA * magB);
  }

  getRecommendations(movieId, limit = 5) {
    const targetIdx = this.documents.findIndex(d => d.id === movieId);
    if (targetIdx === -1) return [];

    const targetDoc = this.tf[targetIdx];
    const similarities = [];

    this.tf.forEach((doc, idx) => {
      if (idx !== targetIdx) {
        const score = this._cosineSimilarity(
          targetDoc.vector, targetDoc.magnitude,
          doc.vector, doc.magnitude
        );
        similarities.push({
          score,
          movie: this.documents[idx]
        });
      }
    });

    // Sort by descending score and take top 'limit'
    similarities.sort((a, b) => b.score - a.score);
    return similarities.slice(0, limit).map(item => item.movie);
  }
}
