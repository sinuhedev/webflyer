// import { getVersion } from 'nextia'

const env = Object.freeze({
  // VERSION: getVersion(),
  HOME_PAGE: '#/home',
  VIEW_TRANSITION_NAME: 'fade',
  PUBLIC_API: process.env.PUBLIC_API
})

async function startViewTransition(fun = () => {}, ref, animation) {
  if (!document.startViewTransition || !animation || !ref) return fun()

  ref.style.viewTransitionName = animation

  try {
    await document.startViewTransition(fun).finished
  } finally {
    ref.style.viewTransitionName = ''
  }
}

export { env, startViewTransition }
