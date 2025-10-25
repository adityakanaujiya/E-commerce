const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { buildIndex, recommend } = require('../utils/recommender');

let cache = { products: [], docsVectors: [], builtAt: 0 };

async function ensureIndex(){
  const products = await Product.find();
  const idxData = await buildIndex(products);
  cache.products = products;
  cache.docsVectors = idxData.docsVectors;
  cache.builtAt = Date.now();
}

// Endpoint: GET /api/recommend/:productId
router.get('/:productId', async (req,res)=>{
  if(!cache.products.length || (Date.now() - cache.builtAt) > 1000*60*10){
    await ensureIndex();
  }
  const result = recommend(req.params.productId, cache.products, cache.docsVectors, 6);
  // fetch product docs
  const ids = result.map(r=>r.id);
  const docs = await Product.find({ _id: { $in: ids } });
  // preserve order
  const ordered = ids.map(id => docs.find(d=>d._id.toString()===id.toString()));
  res.json({ recommendations: ordered, scores: result });
});

module.exports = router;
