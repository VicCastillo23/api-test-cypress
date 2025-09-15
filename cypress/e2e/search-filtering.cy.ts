/// <reference types="cypress" />

import { ProductsResponse, Product } from '../../src/types/api';

describe('Search and Filtering API - E2E Tests', () => {
  describe('GET /products/search - Product Search', () => {
    it('should search products by query and return relevant results', () => {
      const searchTerm = 'phone';
      
      cy.searchProducts(searchTerm).then((response: ProductsResponse) => {
        cy.validatePaginationResponse(response);
        expect(response.products.length).to.be.greaterThan(0);
        
        // Validate that results are relevant to search term
        const hasRelevantResults = response.products.some(product => 
          product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.category.toLowerCase().includes(searchTerm.toLowerCase())
        );
        expect(hasRelevantResults).to.be.true;
        
        // Validate product structure
        response.products.forEach(product => {
          cy.validateProductStructure(product);
        });
      });
    });

    it('should handle search with no results', () => {
      const nonExistentTerm = 'xyznonexistentproduct12345';
      
      cy.searchProducts(nonExistentTerm).then((response: ProductsResponse) => {
        expect(response.products).to.be.an('array').and.have.length(0);
        expect(response.total).to.eq(0);
        expect(response.skip).to.be.a('number');
        expect(response.limit).to.be.a('number');
      });
    });

    it('should search with pagination parameters', () => {
      const searchTerm = 'phone';
      const params = { limit: 5, skip: 2 };
      
      cy.searchProducts(searchTerm, params).then((response: ProductsResponse) => {
        expect(response.limit).to.eq(params.limit);
        expect(response.skip).to.eq(params.skip);
        expect(response.products.length).to.be.at.most(params.limit);
      });
    });

    it('should handle case-insensitive search', () => {
      const searchTerms = ['PHONE', 'phone', 'Phone', 'pHoNe'];
      let responses: ProductsResponse[] = [];
      
      // Execute searches sequentially
      cy.wrap(searchTerms).each((term: string) => {
        cy.searchProducts(term, { limit: 5 }).then((response: ProductsResponse) => {
          responses.push(response);
        });
      }).then(() => {
        // All searches should return similar results
        const allHaveResults = responses.every(response => response.products.length > 0);
        expect(allHaveResults).to.be.true;
        
        // Check that totals are similar (allow small variance)
        const totals = responses.map(r => r.total);
        const minTotal = Math.min(...totals);
        const maxTotal = Math.max(...totals);
        expect(maxTotal - minTotal).to.be.at.most(2);
      });
    });

    it('should search with select parameter', () => {
      cy.searchProducts('phone', { limit: 3, select: 'title,price,category' }).then((response: ProductsResponse) => {
        expect(response.products.length).to.be.at.most(3);
        
        if (response.products.length > 0) {
          const product = response.products[0];
          expect(product).to.have.property('id'); // Always included
          expect(product).to.have.property('title');
          expect(product).to.have.property('price');
          expect(product).to.have.property('category');
          
          // These should not be present
          expect(product).to.not.have.property('description');
          expect(product).to.not.have.property('stock');
        }
      });
    });
  });

  describe('GET /products with Sorting', () => {
    it('should sort products by title in ascending order', () => {
      cy.getAllProducts({ sortBy: 'title', order: 'asc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify ascending order
        for (let i = 1; i < response.products.length; i++) {
          const current = response.products[i].title.toLowerCase();
          const previous = response.products[i - 1].title.toLowerCase();
          expect(current >= previous).to.be.true;
        }
      });
    });

    it('should sort products by title in descending order', () => {
      cy.getAllProducts({ sortBy: 'title', order: 'desc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify descending order
        for (let i = 1; i < response.products.length; i++) {
          const current = response.products[i].title.toLowerCase();
          const previous = response.products[i - 1].title.toLowerCase();
          expect(current <= previous).to.be.true;
        }
      });
    });

    it('should sort products by price in ascending order', () => {
      cy.getAllProducts({ sortBy: 'price', order: 'asc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify ascending price order
        for (let i = 1; i < response.products.length; i++) {
          expect(response.products[i].price).to.be.at.least(response.products[i - 1].price);
        }
      });
    });

    it('should sort products by price in descending order', () => {
      cy.getAllProducts({ sortBy: 'price', order: 'desc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify descending price order
        for (let i = 1; i < response.products.length; i++) {
          expect(response.products[i].price).to.be.at.most(response.products[i - 1].price);
        }
      });
    });

    it('should sort products by rating in descending order', () => {
      cy.getAllProducts({ sortBy: 'rating', order: 'desc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify descending rating order
        for (let i = 1; i < response.products.length; i++) {
          expect(response.products[i].rating).to.be.at.most(response.products[i - 1].rating);
        }
      });
    });

    it('should sort products by stock levels', () => {
      cy.getAllProducts({ sortBy: 'stock', order: 'asc', limit: 10 }).then((response: ProductsResponse) => {
        expect(response.products).to.have.length(10);
        
        // Verify ascending stock order
        for (let i = 1; i < response.products.length; i++) {
          expect(response.products[i].stock).to.be.at.least(response.products[i - 1].stock);
        }
      });
    });
  });

  describe('Advanced Pagination Scenarios', () => {
    it('should handle pagination with large skip values', () => {
      cy.getAllProducts({ skip: 100, limit: 10 }).then((response: ProductsResponse) => {
        expect(response.skip).to.eq(100);
        expect(response.limit).to.eq(10);
        expect(response.products.length).to.be.at.most(10);
      });
    });

    it('should handle skip beyond total items', () => {
      // First get total count
      cy.getAllProducts({ limit: 1 }).then((totalResponse: ProductsResponse) => {
        const totalCount = totalResponse.total;
        
        // Try to skip beyond total
        cy.getAllProducts({ skip: totalCount + 50, limit: 10 }).then((response: ProductsResponse) => {
          expect(response.products).to.be.an('array').and.have.length(0);
          expect(response.skip).to.eq(totalCount + 50);
        });
      });
    });

    it('should handle very large limit values', () => {
      cy.getAllProducts({ limit: 1000 }).then((response: ProductsResponse) => {
        // Should return all available products
        expect(response.products.length).to.eq(response.total);
        expect(response.limit).to.eq(1000);
      });
    });

    it('should maintain consistency across paginated requests', () => {
      const pageSize = 10;
      let page1: ProductsResponse;
      let page2: ProductsResponse;
      
      cy.getAllProducts({ limit: pageSize, skip: 0 }).then((response) => {
        page1 = response;
        expect(response.products).to.have.length(pageSize);
      });
      
      cy.getAllProducts({ limit: pageSize, skip: pageSize }).then((response) => {
        page2 = response;
        expect(response.products).to.have.length(pageSize);
        
        // Ensure no overlap between pages
        const page1Ids = page1.products.map(p => p.id);
        const page2Ids = page2.products.map(p => p.id);
        const overlap = page1Ids.filter(id => page2Ids.includes(id));
        expect(overlap).to.have.length(0);
      });
    });
  });

  describe('Combined Search and Filtering', () => {
    it('should combine search with sorting', () => {
      cy.searchProducts('phone', { sortBy: 'price', order: 'asc', limit: 10 }).then((response: ProductsResponse) => {
        if (response.products.length > 1) {
          // Verify price sorting
          for (let i = 1; i < response.products.length; i++) {
            expect(response.products[i].price).to.be.at.least(response.products[i - 1].price);
          }
        }
        
        // Verify all products match search criteria
        response.products.forEach(product => {
          const matchesSearch = 
            product.title.toLowerCase().includes('phone') ||
            product.description.toLowerCase().includes('phone') ||
            product.category.toLowerCase().includes('phone');
          expect(matchesSearch).to.be.true;
        });
      });
    });

    it('should combine search with pagination and select', () => {
      cy.searchProducts('phone', {
        limit: 5,
        skip: 2,
        select: 'title,price',
        sortBy: 'title',
        order: 'asc'
      }).then((response: ProductsResponse) => {
        expect(response.limit).to.eq(5);
        expect(response.skip).to.eq(2);
        expect(response.products.length).to.be.at.most(5);
        
        if (response.products.length > 0) {
          const product = response.products[0];
          expect(product).to.have.property('id');
          expect(product).to.have.property('title');
          expect(product).to.have.property('price');
          expect(product).to.not.have.property('description');
        }
      });
    });

    it('should handle complex filtering scenarios', () => {
      // Test multiple combinations
      const testCases = [
        { sortBy: 'price', order: 'asc', limit: 5 },
        { sortBy: 'rating', order: 'desc', limit: 8 },
        { sortBy: 'title', order: 'asc', limit: 3, skip: 5 }
      ];
      
      testCases.forEach((params, index) => {
        cy.getAllProducts(params).then((response: ProductsResponse) => {
          expect(response.products.length).to.be.at.most(params.limit);
          expect(response.limit).to.eq(params.limit);
          expect(response.skip).to.eq(params.skip || 0);
          
          // Validate sorting
          if (response.products.length > 1 && params.sortBy === 'price') {
            for (let i = 1; i < response.products.length; i++) {
              if (params.order === 'asc') {
                expect(response.products[i].price).to.be.at.least(response.products[i - 1].price);
              } else {
                expect(response.products[i].price).to.be.at.most(response.products[i - 1].price);
              }
            }
          }
        });
      });
    });
  });

  describe('Search Performance Tests', () => {
    it('should perform search operations within acceptable time', () => {
      const startTime = Date.now();
      
      cy.searchProducts('laptop', { limit: 20 }).then(() => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        expect(duration).to.be.lessThan(5000); // 5 seconds
      });
    });

    it('should handle concurrent search requests', () => {
      const searchTerms = ['phone', 'laptop', 'shirt', 'watch'];
      const startTime = Date.now();
      
      const searchPromises = searchTerms.map(term => 
        cy.searchProducts(term, { limit: 5 }).then(response => {
          expect(response).to.have.property('products');
          return response;
        })
      );
      
      cy.wrap(Promise.all(searchPromises)).then((responses: ProductsResponse[]) => {
        const endTime = Date.now();
        const duration = endTime - startTime;
        
        expect(responses).to.have.length(searchTerms.length);
        expect(duration).to.be.lessThan(10000); // 10 seconds for all
        
        // Each response should be valid
        responses.forEach(response => {
          cy.validatePaginationResponse(response);
        });
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty search queries', () => {
      cy.request({
        method: 'GET',
        url: '/products/search?q=',
        failOnStatusCode: false
      }).then((response) => {
        // API should handle empty search gracefully
        expect(response.status).to.be.oneOf([200, 400]);
      });
    });

    it('should handle special characters in search', () => {
      const specialSearchTerms = ['!@#$%', '100%', 'C++', 'item&more'];
      
      specialSearchTerms.forEach(term => {
        cy.searchProducts(term).then((response: ProductsResponse) => {
          expect(response).to.have.property('products').that.is.an('array');
          expect(response).to.have.property('total').that.is.a('number');
        });
      });
    });

    it('should handle invalid sorting parameters', () => {
      cy.request({
        method: 'GET',
        url: '/products?sortBy=invalidField&order=invalid',
        failOnStatusCode: false
      }).then((response) => {
        // API should either handle gracefully or return error
        expect(response.status).to.be.oneOf([200, 400, 422]);
      });
    });

    it('should handle very long search queries', () => {
      const longSearchTerm = 'a'.repeat(1000);
      
      cy.searchProducts(longSearchTerm).then((response: ProductsResponse) => {
        expect(response).to.have.property('products').that.is.an('array');
        // Long search likely returns no results, but shouldn't crash
        expect(response.total).to.be.a('number');
      });
    });

    it('should validate response consistency with different parameters', () => {
      let baseResponse: ProductsResponse;
      let filteredResponse: ProductsResponse;
      
      // Get base set
      cy.getAllProducts({ limit: 50 }).then((response) => {
        baseResponse = response;
      });
      
      // Get filtered subset  
      cy.getAllProducts({ limit: 10, skip: 10 }).then((response) => {
        filteredResponse = response;
        
        // Skip + limit should give us a subset of the total
        expect(filteredResponse.total).to.eq(baseResponse.total);
        expect(filteredResponse.products.length).to.be.at.most(10);
      });
    });
  });

  describe('Search Result Quality Tests', () => {
    it('should prioritize exact matches in search results', () => {
      cy.searchProducts('iPhone').then((response: ProductsResponse) => {
        if (response.products.length > 0) {
          // First few results should ideally contain the exact term
          const firstResults = response.products.slice(0, 3);
          const hasExactMatch = firstResults.some(product => 
            product.title.toLowerCase().includes('iphone')
          );
          expect(hasExactMatch).to.be.true;
        }
      });
    });

    it('should return reasonable number of results for common terms', () => {
      const commonTerms = ['phone', 'laptop', 'watch', 'bag'];
      
      commonTerms.forEach(term => {
        cy.searchProducts(term).then((response: ProductsResponse) => {
          expect(response.total).to.be.greaterThan(0);
          expect(response.products.length).to.be.greaterThan(0);
        });
      });
    });
  });
});
