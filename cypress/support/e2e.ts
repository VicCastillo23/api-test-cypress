// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands'

// Alternatively you can use CommonJS syntax:
// require('./commands')

// Hide fetch/XHR requests from command log to reduce noise
const app = window.top;
if (!app.document.head.querySelector('[data-hide-command-log-request]')) {
  const style = app.document.createElement('style');
  style.innerHTML = '.command-name-request, .command-name-xhr { display: none }';
  style.setAttribute('data-hide-command-log-request', '');
  app.document.head.appendChild(style);
}

// Global error handling
Cypress.on('uncaught:exception', (err, runnable) => {
  // returning false here prevents Cypress from failing the test
  // on uncaught exceptions from the application under test
  return false;
});

// Add custom assertion messages
chai.config.truncateThreshold = 0;

// Configure default request options
Cypress.Commands.overwrite('request', (originalFn, ...args) => {
  const defaults = {
    timeout: 10000,
    failOnStatusCode: false,
  };

  let options = args[0];
  if (typeof options === 'string') {
    options = { url: options };
  }

  return originalFn({ ...defaults, ...options });
});

// Add global before hook for all tests
beforeEach(() => {
  // Set up any global state before each test
  cy.log('Starting test: ' + Cypress.currentTest.title);
});
