# DummyJSON API Testing Suite 🚀

[![TypeScript](https://img.shields.io/badge/TypeScript-5.2.2-blue.svg)](https://www.typescriptlang.org/)
[![Jest](https://img.shields.io/badge/Jest-29.7.0-green.svg)](https://jestjs.io/)
[![Cypress](https://img.shields.io/badge/Cypress-13.3.0-purple.svg)](https://www.cypress.io/)
[![Coverage](https://img.shields.io/badge/Coverage-97.08%25-brightgreen.svg)](./coverage)

A comprehensive testing suite for the DummyJSON API built with TypeScript, featuring both unit tests (Jest) and end-to-end tests (Cypress). This project provides complete API coverage with robust error handling, type safety, and professional testing practices.

## ✨ Features

- 🎯 **Complete API Coverage** - All DummyJSON endpoints thoroughly tested
- 🔒 **Type Safety** - Full TypeScript implementation with strict typing
- ⚡ **High Performance** - Concurrent testing with optimal response times
- 📊 **Excellent Coverage** - 97.08% test coverage with detailed reports
- 🧪 **Comprehensive Testing** - Unit tests (Jest) + E2E tests (Cypress)
- 🛡️ **Error Handling** - Robust edge case and error scenario testing
- 📝 **Professional Docs** - Clear documentation with examples

## 🏗️ Project Structure

```
.
├── src/                    # TypeScript source code
│   ├── types/              # API type definitions
│   │   └── api.ts         # Complete DummyJSON API types
│   └── utils/             # Utilities and API client
│       ├── api-client.ts  # HTTP client with full endpoint coverage
│       └── test-helpers.ts # Testing utilities and validators
├── tests/                  # Jest unit tests
│   ├── basic-products.test.ts     # Product endpoints testing
│   ├── search-filtering.test.ts   # Search and filtering functionality
│   ├── categories.test.ts         # Category endpoints testing
│   └── crud-operations.test.ts    # CRUD operations testing
├── cypress/                # Cypress E2E tests
│   ├── e2e/               # End-to-end test specifications
│   └── support/           # Cypress commands and configuration
├── coverage/              # Test coverage reports (generated)
├── package.json           # Dependencies and scripts
└── README.md             # This file
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/VicCastillo23/api-test-cypress.git
cd api-test-cypress

# Install dependencies
npm install

# Run all unit tests
npm test

# Run tests with coverage report
npm run test:coverage
```

## 📋 Available Scripts

### Unit Testing (Jest)
```bash
npm test                # Run all unit tests
npm run test:watch      # Run tests in watch mode
npm run test:coverage   # Run tests with coverage report
```

### End-to-End Testing (Cypress)
```bash
npm run cypress:open    # Open Cypress Test Runner GUI
npm run cypress:run     # Run Cypress tests headlessly
npm run test:e2e        # Alias for cypress:run
```

### Development
```bash
npm run build           # Compile TypeScript
npm run dev             # Run in development mode
npm run test:all        # Run both Jest and Cypress tests
```

## 🧪 Test Suites

### 1. Basic Products Tests (`basic-products.test.ts`)
- **GET /products** - Fetch all products with pagination
- **GET /products/:id** - Fetch specific product by ID
- Response time validation and concurrent request testing
- Data structure validation and edge cases

### 2. Search & Filtering Tests (`search-filtering.test.ts`)
- **GET /products/search** - Product search functionality
- **GET /products** with sorting parameters
- Advanced pagination scenarios (limit, skip)
- Combined search and filtering operations

### 3. Categories Tests (`categories.test.ts`)
- **GET /products/categories** - Fetch all categories
- **GET /products/category-list** - Simple category list
- **GET /products/category/:categoryName** - Products by category
- Data consistency validation across endpoints

### 4. CRUD Operations Tests (`crud-operations.test.ts`)
- **POST /products/add** - Create new products
- **PUT /products/:id** - Complete product updates
- **PATCH /products/:id** - Partial product updates
- **DELETE /products/:id** - Product deletion
- Complete CRUD integration workflows

## 📊 API Endpoints Coverage

| Endpoint | Method | Description | Test Coverage |
|----------|--------|-------------|---------------|
| `/products` | GET | Fetch all products | ✅ Complete |
| `/products/:id` | GET | Fetch specific product | ✅ Complete |
| `/products/search` | GET | Search products | ✅ Complete |
| `/products/categories` | GET | Get all categories | ✅ Complete |
| `/products/category-list` | GET | Get category list | ✅ Complete |
| `/products/category/:name` | GET | Products by category | ✅ Complete |
| `/products/add` | POST | Create product | ✅ Complete |
| `/products/:id` | PUT | Update product | ✅ Complete |
| `/products/:id` | PATCH | Partial update | ✅ Complete |
| `/products/:id` | DELETE | Delete product | ✅ Complete |

## 🔧 Configuration

### Jest Configuration (`jest.config.js`)
- TypeScript support with ts-jest
- Coverage reporting with multiple formats
- Optimized for API testing with appropriate timeouts

### Cypress Configuration (`cypress.config.ts`)
- E2E testing configuration
- Custom commands for API testing
- Video and screenshot capture for debugging

### TypeScript Configuration (`tsconfig.json`)
- Strict type checking enabled
- Modern ES target with Node.js compatibility
- Optimized for testing environment

## 📈 Quality Metrics

- **97.08%** Statement Coverage
- **100%** Branch Coverage
- **84.21%** Function Coverage
- **98.03%** Line Coverage
- **58 Unit Tests** - All passing ✅
- **73 E2E Tests** - Comprehensive coverage 🚀

## 🎯 Testing Features

### ✅ Comprehensive Validation
- Complete API response structure validation
- Type safety with TypeScript interfaces
- Data integrity checks across operations
- Error handling and edge case testing

### ⚡ Performance Testing
- Response time validation (< 5s)
- Concurrent request handling
- Large dataset pagination testing
- API rate limiting compliance

### 🔍 Advanced Scenarios
- Complex filtering combinations
- Pagination edge cases (skip beyond total)
- Invalid parameter handling
- Non-existent resource management

## 🛠️ Development Guidelines

### Code Style
- **TypeScript** with strict type checking
- **ESLint** configuration for consistent code style
- **Prettier** for code formatting
- Comprehensive JSDoc comments

### Testing Principles
- **AAA Pattern** (Arrange, Act, Assert)
- **Descriptive test names** for clear understanding
- **Isolated tests** with proper setup/teardown
- **Comprehensive assertions** for data validation

### Git Workflow
```bash
# Feature development
git checkout -b feature/new-test-suite
git commit -m "feat: add authentication tests"

# Bug fixes
git checkout -b fix/pagination-issue
git commit -m "fix: handle pagination edge case"

# Documentation updates
git commit -m "docs: update API coverage table"
```

## 📚 API Documentation

This project tests the **DummyJSON API** - a free fake REST API for testing and prototyping.

- **Base URL**: `https://dummyjson.com`
- **Documentation**: [DummyJSON Docs](https://dummyjson.com/docs)
- **Rate Limits**: 100 requests per minute
- **Authentication**: Not required for most endpoints

## 🤝 Contributing

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'feat: add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Contribution Guidelines
- Maintain or improve test coverage
- Follow TypeScript and testing best practices
- Update documentation for new features
- Ensure all tests pass before submitting PR

## 🙋‍♂️ Support

If you have any questions or run into issues:

1. Check the [Issues](../../issues) page
2. Create a new issue with detailed information
3. Include relevant error messages and environment details

## 🔮 Future Roadmap

- [ ] **Authentication Tests** - User login/logout functionality
- [ ] **Performance Benchmarking** - Automated performance regression testing
- [ ] **API Mocking** - Offline testing capabilities
- [ ] **CI/CD Integration** - GitHub Actions workflow
- [ ] **Docker Support** - Containerized testing environment
- [ ] **Report Generation** - HTML test reports with historical data

---

**Made with ❤️ by Vicente Castillo**

*This testing suite demonstrates professional testing practices and comprehensive API coverage. Perfect for learning modern testing techniques or as a foundation for your own API testing projects.*
