/** Shader cho khối dê vàng (xem goat-relief.ts). motion = (nghiêng x, nghiêng y, nhịp thở, quay đầu). */
export const vertexShader = `
 attribute vec3 pos;
 attribute vec2 slope;
 uniform mediump vec4 motion;
 varying vec2 uv;
 varying vec3 nrm;
 mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
   vec3 p=pos;
   uv=p.xy/vec2(700.,467.);
   float head=1.-smoothstep(121.,202.,p.y);
   float thorax=exp(-pow(length((p.xy-vec2(258.,212.))/100.),2.));
   float breath=motion.z;
   p.y-=thorax*breath*1.9;
   p.z+=thorax*breath*2.9;
   mat2 neck=turn(head*(motion.w*.033+motion.y*.063));
   p.xy=neck*(p.xy-vec2(263.,158.))+vec2(263.,158.);
   p-=vec3(350.,233.5,30.);
   mat2 yaw=turn(motion.x*.13+head*motion.x*.06);
   mat2 pitch=turn(motion.y*.09);
   p.xz=yaw*p.xz;
   p.yz=pitch*p.yz;
   vec3 norm=vec3(-slope,1.);
   norm.xy=neck*norm.xy;
   norm.xz=yaw*norm.xz;
   norm.yz=pitch*norm.yz;
   nrm=normalize(norm);
   gl_Position=vec4(p.x/350.,-p.y/233.5,-p.z/340.,1.-p.z/4900.);
 }`;

export const fragmentShader = `
 precision mediump float;
 uniform sampler2D gold;
 uniform mediump vec4 motion;
 uniform float blink;
 varying vec2 uv;
 varying vec3 nrm;
 void main(){
   vec4 c=texture2D(gold,uv);
   if(c.a<.08)discard;
   vec2 eye=(uv*vec2(700.,467.)-vec2(247.,81.))/vec2(8.8,4.);
   if(length(eye)<1.){
     float lid=1.-smoothstep(-.1,.1,eye.y+.96-1.98*blink);
     c.rgb=mix(c.rgb,vec3(.79,.46,.135)+vec3(.2,.155,.1)*(-eye.y),lid);
     if(length(eye-vec2(.23*motion.x-.1,.16*motion.y-.32))<.21)c.rgb+=.52*(1.-blink);
   }
   vec3 n=normalize(nrm);
   vec3 ray=reflect(vec3(0.,0.,-1.),n);
   vec3 light=normalize(vec3(-.45+motion.x*.94,-.4+motion.y*.66,.94));
   float reflection=pow(max(dot(ray,light),0.),13.);
   float sweep=1.-smoothstep(.0,.085,abs(uv.x+.21*uv.y-(.62+motion.w*.68+motion.x*.36)));
   float edge=pow(1.-abs(n.z),2.);
   c.rgb*=.96+.055*max(dot(light,n),0.);
   c.rgb+=vec3(.98,.82,.48)*(.16*reflection+.135*sweep*sweep+.16*edge);
   gl_FragColor=vec4(c.rgb,c.a);
 }`;
