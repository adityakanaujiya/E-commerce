// simple recommender: uses natural (npm install natural) for TF-IDF
const natural = require('natural');

// Build TF-IDF index for all products (call at startup or after seed/update)
async function buildIndex(products){
  const TfIdf = natural.TfIdf;
  const tfidf = new TfIdf();
  products.forEach(p => {
    const text = [p.name, p.description, p.category].join(' ');
    tfidf.addDocument(text);
  });
  // Convert each doc to vector (term->weight)
  const docsVectors = [];
  for(let i=0;i<products.length;i++){
    const terms = {};
    tfidf.listTerms(i).forEach(t => { terms[t.term] = t.tfidf; });
    docsVectors.push(terms);
  }
  return { tfidf, docsVectors };
}

// Cosine similarity between two sparse vectors represented as term->weight objects
function cosineSim(a, b){
  let dot = 0, na = 0, nb = 0;
  for(const t in a){ na += a[t]*a[t]; if(b[t]) dot += a[t]*b[t]; }
  for(const t in b){ nb += b[t]*b[t]; }
  if(na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na)*Math.sqrt(nb));
}

// recommend: given productId, products array, docsVectors aligned with products
function recommend(productId, products, docsVectors, topK=6){
  const idx = products.findIndex(p=>p._id.toString()===productId.toString());
  if(idx === -1) return [];
  const target = docsVectors[idx];
  const scores = [];
  for(let i=0;i<products.length;i++){
    if(i===idx) continue;
    scores.push({ id: products[i]._id, score: cosineSim(target, docsVectors[i]) });
  }
  scores.sort((a,b)=>b.score-a.score);
  return scores.slice(0,topK);
}

module.exports = { buildIndex, recommend };
