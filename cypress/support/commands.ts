/// <reference types="cypress" />

// Import types from the main project
import { Product, ProductsResponse, Category, CreateProductRequest, UpdateProductRequest, DeletedProduct } from '../../src/types/api';

// Declare custom commands
declare global {
  namespace Cypress {
    interface Chainable {
      // Products
      getAllProducts(params?: any): Chainable<ProductsResponse>;
      getProductById(id: number): Chainable<Product>;
      searchProducts(query: string, params?: any): Chainable<ProductsResponse>;
      
      // Categories
      getAllCategories(): Chainable<Category[]>;
      getCategoryList(): Chainable<string[]>;
      getProductsByCategory(category: string, params?: any): Chainable<ProductsResponse>;
      
      // CRUD Operations
      createProduct(productData: CreateProductRequest): Chainable<Product>;
      updateProduct(id: number, productData: UpdateProductRequest): Chainable<Product>;
      partialUpdateProduct(id: number, productData: Partial<UpdateProductRequest>): Chainable<Product>;
      deleteProduct(id: number): Chainable<DeletedProduct>;
      
      // Validation helpers
      validateProductStructure(product: Product): Chainable<void>;
      validatePaginationResponse(response: ProductsResponse): Chainable<void>;
      validateApiResponse(response: any, expectedStatus?: number): Chainable<void>;
      
      // Utility commands
      generateTestProduct(): Chainable<CreateProductRequest>;
      waitForApiResponse(alias: string): Chainable<any>;
    }
  }
}

// API Base URL
const API_BASE = Cypress.env('apiUrl') || 'https://dummyjson.com';

// Product Commands
Cypress.Commands.add('getAllProducts', (params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/products?${queryString}` : '/products';
  
  return cy.request({
    method: 'GET',
    url: `${API_BASE}${url}`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('getProductById', (id: number) => {
  return cy.request({
    method: 'GET',
    url: `${API_BASE}/products/${id}`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('searchProducts', (query: string, params = {}) => {
  const searchParams = new URLSearchParams({ q: query, ...params }).toString();
  
  return cy.request({
    method: 'GET',
    url: `${API_BASE}/products/search?${searchParams}`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

// Category Commands
Cypress.Commands.add('getAllCategories', () => {
  return cy.request({
    method: 'GET',
    url: `${API_BASE}/products/categories`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('getCategoryList', () => {
  return cy.request({
    method: 'GET',
    url: `${API_BASE}/products/category-list`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('getProductsByCategory', (category: string, params = {}) => {
  const queryString = new URLSearchParams(params).toString();
  const url = queryString ? `/products/category/${category}?${queryString}` : `/products/category/${category}`;
  
  return cy.request({
    method: 'GET',
    url: `${API_BASE}${url}`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

// CRUD Commands
Cypress.Commands.add('createProduct', (productData: CreateProductRequest) => {
  return cy.request({
    method: 'POST',
    url: `${API_BASE}/products/add`,
    body: productData,
  }).then((response) => {
    expect(response.status).to.be.oneOf([200, 201]);
    return response.body;
  });
});

Cypress.Commands.add('updateProduct', (id: number, productData: UpdateProductRequest) => {
  return cy.request({
    method: 'PUT',
    url: `${API_BASE}/products/${id}`,
    body: productData,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('partialUpdateProduct', (id: number, productData: Partial<UpdateProductRequest>) => {
  return cy.request({
    method: 'PATCH',
    url: `${API_BASE}/products/${id}`,
    body: productData,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

Cypress.Commands.add('deleteProduct', (id: number) => {
  return cy.request({
    method: 'DELETE',
    url: `${API_BASE}/products/${id}`,
  }).then((response) => {
    expect(response.status).to.eq(200);
    return response.body;
  });
});

// Validation Commands
Cypress.Commands.add('validateProductStructure', (product: Product) => {
  expect(product).to.have.property('id').that.is.a('number');
  expect(product).to.have.property('title').that.is.a('string');
  expect(product).to.have.property('price').that.is.a('number');
  
  // These fields may not always be present in API responses
  if (product.description !== undefined) {
    expect(product.description).to.be.a('string');
  }
  if (product.category !== undefined) {
    expect(product.category).to.be.a('string');
  }
  if (product.brand !== undefined) {
    expect(product.brand).to.be.a('string');
  }
  if (product.tags !== undefined) {
    expect(product.tags).to.be.an('array');
  }
  if (product.images !== undefined) {
    expect(product.images).to.be.an('array');
  }
  if (product.thumbnail !== undefined) {
    expect(product.thumbnail).to.be.a('string');
  }
  
  // Optional numerical fields
  if (product.discountPercentage !== undefined) {
    expect(product.discountPercentage).to.be.a('number');
  }
  if (product.rating !== undefined) {
    expect(product.rating).to.be.a('number');
  }
  if (product.stock !== undefined) {
    expect(product.stock).to.be.a('number');
  }
});

Cypress.Commands.add('validatePaginationResponse', (response: ProductsResponse) => {
  expect(response).to.have.property('products').that.is.an('array');
  expect(response).to.have.property('total').that.is.a('number');
  expect(response).to.have.property('skip').that.is.a('number');
  expect(response).to.have.property('limit').that.is.a('number');
});

Cypress.Commands.add('validateApiResponse', (response: any, expectedStatus = 200) => {
  expect(response.status).to.eq(expectedStatus);
  expect(response.body).to.exist;
});

// Utility Commands
Cypress.Commands.add('generateTestProduct', () => {
  const timestamp = Date.now();
  return cy.wrap({
    title: `Cypress Test Product ${timestamp}`,
    description: 'This is a test product created by Cypress for testing purposes',
    category: 'cypress-test-category',
    price: Math.round((Math.random() * 1000 + 50) * 100) / 100, // Random price between 50-1050
    discountPercentage: Math.round(Math.random() * 30 * 100) / 100, // Random discount 0-30%
    rating: Math.round((Math.random() * 2 + 3) * 100) / 100, // Rating between 3-5
    stock: Math.floor(Math.random() * 100) + 10, // Stock between 10-110
    tags: ['cypress', 'test', 'automated'],
    brand: 'CypressBrand',
    weight: Math.round(Math.random() * 10 * 100) / 100, // Weight 0-10kg
    dimensions: {
      width: Math.round(Math.random() * 50 * 100) / 100,
      height: Math.round(Math.random() * 50 * 100) / 100,
      depth: Math.round(Math.random() * 50 * 100) / 100,
    },
    warrantyInformation: '1 year cypress warranty',
    shippingInformation: 'Ships via Cypress test',
    availabilityStatus: 'In Stock',
    returnPolicy: '30 days cypress return policy',
    minimumOrderQuantity: 1,
    thumbnail: 'https://via.placeholder.com/150',
    images: [
      'https://via.placeholder.com/300x200',
      'https://via.placeholder.com/300x200',
    ],
  });
});

Cypress.Commands.add('waitForApiResponse', (alias: string) => {
  return cy.wait(alias).then((interception) => {
    expect(interception.response.statusCode).to.be.oneOf([200, 201, 204]);
    return interception.response.body;
  });
});
