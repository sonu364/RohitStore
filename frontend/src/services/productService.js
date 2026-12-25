import api from './api';

function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    prodId: raw.prodId ?? raw.prodID ?? raw.id,
    name: raw.name ?? '',
    price: Number(raw.price ?? 0),
  };
}

export const productService = {
  /**
   * GET /products — Fetch all products from Spring Boot backend
   */
  async getAllProducts() {
    const response = await api.get('/products');
    if (!Array.isArray(response.data)) {
      throw new Error('Unexpected response format from GET /products. Expected a JSON array.');
    }
    return response.data.map(normalizeProduct).filter((item) => item && item.prodId != null);
  },

  /**
   * GET /products/{prodID} — Fetch a single product by ID
   */
  async getProductById(prodId) {
    const response = await api.get(`/products/${encodeURIComponent(prodId)}`);
    if (!response.data || (typeof response.data === 'object' && Object.keys(response.data).length === 0)) {
      const notFound = new Error(`Product #${prodId} was not found.`);
      notFound.response = { status: 404, data: { message: `Product #${prodId} was not found.` } };
      throw notFound;
    }
    return normalizeProduct(response.data);
  },

  /**
   * POST /products — Create a new product
   * Body: { prodId, name, price }
   */
  async createProduct(product) {
    const response = await api.post('/products', {
      prodId: product.prodId,
      name: product.name,
      price: product.price,
    });
    return response.data;
  },

  /**
   * PUT /products — Update an existing product
   * Body: { prodId, name, price }
   */
  async updateProduct(product) {
    const response = await api.put('/products', {
      prodId: product.prodId,
      name: product.name,
      price: product.price,
    });
    return response.data;
  },

  /**
   * DELETE /products/{prodId} — Delete a product by ID
   */
  async deleteProduct(prodId) {
    const response = await api.delete(`/products/${encodeURIComponent(prodId)}`);
    return response.data;
  },
};
