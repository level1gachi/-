import json,os,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));O=os.path.join(H,'..','public','og');os.makedirs(O,exist_ok=True)
def font(w,s):
    for n in('Noto Sans CJK JP','Noto Sans CJK TC'):
        p=subprocess.run(['fc-match','-f','%{file}',f'{n}:{w}'],capture_output=True,text=True).stdout
        if p:return ImageFont.truetype(p,s)
def mascot(im,cx,cy,s):
    d=ImageDraw.Draw(im)
    d.polygon([(cx-105*s,cy+10*s),(cx-150*s,cy+210*s),(cx+150*s,cy+210*s),(cx+105*s,cy+10*s)],fill='#0b1530',outline='#2a62b8')
    d.ellipse([cx-110*s,cy-160*s,cx+110*s,cy+90*s],fill='#0b1530',outline='#2a62b8',width=4)
    d.ellipse([cx-82*s,cy-120*s,cx+82*s,cy+62*s],fill='#02040a')
    d.polygon([(cx-80*s,cy-5*s),(cx-45*s,cy+40*s),(cx,cy+52*s),(cx+45*s,cy+40*s),(cx+80*s,cy-5*s),(cx,cy+12*s)],fill='#0a1224',outline='#16305f')
    eyes=[[(cx-62*s,cy-48*s),(cx-18*s,cy-36*s),(cx-24*s,cy-16*s),(cx-66*s,cy-26*s)],[(cx+62*s,cy-48*s),(cx+18*s,cy-36*s),(cx+24*s,cy-16*s),(cx+66*s,cy-26*s)]]
    g=Image.new('RGBA',im.size,(0,0,0,0));gd=ImageDraw.Draw(g)
    for e in eyes:gd.polygon(e,fill=(90,190,255,255))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(14)));im.alpha_composite(g.filter(ImageFilter.GaussianBlur(4)))
    for e in eyes:d.polygon(e,fill='#9fdcff')
def img(m):
    im=Image.new('RGBA',(1200,630),'#05070d');px=im.load()
    for y in range(630):
        for x in range(1200):
            t=min(1,max(0,(x/1200)*0.6+(1-y/630)*0.4));px[x,y]=(int(5+10*t),int(7+26*t),int(13+60*t),255)
    glow=Image.new('RGBA',im.size,(0,0,0,0));ImageDraw.Draw(glow).ellipse([720,-40,1240,520],fill=(47,139,255,90));im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(90)))
    mascot(im,960,300,1.15);d=ImageDraw.Draw(im)
    f=font('bold',54 if len(m['t'])<28 else 46);tf=font('medium',26);bf=font('bold',38);t=m['t'];lines=[];cur=''
    for ch in t:
        if f.getlength(cur+ch)>680:lines.append(cur);cur=ch
        else:cur+=ch
    lines.append(cur);lines=lines[:4]
    if m['id']!='default':
        w=tf.getlength(m['c'])+36;d.rounded_rectangle([60,70,60+w,118],radius=24,outline='#2f8bff',width=2);d.text((78,76),m['c'],font=tf,fill='#6cc3ff')
    y=150
    for l in lines:d.text((60,y),l,font=f,fill='#e8eefc');y+=68 if len(m['t'])>=28 else 76
    d.rectangle([60,555,66,595],fill='#2f8bff');d.text((82,552),'Level1の凄腕',font=bf,fill='#e8eefc')
    return im.convert('RGB')
for m in json.load(open(os.path.join(H,'meta.json'))):img(m).save(os.path.join(O,m['id']+'.png'),optimize=True)
print('og ok')
