import base64,re
h=open('page.html').read();js=open('../out.js').read().replace('</script','<\\/script')
h=re.sub(r'<script type="importmap">.*?</script>\n?','',h,flags=re.S)
b=base64.b64encode(open('assets/guosan.glb','rb').read()).decode()
m='<script type="text/plain" id="m-guosan">'+b+'</script><script>globalThis.MODELS={guosan:()=>{const s=atob(document.getElementById("m-guosan").textContent),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return URL.createObjectURL(new Blob([u]))}}</script>'
a='<script type="module" src="./vr.js"></script>';assert a in h
h=h.replace(a,m+'<script type="module">'+js+'</script>');open('../index.html','w').write(h);print(len(h)//1024,'KB; leftover import.meta:','import.meta' in js)
