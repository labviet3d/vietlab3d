(()=>{
const parse=(c)=>{const m=c.match(/[\d.]+/g).map(Number);const k=c.startsWith('color(')?255:1;return {r:m[0]*k,g:m[1]*k,b:m[2]*k,a:m.length>3?m[3]:1}}; // color(srgb r g b / a) có kênh 0..1
const lin=(v)=>{v/=255;return v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4};
const L=(c)=>0.2126*lin(c.r)+0.7152*lin(c.g)+0.0722*lin(c.b);
const over=(f,b)=>({r:f.r*f.a+b.r*(1-f.a),g:f.g*f.a+b.g*(1-f.a),b:f.b*f.a+b.b*(1-f.a),a:1});
const bgOf=(el)=>{let layers=[];for(let e=el;e;e=e.parentElement){const c=parse(getComputedStyle(e).backgroundColor);if(c.a>0)layers.push(c);if(c.a===1)break}let base={r:255,g:255,b:255,a:1};for(const l of layers.reverse())base=over(l,base);return base};
const out=[];
const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
const seen=new Set();
while(walker.nextNode()){const t=walker.currentNode;if(!t.textContent.trim())continue;const el=t.parentElement;if(seen.has(el))continue;seen.add(el);
const cs=getComputedStyle(el);if(cs.visibility==='hidden'||cs.display==='none')continue;const r=el.getBoundingClientRect();if(r.width===0||r.height===0)continue;
let fg=parse(cs.color);let op=1;for(let e=el;e;e=e.parentElement)op*=parseFloat(getComputedStyle(e).opacity);fg.a*=op;const bg=bgOf(el);const f=over(fg,bg);
const a=L(f),b=L(bg);const ratio=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
const big=parseFloat(cs.fontSize)>=24||(parseFloat(cs.fontSize)>=18.66&&+cs.fontWeight>=700);
if(ratio<(big?3:4.5))out.push([el.tagName.toLowerCase()+'.'+String(el.className).slice(0,30),t.textContent.trim().slice(0,24),ratio.toFixed(2),cs.color,'op'+op.toFixed(2)]);}
return JSON.stringify(out.slice(0,15));
})()
