import sys,subprocess,urllib.parse
name,keys,area=sys.argv[1],sys.argv[2],(sys.argv[3] if len(sys.argv)>3 else '')
js="""const ks='%s'.split(',');const Z=1;s.add.rectangle(0,0,480,270,0x8a8a94).setOrigin(0).setDepth(9000);let x=4,y=4,rh=0;for(const k of ks){if(!s.textures.exists(k))continue;const im=s.add.image(0,0,k).setOrigin(0).setDepth(9001);if(x+im.width>478){x=4;y+=rh+4;rh=0;}im.setPosition(x,y);x+=im.width+6;rh=Math.max(rh,im.height);}"""%keys
q="id=ch30-power-conflict&run="+urllib.parse.quote(js)+(f"&area={area}" if area else '')
subprocess.run(['bash','gshot.sh',name,q])
