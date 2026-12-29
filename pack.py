h=open('page.html').read();js=open('../out.js').read().replace('</script','<\\/script')
a='<script type="module" src="./vr.js"></script>';assert a in h
h=h.replace(a,'<script type="module">'+js+'</script>');open('../index.html','w').write(h);print(len(h)//1024,'KB; leftover import.meta:','import.meta' in js)
