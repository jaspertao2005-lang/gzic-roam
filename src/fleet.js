// SI dimensions for the body envelope. Acceleration and cruise speeds are tuned for a campus-sized world.
export const fleet=[
 {id:'porsche',name:'Porsche 911 Turbo S',family:'保时捷',type:'双门跑车',color:0xc8d1d4,second:0x242c34,length:4.55,width:1.90,height:1.302,base:2.45,front:-1.24,radius:.347,speed:22.8,accel:10.6,turn:1.64,voice:73,eye:1.103,back:6.92,plate:'911 TS',spokes:10,split:true},
 {id:'ferrari',name:'Ferrari SF90 Stradale',family:'法拉利',type:'混动超跑',color:0xe41515,second:0x161718,length:4.71,width:1.972,height:1.186,base:2.65,front:-1.33,radius:.342,speed:25,accel:13.35,turn:1.69,voice:86,eye:1.022,back:7.25,plate:'SF 90',spokes:5,split:true},
 {id:'g63',name:'Mercedes-AMG G 63',family:'奔驰 G 级',type:'越野车',color:0x101218,second:0x1b1d20,length:4.634,width:1.984,height:1.971,base:2.89,front:-1.48,radius:.406,speed:17.8,accel:7.436,turn:1.338,voice:45,eye:1.639,back:8.39,plate:'G 63',spokes:12,split:true},
 {id:'tesla',name:'Tesla Fly Car',family:'特斯拉',type:'陆空概念车',color:0xe4eced,second:0x202d34,length:4.91,width:1.985,height:1.391,base:2.979,front:-1.506,radius:.364,speed:24.5,accel:12.94,turn:1.586,voice:135,eye:1.149,back:7.63,plate:'FLY 01',spokes:7},
 {id:'lambo',name:'Lamborghini Revuelto',family:'兰博基尼',type:'楔形超跑',color:0xff9500,second:0x222629,length:4.947,width:2.033,height:1.16,base:2.779,front:-1.422,radius:.351,speed:26.5,accel:13.173,turn:1.606,voice:90,eye:1.021,back:7.434,plate:'V 12',spokes:5,split:true},
 {id:'rolls',name:'Rolls-Royce Phantom',family:'劳斯莱斯',type:'双拼轿车',color:0x172c44,second:0xd0c8b8,length:5.76,width:2.014,height:1.646,base:3.553,front:-1.864,radius:.386,speed:18.62,accel:7.173,turn:1.217,voice:39,eye:1.331,back:9.374,plate:'RR 08',spokes:9},
 {id:'bugatti',name:'Bugatti Chiron',family:'布加迪',type:'双拼超跑',color:0x1061bc,second:0x101728,length:4.544,width:2.038,height:1.212,base:2.711,front:-1.337,radius:.351,speed:29.24,accel:14.31,turn:1.516,voice:61,eye:1.011,back:7.19,plate:'W 16',spokes:8,split:true},
 {id:'private',name:'Private Jet',family:'私人喷气机',type:'双发公务机',color:0xf7f3ea,second:0x213249,length:15.64,width:15.91,height:5.10,speed:53.36,accel:16.751,turn:.72,voice:92,eye:2.079,back:24.85,air:true},
 {id:'vtol',name:'GZIC Jet',family:'轻型喷气机',type:'垂直起降',color:0x12a099,second:0xf5f1e6,length:6.96,width:9.23,height:2.61,speed:39.2,accel:20,turn:1.09,voice:110,eye:1.716,back:16.2,air:true}
]
export const types=Object.fromEntries(fleet.map(v=>[v.id,v]))
export const defaultCar='ferrari',defaultJet='private'

