import json,math
bl=[]
def B(x,y,z,w,h,d,cor,mat='liso',txt=None):
    b=dict(x=round(x,2),y=round(y,2),z=round(z,2),w=round(w,2),h=round(h,2),d=round(d,2),cor=cor,mat=mat)
    if txt:b['txt']=txt
    bl.append(b)
cx,cz=3.5,3.0
def disco(y,h,R,cor,mat,p=.5):
    # fatias de um círculo: junta linhas de mesma largura
    f=[];z=-R
    while z<R-1e-6:
        m=min(abs(z),abs(z+p)) if z*(z+p)>0 else 0
        w=math.floor(2*math.sqrt(max(0,R*R-m*m))/p)*p
        if f and abs(f[-1][1]-w)<1e-6:f[-1][2]+=p
        else:f.append([z,w,p])
        z+=p
    for z,w,d in f:
        if w>0:B(cx-w/2,y,cz+z,w,h,d,cor,mat)
GR,CL,VD='#cfc3a8','#e0d7c1','#5f8fb0'
B(.2,0,.3,6.6,.4,5.5,'#8d9096','pedra')           # praça em degraus
B(.6,.4,.6,5.8,1.9,4.8,VD,'vidro')                 # colunas de vidro na base
for x in(.6,2.0,4.6,6.0):B(x,.4,5.3,.4,1.9,.25,CL)
B(.5,2.3,.5,6.0,.35,5.05,CL)
B(.9,2.65,.9,5.2,7.6,4.2,GR,'janelas')             # corpo quadrado
disco(2.65,10.4,2.5,CL,'janelas')                  # corpo redondo cruzando o quadrado
B(.8,10.25,.8,5.4,.25,4.4,CL)                      # 1º recuo
disco(13.05,3.3,2.0,GR,'janelas')                  # 2º
disco(16.35,2.6,1.5,CL,'janelas')                  # 3º
disco(18.95,.25,1.5,CL,'liso')
disco(19.2,2.9,1.5,'#9fd0e6','vidro')              # coroa de vidro
disco(22.1,.3,1.5,'#fff2c0','luz')
for x in(2.05,2.75,4.05,4.75):B(x,19.2,4.2 if 2.5<x<4.5 else 3.7,.15,2.9,.2,'#fff2c0','luz')
disco(22.4,.7,1.0,'#e8e2d2','liso')
B(3.42,23.1,2.9,.16,.9,.16,'#8d9096')
B(1.75,11.1,5.5,3.5,1.0,.1,'#b3222b','letreiro','MAZE BANK')
B(1.5,2.75,5.55,4.0,2.2,.1,'#101010','tela')
B(2.75,.4,5.4,1.5,1.7,.1,'#22323e','vidro')
B(1.9,2.0,5.55,3.2,.2,.45,'#b3222b')
for x in(.3,6.1):B(x,.4,5.2,.6,.3,.5,'#7a5330');B(x+.05,.7,5.25,.5,.6,.4,'#4f9648')
json.dump(bl,open('maze.json','w'));print(len(bl),max(b['y']+b['h'] for b in bl))
