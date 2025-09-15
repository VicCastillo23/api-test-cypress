import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  Product, 
  ProductsResponse, 
  Category, 
  CreateProductRequest, 
  UpdateProductRequest, 
  DeletedProduct,
  QueryParams 
} from '../types/api';

export class ApiClient {
  private client: AxiosInstance;
  private readonly baseUrl = 'https://dummyjson.com';

  constructor() {
    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // Productos básicos
  async getAllProducts(params?: QueryParams): Promise<ProductsResponse> {
    const response: AxiosResponse<ProductsResponse> = await this.client.get('/products', { params });
    return response.data;
  }

  async getProductById(id: number): Promise<Product> {
    const response: AxiosResponse<Product> = await this.client.get(`/products/${id}`);
    return response.data;
  }

  // Búsqueda y filtrado
  async searchProducts(query: string, params?: Omit<QueryParams, 'q'>): Promise<ProductsResponse> {
    const response: AxiosResponse<ProductsResponse> = await this.client.get('/products/search', {
      params: { q: query, ...params }
    });
    return response.data;
  }

  // Categorías
  async getAllCategories(): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await this.client.get('/products/categories');
    return response.data;
  }

  async getCategoryList(): Promise<string[]> {
    const response: AxiosResponse<string[]> = await this.client.get('/products/category-list');
    return response.data;
  }

  async getProductsByCategory(category: string, params?: QueryParams): Promise<ProductsResponse> {
    const response: AxiosResponse<ProductsResponse> = await this.client.get(`/products/category/${category}`, { params });
    return response.data;
  }

  // Operaciones CRUD
  async createProduct(productData: CreateProductRequest): Promise<Product> {
    const response: AxiosResponse<Product> = await this.client.post('/products/add', productData);
    return response.data;
  }

  async updateProduct(id: number, productData: UpdateProductRequest): Promise<Product> {
    const response: AxiosResponse<Product> = await this.client.put(`/products/${id}`, productData);
    return response.data;
  }

  async partialUpdateProduct(id: number, productData: Partial<UpdateProductRequest>): Promise<Product> {
    const response: AxiosResponse<Product> = await this.client.patch(`/products/${id}`, productData);
    return response.data;
  }

  async deleteProduct(id: number): Promise<DeletedProduct> {
    const response: AxiosResponse<DeletedProduct> = await this.client.delete(`/products/${id}`);
    return response.data;
  }
}

// Instancia singleton del cliente
export const apiClient = new ApiClient();
