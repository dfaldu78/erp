import { loadEnv, defineConfig } from '@medusajs/framework/utils'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

export default defineConfig({
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET || "supersecret",
      cookieSecret: process.env.COOKIE_SECRET || "supersecret",
    },
    redisUrl: process.env.REDIS_URL,
  },
  modules: [
    {
      resolve: "./src/modules/blog",
    },
    {
      resolve: "./src/modules/erp",
    },
  ],
  admin: {
    vite: () => {
      return {
        server: {
          host: true,
          port: 5173, // Specify the Vite port
          hmr: {
            host: 'admin.local',
            port: 5173, // Use the same port as Vite
            protocol: 'ws' // WebSocket protocol
          }
        },
      }
    },
  },
})