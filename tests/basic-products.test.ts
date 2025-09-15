import { apiClient } from '../src/utils/api-client';
import { TestHelpers } from '../src/utils/test-helpers';
import { Product, ProductsResponse } from '../src/types/api';

describe('Basic Products Endpoints', () => {
  describe('GET /products', () => {
    test('should fetch all products with default pagination', async () => {
      const response: ProductsResponse = await apiClient.getAllProducts();

      expect(response).toBeDefined();
      expect(response.products).toBeDefined();
      expect(Array.isArray(response.products)).toBe(true);
      expect(response.products.length).toBeGreaterThan(0);
      expect(response.products.length).toBeLessThanOrEqual(30); // Default limit

      // Validate pagination info
      TestHelpers.validatePaginationResponse(response);
      expect(response.total).toBeGreaterThan(0);
      expect(response.skip).toBe(0);
      expect(response.limit).toBe(30);

      // Validate first product structure
      const firstProduct = response.products[0];
      TestHelpers.validateProductStructure(firstProduct);
      TestHelpers.validateDimensions(firstProduct.dimensions);
      TestHelpers.validateMeta(firstProduct.meta);

      // Validate reviews if they exist
      if (firstProduct.reviews.length > 0) {
        TestHelpers.validateReview(firstProduct.reviews[0]);
      }
    });

    test('should respect custom limit parameter', async () => {
      const customLimit = 10;
      const response: ProductsResponse = await apiClient.getAllProducts({ limit: customLimit });

      expect(response.products.length).toBe(customLimit);
      expect(response.limit).toBe(customLimit);
      expect(response.skip).toBe(0);
    });

    test('should respect skip parameter for pagination', async () => {
      const skipValue = 10;
      const response: ProductsResponse = await apiClient.getAllProducts({ skip: skipValue });

      expect(response.skip).toBe(skipValue);
      expect(response.products.length).toBeGreaterThan(0);
    });

    test('should handle high limit to get many products', async () => {
      const response: ProductsResponse = await apiClient.getAllProducts({ limit: 100 });

      expect(response.limit).toBe(100);
      expect(response.products.length).toBeLessThanOrEqual(response.total);
      expect(response.products.length).toBeGreaterThan(0);
    });

    test('should handle select parameter to get specific fields', async () => {
      const response: ProductsResponse = await apiClient.getAllProducts({ 
        limit: 5, 
        select: 'title,price' 
      });

      expect(response.products.length).toBe(5);
      
      const firstProduct = response.products[0];
      expect(firstProduct).toHaveProperty('id'); // ID is always included
      expect(firstProduct).toHaveProperty('title');
      expect(firstProduct).toHaveProperty('price');
      
      // These fields should not be present when using select
      expect(firstProduct).not.toHaveProperty('description');
      expect(firstProduct).not.toHaveProperty('category');
    });
  });

  describe('GET /products/:id', () => {
    test('should fetch a specific product by ID', async () => {
      const productId = 1;
      const product: Product = await apiClient.getProductById(productId);

      expect(product).toBeDefined();
      expect(product.id).toBe(productId);
      
      // Validate complete product structure
      TestHelpers.validateProductStructure(product);
      TestHelpers.validateDimensions(product.dimensions);
      TestHelpers.validateMeta(product.meta);

      // Validate reviews structure
      if (product.reviews.length > 0) {
        product.reviews.forEach(review => {
          TestHelpers.validateReview(review);
        });
      }

      // Additional specific validations
      expect(product.title).toBe('Essence Mascara Lash Princess');
      expect(product.category).toBe('beauty');
      expect(product.price).toBe(9.99);
    });

    test('should handle invalid product ID gracefully', async () => {
      const invalidId = 99999;
      
      await expect(apiClient.getProductById(invalidId)).rejects.toThrow();
    });

    test('should fetch different products with different IDs', async () => {
      const product1: Product = await apiClient.getProductById(1);
      const product2: Product = await apiClient.getProductById(2);

      expect(product1.id).toBe(1);
      expect(product2.id).toBe(2);
      expect(product1.id).not.toBe(product2.id);
      expect(product1.title).not.toBe(product2.title);
      
      // Both should have valid structures
      TestHelpers.validateProductStructure(product1);
      TestHelpers.validateProductStructure(product2);
    });

    test('should handle product with minimal reviews', async () => {
      const productId = 1;
      const product: Product = await apiClient.getProductById(productId);
      
      expect(Array.isArray(product.reviews)).toBe(true);
      
      // If reviews exist, validate their structure
      product.reviews.forEach(review => {
        TestHelpers.validateReview(review);
        expect(review.rating).toBeGreaterThanOrEqual(1);
        expect(review.rating).toBeLessThanOrEqual(5);
      });
    });
  });

  describe('Response Time Tests', () => {
    test('should respond within acceptable time limits', async () => {
      const startTime = Date.now();
      await apiClient.getAllProducts({ limit: 10 });
      const endTime = Date.now();
      
      const responseTime = endTime - startTime;
      expect(responseTime).toBeLessThan(5000); // 5 seconds max
    });

    test('should handle concurrent requests', async () => {
      const requests = [
        apiClient.getProductById(1),
        apiClient.getProductById(2),
        apiClient.getProductById(3),
        apiClient.getAllProducts({ limit: 5 })
      ];

      const responses = await Promise.all(requests);
      
      expect(responses).toHaveLength(4);
      expect(responses[0]).toHaveProperty('id', 1);
      expect(responses[1]).toHaveProperty('id', 2);
      expect(responses[2]).toHaveProperty('id', 3);
      expect(responses[3]).toHaveProperty('products');
    });
  });
});
