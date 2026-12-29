"use strict";
/* Personagens dos episódios, desenhados em SVG num traço de quadrinho.
   Todos são desenhados olhando para a direita; quem fica à direita do palco é espelhado.
   chrCel() faz a luz e sombra: pinta a forma na cor de sombra e, recortada nela mesma, repete a
   forma deslocada na cor de luz. chrDraw() monta corpo, rosto, cabelo e expressão. */
let chrId=0;
const CHR_INK='#1a1216';
function chrCel(d,dark,light,o){
  o=o||{};const id='chr'+(++chrId);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${dark}"/><g clip-path="url(#${id})"><path d="${d}" fill="${light}" transform="translate(${o.x==null?11:o.x} ${o.y==null?-5:o.y})"/>${o.in||''}</g>${o.line===0?'':`<path d="${d}" fill="none" stroke="${CHR_INK}" stroke-width="${o.line||3}" stroke-linejoin="round"/>`}`;
}
const chrP=(d,f)=>`<path d="${d}" fill="${f}"/>`;
const chrL=(d,c,w,x)=>`<path d="${d}" fill="none" stroke="${c||CHR_INK}" stroke-width="${w||2.5}" stroke-linecap="round" stroke-linejoin="round" ${x||''}/>`;
// Tufos redondos: contorno de todos primeiro e cor por cima, para virar uma massa só.
const chrPuffs=(l,dark,light)=>l.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]+1.6}" fill="${CHR_INK}"/>`).join('')+l.map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${dark}"/>`).join('')+l.map(a=>`<path d="M${a[0]-a[2]*.45} ${a[1]-a[2]*.35}q${a[2]*.5} ${-a[2]*.55} ${a[2]} ${-a[2]*.05}" stroke="${light}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`).join('');

const CHR_FACE={
  m:'M88 92C86 60 106 44 132 46C158 48 170 68 167 94C168 102 172 108 171 117C170 131 167 143 160 157C153 170 143 176 132 175C116 173 100 160 92 138C89 124 88 108 88 92Z',
  f:'M89 92C87 60 107 45 132 47C157 49 169 68 166 94C167 102 170 108 169 116C168 129 162 142 154 155C147 166 140 170 132 169C117 166 101 153 94 134C90 122 89 108 89 92Z'
};
const CHR_BODY={
  m:'M10 304C12 250 38 224 94 204C106 218 138 218 150 204C200 216 226 244 232 304Z',
  f:'M28 304C30 254 52 226 100 207C110 219 136 219 146 207C190 220 210 248 216 304Z'
};
const CHR_NECK={m:'M99 148L97 206C108 222 138 222 148 206L145 166Z',f:'M104 146L103 208C112 220 136 220 143 208L141 162Z'};
const CHR_BROW={
  n:['M106 95C113 89 126 89 134 94','M146 94C152 89 160 90 165 95'],
  h:['M106 92C113 84 126 84 134 90','M146 90C152 84 160 85 165 91'],
  w:['M106 97C114 95 126 89 135 86','M146 86C153 89 160 93 166 97'],
  a:['M105 89C114 88 126 93 136 100','M145 100C152 93 160 89 166 90'],
  s:['M106 87C113 79 126 79 134 85','M146 85C152 79 160 80 165 86']
};
const CHR_MOUTH={
  n:'M128 151C136 155 148 155 155 150',h:'M125 147C132 160 150 160 158 146',w:'M129 156C137 150 147 150 155 155',a:'M129 154C138 151 147 151 156 153',s:'M136 150C140 146 147 146 150 150C151 158 137 159 136 150Z'
};
const CHR={
  alexandre:{g:'m',skin:['#8a4f30','#b4714a'],iris:'#5b3418',hair:['#1b110f','#49312a'],lip:'#8a4038',
    back:c=>'',
    body:c=>chrCel(CHR_BODY.m,'#c98f05','#f7c32e')
      +chrCel('M10 304C12 250 38 224 90 205C86 232 92 268 100 304Z','#1b2430','#33435a')+chrCel('M232 304C226 244 200 216 153 205C164 232 166 268 160 304Z','#1b2430','#3a4c66')
      +chrL('M90 206L74 236L92 246','#6c83a3',2)+chrL('M153 206L174 234L160 246','#6c83a3',2)+chrL('M48 304C46 284 48 268 54 254','#131a24',2.5)
      +'<path d="M112 262l14-12 14 12-14 13Z" fill="#1a1216"/><path d="M119 262l7-6 7 6-7 7Z" fill="#f7c32e"/>'
      +chrL('M94 196C98 232 148 234 152 194',CHR_INK,13)+chrL('M94 196C98 232 148 234 152 194','#3c3c46',7)
      +chrCel('M80 178C90 172 100 178 102 192C103 208 98 218 88 219C78 218 74 208 74 197C74 188 75 182 80 178Z','#22222a','#4a4a57',{x:5,y:-4})+chrCel('M148 182C158 178 166 184 167 196C167 208 162 216 154 216C147 215 144 206 144 197C144 190 145 185 148 182Z','#22222a','#4a4a57',{x:5,y:-4})
      +'<circle cx="87" cy="198" r="6" fill="#f2b705"/><circle cx="156" cy="199" r="5" fill="#f2b705"/>',
    beard:c=>chrP('M90 118C94 134 102 141 114 143C122 137 134 139 143 141C152 138 160 138 170 122C170 140 166 152 160 160C152 177 142 180 131 179C112 177 95 162 91 138Z','#2a1a17')+chrL('M108 162C114 168 122 172 130 173','#4d352d',2.2)+chrL('M146 170C151 167 155 162 158 157','#4d352d',2.2),
    front:c=>chrP('M86 108C84 92 86 80 92 72L102 80C97 90 96 100 95 112Z','#2a1a17')+chrPuffs([[88,74,12],[84,58,13],[94,42,15],[112,30,16],[134,26,16],[154,34,15],[168,50,12],[172,64,8],[102,58,14],[120,48,14],[140,46,14],[157,56,11]],'#241613','#5a3d33'),
    over:c=>'<circle cx="82" cy="130" r="3.6" fill="#f2b705" stroke="#1a1216" stroke-width="1.4"/>'},
  father:{g:'m',old:1,skin:['#8a5334','#b5774f'],iris:'#5b3418',hair:['#6d6a6c','#a9a5a4'],lip:'#8a4a40',
    body:c=>chrCel(CHR_BODY.m,'#27455f','#42708f')+chrCel('M92 206L70 226L98 256L122 226Z','#2f5470','#5588a8',{x:5})+chrCel('M151 206L174 226L148 256L122 226Z','#2f5470','#5588a8',{x:5})+chrL('M122 228L123 304','#1b3246',2.5)+'<circle cx="123" cy="264" r="3" fill="#dfe8ee"/><circle cx="123" cy="288" r="3" fill="#dfe8ee"/>',
    beard:c=>chrP('M91 124C96 136 104 142 115 144C122 138 134 140 143 141C152 139 160 139 170 124C170 141 166 152 160 160C152 177 142 180 131 179C112 177 95 162 91 142Z','#8d898a')+chrP('M122 147C130 137 141 139 145 142C150 139 157 141 162 146C153 149 134 150 122 147Z','#a9a5a4')+chrL('M112 164C118 169 124 172 130 173','#c3bfbd',2.2),
    front:c=>chrCel('M84 106C76 62 98 34 134 33C162 33 178 54 170 88C164 70 156 63 142 62C122 62 107 66 100 78C96 88 95 96 94 108Z','#6d6a6c','#a19d9c',{x:7,y:-6})+chrL('M106 56C116 46 132 43 146 46','#d0ccca',2.4)+chrL('M98 70C102 62 108 58 114 56','#d0ccca',2.2)},
  reed:{g:'m',skin:['#c98a68','#efbd98'],iris:'#3f6a86',hair:['#4a3526','#7a5a40'],lip:'#b5665a',
    body:c=>chrCel(CHR_BODY.m,'#162c4a','#28507f')+chrCel('M93 206L74 224L104 246L122 224Z','#1c3860','#3a6aa3',{x:5})+chrCel('M150 206L170 224L142 246L122 224Z','#1c3860','#3a6aa3',{x:5})+chrCel('M114 226H131L128 244L136 292L123 304L110 292L117 244Z','#0d1a2c','#1f3350',{x:4,y:0})
      +'<path d="M182 252l6 11 12 2-9 9 2 12-11-6-11 6 2-12-9-9 12-2Z" fill="#f2b705" stroke="#1a1216" stroke-width="2.4" stroke-linejoin="round"/>'+chrCel('M30 246L68 226L78 238L38 262Z','#8f6c00','#f2b705',{x:4,y:-3})+chrL('M62 304C60 290 60 280 62 270','#0f213a',2.5),
    front:c=>chrCel('M85 112C82 96 82 84 86 74L102 76C98 88 97 100 95 114Z','#4a3526','#6d4f38',{x:4})
      +chrCel('M70 66C58 36 90 12 138 13C178 15 196 36 184 60C156 46 106 46 70 66Z','#12243d','#234670',{x:8,y:-7})+chrCel('M76 84C74 72 76 66 82 62C110 48 156 46 182 60L179 76C164 68 148 66 132 67C110 68 92 74 78 88Z','#0c1829','#1b2f4b',{x:0,y:-5})
      +chrCel('M126 68C150 62 176 70 194 90C178 92 164 87 150 86C136 85 127 79 126 68Z','#0a1018','#27364c',{x:6,y:-7})+'<path d="M146 24l4 8 9 1-6 6 1 9-8-4-8 4 2-9-7-6 9-1Z" fill="#f2b705" stroke="#1a1216" stroke-width="2"/>'+chrL('M80 82C104 68 130 63 176 71','#f2b705',2.6)},
  dana:{g:'f',skin:['#d99a78','#fbd2b2'],iris:'#3f7f5c',hair:['#8e2f1c','#cf5a34'],lip:'#c14f4c',blush:1,
    back:c=>chrPuffs([[92,42,20],[104,28,14],[80,32,12]],'#a83d22','#e27a4c'),
    body:c=>chrCel(CHR_BODY.f,'#d9d3c8','#fffaf0')+chrCel('M28 304C30 254 52 226 98 208L88 236L118 304Z','#0f5450','#1f8c84')+chrCel('M216 304C210 248 190 220 148 208L160 236L130 304Z','#0f5450','#239a91')+chrL('M98 210L80 240L96 250L90 262','#0a3c39',2.5)+chrL('M148 210L168 238L154 250L160 262','#0a3c39',2.5)
      +chrL('M100 212C102 236 112 254 124 264C136 254 144 236 146 212','#f2b705',4)+'<rect x="112" y="262" width="25" height="32" rx="3" fill="#fff" stroke="#1a1216" stroke-width="2.4"/><rect x="117" y="268" width="15" height="11" fill="#1f8c84"/><path d="M117 285h15" stroke="#999" stroke-width="2.5"/>',
    front:c=>chrCel('M85 114C76 64 98 33 134 34C162 34 178 58 170 96C162 78 152 68 140 64C124 78 106 82 99 97C96 105 95 110 94 118Z','#a83d22','#d8623a',{x:7,y:-6})+chrL('M96 62C104 48 118 42 132 42','#f19a6c',2.6)+chrL('M94 80C100 70 112 66 122 62','#f19a6c',2.2)+chrL('M91 112C84 126 88 138 82 150','#cf5a34',4)+chrL('M166 84C172 96 170 106 174 114','#cf5a34',3),
    over:c=>[[112,124],[118,128],[124,124],[158,124],[163,121],[116,121]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="1.3" fill="#c0714b"/>`).join('')+'<circle cx="85" cy="133" r="3.4" fill="#fff" stroke="#1a1216" stroke-width="1.4"/>'},
  rosa:{g:'f',skin:['#a5653f','#d3946a'],iris:'#4a2a16',hair:['#1f1218','#4b2f3c'],lip:'#b53a3f',blush:1,
    back:c=>chrCel('M74 100C62 44 98 20 136 22C172 24 188 60 178 102C180 130 194 158 190 190C198 206 190 226 178 232C150 226 90 228 60 236C44 226 50 206 58 194C60 164 76 142 74 100Z','#1f1218','#35202b',{x:9,y:-4}),
    body:c=>chrCel(CHR_BODY.f,'#e2d9cc','#fff6e6')+chrCel('M28 304C30 254 52 226 98 208L94 244L110 304Z','#7a1d1c','#bf3a34')+chrCel('M216 304C210 248 190 220 148 208L154 244L138 304Z','#7a1d1c','#c8433b')+chrL('M98 210L76 232L94 246','#4f1010',2.6)+chrL('M148 210L172 232L155 246','#4f1010',2.6)+chrL('M103 262L110 296','#f0c75a',2.6,'stroke-dasharray="1 5"')+chrL('M58 304C56 288 58 274 62 264','#4f1010',2.6)
      +chrL('M106 214C112 232 134 232 140 214','#f2b705',2.6)+'<circle cx="123" cy="230" r="4.5" fill="#f2b705" stroke="#1a1216" stroke-width="1.6"/>',
    front:c=>chrCel('M84 134C72 74 94 31 136 32C166 34 182 64 171 112C168 88 158 72 142 58C126 80 104 84 99 102C95 114 96 126 98 142C88 146 84 142 84 134Z','#1f1218','#3a232e',{x:7,y:-6})+chrL('M100 58C108 46 122 40 136 41','#7a5264',2.8)+chrL('M93 84C99 74 116 68 128 60','#7a5264',2.4)+chrL('M89 104C88 116 90 126 91 134','#7a5264',2.2),
    over:c=>'<circle cx="87" cy="147" r="10" fill="none" stroke="#1a1216" stroke-width="5"/><circle cx="87" cy="147" r="10" fill="none" stroke="#f2b705" stroke-width="2.8"/>'},
  kevin:{g:'m',skin:['#dba27e','#fdd9ba'],iris:'#4b7ea8',hair:['#a8741f','#e6b349'],lip:'#c06a60',blush:1,glasses:1,
    body:c=>chrCel(CHR_BODY.m,'#d5cfc6','#ffffff')+chrCel('M40 304C44 262 58 236 90 212L122 284L118 304Z','#4a1830','#7d2f50')+chrCel('M204 304C198 262 184 236 154 210L126 284L128 304Z','#4a1830','#86355a')+chrCel('M92 206L74 222L102 240L122 224Z','#d5cfc6','#ffffff',{x:4})+chrCel('M151 206L168 222L142 240L122 224Z','#d5cfc6','#ffffff',{x:4})
      +chrCel('M121 228L98 216L98 244Z','#b88300','#f2b705',{x:3})+chrCel('M123 228L146 216L146 244Z','#b88300','#f2b705',{x:3})+'<circle cx="122" cy="229" r="5" fill="#f2b705" stroke="#1a1216" stroke-width="2"/><rect x="164" y="256" width="28" height="9" rx="2" fill="#f2b705" stroke="#1a1216" stroke-width="2"/>',
    front:c=>chrCel('M85 110C74 74 86 36 124 28C150 16 184 30 178 58C178 72 174 80 169 88C164 72 156 64 144 64C124 70 108 66 100 78C96 88 95 98 95 112Z','#b5822a','#edbd55',{x:7,y:-7})+chrL('M104 60C118 58 144 56 166 40','#fbe0a0',3)+chrL('M98 72C106 62 118 62 130 60','#c48f35',2.4)},
  mia:{g:'f',skin:['#c78560','#f1bd95'],iris:'#6b4a8c',hair:['#2b1c4c','#5a3f92'],lip:'#a8415e',blush:1,
    back:c=>chrCel('M70 102C62 42 98 20 134 22C172 24 188 60 179 106C182 132 180 150 172 164C150 158 110 160 82 172C64 156 70 130 70 102Z','#241740','#3b2868',{x:8,y:-5}),
    body:c=>chrCel(CHR_BODY.f,'#cfc6b8','#f7efdf')+[0,1,2,3].map(i=>chrL(`M${44+i*4} ${250+i*15}C84 ${240+i*14} 164 ${240+i*14} ${202-i*2} ${250+i*15}`,'#b9433f',4)).join('')+chrCel('M84 304L88 252C108 262 138 262 158 252L164 304Z','#234d2c','#3f7d49')+chrL('M90 254L82 216','#2f6138',7)+chrL('M156 254L164 216','#2f6138',7)+'<circle cx="92" cy="256" r="4" fill="#f2b705" stroke="#1a1216" stroke-width="1.6"/><circle cx="155" cy="256" r="4" fill="#f2b705" stroke="#1a1216" stroke-width="1.6"/><path d="M114 274h20v8q-1 9-10 9t-10-9Z" fill="#f7efdf"/><path d="M134 276q7 0 5 5t-6 3" stroke="#f7efdf" stroke-width="2.4" fill="none"/>',
    front:c=>chrCel('M82 134C70 72 92 31 134 32C166 33 182 62 172 100C170 90 168 86 166 83C150 87 118 88 100 84C96 100 96 128 99 152C88 152 83 144 82 134Z','#2b1c4c','#4d3580',{x:7,y:-6})+chrL('M94 62C104 48 120 42 136 42','#9a7fd6',3)+chrL('M118 86C118 76 122 66 128 58','#2b1c4c',2.2)+chrL('M144 86C146 76 146 68 144 60','#2b1c4c',2.2),
    over:c=>'<circle cx="152" cy="131" r="1.9" fill="#f2b705"/><circle cx="91" cy="150" r="3.5" fill="#f2b705" stroke="#1a1216" stroke-width="1.4"/>'},
  ben:{g:'m',old:1,skin:['#a96e50','#d79b78'],iris:'#5d7f86',hair:['#8b8782','#cfcac2'],lip:'#9a5a50',
    back:c=>chrCel('M84 84C70 112 76 150 58 182C76 196 100 186 108 160L100 92Z','#8b8782','#bdb8b0',{x:6}),
    body:c=>chrCel(CHR_BODY.m,'#3b2a20','#5f4635')+chrCel('M94 204C76 212 66 230 74 250C94 262 140 264 170 248C178 232 168 214 150 204C138 220 108 220 94 204Z','#6e1f22','#a83a36',{x:6})+chrL('M84 232C104 244 140 246 164 234','#5a1618',2.6)+chrCel('M136 246L166 240L172 290L144 294Z','#6e1f22','#a83a36',{x:4})+chrL('M74 252L98 304','#251a13',3)+chrL('M150 296L146 304','#251a13',3),
    beard:c=>chrCel('M89 116C92 134 102 141 114 143C122 136 134 139 143 141C152 137 161 137 171 120C174 146 170 164 164 176C158 196 146 210 134 214C114 208 94 180 89 148Z','#9a958e','#d8d3ca',{x:8,y:-6,line:2.6})+chrP('M118 149C128 135 141 138 145 142C150 137 160 139 166 147C155 152 134 153 118 149Z','#efeae1')+chrL('M112 164C116 178 122 190 130 200','#a8a39b',2.2)+chrL('M150 168C150 180 146 190 141 200','#a8a39b',2.2),
    front:c=>chrCel('M84 74C78 38 90 18 110 17C124 12 132 24 146 17C164 14 174 38 172 68Z','#2c211a','#4d3b2e',{x:8,y:-5})+chrCel('M83 76C80 66 81 60 83 55C110 46 146 46 172 52L173 70C146 62 110 64 83 76Z','#a87a05','#f2b705',{x:0,y:-5})+chrCel('M50 84C68 66 104 60 134 60C166 60 194 62 210 78C190 90 164 78 136 80C104 82 74 98 50 84Z','#241a14','#463528',{x:4,y:-7})+chrL('M118 24C124 32 132 34 140 28','#241a14',2.4)},
  maya:{g:'f',skin:['#5c311f','#8a5236'],iris:'#3a2012',hair:['#150d10','#3d2a2f'],lip:'#a8324e',blush:1,
    back:c=>chrPuffs([[74,112,20],[62,86,22],[66,58,23],[84,34,24],[112,20,24],[142,20,23],[168,36,21],[184,60,19],[186,86,17],[180,108,13],[100,60,34],[140,54,34]],'#1c1215','#4f373d'),
    body:c=>chrCel(CHR_BODY.f,'#15151b','#2f2f3a')+chrCel('M28 304C30 254 52 226 98 208L92 246L108 304Z','#8a1f4d','#d3447c')+chrCel('M216 304C210 248 190 220 148 208L156 246L140 304Z','#8a1f4d','#de4f87')+chrL('M98 210L78 234L94 248','#5c1233',2.6)+chrL('M148 210L170 234L156 248','#5c1233',2.6)+'<path d="M126 262l-9 17h7l-3 15 13-20h-8l4-12Z" fill="#f2b705"/>'+chrL('M62 304C60 288 60 276 64 266','#5c1233',2.6),
    front:c=>chrCel('M87 106C84 70 106 50 134 51C158 52 172 70 168 96C162 78 150 70 134 69C112 69 97 82 94 108Z','#1c1215','#33232a',{x:4,y:-5}),
    over:c=>'<circle cx="86" cy="146" r="11" fill="none" stroke="#1a1216" stroke-width="5.4"/><circle cx="86" cy="146" r="11" fill="none" stroke="#f2b705" stroke-width="3"/>'+chrCel('M78 100C88 96 95 104 95 115C95 126 88 131 80 129C73 125 72 106 78 100Z','#22222a','#50505e',{x:4,y:-4})+chrL('M84 100C82 70 100 40 128 38','#22222a',5)+chrL('M84 128C92 156 108 164 122 161',CHR_INK,4.5)+chrL('M84 128C92 156 108 164 122 161','#50505e',2)+'<circle cx="124" cy="160" r="4.6" fill="#1a1216"/>'}
,
  nina:{g:'f',skin:['#9c5f3e','#cd8f66'],iris:'#3a2415',hair:['#2a1518','#6b3140'],lip:'#b8394a',blush:1,
    back:c=>chrPuffs([[70,118,17],[64,94,19],[70,68,20],[88,46,20],[114,34,19],[142,34,18],[166,50,16],[178,72,14],[180,96,13],[100,70,30],[140,64,30]],'#3a1c22','#7d4152'),
    body:c=>chrCel(CHR_BODY.f,'#17171d','#33333f')+chrCel('M28 304C30 254 52 226 98 208L90 240L98 304Z','#a86f08','#f0b429')+chrCel('M216 304C210 248 190 220 148 208L158 240L152 304Z','#a86f08','#f5bd38')+'<circle cx="124" cy="268" r="17" fill="#0e0e12" stroke="#f7efe2" stroke-width="2.5"/><circle cx="124" cy="268" r="6" fill="#d1543f"/><circle cx="124" cy="268" r="1.8" fill="#0e0e12"/><path d="M113 262a13 13 0 0 1 8-6M135 274a13 13 0 0 1-8 6" stroke="#6b6b78" stroke-width="1.6" fill="none"/>'+chrL('M100 216C108 234 138 234 146 216','#f2b705',2.6),
    front:c=>chrCel('M87 108C82 72 104 48 134 49C160 50 174 70 168 98C162 82 150 74 134 74C112 74 98 86 94 110Z','#3a1c22','#6b3445',{x:5,y:-5})+chrCel('M82 82C86 54 112 40 136 41C160 42 174 56 173 74C160 58 146 54 132 55C108 56 94 66 88 88Z','#0f5f63','#23a0a0',{x:6,y:-5})+[[104,58],[124,49],[146,49],[163,60]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="2.2" fill="#f7efe2"/>`).join(''),
    over:c=>'<circle cx="86" cy="140" r="5" fill="#f2b705" stroke="#1a1216" stroke-width="1.6"/><circle cx="86" cy="152" r="3.4" fill="#f2b705" stroke="#1a1216" stroke-width="1.4"/>'},
  duda:{g:'m',skin:['#c78b69','#efc3a0'],iris:'#4a6b52',hair:['#5c2f18','#8f5230'],lip:'#b5665a',glasses:1,
    body:c=>chrCel(CHR_BODY.m,'#2f4a3a','#4f7a5e')+[0,1,2,3].map(i=>chrL(`M${22+i*2} ${252+i*16}C84 ${238+i*16} 160 ${238+i*16} ${220-i} ${252+i*16}`,'#203528',3)).join('')+[52,84,156,190].map(x=>chrL(`M${x} 222L${x} 304`,'#203528',3)).join('')+chrCel('M104 210L98 304H146L142 210C134 222 114 222 104 210Z','#c9c2b5','#f3ede0',{x:5})+chrL('M122 226V262','#1a1216',1.6)+'<rect x="112" y="260" width="22" height="30" rx="3" fill="#f2b705" stroke="#1a1216" stroke-width="2"/><path d="M117 270h12M117 277h8" stroke="#1a1216" stroke-width="2"/>',
    beard:c=>chrP('M90 116C94 134 102 141 114 143C122 137 134 139 143 141C152 138 160 138 170 120C172 142 168 156 162 166C154 184 142 190 131 188C112 185 95 166 90 140Z','#6d3a20')+chrL('M110 162C116 172 122 178 130 180','#a56640',2.4)+chrL('M148 174C153 170 157 164 159 158','#a56640',2.4),
    front:c=>chrCel('M85 112C82 94 84 80 90 70L102 78C98 90 97 100 95 114Z','#5c2f18','#8f5230',{x:4})+chrCel('M80 82C74 44 98 22 132 22C164 22 180 46 172 78C146 66 108 66 80 82Z','#8a2f27','#cf5540',{x:8,y:-6})+chrCel('M78 88C76 76 78 72 82 70C108 56 150 56 174 68L173 82C148 70 106 72 80 90Z','#6d231d','#a83f31',{x:0,y:-5})+[98,114,130,146,160].map(x=>chrL(`M${x} 66v10`,'#6d231d',2)).join('')},
  teo:{g:'f',skin:['#b57a52','#e6b088'],iris:'#4a2f18',hair:['#2a1a12','#5a3b28'],lip:'#b5665a',blush:1,boy:1,
    body:c=>chrCel(CHR_BODY.f,'#b3431f','#ec6d35')+chrCel('M86 210C80 232 100 248 124 248C148 248 166 232 158 210C146 226 100 226 86 210Z','#8f3216','#cf5626',{x:5})+chrL('M108 240L106 270','#fff3e0',3)+chrL('M138 240L140 266','#fff3e0',3)+chrCel('M178 184C192 178 206 184 208 200L214 304H176L172 204C171 194 172 187 178 184Z','#16323f','#2a5c70',{x:6})+chrL('M182 214H204M184 236H206','#f2b705',5)+'<circle cx="190" cy="276" r="8" fill="#f7efe2" stroke="#1a1216" stroke-width="2.4"/><circle cx="190" cy="276" r="2.600" fill="#1a1216"/>',
    front:c=>chrPuffs([[88,98,8],[90,84,9],[104,82,9],[120,79,9],[136,78,9],[151,80,8],[163,86,7]],'#33211a','#6b4a35')+chrCel('M76 84C70 42 98 18 134 19C168 20 184 46 174 82C148 66 104 66 76 84Z','#1f4f8a','#3b82cf',{x:9,y:-7})+chrCel('M74 88C73 78 76 72 82 70C110 56 152 56 176 70L175 82C148 68 106 70 78 92Z','#153a66','#2b66a8',{x:0,y:-4})+[[112,40],[134,34],[156,42]].map(a=>`<ellipse cx="${a[0]}" cy="${a[1]}" rx="6" ry="3.4" fill="#12305a"/>`).join('')+chrL('M92 92C94 124 102 154 122 172','#1a1216',4)+chrL('M92 92C94 124 102 154 122 172','#3b82cf',1.8)}
};
CHR.shadow=Object.assign({},CHR.ben,{shadow:1});

// look = personagem, cls = classes do palco, right = fica à direita (espelha), mood = n h w a s
function chrDraw(look,cls,right,mood){
  const c=CHR[look]||CHR.dana,m=CHR_BROW[mood]?mood:'n',f=CHR_FACE[c.g],girl=c.g==='f'&&!c.boy;
  const brow=c.hair[0],[s0,s1]=c.skin,lid=girl?3.6:3;
  const ear=chrCel('M94 102C84 93 74 100 76 114C78 128 86 136 95 131Z',s0,s1,{x:4,y:-2,line:2.6})+chrL('M89 108C83 105 80 111 84 118',s0,2.4);
  const wide=mood==='s'?1.14:1;
  const eyes=`<g class="ey"><g transform="translate(0 ${108-108*wide}) scale(1 ${wide})">
      <path d="M109 110C112 100 128 99 134 109C129 117 114 118 109 110Z" fill="#fff"/><circle cx="124" cy="108.6" r="6" fill="${c.iris}"/><circle cx="124.6" cy="108.6" r="3.1" fill="#120b0b"/><circle cx="127" cy="106" r="1.9" fill="#fff"/>
      <path d="M146 109C149 100 160 100 164 108C160 116 150 116 146 109Z" fill="#fff"/><circle cx="156" cy="108.4" r="5.3" fill="${c.iris}"/><circle cx="156.6" cy="108.4" r="2.8" fill="#120b0b"/><circle cx="158.4" cy="106" r="1.7" fill="#fff"/>
      ${chrL('M107 111C111 99 128 97 135 109',CHR_INK,lid)}${chrL('M145 109C149 98 160 98 165 107',CHR_INK,lid)}${girl?chrL('M108 109L102 105M111 104L106 99M164 105L168 101',CHR_INK,2.4):''}</g></g>`;
  const old=c.old?chrL('M103 117C99 119 97 122 96 125M112 122C116 124 121 124 125 122M118 78C128 75 144 75 154 79M122 84C131 82 144 82 151 85',s0,1.9):'';
  const lipLine=girl?c.lip:c.beard?'#d08a78':CHR_INK;
  const mouth=`<g transform="${c.g==='f'?'translate(17 18) scale(.86)':''}"><g class="m0">${m==='s'?`<path d="${CHR_MOUTH.s}" fill="#4a1518" stroke="${lipLine}" stroke-width="2.4"/>`:chrL(CHR_MOUTH[m],lipLine,girl||c.beard?4.6:3)+(girl||c.beard?chrL(CHR_MOUTH[m],CHR_INK,1.4):'')}${c.beard?'':chrL('M136 163C141 165 146 165 149 163',s0,2)}</g>
    <g class="m1"><path d="M129 150C137 146 149 146 155 149C152 160 134 161 129 150Z" fill="#4a1518" stroke="${lipLine}" stroke-width="2.6"/><path d="M132 150C138 148 148 148 153 150L151 152.500H134Z" fill="#fff"/></g>
    <g class="m2"><path d="M128 148C137 143 149 143 156 147C156 167 133 169 128 148Z" fill="#4a1518" stroke="${lipLine}" stroke-width="2.6"/><path d="M131 148C138 145 149 145 154 148L152 152H133Z" fill="#fff"/><path d="M135 161C139 156 147 156 150 160C146 164 139 164 135 161Z" fill="#d8605c"/></g></g>`;
  const glasses=c.glasses?`<g fill="#fff" fill-opacity=".16" stroke="${CHR_INK}" stroke-width="3"><rect x="104" y="98" width="33" height="24" rx="8"/><rect x="144" y="98" width="24" height="24" rx="8"/></g>${chrL('M137 108H144M104 106L90 104',CHR_INK,3)}`:'';
  const face=chrCel(f,s0,s1,{x:9,y:-6,in:c.blush?`<ellipse cx="112" cy="130" rx="10" ry="6" fill="${c.lip}" opacity=".24"/><ellipse cx="161" cy="129" rx="6" ry="5" fill="${c.lip}" opacity=".24"/>`:''});
  const dim=c.shadow?'<g class="chr-sh">':'<g>';
  return `<svg class="ep-who ${cls}" viewBox="0 0 240 300" aria-hidden="true"><g ${right?'transform="translate(240 0) scale(-1 1)"':''}>${dim}<g transform="translate(0 20)"><g class="hd">${c.back?c.back(c):''}</g></g>
    ${chrCel(CHR_NECK[c.g],s0,s1,{x:16,y:18,line:2.6})}<g class="bd">${c.body(c)}</g>
    <g transform="translate(0 20)"><g class="hd">${ear}${face}${old}${c.beard?c.beard(c):''}${eyes}${chrL('M144 110C147 119 155 126 153 132C151 137 143 137 139 134',c.shadow?CHR_INK:s0,2.8)}${mouth}
    ${c.front(c)}${chrL(CHR_BROW[m][0],brow,girl?4:5.4)}${chrL(CHR_BROW[m][1],brow,girl?3.6:4.8)}${glasses}${c.over?c.over(c):''}</g></g></g>
    ${c.shadow?'<g transform="translate(0 20)"><g class="ey"><path d="M112 109C117 103 127 103 132 109C127 113 117 113 112 109Z" fill="#f2b705"/><path d="M148 109C152 103 160 103 163 108C159 113 152 113 148 109Z" fill="#f2b705"/></g></g>':''}</g></svg>`;
}
