import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as T from 'three'
import { INDUSTRIES } from '@/data/aintrixData'
import { getGsap } from '@/animations/gsap'
import './preview.css'

const vertex = `
  varying vec2 tex;
  void main(){
    tex=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`
const fragment = `
  uniform sampler2D photo;
  uniform vec2 crop;
  uniform float light;
  uniform float sheen;
  varying vec2 tex;
  void main(){
    vec2 p=tex-.5;
    vec2 q=abs(p)-.479;
    float edge=length(max(q,0.))+min(max(q.x,q.y),0.)-.021;
    if(edge>0.) discard;
    vec2 sampleUV=vec2(gl_FrontFacing?p.x:-p.x,p.y)*crop+.5;
    vec3 color=texture2D(photo,sampleUV).rgb;
    float spec=pow(max(0.,1.-abs(tex.x+.21*tex.y-sheen)),7.);
    color=color*light+vec3(.022,.024,.027)*spec;
    float line=smoothstep(-.004,-.001,edge);
    gl_FragColor=vec4(mix(color,vec3(.55)*light,line),1.);
    #include <colorspace_fragment>
  }`

function Carousel(){
  const viewport=useRef<HTMLDivElement>(null)
  const [error,fail]=useState(false)
  useEffect(()=>{
    const host=viewport.current!
    const {gsap}=getGsap()
    const scene=new T.Scene()
    const camera=new T.PerspectiveCamera(32,1,.1,60)
    let renderer:T.WebGLRenderer
    try { renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'}) }
    catch { fail(true); return }
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    host.appendChild(renderer.domElement)
    const loader=new T.TextureLoader()
    let ready=false,disposed=false
    const state={p:0}
    const count=12
    const radius=3.5
    const panels=Array.from({length:count},(_,i)=>{
      const geometry=new T.PlaneGeometry(1,1,40,1)
      const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,
        uniforms:{photo:{value:null},crop:{value:new T.Vector2()},light:{value:1},sheen:{value:0}}})
      const mesh=new T.Mesh(geometry,material)
      mesh.frustumCulled=false
      scene.add(mesh)
      return {mesh,slot:i>5?i-count:i,aspect:1}
    })
    // Spread repeats across the back of the arc and keep one hero photograph.
    const order=[0,1,2,3,4,5,2,1,3,5,4,2]
    const textures=INDUSTRIES.map(item=>loader.load(item.image,texture=>{
      if(disposed) return
      texture.colorSpace=T.SRGBColorSpace
      texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
      if(++loaded!==INDUSTRIES.length)return
      panels.forEach(({mesh},i)=>{
        const t=textures[order[i]]
        panels[i].aspect=t.image.width/t.image.height
        mesh.material.uniforms.photo.value=t
      })
      ready=true
      draw()
      host.dataset.ready='true'
    },undefined,()=>{if(!disposed)fail(true)}))
    let loaded=0
    function draw(){
      if(!ready)return
      const p=state.p
      const sweep=1.48*(1-p)
      const focus=gsap.utils.clamp(0,1,(p-.23)/.77)
      const extra=.36*focus
      const spacing=(Math.PI*2-extra)/count
      const distance=Math.max(10.6,15.1/camera.aspect)
      camera.position.set(0,2.9-1.7*focus,distance)
      camera.lookAt(0,-.24,.35)
      panels.forEach(({mesh,slot,aspect})=>{
        const main=slot===0
        const a=slot*spacing+Math.sign(slot)*extra/2+sweep
        const facing=Math.cos(a)
        const arc=spacing+(main?extra:0)-.047
        const r=radius+(main ? .43*focus:0)
        const height=2.45+(main ? .54*focus:0)
        const pos=mesh.geometry.attributes.position
        const uv=mesh.geometry.attributes.uv
        for(let j=0;j<pos.count;j++){
          const theta=(uv.getX(j)-.5)*arc
          pos.setXYZ(j,r*Math.sin(theta),height*(uv.getY(j)-.5),r*(Math.cos(theta)-1))
        }
        pos.needsUpdate=true
        mesh.position.set(r*Math.sin(a),.15*Math.cos(a*2+.5)*(1-focus),r*facing)
        mesh.rotation.y=a
        const u=mesh.material.uniforms
        const ratio=r*arc/height/aspect
        u.crop.value.set(Math.min(1,ratio),Math.min(1,1/ratio))
        u.light.value=.18+.82*Math.pow((1+facing)/2,2)*(main?1:.72)
        u.sheen.value=.64+Math.sin(a)*1.6
      })
      renderer.render(scene,camera)
      host.style.setProperty('--progress',String(p))
    }
    const resize=new ResizeObserver(()=>{
      const {clientWidth:w,clientHeight:h}=host
      if(!w||!h)return
      renderer.setSize(w,h,false)
      camera.aspect=w/h
      camera.updateProjectionMatrix()
      draw()
    })
    resize.observe(host)
    const media=gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)',()=>{
      state.p=0
      gsap.to(state,{p:1,ease:'none',onUpdate:draw,scrollTrigger:{
        trigger:'.preview',start:'top top',end:'bottom bottom',scrub:.38,
      }})
      draw()
    })
    media.add('(prefers-reduced-motion: reduce)',()=>{state.p=1;draw()})
    return ()=>{
      disposed=true
      media.revert()
      resize.disconnect()
      panels.forEach(({mesh})=>{mesh.geometry.dispose();mesh.material.dispose()})
      textures.forEach(t=>t.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  },[])
  return <div className="viewport" ref={viewport} role="img" aria-label={INDUSTRIES[0].imageAlt}>
    {error?<img src={INDUSTRIES[0].image} alt="" />:<span>Loading photographs</span>}
  </div>
}

function Preview(){
  return <main className="preview"><section>
    <header><b>AINTRIX</b><small>Motion study &nbsp; / &nbsp; 01</small></header>
    <div className="content">
      <small>01 &nbsp; / &nbsp; Under exploration</small>
      <h1>Frontier industries</h1>
      <div className="stage">
        <div><Carousel/><footer><strong>{INDUSTRIES[0].description}</strong><small>01 / 06</small></footer></div>
        <ol>{INDUSTRIES.map(item=><li key={item.slug}><small>{item.number}</small>{item.title.toLowerCase()}</li>)}</ol>
      </div>
      <p>{INDUSTRIES[0].disclaimer}</p>
    </div>
    <small className="hint">Scroll to rotate &nbsp; ↕</small>
  </section></main>
}
createRoot(document.getElementById('root')!).render(<Preview/>)

