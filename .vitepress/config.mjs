import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'S-PHP 3',
  description: 'A lightweight, zero-bloat MVC PHP framework with routing, multi-DB models, queues & workers, auth, UI components, and a live CLI dev dashboard.',
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: '/logo.png' }]
  ],
  themeConfig: {
    logo: '/logo.png',
    siteTitle: 'S-PHP 3',

    search: {
      provider: 'local'
    },

    nav: [
      { text: 'Home', link: '/' },
      { text: 'Guide', link: '/getting-started/installation' },
      { text: 'AI Prototyping', link: '/ai/prototyping' },
      { text: 'CLI', link: '/cli/commands' },
      {
        text: 'v3.0',
        items: [
          { text: 'What is S-PHP 3?', link: '/introduction/what-is-sphp' },
          { text: 'Key Features', link: '/introduction/features' },
          { text: 'llms.txt', link: '/llms.txt', target: '_blank' },
          { text: 'llms-full.txt', link: '/llms-full.txt', target: '_blank' },
          { text: 'Releases', link: 'https://github.com/PranabZz/S-PHP/releases' }
        ]
      }
    ],

    sidebar: [
      {
        text: 'Introduction',
        items: [
          { text: 'What is S-PHP 3?', link: '/introduction/what-is-sphp' },
          { text: 'Key Features', link: '/introduction/features' },
          { text: 'Directory Structure', link: '/introduction/directory-structure' }
        ]
      },
      {
        text: 'Getting Started',
        items: [
          { text: 'Installation & Docker', link: '/getting-started/installation' },
          { text: 'Configuration', link: '/getting-started/configuration' },
          { text: 'AI Prototyping Guide', link: '/ai/prototyping' }
        ]
      },
      {
        text: 'Core Concepts',
        items: [
          { text: 'Routing', link: '/core-concepts/routing' },
          { text: 'Controllers & APIs', link: '/core-concepts/controllers' },
          { text: 'Request & Validation', link: '/core-concepts/request-and-validation' },
          { text: 'Views & UI Components', link: '/core-concepts/views-and-ui' },
          { text: 'Error Handling', link: '/core-concepts/error-handling' }
        ]
      },
      {
        text: 'Database',
        items: [
          { text: 'Connections & Migrations', link: '/database/connection' },
          { text: 'Models & CRUD', link: '/database/crud' }
        ]
      },
      {
        text: 'Application Features',
        items: [
          { text: 'Authentication & API Tokens', link: '/features/authentication' },
          { text: 'Queues & Workers', link: '/features/queues' },
          { text: 'Mail, Cache & Events', link: '/features/mail-cache-events' }
        ]
      },
      {
        text: 'Tooling & Reference',
        items: [
          { text: 'CLI & Live Dev Dashboard', link: '/cli/commands' },
          { text: 'Helper Functions', link: '/utilities/helper-functions' },
          { text: 'Middleware & Container', link: '/advanced/custom-middleware' }
        ]
      },
      {
        text: 'Community',
        items: [
          { text: 'Contribution & Testing', link: '/contribution' }
        ]
      }
    ],

    socialLinks: [
      { icon: 'github', link: 'https://github.com/PranabZz/S-PHP' }
    ],

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'S-PHP 3 Documentation'
    }
  }
})
