import{E,L,M,N,O,T,a,b,i,p}from"./vendor-three.k7zPFAQt.js";import{n,t}from"./dispose.CFwMgEWx.js";var f=`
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
`,l=`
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
`,m=`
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
`,h=`
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.05, d), 2.2);
    gl_FragColor = vec4(0.88, 0.18, 0.22, glow * vAlpha);
  }
`;function g(g,_){let{quality:v,reducedMotion:y,isPhone:s,onReady:x}=_,S;try{S=t(g,{alpha:!0,maxDpr:s?1.15:v===`high`?1.6:1.25})}catch{return{dispose(){}}}let C=new M;C.fog=new p(`#050507`,.024);let w=new T(52,(g.clientWidth||1)/(g.clientHeight||1),.1,110);w.position.set(0,5.5,19);let o=s?32:v===`high`?52:40,e=new E(76,56,o,o);e.rotateX(-Math.PI/2);let D=new N({vertexShader:f,fragmentShader:l,uniforms:{uTime:{value:0},uScroll:{value:0},uPointer:{value:new L(0,0)}},wireframe:!0,transparent:!0,depthWrite:!1,blending:2}),c=new b(e,D);c.position.set(0,-5.2,-10),C.add(c);let k=s?180:v===`high`?520:260,A=new Float32Array(k*3),j=new Float32Array(k),u=new Float32Array(k);for(let E=0;E<k;E++)A[E*3]=(Math.random()-.5)*60,A[E*3+1]=(Math.random()-.5)*32+2,A[E*3+2]=(Math.random()-.5)*60-12,j[E]=Math.random()*1.4+.6,u[E]=Math.random()*Math.PI*2;let r=new a;r.setAttribute(`position`,new i(A,3)),r.setAttribute(`aScale`,new i(j,1)),r.setAttribute(`aPhase`,new i(u,1));let P=new N({vertexShader:m,fragmentShader:h,uniforms:{uTime:{value:0},uPixelRatio:{value:S.getPixelRatio()},uScroll:{value:0}},transparent:!0,depthWrite:!1,blending:2}),F=new O(r,P);C.add(F);let I={x:0,y:0,targetX:0,targetY:0},d=0,R=Math.max(document.documentElement.scrollHeight-window.innerHeight,1),z=window.innerWidth||1,B=window.innerHeight||1,V=()=>{z=window.innerWidth||1,B=window.innerHeight||1,R=Math.max(document.documentElement.scrollHeight-B,1)},H=E=>{I.targetX=(E.clientX/z-.5)*2,I.targetY=-(E.clientY/B-.5)*2},U=()=>{d=Math.max(0,Math.min(1,window.scrollY/R))};s||window.addEventListener(`mousemove`,H,{passive:!0}),window.addEventListener(`scroll`,U,{passive:!0}),window.addEventListener(`resize`,V,{passive:!0}),U();let W=new ResizeObserver(()=>{let E=g.clientWidth||window.innerWidth,L=g.clientHeight||window.innerHeight;V(),w.aspect=E/L,w.updateProjectionMatrix(),S.setSize(E,L,!1)});W.observe(g);let G=performance.now(),K=s?1e3/30:0,q=-K,J=null,Y=!1,X=!1,Z=E=>{if(Y||(J=!y&&!document.hidden?requestAnimationFrame(Z):null,K>0&&X&&E-q<K))return;q=E;let L=(E-G)*.001;D.uniforms.uTime.value=L,P.uniforms.uTime.value=L;let M=D.uniforms.uScroll.value+(d-D.uniforms.uScroll.value)*.06;D.uniforms.uScroll.value=M,P.uniforms.uScroll.value=M,I.x+=(I.targetX-I.x)*.05,I.y+=(I.targetY-I.y)*.05,D.uniforms.uPointer.value.set(I.x,I.y),w.position.x=I.x*1.4,w.position.y=5.4+I.y*.7-M*2.2,w.lookAt(0,-1.5-M*1.5,-10),S.render(C,w),X||(X=!0,x?.())},Q=()=>{document.hidden||y||J!==null||Y||(J=requestAnimationFrame(Z))};return document.addEventListener(`visibilitychange`,Q),Z(performance.now()),{dispose(){Y=!0,J!==null&&cancelAnimationFrame(J),document.removeEventListener(`visibilitychange`,Q),s||window.removeEventListener(`mousemove`,H),window.removeEventListener(`scroll`,U),window.removeEventListener(`resize`,V),W.disconnect(),n(C,S)}}}export{g as mount};