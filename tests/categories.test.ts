import { apiClient } from '../src/utils/api-client';
import { TestHelpers } from '../src/utils/test-helpers';
import { Category, ProductsResponse } from '../src/types/api';

describe('Categories Endpoints', () => {
  describe('GET /products/categories', () => {
    test('should fetch all product categories', async () => {
      const categories: Category[] = await apiClient.getAllCategories();

      expect(categories).toBeDefined();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);

      // Validate category structure
      const firstCategory = categories[0];
      expect(firstCategory).toHaveProperty('slug');
      expect(firstCategory).toHaveProperty('name');
      expect(firstCategory).toHaveProperty('url');
      
      expect(typeof firstCategory.slug).toBe('string');
      expect(typeof firstCategory.name).toBe('string');
      expect(typeof firstCategory.url).toBe('string');
      
      // URL should be a valid DummyJSON category URL
      expect(firstCategory.url).toMatch(/^https:\/\/dummyjson\.com\/products\/category\/.+$/);
      expect(firstCategory.url).toContain(firstCategory.slug);
    });

    test('should have consistent category structure across all items', async () => {
      const categories: Category[] = await apiClient.getAllCategories();

      categories.forEach(category => {
        expect(category).toHaveProperty('slug');
        expect(category).toHaveProperty('name');
        expect(category).toHaveProperty('url');
        
        expect(typeof category.slug).toBe('string');
        expect(typeof category.name).toBe('string');
        expect(typeof category.url).toBe('string');
        
        expect(category.slug.length).toBeGreaterThan(0);
        expect(category.name.length).toBeGreaterThan(0);
        expect(category.url.length).toBeGreaterThan(0);
      });
    });

    test('should have unique category slugs', async () => {
      const categories: Category[] = await apiClient.getAllCategories();
      const slugs = categories.map(cat => cat.slug);
      const uniqueSlugs = [...new Set(slugs)];
      
      expect(uniqueSlugs.length).toBe(slugs.length);
    });

    test('should include expected categories', async () => {
      const categories: Category[] = await apiClient.getAllCategories();
      const slugs = categories.map(cat => cat.slug);

      // Test for some expected categories based on API documentation
      const expectedCategories = ['beauty', 'smartphones', 'laptops', 'furniture'];
      
      expectedCategories.forEach(expectedSlug => {
        expect(slugs).toContain(expectedSlug);
      });
    });
  });

  describe('GET /products/category-list', () => {
    test('should fetch category list as string array', async () => {
      const categoryList: string[] = await apiClient.getCategoryList();

      expect(categoryList).toBeDefined();
      expect(Array.isArray(categoryList)).toBe(true);
      expect(categoryList.length).toBeGreaterThan(0);

      // All items should be strings
      categoryList.forEach(category => {
        expect(typeof category).toBe('string');
        expect(category.length).toBeGreaterThan(0);
      });
    });

    test('should have unique categories in the list', async () => {
      const categoryList: string[] = await apiClient.getCategoryList();
      const uniqueCategories = [...new Set(categoryList)];
      
      expect(uniqueCategories.length).toBe(categoryList.length);
    });

    test('should match categories from full category endpoint', async () => {
      const [categories, categoryList] = await Promise.all([
        apiClient.getAllCategories(),
        apiClient.getCategoryList()
      ]);

      const categorySlugs = categories.map(cat => cat.slug).sort();
      const sortedCategoryList = [...categoryList].sort();

      expect(categorySlugs).toEqual(sortedCategoryList);
    });

    test('should include expected category names', async () => {
      const categoryList: string[] = await apiClient.getCategoryList();
      
      const expectedCategories = [
        'beauty', 'fragrances', 'furniture', 'groceries',
        'smartphones', 'laptops', 'mens-shirts', 'womens-dresses'
      ];
      
      expectedCategories.forEach(expectedCategory => {
        expect(categoryList).toContain(expectedCategory);
      });
    });
  });

  describe('GET /products/category/:categoryName', () => {
    test('should fetch products by category', async () => {
      const category = 'smartphones';
      const response: ProductsResponse = await apiClient.getProductsByCategory(category);

      expect(response).toBeDefined();
      expect(response.products).toBeDefined();
      expect(Array.isArray(response.products)).toBe(true);
      expect(response.products.length).toBeGreaterThan(0);

      // Validate pagination info
      TestHelpers.validatePaginationResponse(response);

      // All products should belong to the specified category
      response.products.forEach(product => {
        expect(product.category).toBe(category);
        TestHelpers.validateProductStructure(product);
      });
    });

    test('should handle multiple different categories', async () => {
      const categories = ['beauty', 'smartphones', 'laptops'];
      
      const responses = await Promise.all(
        categories.map(cat => apiClient.getProductsByCategory(cat))
      );

      responses.forEach((response, index) => {
        const category = categories[index];
        expect(response.products.length).toBeGreaterThan(0);
        
        // All products should belong to the correct category
        response.products.forEach(product => {
          expect(product.category).toBe(category);
        });
      });
    });

    test('should handle category with pagination', async () => {
      const category = 'smartphones';
      const limit = 5;
      const skip = 2;
      
      const response: ProductsResponse = await apiClient.getProductsByCategory(category, {
        limit,
        skip
      });

      expect(response.limit).toBe(limit);
      expect(response.skip).toBe(skip);
      expect(response.products.length).toBeLessThanOrEqual(limit);
      
      // All products should still belong to the category
      response.products.forEach(product => {
        expect(product.category).toBe(category);
      });
    });

    test('should handle category with select parameter', async () => {
      const category = 'beauty';
      const response: ProductsResponse = await apiClient.getProductsByCategory(category, {
        limit: 3,
        select: 'title,price,category'
      });

      expect(response.products.length).toBeLessThanOrEqual(3);
      
      if (response.products.length > 0) {
        const firstProduct = response.products[0];
        expect(firstProduct).toHaveProperty('id');
        expect(firstProduct).toHaveProperty('title');
        expect(firstProduct).toHaveProperty('price');
        expect(firstProduct).toHaveProperty('category');
        expect(firstProduct.category).toBe(category);
        
        // These fields should not be present when using select
        expect(firstProduct).not.toHaveProperty('description');
        expect(firstProduct).not.toHaveProperty('stock');
      }
    });

    test('should handle category with sorting', async () => {
      const category = 'smartphones';
      const response: ProductsResponse = await apiClient.getProductsByCategory(category, {
        sortBy: 'price',
        order: 'asc',
        limit: 10
      });

      expect(response.products.length).toBeGreaterThan(0);
      expect(response.products.length).toBeLessThanOrEqual(10);

      // Verify ascending price order
      if (response.products.length > 1) {
        for (let i = 1; i < response.products.length; i++) {
          expect(response.products[i].price >= response.products[i - 1].price).toBe(true);
        }
      }

      // All products should belong to the category
      response.products.forEach(product => {
        expect(product.category).toBe(category);
      });
    });

    test('should handle non-existent category gracefully', async () => {
      const nonExistentCategory = 'non-existent-category-12345';
      
      const response: ProductsResponse = await apiClient.getProductsByCategory(nonExistentCategory);
      
      // API should return empty results for non-existent category
      expect(response.products).toBeDefined();
      expect(Array.isArray(response.products)).toBe(true);
      expect(response.products.length).toBe(0);
      expect(response.total).toBe(0);
    });

    test('should handle category name case sensitivity', async () => {
      // Test with proper case
      const response1 = await apiClient.getProductsByCategory('smartphones');
      expect(response1.products.length).toBeGreaterThan(0);

      // Test with different case - API may be case-sensitive or insensitive
      const response2 = await apiClient.getProductsByCategory('SMARTPHONES');
      
      // The API may accept both cases or be case-sensitive
      // Just check that we get a valid response structure
      expect(response2.products).toBeDefined();
      expect(Array.isArray(response2.products)).toBe(true);
      
      // Log for debugging if behavior is unexpected
      if (response2.products.length !== response1.products.length) {
        console.log('API is case-sensitive for category names');
      } else {
        console.log('API is case-insensitive for category names');
      }
    });
  });

  describe('Category Data Consistency', () => {
    test('should have consistent data between category endpoints', async () => {
      const [fullCategories, categoryList] = await Promise.all([
        apiClient.getAllCategories(),
        apiClient.getCategoryList()
      ]);

      // Check that both endpoints return the same number of categories
      expect(fullCategories.length).toBe(categoryList.length);

      // Check that all slugs from full categories exist in category list
      const slugs = fullCategories.map(cat => cat.slug);
      slugs.forEach(slug => {
        expect(categoryList).toContain(slug);
      });
    });

    test('should validate that all categories have products', async () => {
      const categoryList: string[] = await apiClient.getCategoryList();
      
      // Test first few categories to ensure they have products
      const categoriesToTest = categoryList.slice(0, 3);
      
      const responses = await Promise.all(
        categoriesToTest.map(category => 
          apiClient.getProductsByCategory(category, { limit: 1 })
        )
      );

      responses.forEach((response, index) => {
        expect(response.products.length).toBe(1);
        expect(response.total).toBeGreaterThan(0);
        expect(response.products[0].category).toBe(categoriesToTest[index]);
      });
    });

    test('should have reasonable category names', async () => {
      const categories: Category[] = await apiClient.getAllCategories();
      
      categories.forEach(category => {
        // Category names should be reasonable length
        expect(category.name.length).toBeGreaterThan(2);
        expect(category.name.length).toBeLessThan(50);
        
        // Slugs should be URL-friendly
        expect(category.slug).toMatch(/^[a-z0-9-]+$/);
        
        // Names should be capitalized properly or at least not empty
        expect(category.name.trim()).toBe(category.name);
        expect(category.name.length).toBeGreaterThan(0);
      });
    });
  });
});
