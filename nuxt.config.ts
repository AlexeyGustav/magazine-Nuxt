import { z } from 'zod'
// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt', '@nuxt/ui', 'nuxt-auth-utils'],
  css: ['~/style/style.css', '~/style/tailwind.css'],
  nitro: {
    experimental: { websocket: true },
  },
  runtimeConfig: {
    adminEmail: z.string(),
    adminPassword: z.string()
  }
})
