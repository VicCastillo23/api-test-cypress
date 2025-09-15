/// <reference types="cypress" />

import { Product, ProductsResponse } from '../../src/types/api';

describe('Basic Products API - E2E Tests', () => {
  describe('GET /products - All Products', () => {
    it('should fetch all products with default pagination', () => {
      cy.getAllProducts().then((response: ProductsResponse) => {
        // Validate response structure
        cy.validatePaginationResponse(response);
        
        // Check default pagination
        expect(response.limit).to.eq(30);
        expect(response.skip).to.eq(0);
        expect(response.products).to.have.length.of.at.most(30);
        expect(response.total).to.be.greaterThan(0);
        
        // Validate first product structure
        if (response.products.length > 0) {
          const firstProduct = response.products[0];
          cy.validateProductStructure(firstProduct);
        }
      });
    });

    it('should respect custom pagination parameters', () => {
      const testParams = { limit: 10, skip: 5 };
      
      cy.getAllProducts(testParams).then((response: ProductsResponse) => {
        expect(response.limit).to.eq(testParams.limit);
        expect(response.skip).to.eq(testParams.skip);
        expect(response.products).to.have.length.of.at.most(testParams.limit);
      });
    });

    it('should handle high limit to get many products', () => {
      cy.getAllProducts({ limit: 100 }).then((response: ProductsResponse) => {
        expect(response.limit).to.eq(100);
        expect(response.products.length).to.be.at.most(response.total);
        expect(response.products).to.have.length.greaterThan(0);
      });
    });

    it('should handle select parameter to filter fields', () => {
      cy.getAllProducts({ limit: 5, select: 'title,price' }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length.of.at.most(5);
        
        if (response.products.length > 0) {
          const product = response.products[0];
          expect(product).to.have.property('id'); // Always included
          expect(product).to.have.property('title');
          expect(product).to.have.property('price');
          
          // These should not be present when using select
          expect(product).to.not.have.property('description');
          expect(product).to.not.have.property('category');
        }
      });
    });

    it('should handle large skip values gracefully', () => {
      cy.getAllProducts({ skip: 1000, limit: 10 }).then((response: ProductsResponse) => {
        expect(response.skip).to.eq(1000);
        expect(response.limit).to.eq(10);
        // Products array might be empty if skip is beyond total
        expect(response.products).to.be.an('array');
      });
    });
  });

  describe('GET /products/:id - Single Product', () => {
    it('should fetch a specific product by ID', () => {
      const productId = 1;
      
      cy.getProductById(productId).then((product: Product) => {
        expect(product.id).to.eq(productId);
        cy.validateProductStructure(product);
        
        // Validate specific product details (known from API documentation)
        expect(product.title).to.eq('Essence Mascara Lash Princess');
        expect(product.category).to.eq('beauty');
        expect(product.price).to.eq(9.99);
      });
    });

    it('should fetch different products with different IDs', () => {
      const productIds = [1, 2, 3];
      
      productIds.forEach(id => {
        cy.getProductById(id).then((product: Product) => {
          expect(product.id).to.eq(id);
          cy.validateProductStructure(product);
        });
      });
    });

    it('should handle non-existent product ID', () => {
      cy.request({
        method: 'GET',
        url: '/products/99999',
        failOnStatusCode: false,
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should validate product dimensions structure', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.dimensions).to.be.an('object');
        expect(product.dimensions).to.have.property('width').that.is.a('number');
        expect(product.dimensions).to.have.property('height').that.is.a('number');
        expect(product.dimensions).to.have.property('depth').that.is.a('number');
      });
    });

    it('should validate product reviews structure', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.reviews).to.be.an('array');
        
        if (product.reviews.length > 0) {
          const review = product.reviews[0];
          expect(review).to.have.property('rating').that.is.a('number');
          expect(review).to.have.property('comment').that.is.a('string');
          expect(review).to.have.property('date').that.is.a('string');
          expect(review).to.have.property('reviewerName').that.is.a('string');
          expect(review).to.have.property('reviewerEmail').that.is.a('string');
          
          // Rating should be between 1-5
          expect(review.rating).to.be.at.least(1).and.at.most(5);
        }
      });
    });

    it('should validate product meta information', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.meta).to.be.an('object');
        expect(product.meta).to.have.property('createdAt').that.is.a('string');
        expect(product.meta).to.have.property('updatedAt').that.is.a('string');
        expect(product.meta).to.have.property('barcode').that.is.a('string');
        expect(product.meta).to.have.property('qrCode').that.is.a('string');
        
        // Validate date format
        const createdAt = new Date(product.meta.createdAt);
        expect(createdAt.getTime()).to.not.be.NaN;
      });
    });
  });

  describe('Performance and Concurrency Tests', () => {
    it('should handle concurrent API requests efficiently', () => {
      const startTime = Date.now();
      
      // Make multiple concurrent requests
      const requests = [
        cy.getProductById(1),
        cy.getProductById(2),
        cy.getProductById(3),
        cy.getAllProducts({ limit: 5 }),
        cy.getAllProducts({ limit: 5, skip: 5 })
      ];
      
      cy.wrap(Promise.all(requests)).then(() => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        // All requests should complete within reasonable time
        expect(duration).to.be.lessThan(10000); // 10 seconds
      });
    });

    it('should respond within acceptable time limits', () => {
      const startTime = Date.now();
      
      cy.getAllProducts({ limit: 10 }).then(() => {
        const endTime = Date.now();
        const responseTime = endTime - startTime;
        
        expect(responseTime).to.be.lessThan(5000); // 5 seconds
      });
    });
  });

  describe('Data Consistency Tests', () => {
    it('should maintain data consistency across multiple requests', () => {
      let firstResponse: Product;
      
      // First request
      cy.getProductById(1).then((product: Product) => {
        firstResponse = product;
      });
      
      // Second request after a brief delay
      cy.wait(1000);
      cy.getProductById(1).then((product: Product) => {
        // Data should be consistent (API returns same data)
        expect(product.title).to.eq(firstResponse.title);
        expect(product.price).to.eq(firstResponse.price);
        expect(product.category).to.eq(firstResponse.category);
      });
    });

    it('should validate pagination consistency', () => {
      let firstPage: ProductsResponse;
      let secondPage: ProductsResponse;
      
      // Get first page
      cy.getAllProducts({ limit: 10, skip: 0 }).then((response) => {
        firstPage = response;
      });
      
      // Get second page
      cy.getAllProducts({ limit: 10, skip: 10 }).then((response) => {
        secondPage = response;
        
        // Should have different products (no overlap)
        const firstPageIds = firstPage.products.map(p => p.id);
        const secondPageIds = secondPage.products.map(p => p.id);
        const overlap = firstPageIds.filter(id => secondPageIds.includes(id));
        
        expect(overlap).to.have.length(0);
      });
    });
  });

  describe('Error Handling Tests', () => {
    it('should handle invalid product ID formats gracefully', () => {
      const invalidIds = ['abc', '0', '-1', '1.5'];
      
      invalidIds.forEach(invalidId => {
        cy.request({
          method: 'GET',
          url: `/products/${invalidId}`,
          failOnStatusCode: false,
        }).then((response) => {
          expect(response.status).to.be.oneOf([400, 404, 422]);
        });
      });
    });

    it('should handle invalid pagination parameters', () => {
      cy.request({
        method: 'GET',
        url: '/products?limit=-1&skip=-5',
        failOnStatusCode: false,
      }).then((response) => {
        // API should either fix the params or return an error
        expect(response.status).to.be.oneOf([200, 400]);
        
        if (response.status === 200) {
          // If successful, check that invalid params were corrected
          expect(response.body.limit).to.be.at.least(0);
          expect(response.body.skip).to.be.at.least(0);
        }
      });
    });
  });

  describe('Field Validation Tests', () => {
    it('should validate required numeric fields are numbers', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.id).to.be.a('number').and.be.greaterThan(0);
        expect(product.price).to.be.a('number').and.be.greaterThan(0);
        expect(product.discountPercentage).to.be.a('number').and.be.at.least(0);
        expect(product.rating).to.be.a('number').and.be.at.least(0).and.at.most(5);
        expect(product.stock).to.be.a('number').and.be.at.least(0);
        expect(product.weight).to.be.a('number').and.be.greaterThan(0);
        expect(product.minimumOrderQuantity).to.be.a('number').and.be.greaterThan(0);
      });
    });

    it('should validate string fields are not empty', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.title).to.be.a('string').and.have.length.greaterThan(0);
        expect(product.description).to.be.a('string').and.have.length.greaterThan(0);
        expect(product.category).to.be.a('string').and.have.length.greaterThan(0);
        expect(product.brand).to.be.a('string').and.have.length.greaterThan(0);
        expect(product.sku).to.be.a('string').and.have.length.greaterThan(0);
      });
    });

    it('should validate array fields contain expected data types', () => {
      cy.getProductById(1).then((product: Product) => {
        expect(product.tags).to.be.an('array');
        product.tags.forEach(tag => {
          expect(tag).to.be.a('string');
        });

        expect(product.images).to.be.an('array');
        product.images.forEach(image => {
          expect(image).to.be.a('string');
          // Could validate URL format if needed
        });
      });
    });
  });
});
