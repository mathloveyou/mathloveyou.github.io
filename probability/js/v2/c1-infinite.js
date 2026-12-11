/* =========================================================
   《偶然》卷二 · 第一章 无穷多次（无穷样本空间）
   ---------------------------------------------------------
   幕表：
    1 firsthead  叙事              直到出现正面                       （先猜 v2.infinite.never）
    2 countable  讲解              数得完与数不完                     → 卡 w1-countable
    3 diagonal   讲解              对角线                             → 卡 w1-diag
    4 real       讲解              无穷次抛硬币 = 一个实数             → 卡 w1-real
      ＋ 长镜头「劈开线段」插在 real 之后（js/v2/films/f1-infinite.js）
    6 nouniform  悖论              随便选一个正整数                   → 卡 w1-nouniform
    7 prng       应用 · 计算机      计算机怎样"抛无穷次硬币"           （先猜 v2.infinite.ms）
    8 seed       应用 · 博弈        种子只有 40 亿个（1999 年的在线扑克）
    9 lavarand   应用 · 信息安全    一墙熔岩灯
   10 qrng       应用 · 物理学      量子随机数
   11 pi         应用 · 数论        π 的数字随机吗                     （先猜 v2.infinite.pi7）
   12 babel      应用 · 文学        巴别图书馆
   13 hilbert    趣题              希尔伯特旅馆
   14 geomproof  证明              两个证明（两节：几何级数 · 对角线论证）
   15 sizes      高观点            无穷的大小
   16 quiz       挑战（3 星）       无穷练习（六题）
   17 milestone  收获              里程碑：无穷长的输出
   色彩：样本空间 Ω、理论概率、[0, 1] 上的长度 蓝；一条具体的序列、模拟、读者的猜测 金；
         关注的事件、对角线造出的 d、警示 朱；前几位 / 区间（柱集）绿；累计和、极限 紫。
   规格见 ouran/VOLUME2.md。title / subtitle / blurb / question / outro 已定，不要改。
   ========================================================= */
(function () {
  'use strict';
  const el = U.el;
  const C = () => Theme.c;
  const LM = PR2.toyLM;
  const more = (ctx, text, els) => { if (!ctx.more(els)) els.forEach(e => text.appendChild(e)); };
  const P = md => el('p', { html: U.md(md) });
  const tx = s => U.tex(s);
  const pct = (v, d) => PR.pct(v, d);
  const SUP = s => String(s).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /** 科学计数法的纯文本写法：1.5×10⁻⁸ */
  const sciTxt = (x, d = 1) => { if (x === 0) return '0'; const e = Math.floor(Math.log10(x)); return U.fmt(x / Math.pow(10, e), d, { fixed: true }) + '×10' + SUP(e); };
  /** 先猜；锁定之后把 reveal(v) 返回的段落交给导演（存档恢复时直接接在后面） */
  function guessThen(parent, ctx, o, reveal) {
    const g = PR.guess(parent, ctx, Object.assign({}, o, {
      onLock: (v, restored) => { if (!restored) more(ctx, parent, reveal(v)); },
    }));
    if (g.locked) reveal(g.value).forEach(e => parent.appendChild(e));
    return g;
  }
  /** 一个小的 32 位哈希（示意用的混合函数，不是密码学哈希） */
  function mix32(arr, seed) {
    let h = seed >>> 0;
    for (let i = 0; i < arr.length; i++) {
      let k = Math.imul(arr[i] + i * 131, 0xcc9e2d51); k = (k << 15) | (k >>> 17); k = Math.imul(k, 0x1b873593);
      h ^= k; h = (h << 13) | (h >>> 19); h = (Math.imul(h, 5) + 0xe6546b64) | 0;
    }
    h ^= arr.length; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
    return h >>> 0;
  }

  /* π 的小数部分前 10 000 位（用梅钦公式以 BigInt 算出，并与公开的数字统计核对：
     0–9 各出现 968、1026、1021、974、1012、1046、1021、970、948、1014 次；第 762 位起六个 9） */
  const PI_DIGITS = '1415926535897932384626433832795028841971693993751058209749445923078164062862089986280348253421170679821480865132823066470938446095505822317253594081284811174502841027019385211055596446229489549303819644288109756659334461284756482337867831652712019091456485669234603486104543266482133936072602491412737245870066063155881748815209209628292540917153643678925903600113305305488204665213841469519415116094330572703657595919530921861173819326117931051185480744623799627495673518857527248912279381830119491298336733624406566430860213949463952247371907021798609437027705392171762931767523846748184676694051320005681271452635608277857713427577896091736371787214684409012249534301465495853710507922796892589235420199561121290219608640344181598136297747713099605187072113499999983729780499510597317328160963185950244594553469083026425223082533446850352619311881710100031378387528865875332083814206171776691473035982534904287554687311595628638823537875937519577818577805321712268066130019278766111959092164201989380952572010654858632788659361533818279682303019520353018529689957736225994138912497217752834791315155748572424541506959508295331168617278558890750983817546374649393192550604009277016711390098488240128583616035637076601047101819429555961989467678374494482553797747268471040475346462080466842590694912933136770289891521047521620569660240580381501935112533824300355876402474964732639141992726042699227967823547816360093417216412199245863150302861829745557067498385054945885869269956909272107975093029553211653449872027559602364806654991198818347977535663698074265425278625518184175746728909777727938000816470600161452491921732172147723501414419735685481613611573525521334757418494684385233239073941433345477624168625189835694855620992192221842725502542568876717904946016534668049886272327917860857843838279679766814541009538837863609506800642251252051173929848960841284886269456042419652850222106611863067442786220391949450471237137869609563643719172874677646575739624138908658326459958133904780275900994657640789512694683983525957098258226205224894077267194782684826014769909026401363944374553050682034962524517493996514314298091906592509372216964615157098583874105978859597729754989301617539284681382686838689427741559918559252459539594310499725246808459872736446958486538367362226260991246080512438843904512441365497627807977156914359977001296160894416948685558484063534220722258284886481584560285060168427394522674676788952521385225499546667278239864565961163548862305774564980355936345681743241125150760694794510965960940252288797108931456691368672287489405601015033086179286809208747609178249385890097149096759852613655497818931297848216829989487226588048575640142704775551323796414515237462343645428584447952658678210511413547357395231134271661021359695362314429524849371871101457654035902799344037420073105785390621983874478084784896833214457138687519435064302184531910484810053706146806749192781911979399520614196634287544406437451237181921799983910159195618146751426912397489409071864942319615679452080951465502252316038819301420937621378559566389377870830390697920773467221825625996615014215030680384477345492026054146659252014974428507325186660021324340881907104863317346496514539057962685610055081066587969981635747363840525714591028970641401109712062804390397595156771577004203378699360072305587631763594218731251471205329281918261861258673215791984148488291644706095752706957220917567116722910981690915280173506712748583222871835209353965725121083579151369882091444210067510334671103141267111369908658516398315019701651511685171437657618351556508849099898599823873455283316355076479185358932261854896321329330898570642046752590709154814165498594616371802709819943099244889575712828905923233260972997120844335732654893823911932597463667305836041428138830320382490375898524374417029132765618093773444030707469211201913020330380197621101100449293215160842444859637669838952286847831235526582131449576857262433441893039686426243410773226978028073189154411010446823252716201052652272111660396665573092547110557853763466820653109896526918620564769312570586356620185581007293606598764861179104533488503461136576867532494416680396265797877185560845529654126654085306143444318586769751456614068007002378776591344017127494704205622305389945613140711270004078547332699390814546646458807972708266830634328587856983052358089330657574067954571637752542021149557615814002501262285941302164715509792592309907965473761255176567513575178296664547791745011299614890304639947132962107340437518957359614589019389713111790429782856475032031986915140287080859904801094121472213179476477726224142548545403321571853061422881375850430633217518297986622371721591607716692547487389866549494501146540628433663937900397692656721463853067360965712091807638327166416274888800786925602902284721040317211860820419000422966171196377921337575114959501566049631862947265473642523081770367515906735023507283540567040386743513622224771589150495309844489333096340878076932599397805419341447377441842631298608099888687413260472156951623965864573021631598193195167353812974167729478672422924654366800980676928238280689964004824354037014163149658979409243237896907069779422362508221688957383798623001593776471651228935786015881617557829735233446042815126272037343146531977774160319906655418763979293344195215413418994854447345673831624993419131814809277771038638773431772075456545322077709212019051660962804909263601975988281613323166636528619326686336062735676303544776280350450777235547105859548702790814356240145171806246436267945612753181340783303362542327839449753824372058353114771199260638133467768796959703098339130771098704085913374641442822772634659470474587847787201927715280731767907707157213444730605700733492436931138350493163128404251219256517980694113528013147013047816437885185290928545201165839341965621349143415956258658655705526904965209858033850722426482939728584783163057777560688876446248246857926039535277348030480290058760758251047470916439613626760449256274204208320856611906254543372131535958450687724602901618766795240616342522577195429162991930645537799140373404328752628889639958794757291746426357455254079091451357111369410911939325191076020825202618798531887705842972591677813149699009019211697173727847684726860849003377024242916513005005168323364350389517029893922334517220138128069650117844087451960121228599371623130171144484640903890644954440061986907548516026327505298349187407866808818338510228334508504860825039302133219715518430635455007668282949304137765527939751754613953984683393638304746119966538581538420568533862186725233402830871123282789212507712629463229563989898935821167456270102183564622013496715188190973038119800497340723961036854066431939509790190699639552453005450580685501956730229219139339185680344903982059551002263535361920419947455385938102343955449597783779023742161727111723643435439478221818528624085140066604433258885698670543154706965747458550332323342107301545940516553790686627333799585115625784322988273723198987571415957811196358330059408730681216028764962867446047746491599505497374256269010490377819868359381465741268049256487985561453723478673303904688383436346553794986419270563872931748723320837601123029911367938627089438799362016295154133714248928307220126901475466847653576164773794675200490757155527819653621323926406160136358155907422020203187277605277219005561484255518792530343513984425322341576233610642506390497500865627109535919465897514131034822769306247435363256916078154781811528436679570611086153315044521274739245449454236828860613408414863776700961207151249140430272538607648236341433462351897576645216413767969031495019108575984423919862916421939949072362346468441173940326591840443780513338945257423995082965912285085558215725031071257012668302402929525220118726767562204154205161841634847565169998116141010029960783869092916030288400269104140792886215078424516709087000699282120660418371806535567252532567532861291042487761825829765157959847035622262934860034158722980534989650226291748788202734209222245339856264766914905562842503912757710284027998066365825488926488025456610172967026640765590429099456815065265305371829412703369313785178609040708667114965583434347693385781711386455873678123014587687126603489139095620099393610310291616152881384379099042317473363948045759314931405297634757481193567091101377517210080315590248530906692037671922033229094334676851422144773793937517034436619910403375111735471918550464490263655128162288244625759163330391072253837421821408835086573917715096828874782656995995744906617583441375223970968340800535598491754173818839994469748676265516582765848358845314277568790029095170283529716344562129640435231176006651012412006597558512761785838292041974844236080071930457618932349229279650198751872127267507981255470958904556357921221033346697499235630254947802490114195212382815309114079073860251522742995818072471625916685451333123948049470791191532673430282441860414263639548000448002670496248201792896476697583183271314251702969234889627668440323260927524960357996469256504936818360900323809293459588970695365349406034021665443755890045632882250545255640564482465151875471196218443965825337543885690941130315095261793780029741207665147939425902989695946995565761218656196733786236256125216320862869222103274889218654364802296780705765615144632046927906821207388377814233562823608963208068222468012248261177185896381409183903673672220888321513755600372798394004152970028783076670944474560134556417254370906979396122571429894671543578468788614445812314593571984922528471605049221242470141214780573455105008019086996033027634787081081754501193071412233908663938339529425786905076431006383519834389341596131854347546495569781038293097164651438407007073604112373599843452251610507027056235266012764848308407611830130527932054274628654036036745328651057065874882256981579367897669742205750596834408697350201410206723585020072452256326513410559240190274216248439140359989535394590944070469120914093870012645600162374288021092764579310657922955249887275846101264836999892256959688159205600101655256375678';

  Book.card({ id: 'w1-countable', chapter: 'infinite', name: '可数无穷', formula: 'A=\\{a_1,a_2,a_3,\\dots\\}\\iff A\\leftrightarrow\\mathbb N_+', desc: '能排成一列、每个元素都在某个有限位置上，叫可数。正整数、整数、有理数、所有有限长的字符串都可数；"可数 + 可数""可数 × 可数"仍可数。' });
  Book.card({ id: 'w1-diag', chapter: 'infinite', name: '康托尔对角线', formula: 'd_k=1-x_{k,k}\\ \\Rightarrow\\ d\\ne x_k\\quad(k=1,2,\\dots)', desc: '任何一列无穷 0/1 序列都漏掉 $d$：它与第 $k$ 条在第 $k$ 位不同。所以无穷 0/1 序列、[0, 1] 里的实数都不可数（康托尔 1891）。' });
  Book.card({ id: 'w1-real', chapter: 'infinite', name: '无穷次抛硬币 = 一个实数', formula: 'x=\\sum_{k\\ge1}\\frac{d_k}{2^k},\\qquad P(\\text{前 }n\\text{ 次是某某})=2^{-n}', desc: '每抛一次把区间劈成两半，无穷次之后序列收缩成 [0, 1] 里的一个点。"前 $n$ 次是某某"对应一段长 $2^{-n}$ 的区间：随机的无穷序列 = [0, 1] 上均匀取点。' });
  Book.card({ id: 'w1-nouniform', chapter: 'infinite', name: '没有正整数上的均匀分布', formula: 'P(\\{n\\})\\equiv c\\ \\Rightarrow\\ \\sum_{n\\ge1}P(\\{n\\})\\in\\{0,\\infty\\}\\ne1', desc: '每个正整数概率都相同是不可能的：可数可加要求它们加起来是 1。不均匀的可以，如 $P(\\{n\\})=1/2^n$。' });

  if (!document.getElementById('css-v2-infinite')) {
    document.head.appendChild(el('style', { id: 'css-v2-infinite', text: [
      '.v2i-q .num-input { margin: .2em 0 .4em; }',
      '.v2i-input { width: 100%; max-width: 320px; padding: 7px 11px; border: 1px solid var(--rule); border-radius: 10px; background: var(--panel); color: var(--ink); font: 500 14px/1.4 var(--mono, ui-monospace, monospace); }',
      '.v2i-input:focus { outline: none; border-color: var(--ink-2); }',
      '.v2i-row { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }',
    ].join('\n') }));
  }

  /* ---------- 平方取中法（4 位） ---------- */
  const msNext = x => Math.floor(x * x / 100) % 10000;
  /** 种子 s 的序列：直到出现第一个重复值；返回 { seq, rep（重复值第一次出现的下标） } */
  function msRun(s) {
    const seen = new Map(), seq = [];
    let x = s;
    while (!seen.has(x)) { seen.set(x, seq.length); seq.push(x); x = msNext(x); }
    return { seq, rep: seen.get(x), next: x };
  }
  let MS_STATS = null;
  function msStats() {
    if (MS_STATS) return MS_STATS;
    const steps = new Int16Array(10000), cyc = new Set();
    let tot = 0, mx = 0;
    for (let s = 0; s < 10000; s++) {
      const R = msRun(s); steps[s] = R.seq.length; tot += R.seq.length; mx = Math.max(mx, R.seq.length);
      cyc.add(Math.min(...R.seq.slice(R.rep)));
    }
    MS_STATS = { steps, avg: tot / 10000, max: mx, cycles: [...cyc].sort((a, b) => a - b) };
    return MS_STATS;
  }

  Book.chapter({
    id: "infinite",
    title: "无穷多次",
    subtitle: "无穷样本空间",
    blurb: "有的无穷数得完，有的数不完；无穷次抛硬币，就是随机取一个实数。",
    question: "一直抛硬币，直到出现正面为止。**\"永远不出现正面\"的概率是多少？它可能发生吗？**",
    outro: "无穷长的输出数不完，每一条的概率都是 0。下一章，我们问：那还能问哪些事件的概率？",
    scenes: [
      /* ================= 1 叙事：直到出现正面 ================= */
      {
        id: 'firsthead', kind: 'story', title: '直到出现正面',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '抛一枚公平的硬币：出现正面就停，是反面就再抛。整个过程写下来，可能是"正"，可能是"反正"，也可能是"反反反正"。',
            '把所有可能的结果排成一列：$$\\cP{\\Omega}=\\{\\text{正},\\ \\text{反正},\\ \\text{反反正},\\ \\text{反反反正},\\ \\dots\\}$$',
            '这是本书第一次遇到**无穷**的样本空间。结果有无穷多个，却能一个一个数下去：第 $k$ 个是"先 $k-1$ 次反面、再一次正面"，概率 $\\cP{1/2^k}$。',
            '把它们加起来：$\\tfrac12+\\tfrac14+\\tfrac18+\\cdots=1$。总和恰好是 1，可有一个结果不在这一列里：**永远都是反面**。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.infinite.never', label: '"永远不出现正面"——它的概率是多少？',
            choices: [
              { label: '0，而且不可能发生', value: 'zero-no' },
              { label: '0，但并非不可能', value: 'zero-yes' },
              { label: '极小的正数', value: 'tiny' },
              { label: '没法谈概率', value: 'none' },
            ],
          }, v => [
            P((v === 'zero-yes' ? '你选的正是本章的答案。' : '记下了。') + '先算概率："永远是反面"意味着前 $n$ 次都是反面，而前 $n$ 次都是反面的概率是 $1/2^n$。'),
            P('所以它的概率不超过 $\\tfrac12,\\tfrac14,\\tfrac18,\\dots$ 中的**每一个**数，又不小于 0——只能**恰好是 0**。'),
            P('"可能发生吗"更微妙。上面那一列里根本没有它；可把样本空间写成**所有无穷长的正反序列**（第四幕），"反反反……"就是其中实实在在的一条，只是概率为 0。这一章要把这样的样本空间说清楚。'),
          ]);

          const K = 10;
          let r = PR.rng(1), rounds = 0, longest = 0, last = '';
          const counts = new Array(K + 2).fill(0);
          const oneRound = () => { let k = 1; while (r() >= 0.5 && k < 400) k++; return k; };
          const F = W.figure(fig, { title: '抛到正面为止：一共抛了几次', legend: [['blue', '理论 $1/2^k$'], ['gold', '模拟的频率'], ['accent', '永远反面']] });
          const p = new Plot(F.body, {
            xmin: 0.2, xmax: K + 2.6, ymin: -0.08, ymax: 0.58, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), xs = U.range(K).map(i => i + 1);
              PR.bars(p, { xs, theory: xs.map(k => Math.pow(2, -k)), sample: rounds ? xs.map(k => counts[k] / rounds) : null });
              PR.bars(p, { xs: [K + 1], theory: [Math.pow(2, -K)], sample: rounds ? [counts[K + 1] / rounds] : null });
              p.seg(0.4, 0, K + 2.5, 0, { color: c.axis, width: 1, glow: false });
              xs.forEach(k => p.label(String(k), k, -0.035, { size: 11.5, num: true, color: c.muted, align: 'center' }));
              p.label('>' + K, K + 1, -0.035, { size: 11.5, num: true, color: c.muted, align: 'center' });
              p.label('∞', K + 2, -0.035, { size: 14, color: c.accent, align: 'center' });
              p.dot(K + 2, 0, { r: 4.5, color: c.accent });
              p.label('永远反面', K + 2, 0.05, { size: 11, color: c.accent, align: 'center' });
              p.label('抛的次数 k', 0.5, 0.54, { size: 11, color: c.muted });
            },
          });
          PR.simPanel(F.controls, {
            verb: '做', steps: [1, 10, 100, 10000],
            onStep(m) {
              for (let t = 0; t < m; t++) { const k = oneRound(); counts[Math.min(k, K + 1)]++; longest = Math.max(longest, k); if (t === m - 1) last = '反'.repeat(k - 1) + '正'; }
              rounds += m; upd();
            },
            onReset() { counts.fill(0); rounds = 0; longest = 0; last = ''; r = PR.rng(PR.seed()); upd(); },
          });
          F.setCaption('第 $k$ 根柱的理论高度是 $1/2^k$。最右边的"∞"是"永远反面"：做多少轮，它都一次也不出现。');
          const ro = W.readouts(fig);
          const rN = W.readout('已做', { parent: ro, color: 'gold' });
          const rL = W.readout('最长的一轮', { parent: ro });
          const rLast = W.readout('最近一轮', { parent: ro });
          const rInf = W.readout('永远没停', { parent: ro, color: 'accent' });
          function upd() {
            rN.set(PR.big(rounds) + ' 轮'); rL.set(rounds ? longest + ' 次' : '—');
            rLast.set(last ? (last.length > 9 ? '…' + last.slice(-8) : last) : '—'); rInf.set('0 轮');
            p.request();
          }
          upd();
        },
      },

      /* ================= 2 讲解：数得完与数不完 ================= */
      {
        id: 'countable', kind: 'lesson', title: '数得完与数不完',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '第一幕把无穷多个概率一项一项加了起来。可无穷有大有小：有的能排成一列逐项相加，有的根本排不成一列。' });
          U.paras(text, [
            '"排成一列"是说：给每个元素发一个号码 1, 2, 3, …，**每个元素都在某个有限的位置上**，不重不漏。能这样排的无穷集合叫**可数**的。',
            '正整数本来就是一列。整数两头都没有尽头，可以来回跳着排：$0,1,-1,2,-2,\\dots$；$-1000$ 排在第 2001 位。',
          ]);
          W.keybox(text, { title: '可数无穷', tex: 'A=\\{a_1,a_2,a_3,\\dots\\}\\iff A\\text{ 与 }\\mathbb N_+\\text{ 一一对应}', note: '有限集与可数无穷集合合称"至多可数"。' });
          U.paras(text, [
            '有理数看上去多得多：任意两个有理数之间还有无穷多个。19 世纪 70 年代，康托尔证明了它们也能排成一列。常见的排法见右图：$p/q$ 放在第 $p$ 列、第 $q$ 行，沿斜线来回走，没约分的（如 $2/4$）跳过。',
          ]);
          W.quiz(text, {
            q: '第一幕的样本空间 $\\{\\text{正},\\text{反正},\\text{反反正},\\dots\\}$ 可数吗？',
            options: ['可数', '不可数：它有无穷多个'], answer: 0, cols: 2,
            explain: '第 $k$ 个就是"$k-1$ 次反面、再一次正面"。无穷不等于不可数；它天生排成一列，概率才能一项一项加。',
            onResult: ok => { if (ok) ctx.award('w1-countable'); },
          });

          const GN = 9, path = [];
          for (let s = 2; s <= GN + 1; s++) {
            const row = [];
            for (let a = 1; a < s; a++) row.push([a, s - a]);
            if (s % 2 === 0) row.reverse();
            row.forEach(([a, b]) => path.push({ p: a, q: b, red: PR.gcd(a, b) === 1 }));
          }
          let NQ = 0;
          path.forEach(o => { if (o.red) o.idx = ++NQ; });
          const at = (a, b) => path.find(o => o.p === a && o.q === b);
          const zOf = n => (n % 2 === 0 ? n / 2 : -(n - 1) / 2);
          let mode = 'q', nQ = 8, nZ = 7;
          const VQ = [0.3, GN + 0.7, -(GN + 0.7), -0.3], VZ = [-8.6, 8.6, -2.2, 3.4];
          const F = W.figure(fig, { title: '排成一列', legend: [['blue', '还没排到'], ['gold', '已经排到'], ['accent', '第 $n$ 个']] });
          const p = new Plot(F.body, {
            xmin: VQ[0], xmax: VQ[1], ymin: VQ[2], ymax: VQ[3], equal: true, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C();
              if (mode === 'q') {
                const upto = path.findIndex(o => o.idx === nQ);
                const pts = path.slice(0, upto + 1).map(o => [o.p, -o.q]);
                if (pts.length > 1) p.path(pts, { color: Theme.a(c.gold, 0.75), width: 1.6, glow: false });
                for (let a = 1; a <= GN; a++) for (let b = 1; b <= GN; b++) {
                  const o = at(a, b), i = o ? path.indexOf(o) : 1e9;
                  const done = i <= upto, cur = i === upto, red = PR.gcd(a, b) === 1;
                  const col = cur ? c.accent : !red ? Theme.a(c.muted, done ? 0.75 : 0.4) : done ? c.gold : Theme.a(c.blue, 0.85);
                  if (cur) p.dot(a, -b, { r: 13, color: Theme.a(c.accent, 0.25), ring: 0, glow: false });
                  p.label(a + '/' + b, a, -b, { size: cur ? 13 : 11.5, num: true, color: col, align: 'center', weight: cur ? '700' : '500' });
                  if (!red && done) p.seg(a - 0.3, -b, a + 0.3, -b, { color: Theme.a(c.muted, 0.8), width: 1, glow: false });
                }
                p.label('p →', GN + 0.45, -0.45, { size: 10.5, color: c.muted, align: 'right' });
                p.label('q ↓', 0.35, -GN - 0.45, { size: 10.5, color: c.muted });
              } else {
                p.seg(-8.4, 0, 8.4, 0, { color: c.axis, width: 1.2, glow: false });
                for (let z = -8; z <= 8; z++) {
                  p.seg(z, -0.12, z, 0.12, { color: c.axis, width: 1, glow: false });
                  p.label(String(z), z, -0.55, { size: 11.5, num: true, color: c.muted, align: 'center' });
                }
                for (let n = 1; n < nZ; n++) {
                  const a = zOf(n), b = zOf(n + 1), m = (a + b) / 2, rr = Math.abs(b - a) / 2;
                  p.param(t => m + rr * Math.cos(t), t => rr * Math.sin(t) * 0.55, 0, Math.PI, { color: Theme.a(c.gold, 0.7), width: 1.6, glow: false, n: 60 });
                }
                for (let n = 1; n <= Math.min(nZ, 17); n++) {
                  const z = zOf(n), cur = n === nZ;
                  p.dot(z, 0, { r: cur ? 7 : 4.5, color: cur ? c.accent : c.gold });
                  p.label(String(n), z, 0.42 + (cur ? 0.1 : 0), { size: cur ? 13 : 10.5, num: true, color: cur ? c.accent : c.gold, align: 'center' });
                }
                p.label('上面的小字：排在第几位', -8.4, 3.05, { size: 11, color: c.muted });
              }
            },
          });
          const sQ = W.slider({ label: '$n$', min: 1, max: NQ, step: 1, value: nQ, color: 'accent', onInput: v => { nQ = v; if (v >= 20) ctx.award('w1-countable'); upd(); } });
          const sZ = W.slider({ label: '$n$', min: 1, max: 17, step: 1, value: nZ, color: 'accent', onInput: v => { nZ = v; upd(); } });
          const seg = W.seg([{ label: '正有理数', value: 'q' }, { label: '整数', value: 'z' }], { value: mode, onChange: v => { mode = v; const V = v === 'q' ? VQ : VZ; p.setView(V[0], V[1], V[2], V[3]); upd(); } });
          F.controls.append(seg, sQ, sZ);
          F.setCaption('沿斜线来回走，每个正有理数迟早被走到：$p/q$ 最晚在第 $p+q-1$ 条斜线上。加上 0 和负数，像整数那样交替插进去即可。');
          const ro = W.readouts(fig);
          const rN = W.readout('第 $n$ 个', { parent: ro, color: 'accent' });
          const rV = W.readout('是', { parent: ro, color: 'accent' });
          const rS = W.readout('走过的格点（含跳过的）', { parent: ro, color: 'gold' });
          function upd() {
            sQ.style.display = mode === 'q' ? '' : 'none'; sZ.style.display = mode === 'z' ? '' : 'none';
            if (mode === 'q') {
              const o = path.find(x => x.idx === nQ);
              rN.set(String(nQ)); rV.set(tx('\\tfrac{' + o.p + '}{' + o.q + '}')); rS.set(String(path.indexOf(o) + 1));
            } else { rN.set(String(nZ)); rV.set(tx(String(zOf(nZ)))); rS.set('—'); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 3 讲解：对角线 ================= */
      {
        id: 'diagonal', kind: 'lesson', title: '对角线',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '把"所有无穷长的正反序列"放在一起，也就是无穷次抛硬币的全部结果。它们还能排成一列吗？' });
          U.paras(text, [
            '用 1 表示正、0 表示反。假设有人声称把所有无穷 0/1 序列排好了：$x_1,x_2,x_3,\\dots$。',
            '1891 年，康托尔给出一个办法，专门造出清单漏掉的那一条 $\\cA{d}$：**第 $k$ 位取 $x_k$ 第 $k$ 位的反面**。',
            '于是 $d$ 与 $x_1$ 在第 1 位不同，与 $x_2$ 在第 2 位不同……与每一条都至少差一位。$d$ 不在清单里——可清单本该包含一切。',
          ]);
          W.keybox(text, { title: '对角线论证', tex: '\\cA{d_k}=1-x_{k,k}\\ \\Longrightarrow\\ \\cA{d}\\ne x_k\\quad(k=1,2,3,\\dots)', note: '所以无穷 0/1 序列**不可数**：任何一张清单都排不完。' });
          U.paras(text, [
            '右图你来当那个"排好了"的人：点格子改清单（只画出每条的前 8 位）。底下的 $d$ 跟着变，却总与每一行在对角线上不同。',
            '再试试"把 $d$ 加进清单"：清单一变，对角线跟着变，新的 $d$ 又不在里面。',
          ]);

          const R = 8;
          let rows = [], adds = 0;
          function fill(s) { const r = PR.rng(s); rows = U.range(R + 6).map(() => U.range(R).map(() => r.int(2))); }
          fill(1891);
          const dOf = () => U.range(R).map(k => 1 - rows[k][k]);
          const F = W.figure(fig, { title: '一张"所有序列"的清单', legend: [['blue', '清单'], ['accent', '对角线与 $d$']] });
          const p = new Plot(F.body, {
            xmin: -1.4, xmax: 9.6, ymin: -2.5, ymax: 8.6, equal: true, height: 340, axes: false, grid: false,
            draw(p) {
              const c = C(), d = dOf();
              for (let i = 0; i < R; i++) {
                p.label('x' + (i + 1), -0.55, 7.45 - i, { size: 13, math: true, color: c.ink2, align: 'center' });
                for (let j = 0; j < R; j++) {
                  const x = j, y = 7 - i, diag = i === j, v = rows[i][j];
                  p.rect(x + 0.05, y + 0.05, 0.9, 0.9, { fill: Theme.a(c.blue, v ? 0.42 : 0.08), color: diag ? c.accent : Theme.a(c.ink2, 0.25), width: diag ? 2.2 : 1, glow: false });
                  p.label(String(v), x + 0.5, y + 0.5, { size: 14, num: true, color: diag ? c.accent : c.ink, align: 'center' });
                }
                p.label('…', R + 0.45, 7.5 - i, { size: 14, color: c.muted, align: 'center' });
              }
              p.label('⋮', 3.5, -0.25, { size: 16, color: c.muted, align: 'center' });
              p.label('d', -0.55, -1.55, { size: 15, math: true, color: c.accent, align: 'center' });
              for (let j = 0; j < R; j++) {
                p.rect(j + 0.05, -2.05, 0.9, 0.9, { fill: Theme.a(c.accent, d[j] ? 0.5 : 0.12), color: c.accent, width: 1.6, glow: false });
                p.label(String(d[j]), j + 0.5, -1.6, { size: 14, num: true, color: c.ink, align: 'center', weight: '700' });
              }
              p.label('…', R + 0.45, -1.55, { size: 14, color: c.accent, align: 'center' });
            },
          });
          p.pointer({
            down(x, y) {
              const j = Math.floor(x), yy = Math.floor(y), i = 7 - yy;
              if (j < 0 || j >= R || i < 0 || i >= R) return;
              rows[i][j] = 1 - rows[i][j]; upd();
            },
          });
          const bRand = W.btn('随机填一张', () => { fill(PR.seed()); upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          const bAdd = W.btn('把 $d$ 加进清单', () => { rows.unshift(dOf()); rows.length = R + 6; adds++; ctx.award('w1-diag'); upd(); }, { small: true, kind: 'primary' });
          F.controls.append(el('div', { class: 'btn-row' }, bAdd, bRand));
          F.setCaption('点任意一格，在 0 与 1 之间切换。"把 $d$ 加进清单"会把它插到第一行，其余各行往下挪一位。');
          const ro = W.readouts(fig);
          const rD = W.readout('$d$ 的前 8 位', { parent: ro, color: 'accent' });
          const rA = W.readout('加进去的次数', { parent: ro });
          const rIn = W.readout('$d$ 在清单前 8 行里吗', { parent: ro });
          function upd() {
            const d = dOf();
            rD.set(d.join('')); rA.set(String(adds));
            rIn.set(rows.slice(0, R).some(row => row.every((v, j) => v === d[j])) ? '在' : '不在');
            p.request();
          }
          upd();
        },
      },

      /* ================= 4 讲解：无穷次抛硬币 = 一个实数 ================= */
      {
        id: 'real', kind: 'lesson', title: '无穷次抛硬币 = 一个实数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '无穷长的序列没法一个一个列出来，也就没法"数个数"。得换一种看法：把整条序列看成数轴上的**一个点**。' });
          U.paras(text, [
            '从线段 $[0,1]$ 出发。抛第一次：正面取右半段，反面取左半段。抛第二次，再把选中的那段劈成两半……',
            '抛了 $n$ 次，就落在一段长 $2^{-n}$ 的{b|区间}里。无穷次之后，区间缩成**一个点** $x=0.d_1d_2d_3\\cdots$（二进制，正记 1、反记 0）。',
            '反过来，$[0,1]$ 里的每个点也对应一条序列：它的二进制展开。所以"无穷次抛硬币"和"在 $[0,1]$ 里取一个数"是同一件事。',
          ]);
          W.keybox(text, { title: '序列 ↔ 实数', tex: 'x=\\sum_{k\\ge1}\\frac{d_k}{2^k},\\qquad P(\\cB{\\text{前 }n\\text{ 次是某某}})=2^{-n}=\\cB{\\text{区间长度}}', note: '"前 $n$ 次是某某"的概率恰好等于对应区间的长度：公平硬币的无穷序列，就是 $[0,1]$ 上**均匀**取点。' });
          const pmax = (() => { let m = 0; for (let i = -1; i < LM.V; i++) for (const v of LM.probs(i, { T: 1 })) if (v > m) m = v; return m; })();
          U.paras(text, [
            '有些点有两种写法（$0.0111\\cdots=0.1000\\cdots$），这样的点只有可数多个，不影响概率（第七章）。',
            '**终极问题**：模型的无穷输出也是这样一个点，只是换成以词表大小为进制。本书的玩具模型（示意）有 ' + LM.V + ' 个字，就是 ' + LM.V + ' 进制：每写一个字，区间切成 ' + LM.V + ' 段、留下一段。',
            '玩具模型里，不管上文是什么，下一个字的概率最大也只有 ' + U.fmt(pmax, 3) + '。所以任何一条具体输出，前 100 个字的概率不超过 $' + PR.sci(Math.pow(pmax, 100), 1) + '$——再写下去只会更小。**每一条无穷输出的概率都是 0**。',
          ]);

          const CAP = { 2: 48, 10: 15 }; CAP[LM.V] = 8;
          let base = 2, digits = [], prev = -1, r = PR.rng(5);
          const lab = d => (base === 2 ? (d ? '正' : '反') : base === 10 ? String(d) : LM.vocab[d]);
          function toss(m) {
            for (let t = 0; t < m; t++) {
              if (digits.length >= CAP[base]) { ctx.toast('再细下去，浮点数就分不清了'); break; }
              let d;
              if (base === LM.V) { d = LM.sample(r, prev, { T: 1 }); prev = d; } else d = r.int(base);
              digits.push(d);
            }
            if (digits.length >= 8) ctx.award('w1-real');
            upd();
          }
          function reset() { digits = []; prev = -1; r = PR.rng(PR.seed()); upd(); }
          const F = W.figure(fig, { title: '一位一位劈开 [0, 1]', legend: [['blue', '$[0,1]$'], ['green', '当前区间'], ['gold', '这一位选中的一段']] });
          const p = new Plot(F.body, {
            xmin: -0.3, xmax: 1.05, ymin: -0.7, ymax: 5.1, height: 330, axes: false, grid: false,
            draw(p) {
              const c = C(), n = digits.length;
              const a = PR2.seqToReal(digits, base), w = Math.pow(base, -n);
              // 顶部：整条 [0, 1]
              const yt = 4.4;
              p.seg(0, yt, 1, yt, { color: c.blue, width: 2.2 });
              [0, 1].forEach(v => { p.seg(v, yt - 0.12, v, yt + 0.12, { color: c.blue, width: 1.4, glow: false }); p.label(String(v), v, yt - 0.38, { size: 12, num: true, color: c.muted, align: 'center' }); });
              const px = Math.max(p.sx(w), 3);
              p.rect(a, yt - 0.17, p.ix(px) - p.ix(0), 0.34, { fill: Theme.a(c.green, 0.45), color: c.green, width: 1.6 });
              p.dot(a + w / 2, yt, { r: 3.5, color: c.gold });
              p.label('[0, 1]', -0.05, yt, { size: 12, color: c.blue, align: 'right' });
              // 放大镜：最近四位，每一行把上一位的区间放大成整条
              const k0 = Math.max(1, n - 3);
              for (let k = k0; k <= n; k++) {
                const y = 3.2 - (k - k0) * 1.05, d = digits[k - 1];
                p.seg(0, y, 1, y, { color: Theme.a(c.green, 0.8), width: 1.6, glow: false });
                for (let j = 0; j <= base; j++) p.seg(j / base, y - (base > 10 ? 0.06 : 0.1), j / base, y + (base > 10 ? 0.06 : 0.1), { color: Theme.a(c.green, base > 10 ? 0.45 : 0.8), width: 1, glow: false });
                p.rect(d / base, y - 0.15, 1 / base, 0.3, { fill: Theme.a(c.gold, 0.6), color: c.gold, width: 1.4, glow: false });
                p.label(lab(d), (d + 0.5) / base, y + 0.38, { size: 13, color: c.gold, align: 'center', weight: '600' });
                p.label('第 ' + k + ' 位', -0.05, y, { size: 11.5, color: c.ink2, align: 'right' });
              }
              if (!n) p.label('按"抛一次"开始', 0.5, 2.2, { size: 13, color: c.muted, align: 'center' });
              else if (n > 1) p.label('每一行把上一行选中的那段放大成整条', 0.5, -0.45, { size: 10.5, color: c.muted, align: 'center' });
            },
          });
          const seg = W.seg([{ label: '硬币（2 进制）', value: 2 }, { label: '10 进制', value: 10 }, { label: '玩具模型（' + LM.V + ' 进制）', value: LM.V }], { value: base, onChange: v => { base = v; reset(); } });
          const b1 = W.btn('抛一次 / 写一个字', () => toss(1), { small: true, kind: 'primary' });
          const b5 = W.btn('× 5', () => toss(5), { small: true });
          const b0 = W.btn('重来', reset, { small: true, kind: 'quiet', icon: 'refresh' });
          F.controls.append(seg, el('div', { class: 'btn-row' }, b1, b5, b0));
          F.setCaption('这里每一段等长：硬币公平，或者每个字等可能。按模型的概率把段切成不等长，见长镜头。');
          const ro = W.readouts(fig);
          const rS = W.readout('已经得到', { parent: ro, color: 'gold' });
          const rW = W.readout('区间长度', { parent: ro, color: 'green' });
          const rX = W.readout('左端点 $x\\approx$', { parent: ro, color: 'blue' });
          function upd() {
            const n = digits.length, s = digits.map(lab).join('');
            rS.set(n ? (s.length > 10 ? '…' + s.slice(-9) : s) : '—');
            rW.set(tx(base + '^{-' + n + '}' + (n ? '\\approx' + PR.sci(Math.pow(base, -n), 1) : '=1')));
            rX.set(U.fmt(PR2.seqToReal(digits, base), 10, { fixed: true }));
            p.request();
          }
          upd();
        },
      },

      /* ================= 6 悖论：随便选一个正整数 ================= */
      {
        id: 'nouniform', kind: 'paradox', title: '随便选一个正整数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '随便选一个正整数，它是偶数的概率是多少？几乎每个人都会说 $\\tfrac12$：偶数、奇数一样多嘛。',
            '可"随便选"要是指**每个正整数的概率都相同**，就出了问题。设每个数的概率都是 $c$。',
            '若 $c>0$：前 $N$ 个数的概率加起来是 $cN$，只要 $N>1/c$ 就超过 1。右图拖动 $c$：它再小，{e|累计曲线}也迟早冲过 1。',
            '若 $c=0$：每个数的概率都是 0，加起来还是 0。可"选到某个正整数"的概率必须是 1。',
          ]);
          W.keybox(text, { title: '没有正整数上的均匀分布', tex: 'P(\\{n\\})\\equiv c\\ \\Rightarrow\\ \\sum_{n\\ge1}P(\\{n\\})=\\begin{cases}\\infty,&c>0\\\\0,&c=0\\end{cases}\\ne1', note: '用到的规则：互不相交的可数多个事件，概率可以一项一项加（可数可加，第三章的公理）。第一幕的 $\\tfrac12+\\tfrac14+\\cdots=1$ 用的也是它。' });
          U.paras(text, [
            '不均匀的分布当然有：第一幕的"抛到正面为止"就是一个，选中 $n$ 的概率是 $1/2^n$。按它选，偶数的概率是 $\\tfrac14+\\tfrac1{16}+\\cdots=\\tfrac13$，不是 $\\tfrac12$。',
            '"偶数占一半"的直觉也有正当的说法：$1$ 到 $N$ 里偶数所占的比例趋于 $\\tfrac12$，叫**自然密度**。它不是概率：每个数的密度都是 0，合起来却是 1，不满足可数可加。',
            '终极问题里也一样：模型的输出有无穷多种，没有"每种一样可能"这回事。概率得由每一步的条件概率拼出来（第三章）。',
          ]);

          let mode = 'c', c0 = 1e-3;
          const seen = { c: true };
          const S = N => (mode === 'c' ? c0 * N : mode === 'zero' ? 0 : 1 - Math.pow(2, -N));
          const F = W.figure(fig, { title: '前 $N$ 个数的概率加起来', legend: [['violet', '累计和'], ['blue', '总概率必须是 1'], ['accent', '超过 1 的地方']] });
          const p = new Plot(F.body, {
            xmin: -0.4, xmax: 8.4, ymin: -0.18, ymax: 1.75, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              p.seg(0, 0, 8.2, 0, { color: c.axis, width: 1, glow: false });
              p.seg(0, 0, 0, 1.65, { color: c.axis, width: 1, glow: false });
              for (let k = 0; k <= 8; k++) { p.seg(k, -0.03, k, 0.03, { color: c.axis, width: 1, glow: false }); p.label(k === 0 ? '1' : '10' + SUP(k), k, -0.1, { size: 11, num: true, color: c.muted, align: 'center' }); }
              p.seg(0, 1, 8.2, 1, { color: c.blue, width: 1.6, dash: [6, 5], glow: false });
              p.label('1', -0.12, 1, { size: 11.5, num: true, color: c.blue, align: 'right' });
              p.label('N（对数刻度）', 8.2, 0.1, { size: 10.5, color: c.muted, align: 'right' });
              const pts = [];
              for (let u = 0; u <= 8; u += 0.02) { const v = S(Math.floor(Math.pow(10, u))); pts.push([u, Math.min(v, 1.7)]); if (v > 1.7) break; }
              p.path(pts, { color: c.violet, width: 2.6 });
              if (mode === 'c' && 1 / c0 < 1e8) {
                const Ns = Math.floor(1 / c0) + 1;
                p.dot(Math.log10(Ns), 1, { r: 5.5, color: c.accent });
                p.label('N = ' + PR.big(Ns), Math.log10(Ns), 1, { size: 11.5, mono: true, color: c.accent, dy: -16, align: Math.log10(Ns) > 6 ? 'right' : 'left', bg: true });
              }
              if (mode === 'zero') p.label('每个数都是 0：加起来还是 0', 4, 0.15, { size: 12, color: c.accent, align: 'center', bg: true });
              if (mode === 'geo') p.label('1/2 + 1/4 + … → 1', 4, 1.15, { size: 12, color: c.violet, align: 'center', bg: true });
            },
          });
          const seg = W.seg([{ label: '每个都是 $c>0$', value: 'c' }, { label: '每个都是 0', value: 'zero' }, { label: '按 $1/2^n$（不均匀）', value: 'geo' }], {
            value: mode, onChange: v => { mode = v; seen[v] = true; if (seen.c && seen.zero) ctx.award('w1-nouniform'); sC.style.display = v === 'c' ? '' : 'none'; upd(); },
          });
          const sC = W.slider({ label: '$c$', min: 1e-7, max: 0.2, log: true, value: c0, color: 'violet', fmt: v => (v < 1e-3 ? sciTxt(v, 1) : U.fmt(v, 4)), onInput: v => { c0 = v; upd(); } });
          F.controls.append(seg, sC);
          F.setCaption('横轴是 $N$（对数刻度，从 1 到一亿）。均匀的两种办法都到不了"恰好是 1"。');
          const ro = W.readouts(fig);
          const rT = W.readout('全部加起来', { parent: ro, color: 'violet' });
          const rE = W.readout('$P(\\text{偶数})$', { parent: ro });
          function upd() {
            rT.set(mode === 'c' ? '∞' : mode === 'zero' ? '0' : '1');
            rE.set(mode === 'geo' ? tx('\\tfrac13') : mode === 'zero' ? '0（全体也是 0）' : '无从谈起');
            p.request();
          }
          upd();
        },
      },

      /* ================= 7 应用 · 计算机：伪随机数 ================= */
      {
        id: 'prng', kind: 'world', tag: '计算机', title: '计算机怎样"抛无穷次硬币"',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const ST = msStats();
          U.paras(text, [
            '这本书里的模拟都用一个"伪随机数生成器"：给一个种子，它吐出一串看起来随机的数。可计算机是确定的机器，它怎样"抛无穷次硬币"？',
            '最早的办法之一是冯·诺伊曼 1949 年在一次会议上提出的**平方取中法**：把一个 4 位数平方，补成 8 位，取中间 4 位作下一个数。例如 $1234^2=01522756$，下一个是 $5227$。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.infinite.ms', label: '4 位数只有 10 000 个，所以迟早会出现重复。从一个随机的种子出发，**平均**走多少步就会碰到走过的数？',
            min: 1, max: 200, step: 1, value: 100, fmt: v => U.fmt(v, 0) + ' 步', truth: ST.avg,
          }, () => [
            P('把 10 000 个种子全部试一遍：平均只走 **' + U.fmt(ST.avg, 1) + '** 步就重复了，最长的也只有 ' + ST.max + ' 步。所有种子最后都掉进 ' + ST.cycles.length + ' 个小循环之一（右图），比如 $6100\\to2100\\to4100\\to8100\\to6100$。'),
            P('冯·诺伊曼自己也担心它会掉进没被发现的短循环。今天常用的**梅森旋转**（松本真、西村拓士 1997 年提出，次年发表）周期是 $2^{19937}-1$，一个 ' + (Math.floor(19937 * Math.LOG10E * Math.LN2) + 1) + ' 位数，永远也走不完。'),
            P('可周期再长也是有限的：状态有限，迟早回到原处。计算机里的"无穷次抛硬币"其实是一个极长的有限循环，种子一定，后面每一位都定了。它只能取到 $[0,1]$ 里有限多个点。'),
          ]);

          let seed = 1234;
          const F1 = W.figure(fig, { title: '从种子出发，直到重复', legend: [['gold', '种子'], ['blue', '走过的数'], ['accent', '循环']] });
          const p1 = new Plot(F1.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 220, axes: false, grid: false,
            draw(p) {
              const c = C(), R = msRun(seed), n = R.seq.length;
              const cols = p.W < 420 ? 8 : 12, rowsN = Math.ceil((n + 1) / cols);
              const cw = p.W / cols, ch = Math.min(22, (p.H - 10) / rowsN), fs = Math.min(12, cw / 3.6, ch * 0.62);
              const items = R.seq.concat([R.next]);
              items.forEach((v, i) => {
                const x = (i % cols + 0.5) * cw, y = 6 + (Math.floor(i / cols) + 0.5) * ch;
                const inCyc = i >= R.rep && i < n, isNext = i === n;
                const col = i === 0 ? c.gold : isNext ? c.accent : inCyc ? c.accent : c.blue;
                p.labelPx((isNext ? '→' : '') + String(v).padStart(4, '0'), x, y, { size: fs, mono: true, color: col, align: 'center', weight: isNext || i === 0 ? '700' : '500' });
              });
            },
          });
          const F2 = W.figure(fig, { title: '全部 10 000 个种子：走几步就重复', legend: [['blue', '种子的个数'], ['accent', '当前种子']] });
          const BIN = 5, NB = Math.ceil((ST.max + 1) / BIN);
          const hist = new Array(NB).fill(0);
          for (let s = 0; s < 10000; s++) hist[Math.floor(ST.steps[s] / BIN)]++;
          const hmax = Math.max(...hist);
          const p2 = new Plot(F2.body, {
            xmin: -1, xmax: NB + 0.5, ymin: -hmax * 0.16, ymax: hmax * 1.12, height: 170, axes: false, grid: false,
            draw(p) {
              const c = C(), cur = Math.floor(msRun(seed).seq.length / BIN);
              hist.forEach((h, i) => p.rect(i + 0.08, 0, 0.84, h, { fill: Theme.a(i === cur ? c.accent : c.blue, i === cur ? 0.7 : 0.35), color: i === cur ? c.accent : c.blue, width: 1, glow: false }));
              p.seg(0, 0, NB, 0, { color: c.axis, width: 1, glow: false });
              for (let i = 0; i <= NB; i += 4) p.label(String(i * BIN), i, -hmax * 0.08, { size: 10.5, num: true, color: c.muted, align: 'center' });
              p.label('步数', NB, -hmax * 0.08, { size: 10.5, color: c.muted, align: 'right' });
            },
          });
          const sS = W.slider({ label: '种子', min: 0, max: 9999, step: 1, value: seed, color: 'gold', fmt: v => String(v).padStart(4, '0'), onInput: v => { seed = v; upd(); } });
          const bR = W.btn('随机种子', () => { seed = PR.rng(PR.seed()).int(10000); sS.value = seed; upd(); }, { small: true, kind: 'quiet', icon: 'refresh' });
          F1.controls.append(sS, bR);
          F1.setCaption('朱色的是最后落入的循环；末尾带箭头的数是第一个重复的数。');
          const ro = W.readouts(fig);
          const rS = W.readout('走了几步就重复', { parent: ro, color: 'gold' });
          const rC = W.readout('循环长度', { parent: ro, color: 'accent' });
          const rA = W.readout('全部种子平均', { parent: ro, color: 'blue' });
          function upd() {
            const R = msRun(seed);
            rS.set(R.seq.length + ' 步'); rC.set(String(R.seq.length - R.rep)); rA.set(U.fmt(ST.avg, 1) + ' 步');
            p1.request(); p2.request();
          }
          upd();
        },
      },

      /* ================= 8 应用 · 博弈：种子只有 40 亿个 ================= */
      {
        id: 'seed', kind: 'world', tag: '博弈', title: '种子只有 40 亿个',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '1999 年，软件安全公司 Reliable Software Technologies 的几位研究者（阿金、麦格劳等）检查了一个在线扑克网站的洗牌程序（由 ASF Software 公司提供），发表了《我们怎样学会在网上扑克里作弊》。',
            '一副牌有 $52!\\approx8.07\\times10^{67}$ 种顺序（卷一第二章）。可程序的随机数生成器只有一个 32 位的种子：每洗一次牌都重新播种，最多只能洗出 $2^{32}\\approx43$ 亿种牌序。',
            '更糟的是，种子取自"午夜以来的毫秒数"——一天只有 8640 万个。研究者把自己的钟和服务器对齐，可能性就只剩约 20 万种；再看到自己的两张底牌和三张翻牌，一台普通电脑就能实时算出整副牌。',
          ]);
          W.callout(text, { kind: 'key', title: '回看与深一步', text: '卷一第三章说，洗牌算法要让 $n!$ 种顺序等可能。这里算法本身可以是公平的，可种子只有有限多个：样本空间再大，伪随机也只能走到其中极小的一角。' });
          U.paras(text, [
            '右图用一个 32 位线性同余生成器加公平的洗牌算法重演这个攻击（示意，不是当年的原程序）。先发一手牌，再按"搜索种子"。网站得知漏洞后修改了程序。',
          ]);

          const RANK = 'A23456789TJQK', SUIT = ['♠', '♥', '♦', '♣'];
          const cardTxt = k => RANK[k % 13] + SUIT[Math.floor(k / 13)];
          /** 用种子 s 洗牌，只需前 7 张（费希尔—耶茨从前往后） */
          const deck = new Int8Array(52), first7 = new Int8Array(7);
          function deal7(s) {
            for (let i = 0; i < 52; i++) deck[i] = i;
            let x = s >>> 0;
            for (let i = 0; i < 7; i++) {
              x = (Math.imul(x, 134775813) + 1) >>> 0;
              const j = i + Math.floor(x / 4294967296 * (52 - i));
              const t = deck[i]; deck[i] = deck[j]; deck[j] = t;
              first7[i] = deck[i];
            }
            return first7;
          }
          let r = PR.rng(1999), secret = 0, frac = 0, Wsec = 10, hand = null, found = null, tried = 0, matches = 0;
          function newHand() {
            secret = r.int(86400000); frac = r() * 1.8 - 0.9;
            hand = Array.from(deal7(secret)); found = null; tried = 0; matches = 0; upd();
          }
          function search() {
            const guess = secret + Math.round(frac * Wsec * 1000);
            const lo = Math.max(0, guess - Wsec * 1000), hi = Math.min(86399999, guess + Wsec * 1000);
            const known = [0, 1, 4, 5, 6];
            let hit = null; matches = 0; tried = hi - lo + 1;
            for (let s = lo; s <= hi; s++) {
              const d = deal7(s);
              if (known.every(i => d[i] === hand[i])) { matches++; if (hit == null) hit = Array.from(d); }
            }
            found = hit; upd();
          }
          const F = W.figure(fig, { title: '你看得见的五张牌', legend: [['gold', '你看得见'], ['accent', '算出来的'], ['blue', '扣着的']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 240, axes: false, grid: false,
            draw(p) {
              const c = C();
              const cw = Math.min(52, (p.W - 60) / 6.5), chh = cw * 1.4;
              const drawCard = (x, y, k, kind) => {
                p.px(g => {
                  g.fillStyle = kind === 'down' ? Theme.a(c.blue, 0.35) : Theme.a(c.ink, 0.92);
                  g.strokeStyle = kind === 'found' ? c.accent : kind === 'down' ? c.blue : c.gold; g.lineWidth = 2;
                  g.beginPath(); g.roundRect ? g.roundRect(x, y, cw, chh, 6) : g.rect(x, y, cw, chh); g.fill(); g.stroke();
                });
                if (kind !== 'down') p.labelPx(cardTxt(k), x + cw / 2, y + chh / 2, { size: Math.max(11, cw * 0.32), color: Math.floor(k / 13) === 1 || Math.floor(k / 13) === 2 ? c.accent : c.panel, align: 'center', weight: '700' });
                else p.labelPx('?', x + cw / 2, y + chh / 2, { size: cw * 0.4, color: c.blue, align: 'center' });
              };
              if (!hand) return;
              const y1 = 26, y2 = 26 + chh + 36, x0 = 24;
              p.labelPx('你的底牌', x0, y1 - 12, { size: 11, color: c.muted });
              drawCard(x0, y1, hand[0], 'up'); drawCard(x0 + cw + 8, y1, hand[1], 'up');
              const xo = x0 + 2 * cw + 40;
              p.labelPx('对手的底牌', xo, y1 - 12, { size: 11, color: c.muted });
              drawCard(xo, y1, found ? found[2] : 0, found ? 'found' : 'down'); drawCard(xo + cw + 8, y1, found ? found[3] : 0, found ? 'found' : 'down');
              p.labelPx('翻牌', x0, y2 - 12, { size: 11, color: c.muted });
              for (let i = 0; i < 3; i++) drawCard(x0 + i * (cw + 8), y2, hand[4 + i], 'up');
            },
          });
          const sW = W.slider({ label: '你对服务器时钟的把握：± 秒', min: 1, max: 100, step: 1, value: Wsec, color: 'gold', onInput: v => { Wsec = v; found = null; tried = 0; upd(); } });
          F.controls.append(sW, el('div', { class: 'btn-row' },
            W.btn('搜索种子', search, { small: true, kind: 'primary' }),
            W.btn('发一手新牌', newHand, { small: true, kind: 'quiet', icon: 'refresh' })));
          F.setCaption('服务器在某一毫秒播种、洗牌。你知道大概的时间，只要把这一段里的每个种子都洗一遍，看哪个洗出的五张牌和你看到的一样。');
          const ro = W.readouts(fig);
          const rT = W.readout('要试的种子', { parent: ro, color: 'gold' });
          const rM = W.readout('与五张牌吻合的', { parent: ro, color: 'accent' });
          const rO = W.readout('对手的底牌', { parent: ro, color: 'accent' });
          function upd() {
            rT.set(tried ? PR.big(tried) + ' 个' : PR.big(2 * Wsec * 1000 + 1) + ' 个');
            rM.set(tried ? matches + ' 个' : '—');
            rO.set(found ? cardTxt(found[2]) + ' ' + cardTxt(found[3]) : '?');
            p.request();
          }
          newHand();
        },
      },

      /* ================= 9 应用 · 信息安全：一墙熔岩灯 ================= */
      {
        id: 'lavarand', kind: 'world', tag: '信息安全', title: '一墙熔岩灯',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '加密要用的随机数，绝不能让人猜到种子。Cloudflare 公司旧金山办公室的大厅里有一整面熔岩灯墙，2017 年起，一台摄像头定时给它拍照。',
            '照片先经过哈希函数变成一串固定长度的字节，再和上一次的种子、本机收集的随机性一起混合成新的种子，交给密码学安全的伪随机数生成器。熔岩灯只是几个来源之一。',
            '这个点子更早来自硅谷图形公司（SGI）20 世纪 90 年代末的"Lavarand"。后来 Cloudflare 在伦敦用一墙双摆、在奥斯汀用彩虹吊饰；2025 年，里斯本办公室又装了一面波浪机墙。',
          ]);
          W.callout(text, { kind: 'think', title: '为什么拍熔岩灯就够', text: '蜡块的翻滚受热对流支配，再叠上摄像头传感器的噪声，没有人能精确复现某一瞬间的画面。哈希又把一点点不同放大成面目全非：右图相隔一瞬的两张照片，像素几乎一样，哈希出的 64 位却约有一半不同。' });
          U.paras(text, ['不过这里仍然只有有限长的种子：熔岩灯提供的是"猜不到"，不是"无穷"。']);

          const NL = 6, GW = 36, GH = 18;
          const blobs = U.range(NL).map(i => { const r = PR.rng(70 + i); return U.range(3).map(() => ({ ph: r() * 6.28, w: 0.25 + r() * 0.35, a: 0.28 + r() * 0.12, rad: 0.09 + r() * 0.05, wx: r() * 6.28 })); });
          let t = 0, photos = [], noise = PR.rng(2017), nShots = 0;
          const blobPos = (i, b, T) => [0.5 + 0.18 * Math.sin(b.wx + T * b.w * 0.7), 0.5 + b.a * Math.sin(b.ph + T * b.w)];
          function snap() {
            const img = new Uint8Array(GW * GH);
            for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
              const lamp = Math.floor(gx / (GW / NL)), lx = (gx % (GW / NL) + 0.5) / (GW / NL), ly = (gy + 0.5) / GH;
              let v = 40;
              blobs[lamp].forEach(b => { const [bx, by] = blobPos(lamp, b, t); const d2 = ((lx - bx) / 0.6) ** 2 + (ly - by) ** 2; v += 200 * Math.exp(-d2 / (b.rad * b.rad)); });
              img[gy * GW + gx] = U.clamp(Math.round(v + (noise() - 0.5) * 4), 0, 255);
            }
            const h = [mix32(img, 0x9747b28c), mix32(img, 0x2545f491)];
            photos.push({ img, h }); if (photos.length > 2) photos.shift();
            upd();
          }
          const bitsOf = h => U.range(64).map(i => (h[i >> 5] >>> (i & 31)) & 1);
          const F = W.figure(fig, { title: '熔岩灯 → 哈希（示意）', legend: [['gold', '熔岩灯'], ['blue', '64 位哈希'], ['accent', '与上一张不同的位']] });
          const p = new Plot(F.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 260, axes: false, grid: false,
            draw(p) {
              const c = C(), lw = Math.min(34, p.W * 0.55 / NL - 8), lh = p.H - 50, x0 = 14, y0 = 24;
              for (let i = 0; i < NL; i++) {
                const lx = x0 + i * (lw + 8);
                p.px(g => {
                  g.fillStyle = Theme.a(c.gold, 0.1); g.strokeStyle = Theme.a(c.gold, 0.5); g.lineWidth = 1.2;
                  g.beginPath(); g.roundRect ? g.roundRect(lx, y0, lw, lh, lw / 2) : g.rect(lx, y0, lw, lh); g.fill(); g.stroke();
                  blobs[i].forEach(b => {
                    const [bx, by] = blobPos(i, b, t);
                    g.fillStyle = Theme.a(c.gold, 0.75);
                    g.beginPath(); g.ellipse(lx + bx * lw, y0 + by * lh, b.rad * lw * 1.4, b.rad * lh * 0.55, 0, 0, Math.PI * 2); g.fill();
                  });
                });
              }
              p.labelPx('熔岩灯墙（示意）', x0, 12, { size: 11, color: c.muted });
              const gx0 = x0 + NL * (lw + 8) + 18, cell = Math.min(18, (p.W - gx0 - 12) / 8, (p.H - 50) / 8);
              p.labelPx(photos.length ? '第 ' + nShots + ' 张照片的哈希' : '还没拍照', gx0, 12, { size: 11, color: c.muted });
              if (photos.length) {
                const cur = bitsOf(photos[photos.length - 1].h), prev = photos.length > 1 ? bitsOf(photos[0].h) : null;
                p.px(g => cur.forEach((v, i) => {
                  const x = gx0 + (i % 8) * cell, y = y0 + Math.floor(i / 8) * cell;
                  g.fillStyle = v ? Theme.a(c.blue, 0.85) : Theme.a(c.blue, 0.12); g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
                  if (prev && prev[i] !== v) { g.strokeStyle = c.accent; g.lineWidth = 1.6; g.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3); }
                }));
              }
            },
          });
          U.loop(dt => { t += dt; p.request(); });
          F.controls.append(el('div', { class: 'btn-row' }, W.btn('拍照', () => { nShots++; snap(); }, { small: true, kind: 'primary' })));
          F.setCaption('每按一次，用此刻的画面（' + GW + ' × ' + GH + ' 个像素，加一点传感器噪声）算一个 64 位哈希。连按两下，比较相隔一瞬的两张。');
          const ro = W.readouts(fig);
          const rP = W.readout('两张照片：变了的像素', { parent: ro, color: 'gold' });
          const rH = W.readout('哈希：变了的位', { parent: ro, color: 'accent' });
          function upd() {
            if (photos.length < 2) { rP.set('—'); rH.set('—'); p.request(); return; }
            const [A, B] = photos;
            let dp = 0; for (let i = 0; i < A.img.length; i++) if (Math.abs(A.img[i] - B.img[i]) > 3) dp++;
            const ba = bitsOf(A.h), bb = bitsOf(B.h);
            rP.set(pct(dp / A.img.length, 1)); rH.set(ba.filter((v, i) => v !== bb[i]).length + ' / 64');
            p.request();
          }
          upd();
        },
      },

      /* ================= 10 应用 · 物理学：量子随机数 ================= */
      {
        id: 'qrng', kind: 'world', tag: '物理学', title: '量子随机数',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '伪随机来自确定的规则，熔岩灯来自复杂的经典运动。物理学还提供另一种来源：**量子测量**。',
            '一个光子射向一块半透半反的分束器，要么穿过去、要么被反射，分别被两个探测器之一接住。按量子力学的标准解释，事先没有任何信息能决定它走哪一边：每个光子给出一位不可预测的比特。',
            '真实器件并不完美：分束比不是恰好 50:50，两个探测器的效率也不一样，得到的比特会偏向一边。',
            '冯·诺伊曼 1951 年提出过一个修正办法：比特两两分组，"01"记作 0，"10"记作 1，"00""11"扔掉。只要各次独立，$P(01)=P(10)=p(1-p)$，输出就恰好公平，代价是扔掉不少比特。',
            '右图的"光子"仍是用伪随机数模拟的（示意）：真正的量子随机数要靠真实的器件。',
          ]);

          let pb = 0.62, r = PR.rng(1951), raw = 0, ones = 0, out = 0, outOnes = 0, pend = -1, last = [];
          function emit(m) {
            for (let i = 0; i < m; i++) {
              const b = r() < pb ? 1 : 0;
              raw++; ones += b; last.push(b); if (last.length > 24) last.shift();
              if (pend < 0) pend = b; else { if (pend !== b) { out++; outOnes += pend === 1 ? 1 : 0; } pend = -1; }
            }
            upd();
          }
          function reset() { r = PR.rng(PR.seed()); raw = ones = out = outOnes = 0; pend = -1; last = []; upd(); }
          const F = W.figure(fig, { title: '分束器与两个探测器', legend: [['gold', '光子'], ['blue', '原始比特中 1 的比例'], ['green', '校正后']] });
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 4.1, ymin: -1.9, ymax: 2.2, height: 300, axes: false, grid: false, equal: true,
            draw(p) {
              const c = C();
              p.rect(-0.05, 0.75, 0.4, 0.5, { fill: Theme.a(c.gold, 0.3), color: c.gold, width: 1.4, glow: false });
              p.label('光源', 0.15, 0.55, { size: 11, color: c.muted, align: 'center' });
              p.seg(0.35, 1, 1.6, 1, { color: Theme.a(c.gold, 0.6), width: 1.6, glow: false });
              p.seg(1.35, 0.75, 1.85, 1.25, { color: c.ink2, width: 3, glow: false });
              p.label('分束器', 1.6, 1.5, { size: 11, color: c.muted, align: 'center' });
              p.seg(1.6, 1, 2.9, 1, { color: Theme.a(c.gold, 0.45), width: 1.4, dash: [4, 4], glow: false });
              p.seg(1.6, 1, 1.6, 2.0, { color: Theme.a(c.gold, 0.45), width: 1.4, dash: [4, 4], glow: false });
              p.rect(2.9, 0.8, 0.3, 0.4, { fill: Theme.a(c.blue, 0.3), color: c.blue, width: 1.4, glow: false });
              p.rect(1.45, 2.0, 0.3, 0.2, { fill: Theme.a(c.blue, 0.3), color: c.blue, width: 1.4, glow: false });
              p.label('1', 3.32, 1, { size: 13, num: true, color: c.blue });
              p.label('0', 1.85, 2.1, { size: 13, num: true, color: c.blue });
              if (last.length) {
                const b = last[last.length - 1];
                p.dot(b ? 2.75 : 1.6, b ? 1 : 1.85, { r: 5, color: c.gold });
              }
              p.label(last.length ? '最近：' + last.join('') : '', 0, -0.05, { size: 11.5, mono: true, color: c.gold });
              // 两根比例柱
              const bar = (x, v, col, lab) => {
                p.rect(x, -1.6, 0.7, 1.2, { fill: Theme.a(col, 0.08), color: Theme.a(col, 0.5), width: 1, glow: false });
                if (v != null) p.rect(x, -1.6, 0.7, 1.2 * v, { fill: Theme.a(col, 0.6), stroke: false });
                p.label(lab, x + 0.35, -1.78, { size: 11, color: c.muted, align: 'center' });
              };
              bar(0.6, raw ? ones / raw : null, c.blue, '原始');
              bar(2.4, out ? outOnes / out : null, c.green, '校正后');
              p.seg(0.4, -1.0, 3.4, -1.0, { color: c.ink2, width: 1.2, dash: [5, 4], glow: false });
              p.label('½', 3.5, -1.0, { size: 12, color: c.ink2 });
            },
          });
          const sP = W.slider({ label: '分束偏差：$P(1)$', min: 0.2, max: 0.8, step: 0.01, value: pb, color: 'gold', onInput: v => { pb = v; reset(); } });
          F.controls.append(sP);
          PR.simPanel(F.controls, { verb: '发射', steps: [1, 10, 100, 10000], onStep: emit, onReset: reset });
          F.setCaption('柱高是 1 的比例，虚线是 ½。偏差再大，校正后的比例也会贴近 ½。');
          const ro = W.readouts(fig);
          const rR = W.readout('原始中 1 的比例', { parent: ro, color: 'blue' });
          const rO = W.readout('校正后 1 的比例', { parent: ro, color: 'green' });
          const rK = W.readout('留下的比特 / 原始', { parent: ro });
          function upd() {
            rR.set(raw ? pct(ones / raw, 1) : '—'); rO.set(out ? pct(outOnes / out, 1) : '—');
            rK.set(raw ? pct(out / raw, 1) + '（理论 ' + pct(pb * (1 - pb), 1) + '）' : '理论 ' + pct(pb * (1 - pb), 1));
            p.request();
          }
          upd();
        },
      },

      /* ================= 11 应用 · 数论：π 的数字 ================= */
      {
        id: 'pi', kind: 'world', tag: '数论', title: 'π 的数字随机吗',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const N0 = PI_DIGITS.length;
          const count7 = [...PI_DIGITS].filter(d => d === '7').length;
          U.paras(text, [
            'π = 3.14159… 的小数一位一位写下去，永不终止、也不循环。它们看起来很像随机抛出的数字：0 到 9 各占十分之一。',
          ]);
          guessThen(text, ctx, {
            id: 'v2.infinite.pi7', label: 'π 小数点后的前 ' + PR.big(N0) + ' 位里，数字 7 出现了多少次？',
            min: 800, max: 1200, step: 1, value: 1000, fmt: v => U.fmt(v, 0) + ' 次', truth: count7,
          }, () => [
            P('是 **' + count7 + '** 次，离 1000 不远。右图把 $N$ 拉到最大，看看十个数字各占多少。'),
            P('如果一个数的十进制展开里，每个数字各占 $\\tfrac1{10}$、每两位组合各占 $\\tfrac1{100}$……它就叫（十进制）**正规数**。人们普遍猜测 π 是正规数，算到上万亿位的统计也没发现异常，可至今**没有人证明**。'),
            P('也有看上去"不随机"的地方：第 762 位起连续六个 9，常被称作"费曼点"。'),
            P('π 并不是随机的：每一位都由定义唯一确定。"看起来随机"和"随机取出来的"是两回事。用第四幕的话说，π − 3 只是 $[0,1]$ 里的**一个点**；随机的是"取哪个点"。'),
          ]);

          let src = 'pi', n = N0;
          const rnd = (() => { const r = PR.rng(314); let s = ''; for (let i = 0; i < N0; i++) s += r.int(10); return s; })();
          const cnt = () => { const s = src === 'pi' ? PI_DIGITS : rnd, a = new Array(10).fill(0); for (let i = 0; i < n; i++) a[+s[i]]++; return a; };
          const F = W.figure(fig, { title: '前 $N$ 位里各数字的比例', legend: [['blue', '1/10'], ['gold', '数出来的比例']] });
          const p = new Plot(F.body, {
            xmin: -0.8, xmax: 9.8, ymin: -0.03, ymax: 0.32, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), a = cnt(), xs = U.range(10);
              const mx = p.v.ymax;
              PR.bars(p, { xs, theory: xs.map(() => 0.1), sample: a.map(v => v / n), highlight: i => i === 7 });
              p.seg(-0.6, 0, 9.6, 0, { color: c.axis, width: 1, glow: false });
              xs.forEach(i => p.label(String(i), i, -mx * 0.05, { size: 12, num: true, color: i === 7 ? c.accent : c.muted, align: 'center' }));
            },
          });
          const seg = W.seg([{ label: 'π 的数字', value: 'pi' }, { label: '伪随机数字', value: 'rnd' }], { value: src, onChange: v => { src = v; upd(); } });
          const sN = W.slider({ label: '$N$', min: 10, max: N0, log: true, value: n, color: 'gold', fmt: v => PR.big(Math.round(v)), onInput: v => { n = Math.round(v); upd(); } });
          F.controls.append(seg, sN);
          F.setCaption('朱色描边的是 7。$N$ 小时各数字参差不齐；$N$ 越大越接近 1/10。伪随机数字作对照（种子固定）。');
          const ro = W.readouts(fig);
          const r7 = W.readout('7 出现的次数', { parent: ro, color: 'accent' });
          const rMx = W.readout('最多的数字', { parent: ro, color: 'gold' });
          const rMn = W.readout('最少的数字', { parent: ro, color: 'gold' });
          function upd() {
            const a = cnt();
            let hi = 0, lo = 0; a.forEach((v, i) => { if (v > a[hi]) hi = i; if (v < a[lo]) lo = i; });
            const mx = Math.max(0.16, ...a.map(v => v / n)) * 1.15;
            p.setView(-0.8, 9.8, -mx * 0.1, mx);
            r7.set(a[7] + ' 次'); rMx.set(hi + '（' + a[hi] + ' 次）'); rMn.set(lo + '（' + a[lo] + ' 次）');
            p.request();
          }
          upd();
        },
      },

      /* ================= 12 应用 · 文学：巴别图书馆 ================= */
      {
        id: 'babel', kind: 'world', tag: '文学', title: '巴别图书馆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          const bookDigits = Math.floor(1312000 * Math.log10(25)) + 1, pageExp = 3200 * Math.log10(29);
          U.paras(text, [
            '1941 年，博尔赫斯发表短篇小说《巴别图书馆》：图书馆收藏着所有可能的书。每本 410 页，每页 40 行，每行约 80 个字符，字符只有 25 种（22 个字母、空格、逗号、句号）。',
            '这样的书有 $25^{1\\,312\\,000}$ 种，是一个 ' + PR.big(bookDigits) + ' 位数。大得无法想象，却是**有限**的。',
            '2015 年，乔纳森·巴希尔（Jonathan Basile）做了一个同名网站：每一页 3200 个字符，取自 26 个英文字母加空格、逗号、句号，共 29 种。全部约 $10^{' + U.fmt(pageExp, 0) + '}$ 页都"在"网站里——不是存下来的，而是由一个可逆的算法按页码现场生成。',
            '再往前一步：**所有有限长的文字**放在一起，也能排成一列：先按长度，同样长的按字典序。右边输入一句英文，看它排在第几。',
            '可无穷长的文字不行（第三幕）。《三体》是一段有限的文字，在这张清单里有自己的编号；模型"永远写下去"得到的无穷输出，却没有任何清单装得下。',
          ]);

          const AB = 'abcdefghijklmnopqrstuvwxyz ,.';
          const B29 = 29n;
          let s = 'to be or not to be';
          const clean = v => [...v.toLowerCase()].filter(ch => AB.includes(ch)).join('').slice(0, 3200);
          function indexOf(str) {
            // 编号 = 更短的串的个数 + 同长度里的字典序 + 1
            let before = 0n, pw = 1n;
            for (let l = 0; l < str.length; l++) { before += pw; pw *= B29; }
            let rank = 0n;
            for (const ch of str) rank = rank * B29 + BigInt(AB.indexOf(ch));
            return before + rank;            // 空串编号 0，"a" 编号 1
          }
          const log10Big = b => { const t = b.toString(); return t.length - 1 + Math.log10(+('0.' + t.slice(0, 15)) * 10); };
          const F = W.figure(fig, { title: '所有有限长的文字，排成一列', legend: [['blue', '各长度的文字所占的一段'], ['accent', '你的文字']] });
          const LMAX = 30;
          const p = new Plot(F.body, {
            xmin: -2, xmax: LMAX * Math.log10(29) + 3, ymin: -1.4, ymax: 1.6, height: 200, axes: false, grid: false,
            draw(p) {
              const c = C(), L0 = s.length;
              for (let l = 0; l <= LMAX; l++) {
                const a = l * Math.log10(29), b = (l + 1) * Math.log10(29);
                p.rect(a, -0.3, b - a, 0.6, { fill: Theme.a(c.blue, l % 2 ? 0.28 : 0.14), color: Theme.a(c.blue, 0.4), width: 1, glow: false });
                if (l % 5 === 0) p.label('长 ' + l, a + 0.1, -0.62, { size: 10.5, color: c.muted });
              }
              p.label('编号的位数 →', LMAX * Math.log10(29), 0.62, { size: 10.5, color: c.muted, align: 'right' });
              if (L0 === 0) { /* 空串 */ } else if (L0 <= LMAX) {
                const x = log10Big(indexOf(s));
                p.seg(x, -0.5, x, 0.5, { color: c.accent, width: 2.4 });
                p.dot(x, 0.5, { r: 5, color: c.accent });
              } else p.label('太长了，在右边很远的地方 →', LMAX * Math.log10(29), 1.1, { size: 11.5, color: c.accent, align: 'right' });
            },
          });
          const inp = el('input', { type: 'text', class: 'v2i-input', value: s, spellcheck: 'false', autocomplete: 'off', 'aria-label': '输入文字' });
          inp.addEventListener('keydown', e => e.stopPropagation());
          inp.addEventListener('input', () => { s = clean(inp.value); upd(); });
          F.controls.append(inp);
          F.setCaption('横轴是编号的位数（对数刻度）。长为 $L$ 的文字有 $29^L$ 种，挤在第 $L$ 段里。只接受小写字母、空格、逗号、句号。');
          const ro = W.readouts(fig);
          const rL = W.readout('长度', { parent: ro });
          const rI = W.readout('在清单里的编号', { parent: ro, color: 'accent' });
          const rN = W.readout('同样长的文字有', { parent: ro, color: 'blue' });
          function upd() {
            const id = indexOf(s), t = id.toString();
            rL.set(s.length + ' 个字符');
            rI.set(t.length <= 16 ? PR.big(t) : t.slice(0, 6) + '… （' + t.length + ' 位数）');
            const e = s.length * Math.log10(29);
            rN.set(s.length < 10 ? PR.big((B29 ** BigInt(s.length)).toString()) + ' 种' : '约 ' + tx('10^{' + U.fmt(e, 1) + '}') + ' 种');
            p.request();
          }
          upd();
        },
      },

      /* ================= 13 趣题：希尔伯特旅馆 ================= */
      {
        id: 'hilbert', kind: 'puzzle', title: '希尔伯特旅馆',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '一家旅馆有无穷多个房间，编号 1, 2, 3, …，今晚全部住满。又来了一位客人，能住下吗？',
            '能：请第 $n$ 号房的客人搬到第 $n+1$ 号，空出 1 号房。',
            '来了一辆大巴，载着可数无穷多位客人呢？请第 $n$ 号房的客人搬到第 $2n$ 号，奇数号房就全空出来了。',
            '来了可数无穷多辆大巴呢？把"第 $i$ 辆车的第 $j$ 位"排成格子（老客人算第 0 辆），像第二幕排有理数那样沿斜线走，每位客人都轮到一个房间。',
            '所以"可数 + 可数""可数 × 可数"都还是可数。这个故事出自希尔伯特 1924 年 1 月的一次讲座（讲稿当时没有发表），1947 年伽莫夫在《从一到无穷大》里写了它，才广为人知。',
          ]);
          W.quiz(text, {
            q: '又来了一车客人，座位号是 $[0,1]$ 里的**每一个**实数。旅馆还能安排下吗？',
            options: ['能，再搬一次就行', '不能：$[0,1]$ 不可数'], answer: 1,
            explain: '每人一间房，就等于把 $[0,1]$ 排成一列；对角线论证说这做不到。',
          });

          const NR = 14;
          let mode = 'one', u = 0, tw = null;
          const pair = (i, j) => { const m = i + j - 1; return m * (m + 1) / 2 + i + 1; };
          function guests() {
            const g = [];
            for (let n = 1; n <= 30; n++) {
              const to = mode === 'one' ? n + 1 : mode === 'bus' ? 2 * n : pair(0, n);
              g.push({ from: [n, 0], to, col: 'blue', lab: String(n) });
            }
            if (mode === 'one') g.push({ from: [1, -1.6], to: 1, col: 'gold', lab: '新' });
            else if (mode === 'bus') for (let j = 1; j <= 15; j++) g.push({ from: [j, -1.6], to: 2 * j - 1, col: 'gold', lab: String(j) });
            else for (let i = 1; i <= 3; i++) for (let j = 1; j <= 12; j++) g.push({ from: [j, -1.1 - 0.85 * i], to: pair(i, j), col: ['gold', 'green', 'violet'][i - 1], lab: String(j) });
            return g;
          }
          const F = W.figure(fig, { title: '客满的旅馆', legend: [['blue', '老客人'], ['gold', '新来的'], ['green', '第 2 辆'], ['violet', '第 3 辆']] });
          const p = new Plot(F.body, {
            xmin: 0.2, xmax: NR + 1.1, ymin: -4.3, ymax: 1.3, height: 290, axes: false, grid: false,
            draw(p) {
              const c = C(), e = U.smoother(u);
              for (let rm = 1; rm <= NR; rm++) {
                p.rect(rm - 0.42, -0.42, 0.84, 0.84, { fill: Theme.a(c.ink2, 0.05), color: Theme.a(c.ink2, 0.4), width: 1, glow: false });
                p.label(String(rm), rm, 0.7, { size: 11, num: true, color: c.muted, align: 'center' });
              }
              p.label('…', NR + 0.75, 0, { size: 16, color: c.muted, align: 'center' });
              guests().forEach(g => {
                const tx0 = g.from[0], ty0 = g.from[1];
                const tx1 = Math.min(g.to, NR + 0.9), ty1 = 0;
                if (tx0 > NR + 0.9 && e < 0.01) return;
                const x = U.lerp(Math.min(tx0, NR + 0.9), tx1, e), y = U.lerp(ty0, ty1, e) + Math.sin(Math.PI * e) * 0.5;
                const off = (g.to > NR && e > 0.5) || (tx0 > NR && e < 0.5);
                const al = off ? 0.25 : 1;
                p.dot(x, y, { r: 9, color: Theme.a(c[g.col], 0.85 * al), ring: 0, glow: false });
                p.label(g.lab, x, y, { size: 9.5, num: true, color: c.panel, align: 'center', weight: '700', alpha: al });
              });
              if (mode !== 'one' && u === 0) p.label(mode === 'bus' ? '大巴：座位 1, 2, 3, …' : '三辆大巴（实际有无穷多辆）', 0.6, -4.05, { size: 11, color: c.muted });
            },
          });
          function go(to) { if (tw) tw.stop(); const u0 = u; tw = U.tween(1600, k => { u = U.lerp(u0, to, k); p.request(); }, () => { tw = null; }); }
          const seg = W.seg([{ label: '来了 1 位', value: 'one' }, { label: '来了一车', value: 'bus' }, { label: '来了无穷多车', value: 'buses' }], { value: mode, onChange: v => { mode = v; if (tw) tw.stop(); u = 0; upd(); } });
          F.controls.append(seg, el('div', { class: 'btn-row' }, W.btn('安排房间', () => go(1), { small: true, kind: 'primary' }), W.btn('退回', () => go(0), { small: true, kind: 'quiet', icon: 'refresh' })));
          F.setCaption('圆点里的数字：老客人是原来的房号，新客人是座位号。只画出前 ' + NR + ' 间房。');
          const ro = W.readouts(fig);
          const rR = W.readout('老客人', { parent: ro, color: 'blue' });
          const rN = W.readout('新客人', { parent: ro, color: 'gold' });
          function upd() {
            if (mode === 'one') { rR.set(tx('n\\to n+1')); rN.set('→ 1 号'); }
            else if (mode === 'bus') { rR.set(tx('n\\to 2n')); rN.set(tx('j\\to 2j-1')); }
            else { rR.set(tx('n\\to\\tfrac{(n-1)n}{2}+1')); rN.set(tx('(i,j)\\to\\tfrac{m(m+1)}{2}+i+1')); }
            p.request();
          }
          upd();
        },
      },

      /* ================= 14 证明：两个证明 ================= */
      {
        id: 'geomproof', kind: 'proof', title: '两个证明',
        render(body, ctx) {
          /* ---- 第一节：几何级数 ---- */
          const s1 = L.split(body);
          W.why(s1.text, { text: '第一幕用到两件事：$\\tfrac12+\\tfrac14+\\cdots=1$，以及"永远反面"的概率是 0。这里把它们证出来。' });
          U.paras(s1.text, [
            '设 $S_n=\\tfrac12+\\cdots+\\tfrac1{2^n}$，则 $\\tfrac12S_n=\\tfrac14+\\cdots+\\tfrac1{2^{n+1}}$。相减，中间的项全部抵消：$\\tfrac12S_n=\\tfrac12-\\tfrac1{2^{n+1}}$，即 $S_n=1-\\tfrac1{2^n}$。',
            '$n\\to\\infty$ 时 $\\tfrac1{2^n}\\to0$（回看《瞬息》卷一第一章）。级数的和是部分和的极限：$\\sum_{k\\ge1}2^{-k}=\\lim S_n=1$。',
            '"永远反面"包含在"前 $n$ 次都是反面"之中，后者的概率是 $\\tfrac1{2^n}$。所以 $0\\le P(\\text{永远反面})\\le\\tfrac1{2^n}$ 对每个 $n$ 成立，只能是 0。',
          ]);
          W.qed(s1.text);
          let n = 4;
          const F = W.figure(s1.fig, { title: '一半，再一半', legend: [['violet', '$S_n$'], ['accent', '剩下的 $2^{-n}$']] });
          const p = new Plot(F.body, {
            xmin: -0.05, xmax: 1.05, ymin: -0.05, ymax: 1.05, equal: true, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C();
              let x = 0, y = 0, w = 1, h = 1;
              for (let k = 1; k <= n; k++) {
                const horiz = k % 2 === 1;
                const rr = horiz ? [x, y, w / 2, h] : [x, y, w, h / 2];
                p.rect(rr[0], rr[1], rr[2], rr[3], { fill: Theme.a(c.violet, 0.2 + 0.5 * (k % 2)), color: Theme.a(c.ink2, 0.5), width: 1, glow: false });
                if (k <= 5) p.label('1/' + Math.pow(2, k), rr[0] + rr[2] / 2, rr[1] + rr[3] / 2, { size: 13 - k, num: true, color: c.ink, align: 'center' });
                if (horiz) { x += w / 2; w /= 2; } else { y += h / 2; h /= 2; }
              }
              p.rect(x, y, w, h, { fill: Theme.a(c.accent, 0.5), color: c.accent, width: 1.6, glow: false });
              p.rect(0, 0, 1, 1, { color: c.ink2, width: 1.4, glow: false });
            },
          });
          F.controls.append(W.slider({ label: '$n$', min: 1, max: 14, step: 1, value: n, color: 'violet', onInput: v => { n = v; upd(); } }));
          F.setCaption('单位正方形，每次切下剩余部分的一半。剩下的朱色一块面积 $2^{-n}$：它就是"前 $n$ 次都是反面"的概率。');
          const ro = W.readouts(s1.fig);
          const rS = W.readout('$S_n$', { parent: ro, color: 'violet' });
          const rR = W.readout('$1-S_n=2^{-n}$', { parent: ro, color: 'accent' });
          function upd() { rS.set(U.fmt(1 - Math.pow(2, -n), 6, { fixed: true })); rR.set(U.fmt(Math.pow(2, -n), 6, { fixed: true })); p.request(); }
          upd();

          /* ---- 第二节：对角线论证 ---- */
          const s2 = L.split(body);
          U.paras(s2.text, ['第二个证明：$[0,1)$ 里的实数不可数（第三幕在 0/1 序列上演示过）。']);
          W.steps(s2.text, [
            '反证：设它们排成了一列 $x_1,x_2,\\dots$，写成十进制 $x_k=0.a_{k1}a_{k2}\\cdots$。约定不用以 9 无限结尾的写法（$0.4999\\cdots$ 写成 $0.5$），写法就唯一了。',
            '造 $\\cA{d}=0.d_1d_2\\cdots$：若 $a_{kk}=5$ 取 $d_k=4$，否则取 $d_k=5$。$d$ 只含 4 和 5，写法唯一，在 $[0,1)$ 里。',
          ]);
          W.steps(s2.text, [
            '对每个 $k$，$d$ 与 $x_k$ 在第 $k$ 位不同，所以 $d\\ne x_k$：$d$ 不在这一列里，矛盾。',
            '把"4、5"换成"0、1 互换"，同样说明无穷 0/1 序列不可数：无穷次抛硬币的全部结果，数不完。',
          ], { label: '继续' });
          W.qed(s2.text);
          let seed = 1891;
          const F2 = W.figure(s2.fig, { title: '一张实数清单与它漏掉的 $d$', legend: [['blue', '清单'], ['accent', '对角线与 $d$']] });
          const q = new Plot(F2.body, {
            xmin: 0, xmax: 1, ymin: 0, ymax: 1, height: 300, axes: false, grid: false,
            draw(p) {
              const c = C(), r = PR.rng(seed), R = 8, Dg = 10;
              const rows = U.range(R).map(() => U.range(Dg).map(() => r.int(10)));
              const cw = Math.min(26, (p.W - 70) / (Dg + 2)), rh = Math.min(28, (p.H - 20) / (R + 2.4));
              const x0 = 58, y0 = 14;
              rows.forEach((row, i) => {
                const y = y0 + (i + 0.5) * rh;
                p.labelPx('x' + (i + 1) + ' = 0.', x0 - 4, y, { size: 13, mono: true, color: c.ink2, align: 'right' });
                row.forEach((d, j) => {
                  const x = x0 + (j + 0.5) * cw;
                  if (i === j) p.px(g => { g.strokeStyle = c.accent; g.lineWidth = 1.6; g.strokeRect(x - cw / 2 + 2, y - rh / 2 + 2, cw - 4, rh - 4); });
                  p.labelPx(String(d), x, y, { size: 14, mono: true, color: i === j ? c.accent : c.blue, align: 'center' });
                });
                p.labelPx('…', x0 + (Dg + 0.5) * cw, y, { size: 13, color: c.muted, align: 'center' });
              });
              const yd = y0 + (R + 1.3) * rh;
              p.labelPx('d = 0.', x0 - 4, yd, { size: 13, mono: true, color: c.accent, align: 'right', weight: '700' });
              rows.forEach((row, k) => p.labelPx(row[k] === 5 ? '4' : '5', x0 + (k + 0.5) * cw, yd, { size: 15, mono: true, color: c.accent, align: 'center', weight: '700' }));
              p.labelPx('…', x0 + (R + 0.5) * cw, yd, { size: 13, color: c.accent, align: 'center' });
            },
          });
          F2.controls.append(W.btn('换一张清单', () => { seed = PR.seed(); q.request(); }, { small: true, kind: 'quiet', icon: 'refresh' }));
          F2.setCaption('对角线上是 5 就写 4，否则写 5。$d$ 与第 $k$ 个数在第 $k$ 位不同。');
        },
      },

      /* ================= 15 高观点：无穷的大小 ================= */
      {
        id: 'sizes', kind: 'deep', title: '无穷的大小',
        render(body, ctx) {
          const { text, fig } = L.split(body);
          W.why(text, { text: '对角线说 $[0,1]$ 比正整数"多"。那有没有比 $[0,1]$ 还多的？无穷的大小有没有尽头？' });
          U.paras(text, [
            '两个集合能一一对应，就说它们**一样大**（基数相同）。正整数、整数、有理数一样大；$[0,1]$、全体实数、所有无穷 0/1 序列也一样大，统称**连续统**。',
            '**康托尔定理**：任何集合 $A$ 都比它的全部子集组成的集合 $\\mathcal P(A)$ 小。证法还是对角线：对任意 $f:A\\to\\mathcal P(A)$，令 $D=\\{a\\in A:a\\notin f(a)\\}$，$D$ 不等于任何一个 $f(a)$。右图在 4 个元素上试试。',
          ]);
          W.keybox(text, { title: '一层比一层大', tex: '|\\mathbb N|<|\\mathcal P(\\mathbb N)|=|\\{0,1\\}^{\\mathbb N}|=|[0,1]|<|\\mathcal P(\\mathcal P(\\mathbb N))|<\\cdots', note: '子集 $S\\subseteq\\mathbb N$ 对应 0/1 序列"第 $n$ 位是 1 当且仅当 $n\\in S$"。' });
          U.paras(text, [
            '**连续统假设**：在可数与连续统之间，没有别的大小。康托尔 1878 年提出它；哥德尔（1940）与科恩（1963）证明，在通常的集合论公理（ZFC）下，它既不能被证明，也不能被否定。',
            '对概率论来说，要紧的只是那一道分界：**可数的可以一项一项加，不可数的不行**。第三章的可数可加，正是划在这里。',
          ]);

          const N = 4, names = ['1', '2', '3', '4'];
          const M = [[1, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1], [0, 1, 0, 0]];
          const D = () => U.range(N).map(a => 1 - M[a][a]);
          const setStr = row => '{' + names.filter((_, i) => row[i]).join(', ') + '}';
          const F = W.figure(fig, { title: '$f:\\{1,2,3,4\\}\\to$ 子集', legend: [['blue', '$b\\in f(a)$'], ['accent', '对角线与 $D$']] });
          const p = new Plot(F.body, {
            xmin: -1.6, xmax: 5.2, ymin: -2.2, ymax: 5.1, equal: true, height: 320, axes: false, grid: false,
            draw(p) {
              const c = C(), d = D();
              names.forEach((nm, j) => p.label(nm, j + 0.5, 4.45, { size: 13, num: true, color: c.muted, align: 'center' }));
              for (let a = 0; a < N; a++) {
                const y = 3 - a;
                p.label('f(' + names[a] + ')', -0.7, y + 0.5, { size: 13, math: true, color: c.ink2, align: 'center' });
                for (let b = 0; b < N; b++) {
                  const diag = a === b;
                  p.rect(b + 0.06, y + 0.06, 0.88, 0.88, { fill: Theme.a(c.blue, M[a][b] ? 0.5 : 0.07), color: diag ? c.accent : Theme.a(c.ink2, 0.3), width: diag ? 2.2 : 1, glow: false });
                  if (M[a][b]) p.label('∈', b + 0.5, y + 0.5, { size: 14, color: c.ink, align: 'center' });
                }
                p.label(setStr(M[a]), 4.2, y + 0.5, { size: 11, mono: true, color: c.blue });
              }
              p.label('D', -0.7, -1.05, { size: 14, math: true, color: c.accent, align: 'center' });
              for (let b = 0; b < N; b++) {
                p.rect(b + 0.06, -1.5, 0.88, 0.88, { fill: Theme.a(c.accent, d[b] ? 0.5 : 0.08), color: c.accent, width: 1.6, glow: false });
                if (d[b]) p.label('∈', b + 0.5, -1.06, { size: 14, color: c.ink, align: 'center' });
              }
              p.label(setStr(d), 4.2, -1.06, { size: 11, mono: true, color: c.accent });
            },
          });
          p.pointer({ down(x, y) { const b = Math.floor(x), a = 3 - Math.floor(y); if (a >= 0 && a < N && b >= 0 && b < N) { M[a][b] = 1 - M[a][b]; upd(); } } });
          F.setCaption('点格子决定 $f(a)$ 含哪些元素。$a\\in D$ 当且仅当 $a\\notin f(a)$：$D$ 是对角线取反。');
          const ro = W.readouts(fig);
          const rD = W.readout('$D$', { parent: ro, color: 'accent' });
          const rE = W.readout('$D$ 是某个 $f(a)$ 吗', { parent: ro });
          const rC = W.readout('子集一共', { parent: ro, color: 'blue' });
          function upd() {
            const d = D();
            rD.set(setStr(d)); rE.set(M.some(row => row.every((v, i) => v === d[i])) ? '是' : '不是：每个 $f(a)$ 都在 $a$ 处不同'.replace(/\$([^$]+)\$/g, (_, m) => tx(m)));
            rC.set(tx('2^4=16') + ' 个，元素只有 4 个');
            p.request();
          }
          upd();
        },
      },

      /* ================= 16 挑战 ================= */
      {
        id: 'quiz', kind: 'challenge', title: '无穷练习', gate: true, stars: 3,
        render(body, ctx) {
          const { text, fig } = L.split(body);
          U.paras(text, [
            '六道题：可数与不可数、第一次正面、对角线、序列与区间、均匀分布、不均匀的分布。',
            '每道题第一次就答对，记一分：六分 ✦✦✦，四到五分 ✦✦，其余 ✦。',
          ]);
          const QS = [
            { kind: 'mc', pic: 'sets', q: '下面哪个集合**不可数**？', opts: ['全体有理数', '所有有限长的汉字串', '所有无穷长的 0/1 序列', '全体整数对 $(m,n)$'], answer: 2, explain: '对角线论证。其余三个都能排成一列：有理数和整数对沿斜线走，有限的字串先按长度再按字典序。' },
            { kind: 'num', pic: 'bars', q: '一直抛公平硬币，直到出现正面为止。**恰好**抛了 4 次的概率是多少？', ans: 1 / 16, hint: '前 3 次反面、第 4 次正面。', ansTex: '\\tfrac1{16}', sol: '$\\left(\\tfrac12\\right)^3\\cdot\\tfrac12=\\tfrac1{16}$。' },
            { kind: 'mc', pic: 'diag', q: '清单前四条的前四位是 0110、1010、0001、1111。按对角线（第 $k$ 条第 $k$ 位取反）造出的 $d$ 前四位是：', opts: ['1101', '1110', '0001', '1001'], answer: 1, explain: '对角线是 0、0、0、1，取反得 1110。' },
            { kind: 'num', pic: 'interval', q: '正记 1、反记 0，序列对应二进制小数 $0.d_1d_2\\cdots$。"前三次是正、反、正"的区间，左端点是多少？', ans: 0.625, hint: '$0.101$（二进制）$=\\tfrac12+\\tfrac18$。', ansTex: '\\tfrac58', sol: '$0.101_2=\\tfrac12+\\tfrac18=\\tfrac58$，区间是 $[\\tfrac58,\\tfrac34]$，长 $\\tfrac18$。' },
            { kind: 'mc', pic: 'uniform', q: '要让每个正整数被选中的概率都相同，这个概率应该是：', opts: ['0', '一个极小的正数', '$1/\\infty$', '这样的概率分布不存在'], answer: 3, explain: '是 0，总和就是 0；是正数，总和就是 ∞。都不是 1。' },
            { kind: 'num', pic: 'geo', q: '按 $P(\\{n\\})=1/2^n$ 随机选一个正整数。它是 3 的倍数的概率是多少？', ans: 1 / 7, tol: 1e-3, hint: '$\\tfrac18+\\tfrac1{64}+\\cdots$，公比 $\\tfrac18$。', ansTex: '\\tfrac17', sol: '$\\tfrac18+\\tfrac1{64}+\\cdots=\\dfrac{1/8}{1-1/8}=\\tfrac17$。' },
          ];
          let qi = 0, score = 0, shown = false;
          const F = W.figure(fig, { title: '' });
          const head = F.head.querySelector('.fig-title');
          const p = new Plot(F.body, {
            xmin: -0.1, xmax: 1.1, ymin: -0.1, ymax: 1.1, height: 320, axes: false, grid: false, equal: true,
            draw(p) {
              const c = C(), qq = QS[qi];
              if (qq.pic === 'sets') {
                p.seg(0, 0.7, 1, 0.7, { color: c.blue, width: 1.2, glow: false });
                PR2.rationals(40).forEach(R => p.dot(R.x, 0.7, { r: 2.2, color: c.blue, ring: 0, glow: false }));
                p.label('有理数：数得完', 0.5, 0.82, { size: 12, color: c.blue, align: 'center' });
                p.seg(0, 0.3, 1, 0.3, { color: shown ? c.accent : c.ink2, width: 4 });
                p.label('[0, 1]：' + (shown ? '数不完' : '?'), 0.5, 0.42, { size: 12, color: shown ? c.accent : c.ink2, align: 'center' });
              } else if (qq.pic === 'bars' || qq.pic === 'geo') {
                for (let k = 1; k <= 8; k++) {
                  const hit = qq.pic === 'bars' ? k === 4 : k % 3 === 0;
                  p.rect(0.02 + (k - 1) * 0.125, 0, 0.09, Math.pow(2, -k) * 1.8, { fill: Theme.a(shown && hit ? c.accent : c.blue, 0.45), color: shown && hit ? c.accent : c.blue, width: 1.4, glow: false });
                  p.label(String(k), 0.065 + (k - 1) * 0.125, -0.05, { size: 11, num: true, color: c.muted, align: 'center' });
                }
                p.label(qq.pic === 'bars' ? '抛的次数' : 'n', 0.98, 0.95, { size: 11, color: c.muted, align: 'right' });
              } else if (qq.pic === 'diag') {
                const rows = ['0110', '1010', '0001', '1111'];
                rows.forEach((s, i) => [...s].forEach((d, j) => {
                  p.rect(0.12 + j * 0.18, 0.78 - i * 0.18, 0.16, 0.16, { fill: Theme.a(c.blue, d === '1' ? 0.45 : 0.08), color: i === j ? c.accent : Theme.a(c.ink2, 0.3), width: i === j ? 2 : 1, glow: false });
                  p.label(d, 0.2 + j * 0.18, 0.86 - i * 0.18, { size: 14, num: true, color: i === j ? c.accent : c.ink, align: 'center' });
                }));
                if (shown) '1110'.split('').forEach((d, j) => { p.rect(0.12 + j * 0.18, 0.0, 0.16, 0.16, { fill: Theme.a(c.accent, 0.4), color: c.accent, width: 1.6, glow: false }); p.label(d, 0.2 + j * 0.18, 0.08, { size: 14, num: true, color: c.ink, align: 'center' }); });
              } else if (qq.pic === 'interval') {
                p.seg(0, 0.5, 1, 0.5, { color: c.blue, width: 2 });
                for (let k = 0; k <= 8; k++) { p.seg(k / 8, 0.46, k / 8, 0.54, { color: c.blue, width: 1, glow: false }); }
                p.label('0', 0, 0.4, { size: 12, num: true, color: c.muted, align: 'center' }); p.label('1', 1, 0.4, { size: 12, num: true, color: c.muted, align: 'center' });
                if (shown) { PR2.cylinder(p, [1, 0, 1], 2, { y: 0.5, h: 0.12, color: c.green, label: '正反正' }); p.label('5/8', 0.625, 0.38, { size: 12, num: true, color: c.accent, align: 'center' }); }
              } else if (qq.pic === 'uniform') {
                for (let k = 1; k <= 20; k++) p.rect(0.02 + (k - 1) * 0.048, 0.2, 0.036, 0.25, { fill: Theme.a(c.blue, 0.3), color: c.blue, width: 1, glow: false });
                p.label('每根一样高……加起来是 1？', 0.5, 0.6, { size: 12, color: shown ? c.accent : c.ink2, align: 'center' });
              }
            },
          });
          const nextBtn = W.btn('下一题', () => go(qi + 1), { small: true, icon: 'right' });
          nextBtn.style.display = 'none';
          const info = el('span', { class: 'small muted' });
          F.controls.append(nextBtn, info);
          function load(i) { qi = i; shown = false; head.innerHTML = '第 ' + (i + 1) + ' / ' + QS.length + ' 题'; nextBtn.style.display = 'none'; info.textContent = '得分 ' + score + ' / ' + QS.length; p.request(); }
          function ask(i) {
            const qq = QS[i], box = el('div', { class: 'v2i-q' });
            if (qq.kind === 'num') {
              let wrong = 0;
              L.p(box, '**' + (i + 1) + '.**　' + qq.q);
              W.numInput(box, {
                label: '答：', answer: qq.ans, tol: qq.tol != null ? qq.tol : 1e-4, placeholder: '如 1/2',
                noText: () => { wrong++; return '✗ ' + U.md(wrong < 2 ? '提示：' + qq.hint : '答案是 $' + qq.ansTex + '$'); },
                onResult: (ok, v, tries) => {
                  if (ok) finish(i, tries === 1);
                  else if (tries >= 2) { box.querySelectorAll('input, button').forEach(e => { e.disabled = true; }); finish(i, false); }
                },
              });
            } else {
              W.quiz(box, { q: '**' + (i + 1) + '.**　' + qq.q, options: qq.opts, answer: qq.answer, cols: 2, explain: qq.explain, onResult: ok => finish(i, ok) });
            }
            return box;
          }
          function finish(i, ok) {
            if (ok) score++;
            shown = true; p.request();
            const qq = QS[i], els = [];
            if (qq.kind === 'num') els.push(W.callout(null, { kind: ok ? 'good' : 'think', title: ok ? '答对了' : '看看解法', text: qq.sol }));
            if (i < QS.length - 1) nextBtn.style.display = '';
            else els.push(result());
            info.textContent = '得分 ' + score + ' / ' + QS.length;
            more(ctx, text, els);
          }
          function go(i) { load(i); more(ctx, text, [ask(i)]); }
          function result() {
            const stars = score >= 6 ? 3 : score >= 4 ? 2 : 1;
            ctx.stars(stars); ctx.complete();
            const r = el('div', { class: 'result' },
              el('div', { class: 'r-head' }, el('span', { class: 'r-title', text: '六题完成' }), W.starsRow(stars)),
              el('p', { html: U.md('第一次就答对 **' + score + '** 题。' + (stars === 3 ? '数得完的与数不完的，已经分得清了。' : '记住三句话：可数 = 能排成一列；对角线让 0/1 序列排不成一列；正整数上没有均匀分布。')) }));
            r.appendChild(W.btn('再做一遍', () => Book.go('c/' + ctx.ch.id + '/' + ctx.scene.index), { small: true, kind: 'quiet', icon: 'refresh' }));
            return r;
          }
          load(0);
          text.appendChild(ask(0));
        },
      },

      /* ================= 17 收获 ================= */
      {
        id: 'milestone', kind: 'reward', title: '里程碑：无穷长的输出',
        render(body, ctx) {
          Book.milestone(body, ctx, {
            text: [
              '一直抛硬币直到出现正面：样本空间 $\\{\\text{正},\\text{反正},\\text{反反正},\\dots\\}$ 是可数无穷，概率 $\\tfrac12+\\tfrac14+\\cdots=1$。"永远不出现正面"的概率不超过每一个 $1/2^n$，所以**恰好是 0**。',
              '它可能发生吗？把样本空间换成所有无穷正反序列，也就是 $[0,1]$ 里的点，"反反反……"就是其中的一个点 $x=0$。它在 Ω 里，概率却是 0：概率为 0 不等于不可能（第七章）。',
              '终极问题的第一块拼图：模型的无穷输出也是这样一个点（以词表大小为进制）。这样的输出**数不完**，每一条的概率都是 0，"等可能 + 数个数"在这里彻底失效。',
            ],
            extra(text, fig) { PR.guessPanel(fig, 'v2'); },
            notes: [
              '**可数**：能排成一列 $a_1,a_2,\\dots$。正整数、整数、有理数（沿斜线走）、所有有限长的字符串（先按长度、再按字典序）都可数；希尔伯特旅馆：可数 + 可数、可数 × 可数仍可数。',
              '**对角线**（康托尔 1891）：$d_k=1-x_{k,k}$，$d$ 不在任何清单里。无穷 0/1 序列、$[0,1]$ 里的实数不可数。',
              '**序列 = 实数**：$x=\\sum d_k/2^k$；"前 $n$ 次是某某"对应长 $2^{-n}$ 的区间，概率 = 长度。模型的输出是 $V$ 进制的一个点；每一条具体输出的概率都是 0。',
              '**没有正整数上的均匀分布**：每个数概率都是 $c$，总和不是 0 就是 ∞。不均匀的可以：$1/2^n$ 下偶数的概率是 $\\tfrac13$。自然密度不是概率。',
              '**伪随机**：平方取中法（冯·诺伊曼 1949）平均 ' + U.fmt(msStats().avg, 1) + ' 步就重复；梅森旋转周期 $2^{19937}-1$。状态有限，迟早循环；32 位种子只能洗出 $2^{32}$ 种牌序（1999 年的在线扑克）。',
              '**物理随机**：熔岩灯墙（Cloudflare，2017 起）、量子分束器；冯·诺伊曼的"01→0、10→1"把有偏的独立比特变公平。',
              '**π 的数字**：前一万位里各数字都接近一千次，可"π 是正规数"至今未证。**巴别图书馆**：书再多也有限；无穷的序列装不进任何清单。',
              '**无穷的大小**：$|\\mathbb N|<|\\mathcal P(\\mathbb N)|=|[0,1]|$；连续统假设与 ZFC 独立（哥德尔 1940、科恩 1963）。',
            ],
            next: '下一章：能问的事件。既然每条输出的概率都是 0，"《三体》出现在某处"这样的事件又该怎么问概率？先要弄清哪些集合能问：σ-代数。',
          });
        },
      },
    ],
  });
})();
