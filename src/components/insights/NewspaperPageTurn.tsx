import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { getGsap } from '@/animations/gsap'

export type TurnDirection = 'forward' | 'reverse'

export interface PageTurnState {
  id: number
  direction: TurnDirection
  snapshot: HTMLCanvasElement
  onReadyToSwitch: () => void
  onComplete: () => void
}

/**
 * Exact cylindrical newspaper page-curl vertex shader.
 *
 * Forward (`uDir = +1.0`): Right edge lifts FIRST and curls smoothly across
 * the screen from RIGHT → LEFT, revealing the live destination article underneath.
 * Reverse (`uDir = -1.0`): Left edge lifts FIRST and curls smoothly LEFT → RIGHT.
 */
const VERTEX_SHADER = /* glsl */ `
  uniform float uProgress;
  uniform float uDir;
  uniform float uRadius;
  uniform float uTilt;
  uniform float uAspect;

  varying vec2 vUv;
  varying float vFoldShade;
  varying float vIsBack;

  const float PI = 3.14159265359;

  void main() {
    vUv = uv;

    // Work in centered world space scaled by aspect
    float wx = (uv.x - 0.5) * uAspect;
    float wy = (uv.y - 0.5);

    // Mirror X cleanly when reversing so the exact same cylinder math runs left → right
    float sx = uDir > 0.0 ? wx : -wx;

    // Gentle diagonal tilt so the bottom corner lifts slightly ahead of the top edge
    float ct = cos(uTilt);
    float st = sin(uTilt);
    float rx = sx * ct + wy * st;
    float ry = -sx * st + wy * ct;

    // Moving curl line sweeps from just outside the lifting edge (+halfW + margin)
    // smoothly past the opposite edge (-halfW * 2.35)
    float halfW = 0.5 * uAspect;
    float curlStart = halfW + 0.14;
    float curlEnd = -halfW * 2.35;
    float curlX = mix(curlStart, curlEnd, uProgress);

    float d = rx - curlX;
    float newRx = rx;
    float newZ = 0.002;
    float shade = 0.0;
    float isBack = 0.0;

    if (d <= 0.0) {
      // Flat printed page resting quietly on the stack (ahead of the fold)
      newRx = rx;
      newZ = 0.002;
      // Soft ambient occlusion shadow just beneath the approaching paper roll
      shade = -smoothstep(-0.18, 0.0, d) * 0.18;
    } else if (d < PI * uRadius) {
      // Continuous 3D rolling paper cylinder
      float theta = d / uRadius;
      newRx = curlX + sin(theta) * uRadius;
      newZ = 0.002 + (1.0 - cos(theta)) * uRadius;

      // Directional crest highlight + underside shading for tactile paper thickness
      float crest = sin(theta);
      float turnOver = smoothstep(PI * 0.42, PI * 0.58, theta);
      shade = crest * 0.24 - turnOver * 0.12 - (1.0 - crest) * 0.05;
      isBack = step(PI * 0.5, theta);
    } else {
      // Folded backside gliding smoothly leftward off the screen
      float past = d - PI * uRadius;
      newRx = curlX - past;
      newZ = 0.002 + 2.0 * uRadius + past * 0.045;

      // Soft matte backside shadow grading slightly away from the crease
      shade = -0.07 - smoothstep(0.0, 0.55, past) * 0.10;
      isBack = 1.0;
    }

    // Rotate back from tilted frame to world coordinates
    float outSx = newRx * ct - ry * st;
    float outWy = newRx * st + ry * ct;
    float outWx = uDir > 0.0 ? outSx : -outSx;

    vFoldShade = shade;
    vIsBack = isBack;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(outWx, outWy, newZ, 1.0);
  }
`

const FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uFrontTex;
  uniform float uProgress;
  uniform float uOpacity;

  varying vec2 vUv;
  varying float vFoldShade;
  varying float vIsBack;

  float grain(vec2 uv) {
    return fract(sin(dot(uv * 540.0, vec2(12.9898, 78.233))) * 43758.5453) * 0.022;
  }

  void main() {
    vec4 frontColor = texture2D(uFrontTex, vUv);

    // Warm newsprint backside matching #ECE6D9 with faint reversed ink bleed-through
    vec2 backUv = vec2(1.0 - vUv.x, vUv.y);
    vec3 bleed = texture2D(uFrontTex, backUv).rgb;
    vec3 paperBack = vec3(0.922, 0.902, 0.858);
    vec3 backColor = mix(paperBack, bleed, 0.085);

    vec3 base = (vIsBack > 0.5 || !gl_FrontFacing) ? backColor : frontColor.rgb;
    vec3 shaded = base + vec3(vFoldShade) + vec3(grain(vUv) - 0.011);

    float alpha = uOpacity;
    if (uProgress > 0.90) {
      alpha *= (1.0 - smoothstep(0.90, 1.0, uProgress));
    }

    gl_FragColor = vec4(clamp(shaded, 0.0, 1.0), alpha);
  }
`

/**
 * Genuine WebGL continuous cylindrical newspaper page-curl overlay.
 * Captures the live Insights DOM viewport and curls it smoothly from
 * right → left (forward) or left → right (reverse) over ~1220ms.
 */
export function NewspaperPageTurn({ turn }: { turn: PageTurnState | null }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!turn) return
    const host = hostRef.current
    const shadowEl = shadowRef.current
    if (!host) {
      turn.onReadyToSwitch()
      turn.onComplete()
      return
    }

    const width = host.clientWidth || window.innerWidth
    const height = host.clientHeight || window.innerHeight - 64
    const aspect = width / Math.max(1, height)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      turn.onReadyToSwitch()
      turn.onComplete()
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    renderer.domElement.className = 'block h-full w-full'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()

    // Perspective camera framed so the flat plane at z=0 fills the viewport 1:1
    const fov = 32
    const camera = new THREE.PerspectiveCamera(fov, aspect, 0.1, 12)
    const camDist = 0.5 / Math.tan(THREE.MathUtils.degToRad(fov / 2))
    camera.position.set(0, 0, camDist)

    const texture = new THREE.CanvasTexture(turn.snapshot)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true

    const isForward = turn.direction === 'forward'

    const uniforms = {
      uFrontTex: { value: texture },
      uProgress: { value: 0 },
      uDir: { value: isForward ? 1.0 : -1.0 },
      uRadius: { value: 0.088 },
      uTilt: { value: 0.095 },
      uAspect: { value: aspect },
      uOpacity: { value: 1.0 },
    }

    // Ultra-smooth continuous mesh (144 horizontal segments) for razor-clean curvature
    const geometry = new THREE.PlaneGeometry(aspect, 1, 144, 32)
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      side: THREE.DoubleSide,
    })

    const mesh = new THREE.Mesh(geometry, material)
    scene.add(mesh)

    const renderFrame = () => {
      renderer.render(scene, camera)
    }

    // Draw the flat captured current page FIRST, then swap the live destination underneath
    renderFrame()
    let didSwitch = false
    const rafSwitch = requestAnimationFrame(() => {
      if (!didSwitch) {
        didSwitch = true
        turn.onReadyToSwitch()
      }
    })

    const state = { p: 0 }
    const { gsap } = getGsap()

    const tl = gsap.timeline({
      onComplete: () => {
        if (!didSwitch) {
          didSwitch = true
          turn.onReadyToSwitch()
        }
        turn.onComplete()
      },
    })

    // Subtle thumb-lift pause as the right edge catches air, then silky continuous turn (~1220ms)
    tl.to(state, {
      p: 0.06,
      duration: 0.14,
      ease: 'power2.out',
      onUpdate: updateUniforms,
    })
    tl.to(state, {
      p: 1,
      duration: 1.08,
      ease: 'power2.inOut',
      onUpdate: updateUniforms,
    })

    function updateUniforms() {
      uniforms.uProgress.value = state.p
      // Natural cylinder breathing as the page rolls up and lays flat off-screen
      uniforms.uRadius.value = 0.082 + Math.sin(state.p * Math.PI) * 0.056
      renderFrame()

      // Progressive soft drop shadow sweeping from right → left (or reversed) underneath the curl
      if (shadowEl) {
        const shift = isForward ? 88 - state.p * 185 : -88 + state.p * 185
        const op = Math.sin(Math.min(1, state.p * 1.08) * Math.PI) * 0.56
        shadowEl.style.transform = `translate3d(${shift.toFixed(1)}%, 0, 0)`
        shadowEl.style.opacity = op.toFixed(3)
      }
    }

    return () => {
      cancelAnimationFrame(rafSwitch)
      tl.kill()
      geometry.dispose()
      material.dispose()
      texture.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [turn])

  if (!turn) return null

  const isForward = turn.direction === 'forward'

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 bottom-0 z-30 overflow-hidden"
    >
      {/* Dynamic cast shadow projected onto the live destination article underneath */}
      <div
        ref={shadowRef}
        className="pointer-events-none absolute inset-0 will-change-[transform,opacity]"
        style={{
          opacity: 0,
          background: isForward
            ? 'linear-gradient(90deg, rgba(16,15,13,0.46) 0%, rgba(16,15,13,0.18) 32%, rgba(16,15,13,0) 72%)'
            : 'linear-gradient(270deg, rgba(16,15,13,0.46) 0%, rgba(16,15,13,0.18) 32%, rgba(16,15,13,0) 72%)',
        }}
      />

      {/* Continuous WebGL curved newspaper sheet */}
      <div ref={hostRef} className="absolute inset-0" />
    </div>
  )
}
