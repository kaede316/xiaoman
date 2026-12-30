'use strict';

// 每次返回是同一扇窗。只在绘制时计算风景，风和摆尾靠 CSS，可随时停下。
function quietView(){
  let seed=83;
  const rand=n=>((seed=seed*16807%2147483647)/2147483647)*n;
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const grad=(name,a,b)=>`<linearGradient id="qw-${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const use=(name,x,y,s=1)=>`<use href="#qw-${name}" transform="translate(${x} ${y}) scale(${s})"/>`;
  function grove(x,y,n,shade){
    const trees=repeat(n,()=>use('tree',Math.round(rand(120)),Math.round(rand(9)),(.34+rand(1.2)).toFixed(2)));
    return `<g fill="${shade}" transform="translate(${x} ${y})">${trees}</g>`;
  }

  // 错开每簇麦穗的起伏节奏，避免逐根动画。
  function field(){
    const grain=repeat(5,i=>`<path d="M0 ${-5*i}q-7-5-4-10q5 3 4 10m0-2q7-5 4-10q-5 3-4 10"/>`);
    const stalk=`<g id="qw-ear" fill="currentColor">
      <path d="M-1 0Q4-40 0-101Q7-55 1 0M1-32Q-10-63-18-66Q-8-61 1-42M1-65Q15-86 21-83Q9-81 1-54"/>
      <g transform="translate(1 -97) rotate(-7)">${grain}<path d="M0-23q-4-6 0-12q4 7 0 12"/>
      <path d="M0-22V-46M0-14L-7-39M0-16L7-35M0-6L-9-32M0-8L8-29" stroke="currentColor" stroke-width=".65"/></g></g>`;
    const row=repeat(4,i=>{
      const ears=repeat(12,j=>`<g transform="translate(${j*13} 174) rotate(${Math.round(rand(39))-19}) scale(${(.54+rand(.67)).toFixed(2)})">${use('ear',0,0)}</g>`);
      return `<g id="qw-sheaf${i}">${ears}</g>`;
    });
    const colors=['#ffdb7a','#d88e3c','#a96538','#764c36'];
    return `<svg class="qw-field" aria-hidden="true" viewBox="0 0 1600 180"><defs>${stalk}${row}</defs>
      ${colors.map((color,k)=>`<g color="${color}" opacity="${k===0 ? .86 : .94}">${repeat(12,i=>{
        const left=i*153-110+Math.round(rand(49));
        const height=Math.round(27+22*k+rand(36)-54*Math.abs(i-5)/5);
        return `<g transform="translate(${left},${height})"><g class="qw-wind" style="animation-delay:-${rand(8).toFixed(2)}s">${use('sheaf'+(i+k)%4,0,0)}</g></g>`;
      })}</g>`).join('')}</svg>`;
  }
  const hills=`<svg class="qw-hills" aria-hidden="true" viewBox="0 0 1600 360" preserveAspectRatio="none">
    <defs>${grad('ridge','#ba8b80','#ffd384')}${grad('hill','#8a706f','#f5ad60')}
      ${grad('grove','#655b52','#cb8747')}${grad('gold','#ffd272','#da8835')}
      <path id="qw-tree" d="M0 5Q-3 3-3-6Q-7-13-4-15Q-7-20-3-25Q-6-29 0-38Q6-31 4-25Q9-19 5-17Q9-11 4-8Q5-3 0 5"/>
      <g id="qw-home"><path d="M0 0v-19l10-9 29 8V0" fill="#ffe3a3"/>
        <path d="M20 0v-20h19V0" fill="#ae6650"/><path d="M-4-18 9-32h23l12 14H20L9-28Z" fill="#85514b"/>
        <path d="M7 0v-12h6V0" fill="#935842"/><path d="M25-13h4v6h-4m7 0v-6h4v6" fill="#ffd974"/></g>
    </defs>
    <path fill="url(#qw-ridge)" d="M0 0Q220 89 335 61T515 98Q550 96 582 113T683 121Q714 109 766 127T901 98Q934 101 1022 53T1145 65Q1250 38 1290 55L1460 14L1600 41V360H0Z"/>
    <path fill="url(#qw-hill)" d="M0 70Q124 65 309 128T650 143Q694 135 804 161T1061 102Q1130 86 1240 123T1600 64V360H0Z"/>
    <path fill="url(#qw-grove)" d="M0 122Q200 96 350 143T650 179Q791 197 879 175T990 163Q1175 99 1280 134T1600 95V360H0Z"/>
    <path fill="#edaa55" d="M0 177Q190 122 465 168T900 209Q1240 160 1600 235V360H0Z"/>
    ${grove(204,168,20,'#846047')}${grove(469,193,15,'#846047')}${grove(817,209,10,'#97634b')}${grove(1040,183,18,'#695342')}${grove(1160,186,25,'#695342')}
    ${use('home',504,197,.95)}${use('home',833,212,.86)}${use('home',863,215,1.32)}${use('home',898,214,.65)}
    <path fill="url(#qw-gold)" d="M0 198Q260 137 558 198T974 196Q1280 149 1600 214V360H0Z"/>
    <path fill="#d48a3d" d="M0 224Q244 180 649 229Q361 213 118 264H0ZM969 213Q1249 155 1600 238V318Z"/>
    <path fill="#ffe996" d="M823 212Q778 221 810 231T738 260Q687 277 713 299L617 303Q675 255 764 242T780 227Q773 219 823 212Z"/>
    <path fill="#c37932" d="M0 238Q423 205 796 276Q1182 188 1600 243V360H0Z"/>
    <path fill="#6b4937" d="M0 258Q577 366 943 276T1600 273V360H0Z"/>
  </svg>`;
  const cat=`<svg class="qw-cat" aria-hidden="true" viewBox="0 0 340 336">
    <defs>${grad('coat','#834533','#402d31')}${grad('tail','#523337','#302433')}</defs>
    <ellipse cx="126" cy="200" rx="124" ry="8" fill="#402733" opacity=".6"/>
    <g class="qw-tail">
      <path d="M142 185C225 165 223 230 264 242Q314 255 313 219" stroke="url(#qw-tail)" stroke-width="21" fill="none" stroke-linecap="round"/>
      <path d="M142 185C225 165 223 230 264 242Q314 255 313 219" fill="none" stroke="#94573f" stroke-width="20" stroke-dasharray="0 46 6 18 6 17 5 17 5 17 4 17 4 150"/>
    </g>
    <path fill="#ffc66b" d="M43 196Q45 176 54 151Q54 125 72 85Q39 66 53 14Q65 20 80 35L117 36L147 6Q151 42 146 55Q143 80 127 89L151 183Z"/>
    <path fill="url(#qw-coat)" d="M55 194Q56 162 59 143Q59 118 76 86Q65 84 52 64L56 66Q49 52 58 43L55 18Q71 28 81 38Q101 32 118 38L146 10Q150 27 143 49Q154 75 127 89C135 122 175 125 175 175Q175 200 140 201H48Q31 201 41 193Q45 188 55 194Z"/>
    <path fill="#c37645" d="M57 22L63 43L73 36ZM127 36L144 16L137 45ZM85 39l8 16 1-18M100 37l6 16 5-16M144 63l-23 11 21-3m-4 7-20 4 15 2M71 98q11 5 34 4l-38 5m-2 8 34-4-35 11m68-17-14 11 17-5"/>
    <path fill="#462b30" d="M151 129L123 150Q145 142 156 135M167 148L133 165Q162 161 171 156M174 167L140 183L175 175"/>
    <path fill="#f8bd6a" d="M75 86Q45 106 65 155L61 185Q89 142 78 123Q72 105 86 95Z"/>
    <path d="M58 65l-28-3m28 7-26 3m29 2-21 6" fill="none" stroke="#8f503a" stroke-width="1.5"/>
  </svg>`;
  return `<section class="quiet-window" aria-labelledby="qw-title">
    <input id="still-window" type="checkbox" aria-label="暂停画面">
    <div class="qw-scene" aria-hidden="true">
      <div class="qw-sun"></div>
      <svg class="qw-clouds" viewBox="0 0 1200 400" preserveAspectRatio="none"><path fill="currentColor" d="M0 96Q113 119 128 158Q190 145 221 187Q290 182 319 205Q470 218 502 238L0 197ZM1200 203Q1073 186 1022 222Q969 211 941 246Q889 241 869 263L652 303L1200 269ZM0 271Q32 257 64 286Q118 272 150 309L335 328L0 316Z"/></svg>
      <svg class="qw-birds" viewBox="0 0 230 120" fill="#955942"><path id="qw-bird" d="M0 10Q16 6 21 16Q27 4 42 1Q28 9 21 21Q14 12 0 10"/>${use('bird',132,36,.76)}${use('bird',90,69,1)}${use('bird',179,63,.5)}${use('bird',40,94,.6)}</svg>
      ${hills}${field()}
      <div class="qw-sill"></div>${cat}
    </div>
    <div class="qw-bar">
      <button type="button" data-action="back-quiet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4l7-7m-7 7 7 7"/></svg>返回</button>
      <label for="still-window"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="3"/><path d="M6 4v16l13-8Z"/></svg><span>暂停画面</span><span>继续播放</span></label>
      <button type="button" data-action="help">寻求帮助</button>
    </div>
    <h1 id="qw-title">今天就先到这里吧。<br>剩下的事情，<wbr>明天再说。</h1>
  </section>`;
}
