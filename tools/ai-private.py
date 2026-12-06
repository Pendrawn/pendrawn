"""Extract the Illustrator native data (AIPrivateData, zstd) of an .ai file -> text file."""
import sys,re,zstandard
d=open(sys.argv[1],'rb').read()
# AIPrivateData object list in the Illustrator piece dict
m=re.search(rb'/AIPrivateData1 (\d+) 0 R',d); ids=[int(o) for n,o in sorted(re.findall(rb"/AIPrivateData(\d+) (\d+) 0 R",d),key=lambda t:int(t[0]))]
buf=b''
for i in ids:
  mm=re.search(rb'\n'+str(i).encode()+rb' 0 obj\s*<<(.*?)>>\s*stream\r?\n',d,re.S) or re.search(rb'\r'+str(i).encode()+rb' 0 obj\s*<<(.*?)>>\s*stream\r?\n',d,re.S)
  st=mm.end();ln=int(re.search(rb'/Length (\d+)',mm.group(1)).group(1));buf+=d[st:st+ln]
p=buf.find(b'(')
raw=buf[buf.find(b'ZStandard_Data')+len(b'ZStandard_Data'):]
dec=zstandard.ZstdDecompressor().decompressobj().decompress(raw)
open(sys.argv[2],'wb').write(dec);print(len(ids),len(buf),len(dec))
