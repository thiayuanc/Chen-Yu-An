/* =========================================================
   作品資料（圖片沿用原站檔名，放在同一個資料夾即可）
   ========================================================= */
const CATS = [
  {key:'graphic', en:'Graphic Design', zh:'平面設計',
   desc:'海報與視覺傳達。以攝影、實物拼貼與數位合成，把社會議題轉成一眼就能讀懂的圖像。',
   descEn:'Posters and visual communication, turning social issues into images that read at a glance.'},
  {key:'video', en:'Video Installation', zh:'錄像裝置',
   desc:'影像與空間的關係。讓錄像離開螢幕，成為觀者走進去的場域。',
   descEn:'Moving image in space, taken off the screen and into a field the viewer walks into.'},
  {key:'interactive', en:'Interactive Installation', zh:'互動裝置',
   desc:'由觀者的動作完成的作品。感測、程式與實體材料之間的對話。',
   descEn:'Works completed by the viewer’s movement, between sensors, code and physical material.'},
  {key:'vj', en:'VJ Design', zh:'VJ 設計',
   desc:'現場即時影像。為音樂與空間設計的視覺系統，在演出中生成與變化。',
   descEn:'Live visuals, systems designed for music and space that change in real time.'}
];

/* slug＝作品自己的網址：works.html#work/slug，每件不能重複，上線後不要改 */
const WORKS = [
  {cat:'graphic', type:'poster', slug:'signal-for-help', zh:'540無聲求助手勢', en:'THE VIOLENCE AT HOME SIGNAL FOR HELP.', cover:'img/540/violence-trifold.jpg', detail:'',
   meta:'海報設計／印刷 297×420mm／2022。手部攝影、鎖鏈、童軍繩、透氣膠布、數位影像合成。',
   metaEn:'Poster design, print 297×420mm, 2022. Hand photography, chains, scout rope, medical tape, digital image compositing.',
   awards:[{k:'golden', url:'https://gda.appedu.com.tw/p/447/gqsgk63aapd6qxf5'},'tts'],
   hero:'img/540/violence-trifold.jpg',
   gallery:[
     {src:'img/540/violence-mockup-chain.jpg', alt:'540無聲求助手勢 海報實體：鎖鏈', wide:1},
     {src:'img/540/violence-mockup-rope.jpg', alt:'540無聲求助手勢 海報實體：童軍繩', wide:1},
     {src:'img/540/violence-mockup-tape.jpg', alt:'540無聲求助手勢 海報實體：透氣膠布', wide:1},
     {src:'img/540/violence-hand-chain.jpg', alt:'手部實拍：鎖鏈纏繞的手'},
     {src:'img/540/violence-hand-rope.jpg', alt:'手部實拍：童軍繩綑綁的手'},
     {src:'img/540/violence-hand-tape.jpg', alt:'手部實拍：透氣膠布纏繞的拳頭'}
   ]},
  {cat:'graphic', type:'poster', slug:'plastic-pollution', zh:'塑膠污染威脅海洋生物', en:'Plastic Pollution is Killing Marine Life.', cover:'cyaworks-06.jpg', hero:'img/plastic/plastic-hero.jpg', detail:'',
   meta:'海報設計／印刷 297×420mm／2022。塑膠袋攝影、數位影像合成。',
   metaEn:'Poster design, print 297×420mm, 2022. Plastic bag photography, digital image compositing.',
   gallery:[
     {src:'img/plastic/plastic-detail-head.jpg', alt:'局部：黑色塑膠袋拼成的鯨魚頭部'},
     {src:'img/plastic/plastic-detail-body.jpg', alt:'局部：半透明與黑色塑膠袋交疊的身體'},
     {src:'img/plastic/plastic-detail-tail.jpg', alt:'局部：半透明塑膠袋拼成的尾鰭'},
     {src:'img/plastic/plastic-detail-title.jpg', alt:'局部：標題 Plastic Pollution is Killing Marine Life. 與 Ocean Conservancy 資訊欄', wide:1}
   ]},
  {cat:'graphic', type:'poster', slug:'state-of-mind', zh:'境由心起', en:'It’s all depends on your heart.', cover:'cyaworks-10.jpg', detail:'',
   meta:'海報設計／印刷 297×420mm／2023。攝影、數位影像合成。',
   metaEn:'Poster design, print 297×420mm, 2023. Photography, digital image compositing.',
   awards:[{k:'golden', url:'https://gda.appedu.com.tw/p/736/dl3k53qdds8hwptj'},'tts'],
   hero:'img/heart/heart-mockup.jpg',
   gallery:[
     {src:'img/heart/heart-poster-1.jpg', alt:'境由心起 海報一（愛／受）局部', wide:1},
     {src:'img/heart/heart-poster-2.jpg', alt:'境由心起 海報二（憂／懮）局部', wide:1},
     {src:'img/heart/heart-poster-3.jpg', alt:'境由心起 海報三（忍／刃）局部', wide:1},
     {src:'img/heart/heart-process-1.jpg', alt:'製作素材：紅色毛線與圖釘'},
     {src:'img/heart/heart-process-2.jpg', alt:'製作過程：毛線與圖釘固定'},
     {src:'img/heart/heart-process-3.jpg', alt:'製作過程：毛線拉線'}
   ]},
  {cat:'graphic', type:'poster', slug:'astronaut', zh:'時間中的星際舞者', en:'ASTRONAUT', cover:'img/astro/astro-cover.jpg', hero:'img/astro/astro-hero.jpg', detail:'',
   meta:'海報設計／印刷 297×420mm／2023。數位影像合成。',
   metaEn:'Poster design, print 297×420mm, 2023. Digital image compositing.',
   gallery:[
     {src:'img/astro/astro-detail-1.jpg', alt:'局部：太空人頭盔與 NASA 徽章'},
     {src:'img/astro/astro-detail-2.jpg', alt:'局部：宇航服與月球'},
     {src:'img/astro/astro-detail-3.jpg', alt:'局部：太空人手部'},
     {src:'img/astro/astro-detail-text.jpg', alt:'局部：宇宙速度文字排版', half:1},
     {src:'img/astro/astro-detail-logo.jpg', alt:'局部：ASTRONAUT 標題字體', half:1},
     {src:'img/astro/astro-poster.jpg', alt:'時間中的星際舞者 ASTRONAUT 海報完稿', wide:1}
   ]},
  {cat:'graphic', type:'visual', slug:'illusonic-2026', zh:'關渡光藝術節主視覺「幻響 2026」', en:'2026 KuanDu Light Art Festival — ILLUSONIC', cover:'img/kuandu/kuandu-cover.jpg', hero:'img/kuandu/kuandu-kv.jpg', detail:'',
   meta:'主視覺設計／2026 關渡光藝術節。延伸應用：大型背板、A 型落地告示牌、海報、路燈旗、A3 摺頁、酷卡、活動網站、Facebook 與 Instagram 社群視覺。',
   metaEn:'Key visual, 2026 KuanDu Light Art Festival. Applications: large backdrop, A-frame sign, poster, street-lamp banners, A3 leaflet, postcards, event website, Facebook and Instagram visuals.',
   gallery:[
     {src:'img/kuandu/kuandu-detail-title.jpg', alt:'局部：幻響 2026 標題字'},
     {src:'img/kuandu/kuandu-detail-illusonic.jpg', alt:'局部：ILLUSONIC 字體與聲波線條'},
     {src:'img/kuandu/kuandu-detail-swirl.jpg', alt:'局部：聲波漩渦線條'},
     {src:'img/kuandu/kuandu-mock-banner.jpg', alt:'關渡光藝術節 路燈旗 mockup', wide:1},
     {src:'img/kuandu/kuandu-mock-folder.jpg', alt:'關渡光藝術節 A3 摺頁 mockup', wide:1},
     {src:'img/kuandu/kuandu-mock-card.jpg', alt:'關渡光藝術節 酷卡正反面 mockup', wide:1},
     {src:'img/kuandu/kuandu-mock-web.jpg', alt:'2026 關渡光藝術節 活動網站 筆電與手機 mockup', wide:1},
     {src:'img/kuandu/kuandu-mock-social.jpg', alt:'關渡光藝術節 Facebook 粉絲專頁與 Instagram 帳號 手機 mockup', wide:1},
     {label:'現場實拍', en:'On-site'},
     {src:'img/kuandu/kuandu-photo-backdrop.jpg', alt:'關渡光藝術節 戶外大型背板實拍', wide:1},
     {src:'img/kuandu/kuandu-photo-aframe.jpg', alt:'關渡光藝術節 A 型落地告示牌實拍', q:1},
     {src:'img/kuandu/kuandu-photo-poster.jpg', alt:'關渡光藝術節 海報張貼實拍', q:1},
     {src:'img/kuandu/kuandu-photo-aframe-night.jpg', alt:'關渡光藝術節 夜間告示牌實拍', q:1},
     {src:'img/kuandu/kuandu-photo-lightbox.jpg', alt:'關渡光藝術節 夜間展示實拍', q:1}
   ]},
  {cat:'graphic', type:'product', slug:'incandescence-somnambulist', zh:'cynthia© 耳機殼與吊飾', en:'INCANDESCENCE / SOMNAMBULIST', cover:'img/product/airpods-cover.jpg', hero:'img/product/charms-set.jpg', detail:'',
   meta:'產品設計／透明 AirPods 耳機殼、壓克力吊飾／2022。字體設計、包裝設計。',
   metaEn:'Product design, clear AirPods cases and acrylic charms, 2022. Lettering, packaging design.',
   gallery:[
     {src:'img/product/airpods-design-inc.jpg', alt:'INCANDESCENCE 耳機殼字體設計', half:1},
     {src:'img/product/airpods-design-som.jpg', alt:'SOMNAMBULIST 耳機殼字體設計', half:1},
     {src:'img/product/charms-hero.jpg', alt:'壓克力吊飾與耳機殼、cynthia© 紙盒', wide:1},
     {src:'img/product/airpods-photo-pack.jpg', alt:'耳機殼夾鏈袋包裝', ts:1},
     {src:'img/product/airpods-photo-boxes.jpg', alt:'cynthia© 牛皮紙盒出貨包裝', ts:1},
     {src:'img/product/airpods-photo-labels.jpg', alt:'cynthia© 品牌貼紙', ts:1}
   ]},
  {cat:'video', slug:'re-reservoir', zh:'再·蓄', en:'Re-Reservoir', cover:'img/rr/rr-cover-negative.jpg', coverPos:'left', detail:'',
   video:'img/rr/doc-v4.mp4', poster:'img/rr/doc-cover-v3.jpg',
   meta:'單頻道錄像／3 分 10 秒／2026',
   metaEn:'Single-channel video, 3 min 10 sec, 2026',
   gallery:[
     {label:'原片　3 分 10 秒', en:'Original Film'},
     {video:'img/rr/film-v2.mp4', poster:'img/rr/film-cover.jpg', alt:'再·蓄 原片'},
     {label:'錄像投影', en:'Projection'},
     {src:'img/rr/rr-viewer-film.jpg', alt:'再·蓄 展出紀錄：觀看錄像投影', wide:1},
     {src:'img/rr/rr-film-map.jpg', alt:'錄像投影：扭曲的文獻與圖樣', half:1},
     {src:'img/rr/rr-film-clock.jpg', alt:'錄像投影：錶面的掃描影像', half:1},
     {label:'展出紀錄', en:'Exhibition'},
     {src:'img/rr/rr-wall-v3.jpg', alt:'再·蓄 展出紀錄：牆面上的 A3 輸出', wide:1},
     {src:'img/rr/rr-viewer-wall.jpg', alt:'觀看牆面上的 A3 輸出', half:1},
     {src:'img/rr/rr-letter-v2.jpg', alt:'A3 輸出：明治時期公文的掃描影像', half:1},
     {src:'img/rr/rr-scan-text-v2.jpg', alt:'局部：手持掃描造成的文字扭曲', half:1},
     {src:'img/rr/rr-prints-v2.jpg', alt:'A3 輸出：扭曲的歷史影像', half:1},
     {label:'B5 文本書', en:'Artist Book'},
     {src:'img/rr/rr-book-v2.jpg', alt:'B5 文本書《再·蓄》封面', half:1},
     {src:'img/rr/rr-viewer-book.jpg', alt:'翻閱 B5 文本書', half:1},
     {src:'img/rr/book-09.jpg', alt:'《再·蓄》文本書內頁：唧筒室的掃描影像', wide:1},
     {src:'img/rr/book-13.jpg', alt:'《再·蓄》文本書內頁：光線反轉', sp:1},
     {src:'img/rr/book-17.jpg', alt:'《再·蓄》文本書內頁：尋找城市的起源', sp:1},
     {src:'img/rr/book-21.jpg', alt:'《再·蓄》文本書內頁：希臘石柱與穹頂', sp:1},
     {src:'img/rr/book-31.jpg', alt:'《再·蓄》文本書內頁：明治時期公文', sp:1},
     {src:'img/rr/book-43.jpg', alt:'《再·蓄》文本書內頁：七千公里的鋼鐵血管', sp:1},
     {src:'img/rr/book-47.jpg', alt:'《再·蓄》文本書內頁：九二一地震後扭曲的鋼管', sp:1},
     {src:'img/rr/book-59.jpg', alt:'《再·蓄》文本書內頁：蓄水池中的字跡', sp:1},
     {src:'img/rr/book-61.jpg', alt:'《再·蓄》文本書內頁：水是真正的皮膚', sp:1}
   ]},
  {cat:'video', slug:'ethereal-currents', zh:'靈息流變', en:'Ethereal Currents', cover:'img/ethereal/ethereal-06.jpg', detail:'',
   video:'img/ethereal/ethereal-currents-1min.mp4', poster:'img/ethereal/ethereal-poster.jpg',
   meta:'錄像裝置、音像表演／2025。TouchDesigner 粒子影像、手機 OSC 即時控制、投影、香爐、盤香、衣物、紅布、LED 展示燈。',
   metaEn:'Video installation and audiovisual performance, 2025. TouchDesigner particle imagery, real-time phone control over OSC, projection, incense burner, coil incense, garments, red cloth, LED display light.',
   gallery:[
     {src:'img/ethereal/ethereal-06.jpg', alt:'靈息流變 展出紀錄：投影的粒子人形與香爐', wide:1},
     {src:'img/ethereal/ethereal-10.jpg', alt:'展出紀錄：紅布上的衣物與香爐', half:1},
     {src:'img/ethereal/ethereal-05.jpg', alt:'側光照射下的煙霧', half:1},
     {src:'img/ethereal/ethereal-08.jpg', alt:'燃燒中的盤香', half:1},
     {src:'img/ethereal/ethereal-07.jpg', alt:'以手機透過 OSC 即時控制粒子影像', half:1}
   ]},
  /* unlisted:1＝不出現在分類列表，只有直接開網址才看得到 */
  {cat:'vj', slug:'off-center-resonance', zh:'非對稱共鳴', en:'Off-Center Resonance', cover:'img/ocr/itch-cover-blue.jpg', detail:'',
   coverCap:'《itch》　音樂：程典　影像：陳昱安',
   tracks:[['開場《Off-Center Resonance》','王子萱'], ['《itch》','程典'], ['《漩》','陳芊妮']],
   meta:'VJ 展演影像／2026。L 型投影（牆面與地面）、64 聲道沉浸式聲響展演。影像創作：開場（與呂孟瑾共同創作）、《itch》、《漩》。影片為節錄，畫面上半為牆面，下半為地面。',
   metaEn:'VJ performance visuals, 2026. L-shaped projection across wall and floor, 64-channel immersive sound performance. Visuals for the intro (co-created with 呂孟瑾), itch and 漩. Videos are excerpts, showing the wall above and the floor below.',
   gallery:[
     {track:'01', zh:'開場《Off-Center Resonance》', by:'音樂：王子萱　影像：陳昱安、呂孟瑾', ex:1,
      text:'開場以文字作為線索，隨節拍依序疊加 KICK、BASS、SUBBASS、GRANULAR 與 GLITCH，讓每一層聲音對應一種影像質地，最後匯集為作品名稱。',
      textEn:'The intro uses words as cues. KICK, BASS, SUBBASS, GRANULAR and GLITCH are layered in turn on the beat, each layer of sound paired with its own visual texture, before converging into the title.'},
     {video:'img/ocr/intro.mp4?v=3', full:1, poster:'img/ocr/intro-poster.jpg?v=3', alt:'非對稱共鳴 開場 影片'},
     {src:'img/ocr/intro-subbass.jpg', alt:'開場現場：紫色流體紋理延伸至地面', side:1},
     {src:'img/ocr/intro-glitch.jpg', alt:'開場現場：藍綠色光影', side:1},
     {track:'02', zh:'《itch》', by:'音樂：程典　影像：陳昱安', ex:1,
      text:'《itch》以 2000 年代的數位訊號美學回應 Techno House 的節奏，運用雜訊、掃描線與變形的人體頭像，呈現訊號持續干擾身體的狀態。',
      textEn:'itch answers a Techno House rhythm with the digital-signal aesthetics of the 2000s, using noise, scan lines and distorted human heads to show a body under constant interference.'},
     {video:'img/ocr/itch.mp4?v=3', full:1, poster:'img/ocr/itch-poster.jpg?v=3', alt:'itch 影片'},
     {src:'img/ocr/itch-lines.jpg', alt:'itch 現場：黑白訊號線條', side:1},
     {src:'img/ocr/itch-red.jpg', alt:'itch 現場：紅色數位頭像', side:1},
     {track:'03', zh:'《漩》', by:'音樂：陳芊妮　影像：陳昱安', ex:1,
      text:'《漩》以海的意象出發，光束與煙霧般的軌跡隨鼓點旋轉、擴散，回應合成器層層堆疊的聲響。',
      textEn:'漩 (vortex) begins with the image of the sea. Beams and smoke-like trails spin and spread with the drums, responding to the layered synthesizers.'},
     {video:'img/ocr/xuan.mp4?v=3', full:1, poster:'img/ocr/xuan-poster.jpg?v=3', alt:'漩 影片'},
     {src:'img/ocr/xuan-white.jpg', alt:'漩 現場：白色光束', side:1},
     {src:'img/ocr/xuan-red.jpg', alt:'漩 現場：紅色地面與光束', side:1}
   ]}
];
/* 獎項 logo（檔案放在 img/awards/） */
const AWARDS = {
  golden:{src:'img/awards/award-golden.png', alt:'金赫獎 Golden Design Award'},
  tts:{src:'img/awards/award-tts.png', alt:'TTS 台灣金星設計獎'}
};
/* 平面設計的小分類（filter）。新增作品時在 WORKS 裡寫 type:'poster' 等即可 */
const TYPES = [
  {key:'visual', en:'Visual Design', zh:'視覺設計'},
  {key:'poster', en:'Poster', zh:'海報'},
  {key:'product', en:'Product', zh:'產品'},
  {key:'photo', en:'Photography', zh:'攝影'},
  {key:'cis', en:'CIS', zh:'識別系統'}
];

