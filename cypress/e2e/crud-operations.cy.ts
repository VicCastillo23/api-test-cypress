/// <reference types="cypress" />

import { Product, CreateProductRequest, UpdateProductRequest, DeletedProduct } from '../../src/types/api';

describe('CRUD Operations API - E2E Tests', () => {
  describe('POST /products/add - Create Product', () => {
    it('should create a new product with complete data', () => {
      cy.generateTestProduct().then((productData: CreateProductRequest) => {
        cy.createProduct(productData).then((createdProduct: Product) => {
          expect(createdProduct).to.have.property('id').that.is.a('number');
          expect(createdProduct.id).to.be.greaterThan(0);
          
          // Verify the data was saved correctly
          expect(createdProduct.title).to.eq(productData.title);
          expect(createdProduct.description).to.eq(productData.description);
          expect(createdProduct.category).to.eq(productData.category);
          expect(createdProduct.price).to.eq(productData.price);
          expect(createdProduct.brand).to.eq(productData.brand);
          
          // Validate complete structure
          cy.validateProductStructure(createdProduct);
        });
      });
    });

    it('should create product with minimal required data', () => {
      const minimalProduct: CreateProductRequest = {
        title: `Minimal Cypress Product ${Date.now()}`
      };
      
      cy.createProduct(minimalProduct).then((createdProduct: Product) => {
        expect(createdProduct.id).to.be.a('number').and.be.greaterThan(0);
        expect(createdProduct.title).to.eq(minimalProduct.title);
        cy.validateProductStructure(createdProduct);
      });
    });

    it('should assign unique IDs to different products', () => {
      const products: CreateProductRequest[] = [];
      const createdProducts: Product[] = [];
      
      // Generate test products
      cy.generateTestProduct().then((product1) => {
        products.push(product1);
        cy.generateTestProduct().then((product2) => {
          products.push(product2);
          
          // Create both products
          cy.createProduct(products[0]).then((created1) => {
            createdProducts.push(created1);
            
            cy.createProduct(products[1]).then((created2) => {
              createdProducts.push(created2);
              
              // Verify unique IDs
              expect(created1.id).not.to.eq(created2.id);
              expect(created1.title).not.to.eq(created2.title);
              
              // Both should have valid structures
              cy.validateProductStructure(created1);
              cy.validateProductStructure(created2);
            });
          });
        });
      });
    });

    it('should handle products with special characters', () => {
      const specialProduct: CreateProductRequest = {
        title: 'Test Product with Special Chars: !@#$%^&*()',
        description: 'Description with "quotes" and \'apostrophes\' and <tags>',
        price: 99.99
      };
      
      cy.createProduct(specialProduct).then((createdProduct: Product) => {
        expect(createdProduct.title).to.eq(specialProduct.title);
        expect(createdProduct.description).to.eq(specialProduct.description);
        expect(createdProduct.price).to.eq(specialProduct.price);
      });
    });

    it('should handle empty title gracefully', () => {
      const emptyTitleProduct: CreateProductRequest = {
        title: ''
      };
      
      cy.request({
        method: 'POST',
        url: '/products/add',
        body: emptyTitleProduct,
        failOnStatusCode: false
      }).then((response) => {
        // API might accept empty title or reject it
        expect(response.status).to.be.oneOf([200, 400, 422]);
        
        if (response.status === 200) {
          expect(response.body.title).to.eq('');
        }
      });
    });
  });

  describe('PUT /products/:id - Update Product', () => {
    it('should update an existing product completely', () => {
      const productId = 1;
      const updateData: UpdateProductRequest = {
        title: `Updated Product Title ${Date.now()}`,
        description: 'This product has been updated via Cypress E2E test',
        price: 299.99,
        category: 'updated-category',
        brand: 'UpdatedBrand'
      };
      
      cy.updateProduct(productId, updateData).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        expect(updatedProduct.title).to.eq(updateData.title);
        expect(updatedProduct.description).to.eq(updateData.description);
        expect(updatedProduct.price).to.eq(updateData.price);
        expect(updatedProduct.category).to.eq(updateData.category);
        expect(updatedProduct.brand).to.eq(updateData.brand);
        
        cy.validateProductStructure(updatedProduct);
      });
    });

    it('should update only specified fields', () => {
      const productId = 2;
      let originalProduct: Product;
      
      // Get original product first
      cy.getProductById(productId).then((product) => {
        originalProduct = product;
        
        // Update only title and price
        const partialUpdate: UpdateProductRequest = {
          title: `Cypress Updated Title ${Date.now()}`,
          price: 149.99
        };
        
        cy.updateProduct(productId, partialUpdate).then((updatedProduct: Product) => {
          expect(updatedProduct.title).to.eq(partialUpdate.title);
          expect(updatedProduct.price).to.eq(partialUpdate.price);
          
          // Other fields should remain the same (in DummyJSON simulation)
          expect(updatedProduct.id).to.eq(originalProduct.id);
          // Note: DummyJSON simulates updates, so some fields might not persist exactly
        });
      });
    });

    it('should handle non-existent product ID', () => {
      const nonExistentId = 999999;
      const updateData: UpdateProductRequest = {
        title: 'This should fail'
      };
      
      cy.request({
        method: 'PUT',
        url: `/products/${nonExistentId}`,
        body: updateData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should handle updating with complex data', () => {
      const productId = 1;
      const complexUpdate: UpdateProductRequest = {
        title: `Complex Update ${Date.now()}`,
        description: 'Updated with complex data including arrays and objects',
        price: 199.99,
        tags: ['updated', 'cypress', 'complex'],
        dimensions: {
          width: 25.5,
          height: 20.0,
          depth: 15.5
        },
        minimumOrderQuantity: 5
      };
      
      cy.updateProduct(productId, complexUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.title).to.eq(complexUpdate.title);
        expect(updatedProduct.description).to.eq(complexUpdate.description);
        expect(updatedProduct.price).to.eq(complexUpdate.price);
        
        // Validate dimensions if they were updated
        if (updatedProduct.dimensions) {
          expect(updatedProduct.dimensions.width).to.be.a('number');
          expect(updatedProduct.dimensions.height).to.be.a('number');
          expect(updatedProduct.dimensions.depth).to.be.a('number');
        }
      });
    });
  });

  describe('PATCH /products/:id - Partial Update Product', () => {
    it('should partially update a product with single field', () => {
      const productId = 1;
      const partialUpdate = {
        price: 89.99
      };
      
      cy.partialUpdateProduct(productId, partialUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        expect(updatedProduct.price).to.eq(partialUpdate.price);
        cy.validateProductStructure(updatedProduct);
      });
    });

    it('should partially update with multiple fields', () => {
      const productId = 2;
      const partialUpdate = {
        price: 79.99,
        stock: 25,
        rating: 4.2
      };
      
      cy.partialUpdateProduct(productId, partialUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        expect(updatedProduct.price).to.eq(partialUpdate.price);
        expect(updatedProduct.stock).to.eq(partialUpdate.stock);
        expect(updatedProduct.rating).to.eq(partialUpdate.rating);
      });
    });

    it('should handle partial update with nested objects', () => {
      const productId = 1;
      const partialUpdate = {
        dimensions: {
          width: 30.5,
          height: 25.2,
          depth: 18.1
        }
      };
      
      cy.partialUpdateProduct(productId, partialUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        
        if (updatedProduct.dimensions) {
          expect(updatedProduct.dimensions.width).to.be.a('number');
          expect(updatedProduct.dimensions.height).to.be.a('number');
          expect(updatedProduct.dimensions.depth).to.be.a('number');
        }
      });
    });

    it('should handle empty partial update', () => {
      const productId = 1;
      const emptyUpdate = {};
      
      cy.partialUpdateProduct(productId, emptyUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        cy.validateProductStructure(updatedProduct);
      });
    });

    it('should handle partial update with arrays', () => {
      const productId = 3;
      const partialUpdate = {
        tags: ['cypress', 'updated', 'e2e', 'test'],
        images: [
          'https://via.placeholder.com/400x300',
          'https://via.placeholder.com/400x300/blue',
          'https://via.placeholder.com/400x300/green'
        ]
      };
      
      cy.partialUpdateProduct(productId, partialUpdate).then((updatedProduct: Product) => {
        expect(updatedProduct.id).to.eq(productId);
        
        if (updatedProduct.tags) {
          expect(updatedProduct.tags).to.be.an('array');
          updatedProduct.tags.forEach(tag => {
            expect(tag).to.be.a('string');
          });
        }
        
        if (updatedProduct.images) {
          expect(updatedProduct.images).to.be.an('array');
          updatedProduct.images.forEach(image => {
            expect(image).to.be.a('string');
          });
        }
      });
    });
  });

  describe('DELETE /products/:id - Delete Product', () => {
    it('should delete an existing product', () => {
      const productId = 1;
      
      cy.deleteProduct(productId).then((deletedProduct: DeletedProduct) => {
        expect(deletedProduct.id).to.eq(productId);
        expect(deletedProduct.isDeleted).to.eq(true);
        expect(deletedProduct.deletedOn).to.be.a('string');
        
        // Validate that deletedOn is a valid date
        const deletedDate = new Date(deletedProduct.deletedOn);
        expect(deletedDate.getTime()).not.to.be.NaN;
        
        // Deletion should be recent (within last minute)
        const now = new Date();
        const timeDiff = now.getTime() - deletedDate.getTime();
        expect(timeDiff).to.be.lessThan(60000); // 1 minute
        
        // Original product data should still be present
        cy.validateProductStructure(deletedProduct);
      });
    });

    it('should handle non-existent product deletion', () => {
      const nonExistentId = 999999;
      
      cy.request({
        method: 'DELETE',
        url: `/products/${nonExistentId}`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should delete multiple products successfully', () => {
      const productIds = [1, 2, 3];
      const deletedProducts: DeletedProduct[] = [];
      
      // Delete products sequentially to avoid conflicts
      productIds.forEach(id => {
        cy.deleteProduct(id).then((deletedProduct: DeletedProduct) => {
          deletedProducts.push(deletedProduct);
          expect(deletedProduct.id).to.eq(id);
          expect(deletedProduct.isDeleted).to.eq(true);
          expect(deletedProduct.deletedOn).to.be.a('string');
        });
      });
    });

    it('should preserve product data after deletion', () => {
      const productId = 5;
      let originalProduct: Product;
      
      // Get original product first
      cy.getProductById(productId).then((product) => {
        originalProduct = product;
        
        // Delete the product
        cy.deleteProduct(productId).then((deletedProduct: DeletedProduct) => {
          // All original data should be preserved
          expect(deletedProduct.title).to.eq(originalProduct.title);
          expect(deletedProduct.description).to.eq(originalProduct.description);
          expect(deletedProduct.price).to.eq(originalProduct.price);
          expect(deletedProduct.category).to.eq(originalProduct.category);
          expect(deletedProduct.brand).to.eq(originalProduct.brand);
          
          // But should have deletion metadata
          expect(deletedProduct.isDeleted).to.eq(true);
          expect(deletedProduct.deletedOn).to.be.a('string');
        });
      });
    });
  });

  describe('CRUD Integration Workflows', () => {
    it('should perform complete CRUD lifecycle', () => {
      let createdProductId: number;
      
      // CREATE
      cy.generateTestProduct().then((productData: CreateProductRequest) => {
        cy.createProduct(productData).then((createdProduct: Product) => {
          createdProductId = createdProduct.id;
          expect(createdProduct.title).to.eq(productData.title);
          
          // UPDATE
          const updateData: UpdateProductRequest = {
            title: `Updated ${productData.title}`,
            price: 999.99,
            description: 'Updated description via CRUD lifecycle test'
          };
          
          cy.updateProduct(createdProductId, updateData).then((updatedProduct: Product) => {
            expect(updatedProduct.id).to.eq(createdProductId);
            expect(updatedProduct.title).to.eq(updateData.title);
            expect(updatedProduct.price).to.eq(updateData.price);
            
            // PARTIAL UPDATE
            const partialUpdate = {
              rating: 4.8,
              stock: 150
            };
            
            cy.partialUpdateProduct(createdProductId, partialUpdate).then((partiallyUpdated: Product) => {
              expect(partiallyUpdated.id).to.eq(createdProductId);
              expect(partiallyUpdated.rating).to.eq(partialUpdate.rating);
              expect(partiallyUpdated.stock).to.eq(partialUpdate.stock);
              
              // DELETE
              cy.deleteProduct(createdProductId).then((deletedProduct: DeletedProduct) => {
                expect(deletedProduct.id).to.eq(createdProductId);
                expect(deletedProduct.isDeleted).to.eq(true);
                // Should preserve updated data
                expect(deletedProduct.title).to.eq(updateData.title);
                expect(deletedProduct.rating).to.eq(partialUpdate.rating);
              });
            });
          });
        });
      });
    });

    it('should handle concurrent CRUD operations', () => {
      const productsToCreate = 3;
      const createdProducts: Product[] = [];
      
      // Create multiple products concurrently
      for (let i = 0; i < productsToCreate; i++) {
        cy.generateTestProduct().then((productData: CreateProductRequest) => {
          cy.createProduct(productData).then((createdProduct: Product) => {
            createdProducts.push(createdProduct);
            
            if (createdProducts.length === productsToCreate) {
              // Update all products concurrently
              createdProducts.forEach((product, index) => {
                const updateData = {
                  price: 100 + (index * 50), // Different prices
                  stock: 50 + (index * 25)   // Different stock levels
                };
                
                cy.updateProduct(product.id, updateData).then((updatedProduct: Product) => {
                  expect(updatedProduct.price).to.eq(updateData.price);
                  expect(updatedProduct.stock).to.eq(updateData.stock);
                });
              });
              
              // Delete all products
              createdProducts.forEach(product => {
                cy.deleteProduct(product.id).then((deletedProduct: DeletedProduct) => {
                  expect(deletedProduct.isDeleted).to.eq(true);
                });
              });
            }
          });
        });
      }
    });

    it('should validate data integrity throughout CRUD operations', () => {
      let testProduct: CreateProductRequest;
      let createdId: number;
      
      cy.generateTestProduct().then((productData) => {
        testProduct = productData;
        
        cy.createProduct(testProduct).then((created: Product) => {
          createdId = created.id;
          
          // Verify creation integrity
          expect(created.title).to.eq(testProduct.title);
          expect(created.description).to.eq(testProduct.description);
          expect(created.price).to.eq(testProduct.price);
          
          // Update and verify integrity
          const updates = {
            title: `Integrity Test ${Date.now()}`,
            price: 555.55
          };
          
          cy.updateProduct(createdId, updates).then((updated: Product) => {
            expect(updated.title).to.eq(updates.title);
            expect(updated.price).to.eq(updates.price);
            
            // Partial update and verify
            const partialUpdate = { rating: 3.7 };
            
            cy.partialUpdateProduct(createdId, partialUpdate).then((partialUpdated: Product) => {
              expect(partialUpdated.rating).to.eq(partialUpdate.rating);
              
              // Final deletion with integrity check
              cy.deleteProduct(createdId).then((deleted: DeletedProduct) => {
                expect(deleted.title).to.eq(updates.title); // Should preserve last update
                expect(deleted.price).to.eq(updates.price);
                expect(deleted.rating).to.eq(partialUpdate.rating);
                expect(deleted.isDeleted).to.eq(true);
              });
            });
          });
        });
      });
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle invalid JSON in create request', () => {
      cy.request({
        method: 'POST',
        url: '/products/add',
        body: 'invalid json string',
        failOnStatusCode: false,
        headers: {
          'Content-Type': 'application/json'
        }
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 422]);
      });
    });

    it('should handle extremely large product data', () => {
      const largeProduct: CreateProductRequest = {
        title: 'A'.repeat(1000), // Very long title
        description: 'B'.repeat(5000), // Very long description
        price: 999999.99, // Large price
        tags: Array(100).fill('tag'), // Many tags
        images: Array(50).fill('https://example.com/image.jpg') // Many images
      };
      
      cy.request({
        method: 'POST',
        url: '/products/add',
        body: largeProduct,
        failOnStatusCode: false
      }).then((response) => {
        // API should handle large data or return appropriate error
        expect(response.status).to.be.oneOf([200, 400, 413, 422]);
      });
    });

    it('should handle invalid product IDs in updates', () => {
      const invalidIds = ['abc', '0', '-1', '999999999999999'];
      
      invalidIds.forEach(invalidId => {
        cy.request({
          method: 'PUT',
          url: `/products/${invalidId}`,
          body: { title: 'Test' },
          failOnStatusCode: false
        }).then((response) => {
          expect(response.status).to.be.oneOf([400, 404, 422]);
        });
      });
    });

    it('should handle missing required fields gracefully', () => {
      // Test with null values
      const invalidProduct = {
        title: null,
        price: 'not a number',
        category: undefined
      };
      
      cy.request({
        method: 'POST',
        url: '/products/add',
        body: invalidProduct,
        failOnStatusCode: false
      }).then((response) => {
        // API should validate and reject invalid data
        expect(response.status).to.be.oneOf([200, 400, 422]);
      });
    });
  });

  describe('Performance Tests for CRUD Operations', () => {
    it('should complete CRUD operations within acceptable time limits', () => {
      const startTime = Date.now();
      
      cy.generateTestProduct().then((productData: CreateProductRequest) => {
        cy.createProduct(productData).then((created: Product) => {
          cy.updateProduct(created.id, { title: 'Performance Test Update' }).then((updated: Product) => {
            cy.partialUpdateProduct(created.id, { price: 99.99 }).then((partialUpdated: Product) => {
              cy.deleteProduct(created.id).then(() => {
                const endTime = Date.now();
                const totalTime = endTime - startTime;
                
                // All CRUD operations should complete within 15 seconds
                expect(totalTime).to.be.lessThan(15000);
              });
            });
          });
        });
      });
    });
  });
});
