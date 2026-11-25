import imageSvg from 'assets/img/image.svg'
import { Svg } from 'webflyer'
import './style.css'

export default function SvgCss() {
  return (
    <article class="SvgCss">
      <p>svg+css</p>
      <Svg src={imageSvg} class="svg-css" width="64" />
    </article>
  )
}
