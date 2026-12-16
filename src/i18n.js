// Place names and floor data stay in Chinese in the simulation, so bookmarks,
// automatic doors and the navigation graph are independent of UI language.
export let EN=typeof document!=='undefined'&&document.documentElement.lang.startsWith('en')
export const tr=(zh,en)=>EN?en:zh
const labels={
 '华工漫游 · 广州国际校区':'SCUT Roam · Guangzhou International Campus',
 '华工漫游':'SCUT Roam','华南理工大学':'SCUT','广州国际校区':'Guangzhou International Campus',
 '华南理工大学广州国际校区三维漫游':'3D tour of South China University of Technology’s Guangzhou International Campus',
 '回到初始视角':'Reset view','重新加载':'Reload','时间与天气':'Time & weather','时间天气':'Time & weather','环境音':'Sound',
 '开启环境音':'Enable sound','关闭环境音':'Mute sound','保存无界面照片':'Save a photo without the HUD','拍照':'Photo',
 '全屏':'Full screen','设置与操作':'Settings & controls','打开校园地图':'Open campus map','校园地图':'Campus map',
 '当前位置':'Location','点击打开地图':'Open map','快速换层':'Switch floors','移动方式':'Travel mode',
 '室内导览':'Interiors','自动导览':'Guided tour','切换视角':'Camera view','隐藏界面':'Hide HUD','显示界面':'Show HUD',
 '继续导览':'Resume tour','暂停导览':'Pause tour','下一站':'Next stop','退出导览':'End tour','校园导览':'Campus tour',
 '加速':'Boost','上升':'Ascend','下降':'Descend','刹车':'Brake','刹':'Stop','关闭':'Close',
 '当前时间':'Local time','广州时间':'Guangzhou now','调整时间':'Set the time','24 时':'24 h','时间流速':'Time scale',
 '暂停':'Paused','正常':'Real time','12 倍':'12×','60 倍':'60×','240 倍':'240×','720 倍':'720×',
 '天气':'Weather','自然变化':'Auto change','画面质量':'Graphics quality','流畅':'Performance','均衡':'Balanced','高清':'High','极致':'Ultra',
 '视角灵敏度':'Look sensitivity','单击场景开启鼠标跟随':'Click to look around','步行镜头起伏':'Head bob','校园行人':'Pedestrians',
 '显示操作提示':'Show controls','显示帧率':'Show FPS','显示性能面板':'Performance monitor','键鼠操作':'Controls','回到观景点':'Reset view','锁定鼠标环视':'Lock cursor',
 '校园建筑依据公开总图和实景建模，部分尺度、景观及室内空间为近似表现。适合观景游览。':'Based on campus plans and photos. Building dimensions, landscaping and interiors are approximate.',
 '室内':'Indoors','关闭地图':'Close map','搜索地标或楼号':'Place or building code','没有找到相关地点':'No matching places',
 '点击地标前往观景点，也可直接点选地图上的位置。':'Select a landmark for a viewpoint or click anywhere on the map to travel.',
 '点选地图前往':'Pick a location on the map','游览示意图':'Visitor map',
 '楼号、书区或商铺':'Building, section or shop','搜索建筑或商铺':'Find a building or shop','未找到建筑':'No buildings found',
 '分区参考校方资料与公开平面图。陈设、门店朝向和部分楼栋布局为游览模拟。':'Based on campus guides and floor plans. Interiors, store entrances and some layouts are approximate.',
 '关闭导览':'Close guide','楼层示意图':'Floor plan','楼层示意':'Floor plan','选择楼层':'Choose a floor',
 '门外':'Outside','直达本层':'Go to floor','车库':'Garage','车库与机库':'Garage & hangar','语言':'Language','界面语言':'Language',
 '点击编号前往，也可以直接点选室内位置':'Select a number or click anywhere on the plan.',
 '晴朗':'Clear','多云':'Cloudy','阴天':'Overcast','薄雾':'Mist','小雨':'Rain','雷雨':'Storm',
 '深夜':'Late night','清晨':'Dawn','上午':'Morning','中午':'Midday','正午':'Noon','午后':'Afternoon','傍晚':'Dusk','夜晚':'Night','日落':'Sunset','夜景':'Night',
 '步行':'Walk','跑步':'Run','骑行':'Bike','驾车':'Drive','自由飞行':'Free fly','喷气背包':'Jetpack','喷气机':'Jet','游泳':'Swim','划船':'Row',
 '游动':'Swim','转向':'Steer','空格':'Space','上船':'Board','上岸':'Go ashore','划桨':'Row','停船':'Stop','下水':'Dive in',
 '移动':'Move','奔跑':'Sprint','单击':'Click','鼠标跟随':'Mouse look','视角':'View','地图':'Map','油门 / 倒车':'Drive / reverse',
 '升降':'Up / down','起降':'Take off / land','推力':'Thrust','转弯':'Turn','减速':'Slow down','缩放':'Zoom','切换载具':'Switch vehicle',
 '步行、跑步、骑行、驾车':'Walk, run, cycle, drive','自由飞行、背包、喷气机':'Fly, jetpack, jet','移动或驾驶':'Move / drive',
 '转身':'Turn','调整俯仰':'Look up / down','直达图书馆':'Library','步行换层':'Use stairs','换层':'Floors','图书馆换层':'Library floors',
 '门口自动开门，步行或跑步即可出入。':'Walk or run through a doorway to enter or leave.',
 '跟随视角':'Mouse look','单击场景':'Click','滚轮':'Wheel','升高':'Climb','降低':'Descend','垂直起降':'Take off / land','喷气机减速':'Jet brake',
 '地面车辆刹车':'Brake','切换第一、第三人称':'First / third person','导览':'Tour','返回初始视角':'Reset view',
 '设置':'Settings','关闭面板':'Close','解锁鼠标':'Release cursor','性能面板':'Performance','界面切换':'Toggle HUD',
 '车库与飞行器':'Garage & aircraft','快速切换语言':'Switch language',
 '导览结束，可以继续自由飞行':'Tour complete. You can fly freely now.',
 '游泳馆 · W 游动，1 回到池边':'Pool · W to swim, 1 to get out',
 '碧河 · 按 W 游动，9 上船，1 上岸':'Bi River · W to swim, 9 to board a boat, 1 to go ashore',
 '碧河 · 按 W 划桨，A / D 转向，1 上岸':'Bi River · W to row, A / D to steer, 1 to go ashore',
 '汽车已停在车道上 · W 前进，A / D 转向':'On the road · W to drive, A / D to steer',
 '喷气机 · 松开推力会减速悬停':'Jet · Release the throttle to hover',
 '喷气背包 · 按 E 上升，Q 下降':'Jetpack · E to climb, Q to descend',
 '已到达':'Arrived','已回到碧河':'Back at Bi River','已开启环境音':'Sound on','已关闭环境音':'Sound off',
 '当前浏览器无法开启环境音':'Sound is unavailable in this browser.','可按 F11 进入全屏':'Press F11 for full screen.',
 '照片保存失败':'Could not save the photo.','已拍照':'Photo saved','窗口内鼠标跟随 · Esc 退出':'Mouse look in this window · Esc to stop',
 '鼠标已接管视角 · Esc 释放光标':'Mouse look · Esc to release the cursor',
 '自由飞行已是无载具视角':'Free flight uses a first-person camera.','第一人称':'First person','第三人称':'Third person',
 '请选择校区内的位置':'Choose a point inside the campus.','垂直起飞':'Taking off','已悬停':'Hovering','请移到空旷的陆地上方降落':'Move over clear ground before landing.',
 '正在降落':'Landing','已降至地面':'On the ground','已着陆':'Landed','已到游览边界，转向即可返回':'Campus boundary · Turn back to return',
 '河岸 · 8 游泳，9 划船，或从桥上通过':'Riverbank · 8 to swim, 9 to row, or use a bridge',
 '前方有建筑，按 E 升高':'Building ahead · E to climb','前方有障碍，转向或按 S 后退':'Obstacle ahead · Turn or press S to reverse',
 '先倒回开阔水面，再掉头':'Back up into open water before turning.',
 '泳池边 · 按 1 上岸':'Poolside · 1 to get out','前方是岸边或桥墩 · A / D 转向，按 1 上岸':'Bank or bridge ahead · A / D to steer, 1 to go ashore',
 '无法启动三维场景。请用新版 Chrome 或 Edge 打开，并在浏览器中启用图形加速。':'3D could not start. Use a recent version of Chrome or Edge with graphics acceleration enabled.',
 '图形设备连接中断，请重新加载。':'The graphics device disconnected. Reload to reconnect.',
 '场景运行中断，请重新加载。':'Rendering stopped. Reload to try again.',
 '请用支持 WebGL 2 的浏览器打开游戏并启用 JavaScript。':'Play in a WebGL 2 browser with JavaScript enabled.'
}
const names={
 '图书馆':'Library','碧河':'Bi River','公共实验楼':'Laboratories','公共教学楼':'Teaching Building','双创中心':'Innovation Center',
 '礼仪广场':'Ceremonial Plaza','南门':'South Gate','西廊桥':'West Gallery Bridge','钟楼草坪':'Clock Tower Lawn','榕岛':'Banyan Island','兰亭':'Lan Pavilion',
 '体育馆':'Sports Center','西运动场':'West Field','学生社区':'Student Village','东区书院':'East College','西区宿舍':'West Residence Halls','学院楼':'Academic Building',
 '东廊桥':'East Gallery Bridge','校区服务中心':'Campus Services','学院庭院':'College Courtyard','东区学院楼':'East Academic Building','西北街区':'Northwest District','北门':'North Gate',
 '西岸石桥':'West Stone Bridge','西车行桥':'West Road Bridge','榕岛拱桥':'Banyan Arch Bridge','廊桥':'Gallery Bridge','西桥':'West Bridge','东桥':'East Bridge',
 '东车行桥':'East Road Bridge','兰亭栈道':'Lan Pavilion Walk','柳林栈道':'Willow Walk','河畔':'Riverbank','水岸剧场':'Riverside Theater','西岸':'West Bank','兰亭水岸':'Lan Waterfront',
 '北区校园':'North Campus','教师公寓':'Faculty Apartments','校前广场':'Entrance Plaza','北运动场':'North Field','西区球场':'West Courts','西南街区':'Southwest District','后勤服务区':'Campus Operations',
 '南门与校前广场':'South Gate & Entrance Plaza','红砖拱门':'Brick Archway','绿瓦书院':'Green-tiled College','碧河与钟楼':'Bi River & Clock Tower',
 '临水书山':'Riverside Library','体育馆与田径场':'Sports Center & Track','书院上空':'Above the Colleges','榕岛与水岸剧场':'Banyan Island & Theater','双桥映水':'Twin Bridges',
 '钟楼展室':'Clock Tower Gallery','访客服务站':'Visitor Center','学生公寓':'Student Residence','综合楼':'Campus Building','学生餐厅':'Dining Hall','鲤享书店':'Lixiang Bookstore',
 '双创中心 · 凌云街':'Innovation Center · Lingyun Street','校园建筑':'Campus Building','一楼大厅':'Lobby',
 '停车区':'Parking','展厅与古籍':'Galleries & Rare Books','中庭与咖啡':'Atrium & Café','自然科学':'Natural Sciences','社会科学':'Social Sciences','研讨与花园':'Seminar Rooms & Gardens',
 '地下车库':'Underground Parking','报告厅与中华文化馆':'Auditorium & Chinese Culture','主入口与总服务台':'Main Entrance & Information','自然科学区':'Natural Sciences',
 '社会科学区':'Social Sciences','研讨室与空中花园':'Seminar Rooms & Sky Garden','总服务台':'Information Desk','南门右侧 · 服务与咨询':'Information and assistance by the south doors',
 '智谷中庭':'Zhigu Atrium','南门 · 二层主入口':'South doors · Main entrance on 2F','新书区':'New Books','西南 · 马列经典与新书':'Southwest · Marxist classics & new arrivals',
 '传统文化区':'Traditional Culture','东南 · 传统文化':'Southeast · Traditional culture','工具书区':'Reference Books','东侧中部 · 工具书':'East wing · Reference works',
 '新工科区':'Emerging Engineering','北侧 · 新工科':'North · Emerging engineering','星巴克店外':'Starbucks Entrance','咖啡厅入口':'Café entrance',
 '阶梯阅览区':'Reading Steps','西南 · 阶梯座席与通高书墙':'Southwest · Tiered seats and a tall wall of books','音乐坊':'Music Room','西南 · 钢琴与聆听区':'Southwest · Piano and listening area',
 '开架阅览 · 中庭南端':'Open stacks by the south end of the atrium','自然科学书架':'Science Stacks','东侧 · 开架书库':'East · Open stacks','电子阅览室':'Digital Reading Room',
 '西北 · 外文图书与电子阅览':'Northwest · Foreign books and digital reading','报刊区':'Periodicals','东北 · 报纸与期刊':'Northeast · Newspapers & journals',
 '国际特藏':'International Collections','东南 · 国际特藏阅览区':'Southeast · International collections reading area','南连廊':'South Gallery','五层 · 中庭上空':'5F · Above the atrium',
 '研讨室':'Seminar Rooms','西侧 · 小组讨论间':'West · Group study rooms','办公与会议区':'Offices & Meeting Rooms','东侧 · 办公与会议空间':'East · Offices & meeting spaces',
 '空中花园':'Sky Garden','西侧 · 庭园与休息长椅':'West · Gardens and benches','一层展厅':'Exhibition Hall','主题展陈与书库':'Themed exhibits & stacks',
 '报告厅':'Auditorium','北侧 · 报告与演讲':'North · Talks and lectures','中华文化馆':'Chinese Culture Gallery','东北 · 古籍馆':'Northeast · Rare books',
 '一层书库':'Library Stacks','开架书库':'Open stacks','碧河北厅':'North Lobby','北侧入口':'North entrance','停车区与电梯厅':'Parking bays & lift lobby',
 '东楼梯':'East Stairs','步行换层 · 上楼走右侧梯段，平台处折返':'Take the right flight up and turn back at the landing.',
 '星巴克':'Starbucks','西北角咖啡厅':'Northwest corner café',
 '麦当劳':'McDonald’s','遇见小面':'Xiao Noodles','瑞幸咖啡':'Luckin Coffee','华园云鲤':'Huayuan Yunli Tea',
 '自助点餐与取餐区':'Order kiosks & pickup','重庆小面':'Chongqing noodles','饮品与休息区':'Drinks & seating',
 '西亚兴安超市':'Sunshine Market','食品、生鲜和生活百货':'Groceries, fresh food and everyday items','生活服务':'Campus shops',
 '优剪':'Youjian Salon','随身印':'Print & Copy','粤明眼镜':'Yueming Optical','小元气烘培':'Xiaoyuanqi Bakery','三味果园':'Sanwei Fruit Market',
 '剧场':'Theater','北侧 · 展演空间':'North · Performance space','圆形庭院':'Circular Courtyard','东南侧 · 下沉庭院':'Southeast · Sunken courtyard',
 '凌云街':'Lingyun Street','西北侧 · 餐饮街':'Northwest · Dining street','双创展示区':'Innovation Gallery','南侧 · 文化与创意展陈':'South · Culture & design exhibits',
 '入口大厅':'Entrance lobby','智慧教室':'Smart Classroom','教室':'Classroom','一楼 · 教学空间':'1F · Classrooms','工程实践室':'Engineering Studio',
 '一楼 · 联合实验工位':'1F · Shared lab benches','师生服务中心':'Service Desk','综合办事服务区':'Student & faculty services',
 '共享自习区':'Study Lounge','首层 · 讨论与阅读':'1F · Reading and discussion','天猫超市':'Tmall Supermarket','万家便利店':'Wanjia Store',
 '校园生活超市':'Campus supermarket','社区便利店':'Convenience store','水果屋':'Fruit Shop','水果':'Fresh fruit','乒乓球室':'Table Tennis','室内运动':'Indoor sports',
 '储物柜':'Lockers','公寓一层 · 公共储物区':'Residence lobby · Shared storage','共享客厅':'Common Room','一楼 · 休憩区':'1F · Lounge',
 '公寓大厅':'Residence Lobby','汤粉面':'Noodle Soups','岭南小炒':'Cantonese Stir-fry','烧腊饭':'Roast Meats & Rice','餐厅一层 · 取餐窗口':'Dining hall · Pickup counter',
 '鲤享文创':'Lixiang Gifts','文创与读物':'Books & gifts','书店咖啡':'Bookshop Café','咖啡与休憩':'Coffee & seating',
 '游泳馆':'Swimming Pool','D6 一楼 · 在泳池边按 8 游泳':'D6 1F · Press 8 by the pool to swim','篮球馆':'Basketball Court','D6 一楼 · 木地板球场':'D6 1F · Hardwood court',
 '小元健身':'Xiaoyuan Gym','力量训练区与跑步机':'Weights and treadmills','力量训练区':'Weight Room','综合训练器与卧推架':'Weight machines & bench press'
}
const info={
 E3:'Walk up the central staircase into the library. Sloping fins wrap the full-height Zhigu Atrium.',
 E4:'Two white arches link the banks of Bi River. Look west for Banyan Island and the open-air theater.',
 D3:'Walk past the Innovation Workshop and through the red-brick arch to find a courtyard framed by covered walks.',
 F3:'Green-tiled roofs, red-brick colonnades and an open courtyard surround the college.',
 E5:'The white gallery curves around the cultural center. Follow Lingyun Street at ground level or fly above the sunken courtyard.',
 E2:'Look north along the paving toward the library, framed by the two clock towers.',
 E1:'Follow the palm-lined avenue from the entrance plaza to Ceremonial Plaza.',
 D4:'Watch the light on the river between the columns of the covered bridge.',
 F2:'The clock keeps game time. The spire and dial light up at dusk.',
 C4:'Cross the white bridge to the island pavilion for a view of the riverside theater.',
 G4:'Fly low along the eastern bank to see boardwalks, small islands and weeping willows.',
 D6:'The sports center stands beside the north track. Look down on the lanes from the stands.',
 B2:'Jog along the west track, then continue south to the academic district.',
 D5:'Small courtyards and lawns lie between the north-bank residence halls and dining rooms.',
 F5:'Riverside residences sit just west of the faculty apartments.',
 A4:'The west residence halls run diagonally toward the west road bridge.',
 C1:'Brick façades and elevated walkways connect the teaching and research buildings.',
 F4:'Cross the eastern covered bridge and follow Bi River east to Lan Pavilion.',
 D1:'Covered walks enclose the courtyards. The palm avenue lies to the east.',
 F1:'Head east from the entrance plaza through the gallery to Campus Services.',
 C3:'Follow the gallery south through the west courtyards to the academic district.',
 G3:'Cross the eastern road bridge to join the main avenue along the campus edge.',
 A5:'Follow the curved road south to the west residence halls and Bi River.',
 E7:'Head south through the sports district to the Innovation Center.'
}
export const placeInfo=q=>EN?info[q.code]||q.info:q.info
const zh=/[\u3400-\u9fff]/
function english(text){
 if(!text||!zh.test(text))return text
 const s=text.trim()
 if(names[s]||labels[s])return names[s]||labels[s]
 let m
 if((m=s.match(/^已到达 (\S+) 附近的水域$/)))return 'On the water near '+m[1]
 if((m=s.match(/^已走出(.+)$/)))return 'Outside '+english(m[1])
 if((m=s.match(/^(.+)模式$/)))return english(m[1])+' mode'
 if((m=s.match(/^([A-Z0-9-]+)\s+(.+)$/i)))return m[1]+' '+english(m[2])
 if(s.includes('·'))return s.split(/\s*·\s*/).map(english).join(' · ')
 return text
}
export function localize(text){return EN?english(text):text}
export const normalized=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[’'.,-]/g,'')
export function searchText(...values){
 return normalized(values.flatMap(v=>[v,english(v)]).join(' '))
}
// Translate the static shell once, before the first asynchronous texture load.
// In-world signs and book covers retain their original campus lettering.
if(EN){
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  if(['SCRIPT','STYLE'].includes(n.parentNode.tagName)||!zh.test(n.nodeValue))continue
  n.nodeValue=english(n.nodeValue)
 }
 document.title=english(document.title)
 for(let element of document.querySelectorAll('[aria-label],[title],[placeholder]')){
  for(let attr of ['aria-label','title','placeholder']){
   const value=element.getAttribute(attr)
   if(value&&zh.test(value))element.setAttribute(attr,english(value))
  }
 }
}


