import time
h=open('page.html').read();js=open('../out.js').read().replace('</script','<\\/script')
a='<script type="module" src="./vr.js"></script>';assert a in h
h=h.replace(a,'<script type="module">'+js+'</script>');h=h.replace('__BUILT__',time.strftime('%-d %b %Y, %H:%M UTC',time.gmtime())) # so the owner can tell an old copy from a new one
open('../index.html','w').write(h);print(len(h)//1024,'KB; leftover import.meta:','import.meta' in js)
