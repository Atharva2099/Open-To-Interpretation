import math,random,sys
L,N,G,A,R,B,D=['#14100e', '#080706', 'url(#gold)', '#a8481c', '#f2441a', '#f4ead6', '#0c0a09']
def star(x,y,r,c,op=1,k=.16):
    k*=r; return f'<path d="M{x},{y-r}L{x+k},{y-k}L{x+r},{y}L{x+k},{y+k}L{x},{y+r}L{x-k},{y+k}L{x-r},{y}L{x-k},{y-k}Z" fill="{c}" opacity="{op}"/>'
def burst(cx,cy,n,ri,ro,c,j=.2):
    return '<polygon points="'+' '.join(f'{cx+r*math.cos(a):.0f},{cy+r*math.sin(a):.0f}' for i in range(2*n) for a in [math.pi*i/n-1.57] for r in [ri if i%2 else ro*random.uniform(1-j,1)])+f'" fill="{c}"/>'
def dots(n,cs,x0=0,x1=1200,y0=0,y1=630,r=(1,2.6)):
    return ''.join(f'<circle cx="{random.uniform(x0,x1):.0f}" cy="{random.uniform(y0,y1):.0f}" r="{random.uniform(*r):.1f}" fill="{random.choice(cs)}" opacity="{random.uniform(.35,.9):.2f}"/>' for _ in range(n))
def rect(x,y,w,h,c,e=''): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}" {e}/>'
def line(d,c,w,e=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" {e}/>'
def political():
    o=dots(200,[G,B])
    cs=[G,R,B,B,R,G]; ps=[(230,170),(520,130),(860,170),(300,440),(640,470),(950,430)]
    for (x,y),c in zip(ps,cs):
        w,h=random.randint(112,132),random.randint(78,92); t=1 if x<600 else -1
        o+=f'<g><ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="{N}"/><path d="M{x-30*t},{y+h-22}L{x-78*t},{y+h+46}L{x+26*t},{y+h-8}Z" fill="{N}"/><ellipse cx="{x}" cy="{y-5}" rx="{w-13}" ry="{h-13}" fill="{c}"/>'
        for k in range(3): o+=line(f'M{x-58},{y-30+k*25}L{x+random.randint(5,62)},{y-30+k*25}',N,8)
        o+='</g>'
    return L,o+line('M60,560L1140,60',N,20)+line('M60,560L1140,60',G,9)+star(1140,60,46,B)+star(60,560,30,B)
def wolfe():
    o=dots(220,[N,G,B])
    o+=burst(330,320,15,170,270,N)+burst(330,320,15,130,215,L)+burst(870,320,15,170,270,N)+burst(870,320,15,130,215,G)
    for x,c,f in[(330,B,1),(870,N,-1)]:
        o+=f'<path d="M{x-95},{310-28*f}Q{x},{255} {x+95},{310+28*f}Q{x},{385} {x-95},{310-28*f}Z" fill="{c}"/><circle cx="{x}" cy="318" r="27" fill="{R}"/><circle cx="{x}" cy="318" r="11" fill="{N if x<600 else B}"/>'
    z='M650,10L540,300L620,300L530,625L700,250L612,250L735,10Z'
    return R,o+f'<path d="{z}" fill="{N}" stroke="{N}" stroke-width="22" stroke-linejoin="round"/><path d="{z}" fill="{B}"/>'
def trip():
    o=burst(850,250,26,150,225,R,.12)+f'<circle cx="850" cy="250" r="140" fill="{B}"/>'
    o+=f'<path d="M0,430L190,220L330,370L520,150L760,440L930,300L1200,480V630H0Z" fill="{L}"/><path d="M520,150L455,225L500,250L535,222L580,250L605,253Z" fill="{B}"/><path d="M190,220L140,276L185,290L236,270Z" fill="{B}"/>'
    o+=f'<path d="M0,540Q300,430 620,530T1200,510V630H0Z" fill="{N}"/>'
    o+=line('M90,575C330,480 420,610 640,540S880,400 1040,130',B,9,'stroke-dasharray="2 24"')
    o+=f'<path d="M1010,150L1130,62L1082,190L1062,150Z" fill="{N}"/>'
    return 'url(#leaf)',o+star(90,575,30,R)+dots(90,[G,B],y0=560)
def queens():
    o=dots(200,[G,B]); s=78; x0,y0=288,3
    q=[0,4,7,5,2,6,1,3]
    for r in range(8):
        for c in range(8): o+=rect(x0+c*s,y0+r*s,s,s,B if (r+c)%2==0 else L)
    for r,c in enumerate(q):
        x,y=x0+c*s+s/2,y0+r*s+s/2+4
        o+=f'<path d="M{x-28},{y+22}L{x-32},{y-18}L{x-14},{y+2}L{x},{y-30}L{x+14},{y+2}L{x+32},{y-18}L{x+28},{y+22}Z" fill="{G}" stroke="{N}" stroke-width="7" stroke-linejoin="round"/><circle cx="{x}" cy="{y+9}" r="5" fill="{R}"/>'
    for x,y,k in[(140,200,-14),(1060,400,12)]:
        o+=f'<g transform="translate({x},{y}) rotate({k})">'+rect(-72,-72,144,144,R,'rx="20"')+''.join(f'<circle cx="{a}" cy="{b}" r="13" fill="{B}"/>' for a in(-36,36) for b in(-36,0,36))+'</g>'
    return N,o+star(130,470,42,G)+star(1075,150,42,G)
def quiz():
    o=burst(600,330,30,250,400,D,.15)+dots(220,[G,B])
    for i,(a,c) in enumerate([(-28,R),(-14,G),(0,B),(14,G),(28,R)]):
        o+=f'<g transform="rotate({a} 600 900)">'+rect(480,110,240,340,N,'rx="22"')+rect(491,121,218,318,c,'rx="14"')
        k=N if c!=R else B
        for j in range(3): o+=line(f'M525,{330+j*30}L{random.randint(620,672)},{330+j*30}',k,8)
        o+=star(600,220,58,k if c!=B else R)+'</g>'
    return L,o
def sudoku():
    o=''; s=62; x0,y0=321,36
    o+=rect(x0-14,y0-14,9*s+28,9*s+28,N)
    random.seed(5)
    for r in range(9):
        for c in range(9):
            v=random.random(); f=B if v<.55 else L if v<.72 else G if v<.87 else R
            o+=rect(x0+c*s+2,y0+r*s+2,s-4,s-4,f)
            if f!=B or v<.16: o+=star(x0+c*s+31,y0+r*s+31,19,N if f in(G,B) else B)
    for k in(3,6): o+=rect(x0+k*s-5,y0,10,9*s,N)+rect(x0,y0+k*s-5,9*s,10,N)
    return A,burst(600,315,34,420,640,G,.1)+o
def shell():
    o=dots(240,[G,B]); cx,cy=560,340
    pts=[];t=0
    f=lambda t:(cx+9*math.exp(.19*t)*math.cos(t),cy+9*math.exp(.19*t)*math.sin(t)*.95)
    T=[i*.06 for i in range(int(17.6/.06))]
    out=[f(t) for t in T]; last=[f(t) for t in T if t>17.6-6.283]
    o+='<polygon points="'+' '.join(f'{x:.0f},{y:.0f}' for x,y in last)+f'" fill="{G}" stroke="{N}" stroke-width="26" stroke-linejoin="round"/>'
    cs=[R,G,B,G]
    t=17.5; i=0
    while t>6.4:
        a,b=f(t),f(t-6.283); m,n=f(t-.36),f(t-.36-6.283)
        o+=f'<polygon points="{a[0]:.0f},{a[1]:.0f} {m[0]:.0f},{m[1]:.0f} {n[0]:.0f},{n[1]:.0f} {b[0]:.0f},{b[1]:.0f}" fill="{cs[i%4]}" stroke="{N}" stroke-width="5"/>'; t-=.36;i+=1
    o+='<polyline points="'+' '.join(f'{x:.0f},{y:.0f}' for x,y in out)+f'" fill="none" stroke="{N}" stroke-width="13"/>'
    o+=line('M905,455L975,515L905,575',G,24)+line('M1010,578L1110,578',B,24)+star(150,120,40,G)+star(1050,130,52,B)
    return L,o
for name,fn in dict(political=political,wolfe=wolfe,trip=trip,queens=queens,quiz=quiz,sudoku=sudoku,shell=shell).items():
    random.seed(7); bg,body=fn()
    open(f'{sys.argv[1]}/{name}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200"><defs><filter id="r" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="8"/></filter><filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 .1  0 0 0 1.6 -.6"/></filter></defs><rect width="1200" height="1200" fill="{bg}"/><g transform="translate(0,285)" filter="url(#r)">{body}</g><rect width="1200" height="1200" filter="url(#g)" opacity=".28"/></svg>')
