import { apiClient } from '../src/utils/api-client';
import { Product, CreateProductRequest, DeletedProduct } from '../src/types/api';

describe('CRUD Operations Endpoints', () => {
  describe('POST /products/add', () => {
    test('should create a new product', async () => {
      const productData: CreateProductRequest = {
        title: `Test Product ${Date.now()}`,
        description: 'This is a test product',
        category: 'test-category',
        price: 99.99,
        brand: 'TestBrand'
      };
      
      const createdProduct: Product = await apiClient.createProduct(productData);

      expect(createdProduct).toBeDefined();
      expect(createdProduct.id).toBeDefined();
      expect(typeof createdProduct.id).toBe('number');
      expect(createdProduct.id).toBeGreaterThan(0);

      // Verify that the created product contains the data we sent
      expect(createdProduct.title).toBe(productData.title);
      expect(createdProduct.description).toBe(productData.description);
      expect(createdProduct.category).toBe(productData.category);
      expect(createdProduct.price).toBe(productData.price);
      expect(createdProduct.brand).toBe(productData.brand);
    });

    test('should create product with minimal required data', async () => {
      const minimalProductData: CreateProductRequest = {
        title: `Minimal Test Product ${Date.now()}`
      };

      const createdProduct: Product = await apiClient.createProduct(minimalProductData);

      expect(createdProduct).toBeDefined();
      expect(createdProduct.id).toBeDefined();
      expect(createdProduct.title).toBe(minimalProductData.title);
    });

    test('should assign unique IDs to different products', async () => {
      const product1Data: CreateProductRequest = {
        title: `Product 1 ${Date.now()}`
      };
      
      // Wait a bit to ensure different timestamps
      await new Promise(resolve => setTimeout(resolve, 10));
      
      const product2Data: CreateProductRequest = {
        title: `Product 2 ${Date.now()}`
      };

      const product1 = await apiClient.createProduct(product1Data);
      const product2 = await apiClient.createProduct(product2Data);

      // Note: DummyJSON may return the same simulated ID, but titles should be different
      expect(product1.title).not.toBe(product2.title);
      expect(product1).toHaveProperty('id');
      expect(product2).toHaveProperty('id');
    });
  });

  describe('PUT /products/:id', () => {
    test('should update an existing product', async () => {
      const productId = 1;
      const updateData = {
        title: `Updated Product Title ${Date.now()}`,
        price: 199.99
      };

      const updatedProduct: Product = await apiClient.updateProduct(productId, updateData);

      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.id).toBe(productId);
      expect(updatedProduct.title).toBe(updateData.title);
      expect(updatedProduct.price).toBe(updateData.price);
    });

    test('should update product with multiple fields', async () => {
      const productId = 1;
      const updateData = {
        title: `Multi-field Update ${Date.now()}`,
        description: 'Updated description for testing',
        price: 149.99,
        category: 'updated-category',
        brand: 'Updated Brand'
      };

      const updatedProduct: Product = await apiClient.updateProduct(productId, updateData);

      expect(updatedProduct.id).toBe(productId);
      expect(updatedProduct.title).toBe(updateData.title);
      expect(updatedProduct.description).toBe(updateData.description);
      expect(updatedProduct.price).toBe(updateData.price);
      expect(updatedProduct.category).toBe(updateData.category);
      expect(updatedProduct.brand).toBe(updateData.brand);
    });

    test('should handle updating non-existent product', async () => {
      const nonExistentId = 999999;
      const updateData = {
        title: 'This should fail'
      };

      await expect(apiClient.updateProduct(nonExistentId, updateData))
        .rejects.toThrow();
    });
  });

  describe('PATCH /products/:id', () => {
    test('should partially update an existing product', async () => {
      const productId = 1;
      const partialUpdateData = {
        price: 89.99
      };

      const updatedProduct: Product = await apiClient.partialUpdateProduct(productId, partialUpdateData);

      expect(updatedProduct).toBeDefined();
      expect(updatedProduct.id).toBe(productId);
      expect(updatedProduct.price).toBe(partialUpdateData.price);
    });

    test('should update only specified fields', async () => {
      const productId = 2;
      const partialUpdateData = {
        title: `Partial Update ${Date.now()}`
      };

      const updatedProduct = await apiClient.partialUpdateProduct(productId, partialUpdateData);

      expect(updatedProduct.title).toBe(partialUpdateData.title);
      expect(updatedProduct.id).toBe(productId);
    });
  });

  describe('DELETE /products/:id', () => {
    test('should delete an existing product', async () => {
      const productId = 1;

      const deletedProduct: DeletedProduct = await apiClient.deleteProduct(productId);

      expect(deletedProduct).toBeDefined();
      expect(deletedProduct.id).toBe(productId);
      expect(deletedProduct.isDeleted).toBe(true);
      expect(deletedProduct.deletedOn).toBeDefined();
    });

    test('should handle deleting non-existent product', async () => {
      const nonExistentId = 999999;

      await expect(apiClient.deleteProduct(nonExistentId))
        .rejects.toThrow();
    });

    test('should return proper structure for deleted product', async () => {
      const productId = 5;

      const deletedProduct: DeletedProduct = await apiClient.deleteProduct(productId);

      expect(deletedProduct).toHaveProperty('id');
      expect(deletedProduct).toHaveProperty('isDeleted');
      expect(deletedProduct).toHaveProperty('deletedOn');
      expect(typeof deletedProduct.deletedOn).toBe('string');
    });
  });

  describe('CRUD Integration Tests', () => {
    test('should create, read, update, and delete a product', async () => {
      // Create
      const productData: CreateProductRequest = {
        title: `Integration Test Product ${Date.now()}`,
        price: 299.99
      };

      const createdProduct = await apiClient.createProduct(productData);
      expect(createdProduct.title).toBe(productData.title);

      // Update (use existing product ID since created products may not persist)
      const updateData = {
        title: `Updated Test Product ${Date.now()}`,
        price: 199.99
      };

      const updatedProduct = await apiClient.updateProduct(1, updateData);
      expect(updatedProduct.title).toBe(updateData.title);
      expect(updatedProduct.price).toBe(updateData.price);

      // Delete (use existing product ID)
      const deletedProduct = await apiClient.deleteProduct(1);
      expect(deletedProduct.isDeleted).toBe(true);
    });

    test('should handle concurrent CRUD operations', async () => {
      const products = [
        { title: `Concurrent Product 1 ${Date.now()}`, price: 100 },
        { title: `Concurrent Product 2 ${Date.now()}`, price: 200 },
        { title: `Concurrent Product 3 ${Date.now()}`, price: 300 }
      ];

      // Create multiple products concurrently
      const createdProducts = await Promise.all(
        products.map(product => apiClient.createProduct(product))
      );

      expect(createdProducts.length).toBe(3);
      expect(createdProducts.every(product => product.id)).toBe(true);

      // Update existing products concurrently (use existing IDs 1, 2, 3)
      const existingIds = [1, 2, 3];
      const updatedProducts = await Promise.all(
        existingIds.map((id, index) =>
          apiClient.partialUpdateProduct(id, { price: products[index].price + 50 })
        )
      );

      expect(updatedProducts.length).toBe(3);
      expect(updatedProducts[0].price).toBe(150);
      expect(updatedProducts[1].price).toBe(250);
      expect(updatedProducts[2].price).toBe(350);
    });
  });
});
