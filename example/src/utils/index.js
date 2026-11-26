import { getVersion } from 'webflyer'

const env = Object.freeze({
  VERSION: getVersion(),
  HOME_PAGE: '#/home',
  PUBLIC_API: process.env.PUBLIC_API
})

export { env }
