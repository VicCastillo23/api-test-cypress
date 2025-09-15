import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'https://dummyjson.com',
    supportFile: 'cypress/support/e2e.ts',
    specPattern: 'cypress/e2e/**/*.cy.ts',
    videosFolder: 'cypress/videos',
    screenshotsFolder: 'cypress/screenshots',
    
    // Configuración de timeouts
    defaultCommandTimeout: 10000,
    requestTimeout: 10000,
    responseTimeout: 10000,
    pageLoadTimeout: 30000,
    
    // Configuración de viewport
    viewportWidth: 1280,
    viewportHeight: 720,
    
    // Configuración de retry
    retries: {
      runMode: 2,
      openMode: 0,
    },
    
    // Variables de entorno
    env: {
      apiUrl: 'https://dummyjson.com',
    },
    
    setupNodeEvents(on, config) {
      // Aquí se pueden agregar plugins y configuraciones adicionales
      on('task', {
        log(message) {
          console.log(message)
          return null
        },
      })
    },
  },
  
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
    },
    supportFile: 'cypress/support/component.ts',
    specPattern: 'cypress/component/**/*.cy.ts',
  },
  
  // Configuración de video y screenshots
  video: true,
  screenshotOnRunFailure: true,
  
  // Configuración de browser
  chromeWebSecurity: false,
  
  // Configuración de reportes
  reporter: 'spec',
})
