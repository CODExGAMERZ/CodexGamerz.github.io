import{n as e}from"./rolldown-runtime-Bh1tDfsg.js";import{r as t,t as n}from"./vendor-react-CnQ8cts2.js";import{E as r,F as i,M as a,O as o,T as s,a as c,f as l,i as u,j as d,o as f,y as p}from"./vendor-three-Bh7suu_-.js";import{n as m,t as h}from"./index-hxeL2gWi.js";var g=e(t(),1),_=n(),v=`
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  varying float vElevation;
  varying float vDist;

  void main() {
    vec3 pos = position;

    float wave1 = sin(pos.x * 0.22 + uTime * 0.45) * cos(pos.z * 0.18 + uTime * 0.32) * 1.15;
    float wave2 = sin((pos.x + pos.z) * 0.12 - uTime * 0.28 + uScroll * 4.0) * 0.75;

    // Subtle cursor ripple
    vec2 pointerWorld = uPointer * vec2(18.0, 12.0);
    float dCursor = length(pos.xz - pointerWorld);
    float ripple = exp(-dCursor * 0.14) * sin(dCursor * 0.9 - uTime * 2.2) * 0.65;

    pos.y += wave1 + wave2 + ripple;
    vElevation = pos.y;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDist = length(mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`,y=`
  varying float vElevation;
  varying float vDist;

  void main() {
    float heightMix = smoothstep(-1.4, 1.6, vElevation);
    vec3 baseColor = vec3(0.18, 0.015, 0.03);
    vec3 crestColor = vec3(0.82, 0.08, 0.14);
    vec3 color = mix(baseColor, crestColor, heightMix);

    float distFade = smoothstep(54.0, 12.0, vDist);
    float alpha = (0.09 + heightMix * 0.22) * distFade;
    gl_FragColor = vec4(color, alpha);
  }
`,b=`
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.25 + aPhase) * 0.35;
    pos.x += cos(uTime * 0.2 + aPhase * 1.3) * 0.25;
    pos.z = mod(pos.z + uScroll * 12.0 + 30.0, 60.0) - 42.0;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPosition.z, 1.0);
    gl_PointSize = aScale * uPixelRatio * (42.0 / dist);
    vAlpha = smoothstep(48.0, 10.0, dist) * (0.22 + 0.18 * sin(uTime * 0.9 + aPhase));
    gl_Position = projectionMatrix * mvPosition;
  }
`,x=`
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.05, d), 2.2);
    gl_FragColor = vec4(0.88, 0.18, 0.22, glow * vAlpha);
  }
`;function S({quality:e=`high`,reducedMotion:t=!1}){let n=(0,g.useRef)(null);return(0,g.useEffect)(()=>{let g=n.current;if(!g)return;let _;try{_=h(g,{alpha:!0,maxDpr:e===`high`?1.75:1.25})}catch{return}let S=new d;S.fog=new l(`#050505`,.024);let C=new s(52,(g.clientWidth||1)/(g.clientHeight||1),.1,110);C.position.set(0,5.5,19);let w=e===`high`?68:44,T=new r(76,56,w,w);T.rotateX(-Math.PI/2);let E=new a({vertexShader:v,fragmentShader:y,uniforms:{uTime:{value:0},uScroll:{value:0},uPointer:{value:new i(0,0)}},wireframe:!0,transparent:!0,depthWrite:!1,blending:2}),D=new p(T,E);D.position.set(0,-5.2,-10),S.add(D);let O=e===`high`?520:260,k=new Float32Array(O*3),A=new Float32Array(O),j=new Float32Array(O);for(let e=0;e<O;e++)k[e*3]=(Math.random()-.5)*60,k[e*3+1]=(Math.random()-.5)*32+2,k[e*3+2]=(Math.random()-.5)*60-12,A[e]=Math.random()*1.4+.6,j[e]=Math.random()*Math.PI*2;let M=new c;M.setAttribute(`position`,new u(k,3)),M.setAttribute(`aScale`,new u(A,1)),M.setAttribute(`aPhase`,new u(j,1));let N=new a({vertexShader:b,fragmentShader:x,uniforms:{uTime:{value:0},uPixelRatio:{value:_.getPixelRatio()},uScroll:{value:0}},transparent:!0,depthWrite:!1,blending:2}),P=new o(M,N);S.add(P);let F={x:0,y:0,targetX:0,targetY:0},I=0,L=e=>{F.targetX=(e.clientX/window.innerWidth-.5)*2,F.targetY=-(e.clientY/window.innerHeight-.5)*2},R=()=>{let e=Math.max(document.documentElement.scrollHeight-window.innerHeight,1);I=window.scrollY/e};window.addEventListener(`mousemove`,L,{passive:!0}),window.addEventListener(`scroll`,R,{passive:!0}),R();let z=new ResizeObserver(()=>{if(!g)return;let e=g.clientWidth||window.innerWidth,t=g.clientHeight||window.innerHeight;C.aspect=e/t,C.updateProjectionMatrix(),_.setSize(e,t,!1)});z.observe(g);let B=null,V=new f,H=()=>{let e=V.getElapsedTime();E.uniforms.uTime.value=e,N.uniforms.uTime.value=e;let n=E.uniforms.uScroll.value+(I-E.uniforms.uScroll.value)*.06;E.uniforms.uScroll.value=n,N.uniforms.uScroll.value=n,F.x+=(F.targetX-F.x)*.05,F.y+=(F.targetY-F.y)*.05,E.uniforms.uPointer.value.set(F.x,F.y),C.position.x=F.x*1.4,C.position.y=5.4+F.y*.7-n*2.2,C.lookAt(0,-1.5-n*1.5,-10),_.render(S,C),B=!t&&!document.hidden?requestAnimationFrame(H):null},U=()=>{!document.hidden&&!t&&B===null&&(V.getDelta(),B=requestAnimationFrame(H))};return document.addEventListener(`visibilitychange`,U),H(),()=>{B!==null&&cancelAnimationFrame(B),document.removeEventListener(`visibilitychange`,U),window.removeEventListener(`mousemove`,L),window.removeEventListener(`scroll`,R),z.disconnect(),m(S,_)}},[e,t]),(0,_.jsx)(`div`,{ref:n,"aria-hidden":`true`,className:`fixed inset-0 pointer-events-none z-0`})}export{S as default};