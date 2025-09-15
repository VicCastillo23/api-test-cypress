import { Product, CreateProductRequest } from '../types/api';

export class TestHelpers {
  /**
   * Valida la estructura básica de un producto
   */
  static validateProductStructure(product: Product): void {
    expect(product).toHaveProperty('id');
    expect(product).toHaveProperty('title');
    expect(product).toHaveProperty('description');
    expect(product).toHaveProperty('category');
    expect(product).toHaveProperty('price');
    expect(product).toHaveProperty('discountPercentage');
    expect(product).toHaveProperty('rating');
    expect(product).toHaveProperty('stock');
    expect(product).toHaveProperty('tags');
    expect(product).toHaveProperty('brand');
    expect(product).toHaveProperty('sku');
    expect(product).toHaveProperty('weight');
    expect(product).toHaveProperty('dimensions');
    expect(product).toHaveProperty('warrantyInformation');
    expect(product).toHaveProperty('shippingInformation');
    expect(product).toHaveProperty('availabilityStatus');
    expect(product).toHaveProperty('reviews');
    expect(product).toHaveProperty('returnPolicy');
    expect(product).toHaveProperty('minimumOrderQuantity');
    expect(product).toHaveProperty('meta');
    expect(product).toHaveProperty('thumbnail');
    expect(product).toHaveProperty('images');

    // Validaciones de tipo
    expect(typeof product.id).toBe('number');
    expect(typeof product.title).toBe('string');
    expect(typeof product.description).toBe('string');
    expect(typeof product.category).toBe('string');
    expect(typeof product.price).toBe('number');
    expect(typeof product.discountPercentage).toBe('number');
    expect(typeof product.rating).toBe('number');
    expect(typeof product.stock).toBe('number');
    expect(Array.isArray(product.tags)).toBe(true);
    expect(typeof product.brand).toBe('string');
    expect(typeof product.sku).toBe('string');
    expect(typeof product.weight).toBe('number');
    expect(typeof product.dimensions).toBe('object');
    expect(typeof product.warrantyInformation).toBe('string');
    expect(typeof product.shippingInformation).toBe('string');
    expect(typeof product.availabilityStatus).toBe('string');
    expect(Array.isArray(product.reviews)).toBe(true);
    expect(typeof product.returnPolicy).toBe('string');
    expect(typeof product.minimumOrderQuantity).toBe('number');
    expect(typeof product.meta).toBe('object');
    expect(typeof product.thumbnail).toBe('string');
    expect(Array.isArray(product.images)).toBe(true);
  }

  /**
   * Valida la estructura de dimensiones
   */
  static validateDimensions(dimensions: any): void {
    expect(dimensions).toHaveProperty('width');
    expect(dimensions).toHaveProperty('height');
    expect(dimensions).toHaveProperty('depth');
    expect(typeof dimensions.width).toBe('number');
    expect(typeof dimensions.height).toBe('number');
    expect(typeof dimensions.depth).toBe('number');
  }

  /**
   * Valida la estructura de una review
   */
  static validateReview(review: any): void {
    expect(review).toHaveProperty('rating');
    expect(review).toHaveProperty('comment');
    expect(review).toHaveProperty('date');
    expect(review).toHaveProperty('reviewerName');
    expect(review).toHaveProperty('reviewerEmail');
    expect(typeof review.rating).toBe('number');
    expect(typeof review.comment).toBe('string');
    expect(typeof review.date).toBe('string');
    expect(typeof review.reviewerName).toBe('string');
    expect(typeof review.reviewerEmail).toBe('string');
  }

  /**
   * Valida la estructura de meta
   */
  static validateMeta(meta: any): void {
    expect(meta).toHaveProperty('createdAt');
    expect(meta).toHaveProperty('updatedAt');
    expect(meta).toHaveProperty('barcode');
    expect(meta).toHaveProperty('qrCode');
    expect(typeof meta.createdAt).toBe('string');
    expect(typeof meta.updatedAt).toBe('string');
    expect(typeof meta.barcode).toBe('string');
    expect(typeof meta.qrCode).toBe('string');
  }

  /**
   * Genera datos de producto de prueba
   */
  static generateTestProductData(): CreateProductRequest {
    return {
      title: `Test Product ${Date.now()}`,
      description: 'This is a test product created for testing purposes',
      category: 'test-category',
      price: 99.99,
      discountPercentage: 10.5,
      rating: 4.5,
      stock: 100,
      tags: ['test', 'product'],
      brand: 'TestBrand',
      weight: 1,
      dimensions: {
        width: 10,
        height: 10,
        depth: 10
      },
      warrantyInformation: '1 year warranty',
      shippingInformation: 'Ships in 1-2 business days',
      availabilityStatus: 'In Stock',
      returnPolicy: '30 days return policy',
      minimumOrderQuantity: 1,
      thumbnail: 'https://example.com/thumbnail.jpg',
      images: ['https://example.com/image1.jpg', 'https://example.com/image2.jpg']
    };
  }

  /**
   * Valida que los parámetros de paginación están presentes en la respuesta
   */
  static validatePaginationResponse(response: any): void {
    expect(response).toHaveProperty('total');
    expect(response).toHaveProperty('skip');
    expect(response).toHaveProperty('limit');
    expect(typeof response.total).toBe('number');
    expect(typeof response.skip).toBe('number');
    expect(typeof response.limit).toBe('number');
  }

  /**
   * Espera un tiempo determinado (para tests que requieren delay)
   */
  static async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
