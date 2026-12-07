// Choose Yourself — Nuxt configuration
// Stack: Nuxt 3 + Vue 3 + TypeScript + Tailwind + Supabase (via @supabase/supabase-js)
import { isPublicSupabaseKey, isValidSupabaseUrl } from './utils/supabase-config'

const supabaseUrl = process.env.NUXT_PUBLIC_SUPABASE_URL || ''
const supabasePublicKey = process.env.NUXT_SUPABASE_PUBLIC_KEY || process.env.NUXT_PUBLIC_SUPABASE_ANON_KEY || ''

// Never serialize a secret key into runtimeConfig.public, even if the
// environment was filled in incorrectly. A secret key belongs only in
// SUPABASE_SERVICE_ROLE_KEY on the server.
//
// The public config fields are intentionally named `supabaseProjectUrl` and
// `supabaseClientKey`, not `supabaseUrl` / `supabaseAnonKey`: Nuxt auto-overrides
// `NUXT_PUBLIC_*` variables into matching runtimeConfig.public keys, and that
// would bypass the validation below and serialize invalid values.
const safeSupabaseUrl = isValidSupabaseUrl(supabaseUrl) ? supabaseUrl.trim() : ''
const safeSupabasePublicKey = isPublicSupabaseKey(supabasePublicKey) ? supabasePublicKey.trim() : ''

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@nuxtjs/tailwindcss'],
  css: ['~/assets/css/main.css', '~/assets/css/tokens.css'],
  typescript: {
    strict: true,
    typeCheck: false
  },
  runtimeConfig: {
    supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
    public: {
      supabaseProjectUrl: safeSupabaseUrl,
      supabaseClientKey: safeSupabasePublicKey
    }
  },
  app: {
    head: {
      title: 'Choose Yourself — Personal Progression System',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Choose Yourself is a dark cyber-blue personal progression system. Track exercise, reading, movies, games, study, hobbies — anything you choose.'
        },
        { name: 'theme-color', content: '#171717' },
        { name: 'color-scheme', content: 'dark light' }
      ],
      script: [
        {
          innerHTML:
            "(function(){try{var t=localStorage.getItem('cy-theme');var d=t!=='light'&&(t==='dark'||!t||window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);document.documentElement.classList.toggle('light',!d);document.documentElement.dataset.theme=d?'dark':'light';}catch(e){}})();"
        }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap'
        }
      ]
    }
  },
  nitro: {
    preset: process.env.NITRO_PRESET || 'node-server'
  }
})
