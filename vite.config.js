import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
const proxy = { '/api': 'http://localhost:3000' }
export default defineConfig({ plugins: [vue(), Components({ dirs: [], dts: false, resolvers: [AntDesignVueResolver({ importStyle: false })] })], server: { proxy }, preview: { proxy } })
