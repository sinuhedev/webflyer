import index from './src/index.html'

Bun.serve({
  port: 3000,
  routes: {
    '/*': index
  }
})

console.log('Abre http://localhost:3000')
