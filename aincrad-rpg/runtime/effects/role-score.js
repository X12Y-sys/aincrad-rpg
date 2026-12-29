// Keyed by action ID so character equipment and menu order cannot change the effect.
const strokes={
  "char-tomori-send-star":{"verb":"送星","object":"星笺","count":1,"family":0,"slot":0,"group":0},
  "basic-tomori-soft-hum":{"verb":"飞笺","object":"星笺","count":1,"family":0,"slot":1,"group":0},
  "skill-tomori-star-note":{"verb":"落星","object":"星笺","count":1,"family":9,"slot":2,"group":0},
  "skill-tomori-bandaid-stone":{"verb":"治愈","object":"星笺","count":3,"family":4,"slot":3,"group":0},
  "skill-tomori-lost-march":{"verb":"鼓舞","object":"星笺","count":4,"family":4,"slot":4,"group":0},
  "skill-tomori-azure-wave":{"verb":"潮涌","object":"星笺","count":3,"family":11,"slot":5,"group":0},
  "skill-tomori-silhouette-dance":{"verb":"星阵","object":"星笺","count":5,"family":11,"slot":6,"group":0},
  "skill-tomori-tear-page":{"verb":"撕页","object":"星笺","count":2,"family":9,"slot":7,"group":0},
  "ult-tomori-utakotoba":{"verb":"星坠","object":"星笺","count":8,"family":9,"slot":8,"group":0},
  "char-soyo-water-anchor":{"verb":"水镜","object":"月滴","count":1,"family":6,"slot":0,"group":1},
  "basic-soyo-ripple-tap":{"verb":"清泉","object":"月滴","count":1,"family":0,"slot":1,"group":1},
  "skill-soyo-spring-mend":{"verb":"治愈","object":"月滴","count":1,"family":4,"slot":2,"group":1},
  "skill-soyo-still-ripple":{"verb":"水环","object":"月滴","count":1,"family":11,"slot":3,"group":1},
  "skill-soyo-glass-veil":{"verb":"护幕","object":"月滴","count":3,"family":5,"slot":4,"group":1},
  "skill-soyo-undertow-pull":{"verb":"牵引","object":"月滴","count":1,"family":10,"slot":5,"group":1},
  "skill-soyo-twin-anchor":{"verb":"水镜","object":"月滴","count":2,"family":6,"slot":6,"group":1},
  "skill-soyo-tide-reset":{"verb":"倒流","object":"月滴","count":3,"family":3,"slot":7,"group":1},
  "ult-soyo-eternal-tide":{"verb":"潮涌","object":"月滴","count":7,"family":11,"slot":8,"group":1},
  "char-taki-shield-line":{"verb":"防线","object":"晶盾","count":1,"family":5,"slot":0,"group":2},
  "basic-taki-beat-slash":{"verb":"雷切","object":"晶盾","count":1,"family":2,"slot":1,"group":2},
  "skill-taki-shield-bash":{"verb":"盾击","object":"晶盾","count":1,"family":2,"slot":2,"group":2},
  "skill-taki-amethyst-aegis":{"verb":"护幕","object":"晶盾","count":2,"family":5,"slot":3,"group":2},
  "skill-taki-provoke-charge":{"verb":"冲阵","object":"晶盾","count":1,"family":3,"slot":4,"group":2},
  "skill-taki-shield-quake":{"verb":"震地","object":"晶盾","count":4,"family":7,"slot":5,"group":2},
  "skill-taki-resist-cleave":{"verb":"贯穿","object":"晶盾","count":1,"family":1,"slot":6,"group":2},
  "skill-taki-tempo-fortify":{"verb":"归阵","object":"晶盾","count":1,"family":4,"slot":7,"group":2},
  "ult-taki-amethyst-bastion":{"verb":"裂地","object":"晶盾","count":6,"family":7,"slot":8,"group":2},
  "char-rana-interest":{"verb":"狩印","object":"猫爪","count":1,"family":6,"slot":0,"group":3},
  "basic-rana-twin-claw":{"verb":"双爪","object":"猫爪","count":2,"family":2,"slot":1,"group":3},
  "skill-rana-twin-rend":{"verb":"双爪","object":"猫爪","count":3,"family":2,"slot":2,"group":3},
  "skill-rana-backstab-hop":{"verb":"隐步","object":"猫爪","count":1,"family":3,"slot":3,"group":3},
  "skill-rana-cat-hiss":{"verb":"轻身","object":"猫爪","count":1,"family":3,"slot":4,"group":3},
  "skill-rana-four-claw":{"verb":"乱刃","object":"猫爪","count":4,"family":2,"slot":5,"group":3},
  "skill-rana-wind-swirl":{"verb":"旋斩","object":"猫爪","count":1,"family":2,"slot":6,"group":3},
  "skill-rana-zoomies":{"verb":"疾走","object":"猫爪","count":1,"family":3,"slot":7,"group":3},
  "ult-rana-interesting-frenzy":{"verb":"乱刃","object":"猫爪","count":5,"family":2,"slot":8,"group":3},
  "char-anon-rush":{"verb":"鼓舞","object":"蔷薇","count":1,"family":4,"slot":0,"group":4},
  "basic-anon-rose-flick":{"verb":"挑刺","object":"蔷薇","count":1,"family":1,"slot":1,"group":4},
  "skill-anon-rose-lunge":{"verb":"突刺","object":"蔷薇","count":1,"family":1,"slot":2,"group":4},
  "skill-anon-petal-dash":{"verb":"旋斩","object":"蔷薇","count":1,"family":2,"slot":3,"group":4},
  "skill-anon-cheer-clap":{"verb":"鼓舞","object":"蔷薇","count":3,"family":4,"slot":4,"group":4},
  "skill-anon-triple-rose":{"verb":"乱刃","object":"蔷薇","count":3,"family":2,"slot":5,"group":4},
  "skill-anon-stage-sweep":{"verb":"花弧","object":"蔷薇","count":1,"family":2,"slot":6,"group":4},
  "skill-anon-encore-prep":{"verb":"疾走","object":"蔷薇","count":1,"family":3,"slot":7,"group":4},
  "ult-anon-mygo-encore":{"verb":"花雨","object":"蔷薇","count":7,"family":9,"slot":8,"group":4},
  "char-sakiko-crescent-chant":{"verb":"起奏","object":"弯月","count":1,"family":11,"slot":0,"group":5},
  "basic-sakiko-key-note":{"verb":"琴键","object":"弯月","count":1,"family":0,"slot":1,"group":5},
  "skill-sakiko-presto-bolt":{"verb":"雷弧","object":"弯月","count":1,"family":8,"slot":2,"group":5},
  "skill-sakiko-glissando-ward":{"verb":"护幕","object":"弯月","count":1,"family":5,"slot":3,"group":5},
  "skill-sakiko-chant-thunder":{"verb":"雷柱","object":"弯月","count":1,"family":8,"slot":4,"group":5},
  "skill-sakiko-chant-cascade":{"verb":"雷轨","object":"弯月","count":3,"family":8,"slot":5,"group":5},
  "skill-sakiko-grand-moonfall":{"verb":"陨月","object":"弯月","count":1,"family":9,"slot":6,"group":5},
  "skill-sakiko-accelerando":{"verb":"音阶","object":"弯月","count":5,"family":11,"slot":7,"group":5},
  "ult-sakiko-oblivionis-symphony":{"verb":"星雷","object":"弯月","count":5,"family":8,"slot":8,"group":5},
  "char-mutsumi-marionette":{"verb":"人偶","object":"傀丝","count":1,"family":6,"slot":0,"group":6},
  "char-mutsumi-mask-switch":{"verb":"换幕","object":"傀丝","count":1,"family":6,"slot":1,"group":6},
  "basic-mutsumi-puppet-thread":{"verb":"牵丝","object":"傀丝","count":1,"family":10,"slot":2,"group":6},
  "skill-mutsumi-spool-lash":{"verb":"交错","object":"傀丝","count":2,"family":2,"slot":3,"group":6},
  "skill-mutsumi-puppet-guard":{"verb":"护幕","object":"傀丝","count":3,"family":5,"slot":4,"group":6},
  "skill-mutsumi-thread-swap":{"verb":"换位","object":"傀丝","count":1,"family":3,"slot":5,"group":6},
  "skill-mutsumi-tangled-garden":{"verb":"丝网","object":"傀丝","count":6,"family":10,"slot":6,"group":6},
  "skill-mutsumi-double-echo":{"verb":"牵丝","object":"傀丝","count":2,"family":10,"slot":7,"group":6},
  "skill-mutsumi-silence-call":{"verb":"鼓舞","object":"傀丝","count":2,"family":4,"slot":8,"group":6},
  "ult-mutsumi-puppet-theater":{"verb":"谢幕","object":"傀丝","count":7,"family":11,"slot":9,"group":6},
  "ult-mortis-crimson-finale":{"verb":"荆棘","object":"傀丝","count":4,"family":9,"slot":10,"group":6},
  "char-nyamu-spotlight":{"verb":"对焦","object":"晶镜","count":1,"family":6,"slot":0,"group":7},
  "basic-nyamu-mirror-snap":{"verb":"抓拍","object":"晶镜","count":1,"family":6,"slot":1,"group":7},
  "skill-nyamu-flash-burst":{"verb":"抓拍","object":"晶镜","count":3,"family":6,"slot":2,"group":7},
  "skill-nyamu-steal-frame":{"verb":"隐步","object":"晶镜","count":1,"family":3,"slot":3,"group":7},
  "skill-nyamu-exclusive-cut":{"verb":"追光","object":"晶镜","count":1,"family":4,"slot":4,"group":7},
  "skill-nyamu-viral-storm":{"verb":"镜阵","object":"晶镜","count":5,"family":11,"slot":5,"group":7},
  "skill-nyamu-dual-cam":{"verb":"连线","object":"晶镜","count":2,"family":10,"slot":6,"group":7},
  "skill-nyamu-prime-time":{"verb":"展幕","object":"晶镜","count":1,"family":4,"slot":7,"group":7},
  "ult-nyamu-spotlight-finale":{"verb":"镜阵","object":"晶镜","count":8,"family":11,"slot":8,"group":7},
  "char-uika-sight":{"verb":"瞄准","object":"星弓","count":1,"family":6,"slot":0,"group":8},
  "basic-uika-star-arrow":{"verb":"光矢","object":"星弓","count":1,"family":0,"slot":1,"group":8},
  "skill-uika-twin-pierce":{"verb":"光矢","object":"星弓","count":2,"family":0,"slot":2,"group":8},
  "skill-uika-star-retreat":{"verb":"退射","object":"星弓","count":1,"family":1,"slot":3,"group":8},
  "skill-uika-healing-quill":{"verb":"治愈","object":"星弓","count":1,"family":4,"slot":4,"group":8},
  "skill-uika-dawn-pierce":{"verb":"贯穿","object":"星弓","count":1,"family":1,"slot":5,"group":8},
  "skill-uika-starfall-volley":{"verb":"箭雨","object":"星弓","count":7,"family":9,"slot":6,"group":8},
  "skill-uika-zero-in":{"verb":"瞄准","object":"星弓","count":2,"family":6,"slot":7,"group":8},
  "ult-uika-starlight-judgment":{"verb":"天矢","object":"星弓","count":8,"family":1,"slot":8,"group":8},
  "char-umiri-watch":{"verb":"警戒","object":"冰枪","count":1,"family":5,"slot":0,"group":9},
  "basic-umiri-spear-thrust":{"verb":"突刺","object":"冰枪","count":1,"family":1,"slot":1,"group":9},
  "skill-umiri-sweep-check":{"verb":"低扫","object":"冰枪","count":1,"family":2,"slot":2,"group":9},
  "skill-umiri-vanguard-dash":{"verb":"冲阵","object":"冰枪","count":1,"family":3,"slot":3,"group":9},
  "skill-umiri-iron-aegis":{"verb":"护幕","object":"冰枪","count":2,"family":5,"slot":4,"group":9},
  "skill-umiri-armor-pierce":{"verb":"贯穿","object":"冰枪","count":1,"family":1,"slot":5,"group":9},
  "skill-umiri-frost-cleave":{"verb":"冰棱","object":"冰枪","count":5,"family":9,"slot":6,"group":9},
  "skill-umiri-cold-reset":{"verb":"归阵","object":"冰枪","count":1,"family":4,"slot":7,"group":9},
  "ult-umiri-spear-bastion":{"verb":"枪阵","object":"冰枪","count":8,"family":9,"slot":8,"group":9},
  "basic-nina-slash":{"verb":"重劈","object":"火匣","count":1,"family":2,"slot":0,"group":10},
  "skill-nina-flare-arc":{"verb":"火弧","object":"火匣","count":1,"family":2,"slot":1,"group":10},
  "skill-nina-ember-pop":{"verb":"引爆","object":"火匣","count":1,"family":7,"slot":2,"group":10},
  "skill-nina-armor-burn":{"verb":"重劈","object":"火匣","count":1,"family":2,"slot":3,"group":10},
  "skill-nina-charge":{"verb":"冲阵","object":"火匣","count":1,"family":3,"slot":4,"group":10},
  "skill-nina-heart-fire":{"verb":"护幕","object":"火匣","count":1,"family":5,"slot":5,"group":10},
  "skill-nina-total-burn":{"verb":"烈焰","object":"火匣","count":5,"family":7,"slot":6,"group":10},
  "ult-nina-empty-box-blaze":{"verb":"焚尽","object":"火匣","count":7,"family":7,"slot":7,"group":10},
  "basic-momoka-cut":{"verb":"雷切","object":"弦电","count":1,"family":2,"slot":0,"group":11},
  "skill-momoka-arc-slash":{"verb":"雷弧","object":"弦电","count":1,"family":8,"slot":1,"group":11},
  "skill-momoka-spread":{"verb":"传导","object":"弦电","count":3,"family":8,"slot":2,"group":11},
  "skill-momoka-spot-cut":{"verb":"斜切","object":"弦电","count":1,"family":2,"slot":3,"group":11},
  "skill-momoka-eat-first":{"verb":"治愈","object":"弦电","count":2,"family":4,"slot":4,"group":11},
  "skill-momoka-overload":{"verb":"雷柱","object":"弦电","count":3,"family":8,"slot":5,"group":11},
  "skill-momoka-echo-combo":{"verb":"乱刃","object":"弦电","count":3,"family":2,"slot":6,"group":11},
  "ult-momoka-free-chord":{"verb":"雷弧","object":"弦电","count":7,"family":8,"slot":7,"group":11},
  "basic-subaru-twin-poke":{"verb":"双刺","object":"逆面","count":2,"family":1,"slot":0,"group":12},
  "skill-subaru-smile-jab":{"verb":"挑刺","object":"逆面","count":1,"family":1,"slot":1,"group":12},
  "skill-subaru-flank-sting":{"verb":"隐步","object":"逆面","count":1,"family":3,"slot":2,"group":12},
  "skill-subaru-waltz-cut":{"verb":"贯穿","object":"逆面","count":1,"family":1,"slot":3,"group":12},
  "skill-subaru-drop-smile":{"verb":"交错","object":"逆面","count":2,"family":2,"slot":4,"group":12},
  "skill-subaru-alley-dodge":{"verb":"轻身","object":"逆面","count":1,"family":3,"slot":5,"group":12},
  "skill-subaru-double-edge":{"verb":"乱刃","object":"逆面","count":4,"family":2,"slot":6,"group":12},
  "ult-subaru-seven-cuts":{"verb":"碎面","object":"逆面","count":7,"family":2,"slot":7,"group":12},
  "char-tomo-frost-domain":{"verb":"琴域","object":"霜键","count":1,"family":11,"slot":0,"group":13},
  "basic-tomo-note":{"verb":"琴键","object":"霜键","count":1,"family":0,"slot":1,"group":13},
  "skill-tomo-frost-key":{"verb":"冰棱","object":"霜键","count":4,"family":9,"slot":2,"group":13},
  "skill-tomo-dot-amp":{"verb":"削弱","object":"霜键","count":1,"family":6,"slot":3,"group":13},
  "skill-tomo-frozen-chord":{"verb":"冻弦","object":"霜键","count":1,"family":8,"slot":4,"group":13},
  "skill-tomo-calibrate":{"verb":"清泉","object":"霜键","count":1,"family":0,"slot":5,"group":13},
  "skill-tomo-staccato":{"verb":"冰棱","object":"霜键","count":3,"family":9,"slot":6,"group":13},
  "skill-tomo-ice-lock":{"verb":"锁链","object":"霜键","count":4,"family":10,"slot":7,"group":13},
  "ult-tomo-subzero-symphony":{"verb":"冰棱","object":"霜键","count":9,"family":9,"slot":8,"group":13},
  "basic-rupa-axe":{"verb":"重劈","object":"金叶","count":1,"family":2,"slot":0,"group":14},
  "skill-rupa-ginger-soup":{"verb":"治愈","object":"金叶","count":4,"family":4,"slot":1,"group":14},
  "skill-rupa-leaf-wall":{"verb":"岩壁","object":"金叶","count":3,"family":5,"slot":2,"group":14},
  "skill-rupa-quake-chop":{"verb":"震地","object":"金叶","count":1,"family":7,"slot":3,"group":14},
  "skill-rupa-clear-line":{"verb":"低扫","object":"金叶","count":1,"family":2,"slot":4,"group":14},
  "skill-rupa-bass-pulse":{"verb":"震地","object":"金叶","count":3,"family":7,"slot":5,"group":14},
  "skill-rupa-unmovable":{"verb":"防线","object":"金叶","count":1,"family":5,"slot":6,"group":14},
  "ult-rupa-golden-bastion":{"verb":"山岳","object":"金叶","count":7,"family":7,"slot":7,"group":14},
  "char-kirito-exit":{"verb":"落标","object":"剑痕","count":1,"family":6,"slot":0,"group":15},
  "char-kirito-return":{"verb":"倒流","object":"剑痕","count":1,"family":3,"slot":1,"group":15},
  "basic-kirito-slant":{"verb":"斜切","object":"剑痕","count":1,"family":2,"slot":2,"group":15},
  "skill-kirito-horizontal":{"verb":"低扫","object":"剑痕","count":1,"family":2,"slot":3,"group":15},
  "skill-kirito-sonic-leap":{"verb":"冲阵","object":"剑痕","count":1,"family":3,"slot":4,"group":15},
  "skill-kirito-vertical-arc":{"verb":"重劈","object":"剑痕","count":2,"family":2,"slot":5,"group":15},
  "skill-kirito-exit-step":{"verb":"隐步","object":"剑痕","count":1,"family":3,"slot":6,"group":15},
  "skill-kirito-parry-riposte":{"verb":"格挡","object":"剑痕","count":1,"family":5,"slot":7,"group":15},
  "skill-kirito-vertical-square":{"verb":"乱刃","object":"剑痕","count":4,"family":2,"slot":8,"group":15},
  "ult-kirito-vorpal-prototype":{"verb":"乱刃","object":"剑痕","count":6,"family":2,"slot":9,"group":15},
  "basic-klein-cut":{"verb":"斜切","object":"赤刃","count":1,"family":2,"slot":0,"group":16},
  "skill-klein-flame-arc":{"verb":"火弧","object":"赤刃","count":1,"family":2,"slot":1,"group":16},
  "skill-klein-catch-up":{"verb":"护幕","object":"赤刃","count":1,"family":5,"slot":2,"group":16},
  "skill-klein-iai-intercept":{"verb":"交错","object":"赤刃","count":1,"family":2,"slot":3,"group":16},
  "skill-klein-tavern-cheer":{"verb":"鼓舞","object":"赤刃","count":3,"family":4,"slot":4,"group":16},
  "skill-klein-wide-sweep":{"verb":"低扫","object":"赤刃","count":1,"family":2,"slot":5,"group":16},
  "skill-klein-blazing-combo":{"verb":"乱刃","object":"赤刃","count":3,"family":2,"slot":6,"group":16},
  "ult-klein-rearguard-blaze":{"verb":"烈焰","object":"赤刃","count":5,"family":7,"slot":7,"group":16},
  "char-agil-appraise":{"verb":"校验","object":"铜斧","count":1,"family":6,"slot":0,"group":17},
  "basic-agil-axe-chop":{"verb":"重劈","object":"铜斧","count":1,"family":2,"slot":1,"group":17},
  "skill-agil-earth-split":{"verb":"震地","object":"铜斧","count":1,"family":7,"slot":2,"group":17},
  "skill-agil-merchant-wall":{"verb":"岩壁","object":"铜斧","count":1,"family":5,"slot":3,"group":17},
  "skill-agil-anvil-crush":{"verb":"重劈","object":"铜斧","count":1,"family":2,"slot":4,"group":17},
  "skill-agil-fair-supply":{"verb":"治愈","object":"铜斧","count":1,"family":4,"slot":5,"group":17},
  "skill-agil-whirl-axe":{"verb":"旋斩","object":"铜斧","count":1,"family":2,"slot":6,"group":17},
  "skill-agil-mountain-cleave":{"verb":"重劈","object":"铜斧","count":2,"family":2,"slot":7,"group":17},
  "ult-agil-pillar-smash":{"verb":"裂地","object":"铜斧","count":5,"family":7,"slot":8,"group":17},
  "char-diabel-flag":{"verb":"令旗","object":"战旗","count":1,"family":6,"slot":0,"group":18},
  "basic-diabel-strike":{"verb":"突刺","object":"战旗","count":1,"family":1,"slot":1,"group":18},
  "skill-diabel-mark-target":{"verb":"落标","object":"战旗","count":1,"family":6,"slot":2,"group":18},
  "skill-diabel-formation":{"verb":"鼓舞","object":"战旗","count":3,"family":4,"slot":3,"group":18},
  "skill-diabel-shield-bash":{"verb":"盾击","object":"战旗","count":1,"family":2,"slot":4,"group":18},
  "skill-diabel-switch-order":{"verb":"换位","object":"战旗","count":1,"family":3,"slot":5,"group":18},
  "skill-diabel-vanguard-thrust":{"verb":"突刺","object":"战旗","count":1,"family":1,"slot":6,"group":18},
  "skill-diabel-oath-guard":{"verb":"护幕","object":"战旗","count":3,"family":5,"slot":7,"group":18},
  "ult-diabel-dawn-consensus":{"verb":"令旗","object":"战旗","count":5,"family":6,"slot":8,"group":18},
  "char-kibaou-confront":{"verb":"质询","object":"重剑","count":1,"family":6,"slot":0,"group":19},
  "basic-kibaou-heavy-slash":{"verb":"斜切","object":"重剑","count":1,"family":2,"slot":1,"group":19},
  "skill-kibaou-loud-taunt":{"verb":"震地","object":"重剑","count":1,"family":7,"slot":2,"group":19},
  "skill-kibaou-armor-crush":{"verb":"重劈","object":"重剑","count":1,"family":2,"slot":3,"group":19},
  "skill-kibaou-shoulder-ram":{"verb":"盾击","object":"重剑","count":1,"family":2,"slot":4,"group":19},
  "skill-kibaou-fair-roar":{"verb":"鼓舞","object":"重剑","count":3,"family":4,"slot":5,"group":19},
  "skill-kibaou-ember-cleave":{"verb":"火弧","object":"重剑","count":1,"family":2,"slot":6,"group":19},
  "skill-kibaou-hold-line":{"verb":"防线","object":"重剑","count":1,"family":5,"slot":7,"group":19},
  "ult-kibaou-fair-reckoning":{"verb":"裂地","object":"重剑","count":3,"family":7,"slot":8,"group":19},
  "char-heathcliff-bastion":{"verb":"防线","object":"十字盾","count":1,"family":5,"slot":0,"group":20},
  "basic-heathcliff-thrust":{"verb":"突刺","object":"十字盾","count":1,"family":1,"slot":1,"group":20},
  "skill-heathcliff-cross-bash":{"verb":"盾击","object":"十字盾","count":1,"family":2,"slot":2,"group":20},
  "skill-heathcliff-aegis-line":{"verb":"护幕","object":"十字盾","count":4,"family":5,"slot":3,"group":20},
  "skill-heathcliff-probe-cut":{"verb":"交错","object":"十字盾","count":1,"family":2,"slot":4,"group":20},
  "skill-heathcliff-calm-mend":{"verb":"治愈","object":"十字盾","count":1,"family":4,"slot":5,"group":20},
  "skill-heathcliff-cross-slash":{"verb":"交错","object":"十字盾","count":2,"family":2,"slot":6,"group":20},
  "skill-heathcliff-mortal-bastion":{"verb":"防线","object":"十字盾","count":3,"family":5,"slot":7,"group":20},
  "ult-heathcliff-holy-verdict":{"verb":"圣裁","object":"十字盾","count":4,"family":7,"slot":8,"group":20},
  "char-keita-roll":{"verb":"连线","object":"药袋","count":1,"family":10,"slot":0,"group":21},
  "basic-keita-staff-tap":{"verb":"低扫","object":"药袋","count":1,"family":2,"slot":1,"group":21},
  "skill-keita-shared-potion":{"verb":"治愈","object":"药袋","count":1,"family":4,"slot":2,"group":21},
  "skill-keita-sweep-clear":{"verb":"低扫","object":"药袋","count":1,"family":2,"slot":3,"group":21},
  "skill-keita-budget-plan":{"verb":"鼓舞","object":"药袋","count":3,"family":4,"slot":4,"group":21},
  "skill-keita-guard-spin":{"verb":"旋斩","object":"药袋","count":1,"family":2,"slot":5,"group":21},
  "skill-keita-team-pin":{"verb":"连线","object":"药袋","count":2,"family":10,"slot":6,"group":21},
  "skill-keita-reserve-fund":{"verb":"治愈","object":"药袋","count":3,"family":4,"slot":7,"group":21},
  "ult-keita-blackcat-vigil":{"verb":"护幕","object":"药袋","count":5,"family":5,"slot":8,"group":21},
  "char-tetsuo-root":{"verb":"扎根","object":"铆锤","count":1,"family":5,"slot":0,"group":22},
  "basic-tetsuo-mace-hit":{"verb":"重劈","object":"铆锤","count":1,"family":2,"slot":1,"group":22},
  "skill-tetsuo-ground-thud":{"verb":"震地","object":"铆锤","count":1,"family":7,"slot":2,"group":22},
  "skill-tetsuo-heavy-carry":{"verb":"岩壁","object":"铆锤","count":1,"family":5,"slot":3,"group":22},
  "skill-tetsuo-bone-breaker":{"verb":"重劈","object":"铆锤","count":2,"family":2,"slot":4,"group":22},
  "skill-tetsuo-steady-rest":{"verb":"治愈","object":"铆锤","count":1,"family":4,"slot":5,"group":22},
  "skill-tetsuo-door-bolt":{"verb":"防线","object":"铆锤","count":1,"family":5,"slot":6,"group":22},
  "skill-tetsuo-counter-smash":{"verb":"震地","object":"铆锤","count":2,"family":7,"slot":7,"group":22},
  "ult-tetsuo-bedrock-slam":{"verb":"山岳","object":"铆锤","count":5,"family":7,"slot":8,"group":22},
  "basic-sasamaru-poke":{"verb":"突刺","object":"游标","count":1,"family":1,"slot":0,"group":23},
  "skill-sasamaru-twin-thrust":{"verb":"贯穿","object":"游标","count":2,"family":1,"slot":1,"group":23},
  "skill-sasamaru-manual-brew":{"verb":"治愈","object":"游标","count":1,"family":4,"slot":2,"group":23},
  "skill-sasamaru-distance-sweep":{"verb":"低扫","object":"游标","count":1,"family":2,"slot":3,"group":23},
  "skill-sasamaru-pinpoint":{"verb":"突刺","object":"游标","count":1,"family":1,"slot":4,"group":23},
  "skill-sasamaru-wind-step":{"verb":"轻身","object":"游标","count":1,"family":3,"slot":5,"group":23},
  "skill-sasamaru-triple-lance":{"verb":"双刺","object":"游标","count":3,"family":1,"slot":6,"group":23},
  "ult-sasamaru-zero-error-lance":{"verb":"贯穿","object":"游标","count":4,"family":1,"slot":7,"group":23},
  "char-ducker-beacon":{"verb":"落标","object":"罗盘","count":1,"family":6,"slot":0,"group":24},
  "basic-ducker-slash":{"verb":"双爪","object":"罗盘","count":1,"family":2,"slot":1,"group":24},
  "skill-ducker-throw-dagger":{"verb":"飞刃","object":"罗盘","count":1,"family":0,"slot":2,"group":24},
  "skill-ducker-trap-whistle":{"verb":"搜索","object":"罗盘","count":1,"family":6,"slot":3,"group":24},
  "skill-ducker-flank-cut":{"verb":"隐步","object":"罗盘","count":1,"family":3,"slot":4,"group":24},
  "skill-ducker-smoke-out":{"verb":"轻身","object":"罗盘","count":1,"family":3,"slot":5,"group":24},
  "skill-ducker-twin-fang":{"verb":"双爪","object":"罗盘","count":2,"family":2,"slot":6,"group":24},
  "skill-ducker-loot-seize":{"verb":"挑刺","object":"罗盘","count":1,"family":1,"slot":7,"group":24},
  "ult-ducker-swift-return":{"verb":"乱刃","object":"罗盘","count":5,"family":2,"slot":8,"group":24},
  "char-tomoya-spot":{"verb":"追光","object":"台本","count":1,"family":4,"slot":0,"group":25},
  "basic-tomoya-page-bolt":{"verb":"飞笺","object":"台本","count":1,"family":0,"slot":1,"group":25},
  "skill-tomoya-storyboard":{"verb":"鼓舞","object":"台本","count":1,"family":4,"slot":2,"group":25},
  "skill-tomoya-flash-frame":{"verb":"抓拍","object":"台本","count":3,"family":6,"slot":3,"group":25},
  "skill-tomoya-fact-brief":{"verb":"展幕","object":"台本","count":1,"family":4,"slot":4,"group":25},
  "skill-tomoya-crunch-coffee":{"verb":"治愈","object":"台本","count":1,"family":4,"slot":5,"group":25},
  "skill-tomoya-climax-arc":{"verb":"追光","object":"台本","count":1,"family":4,"slot":6,"group":25},
  "skill-tomoya-idea-barrage":{"verb":"落星","object":"台本","count":3,"family":9,"slot":7,"group":25},
  "ult-tomoya-zero-project":{"verb":"谢幕","object":"台本","count":5,"family":11,"slot":8,"group":25},
  "char-iori-deal":{"verb":"契约","object":"筹码","count":1,"family":6,"slot":0,"group":26},
  "basic-iori-bead-shot":{"verb":"飞刃","object":"筹码","count":1,"family":0,"slot":1,"group":26},
  "skill-iori-cost-drain":{"verb":"削弱","object":"筹码","count":1,"family":6,"slot":2,"group":26},
  "skill-iori-supply-cut":{"verb":"锁链","object":"筹码","count":1,"family":10,"slot":3,"group":26},
  "skill-iori-hedge-shield":{"verb":"护幕","object":"筹码","count":1,"family":5,"slot":4,"group":26},
  "skill-iori-premium-bill":{"verb":"碎裂","object":"筹码","count":1,"family":7,"slot":5,"group":26},
  "skill-iori-stop-loss":{"verb":"净化","object":"筹码","count":1,"family":4,"slot":6,"group":26},
  "skill-iori-market-lock":{"verb":"锁链","object":"筹码","count":4,"family":10,"slot":7,"group":26},
  "ult-iori-zero-sum-collapse":{"verb":"碎裂","object":"筹码","count":5,"family":7,"slot":8,"group":26},
  "char-hachiman-bait":{"verb":"设伏","object":"墨羽","count":1,"family":6,"slot":0,"group":27},
  "basic-hachiman-cynic-dart":{"verb":"飞笺","object":"墨羽","count":1,"family":0,"slot":1,"group":27},
  "skill-hachiman-puncture":{"verb":"削弱","object":"墨羽","count":1,"family":6,"slot":2,"group":27},
  "skill-hachiman-cold-water":{"verb":"净化","object":"墨羽","count":1,"family":4,"slot":3,"group":27},
  "skill-hachiman-self-bait":{"verb":"震地","object":"墨羽","count":1,"family":7,"slot":4,"group":27},
  "skill-hachiman-pre-exit":{"verb":"隐步","object":"墨羽","count":1,"family":3,"slot":5,"group":27},
  "skill-hachiman-dissect":{"verb":"斜切","object":"墨羽","count":1,"family":2,"slot":6,"group":27},
  "skill-hachiman-lone-backlash":{"verb":"丝网","object":"墨羽","count":3,"family":10,"slot":7,"group":27},
  "ult-hachiman-reverse-solution":{"verb":"碎裂","object":"墨羽","count":5,"family":7,"slot":8,"group":27},
  "basic-saika-rapier-poke":{"verb":"挑刺","object":"白线","count":1,"family":1,"slot":0,"group":28},
  "skill-saika-volley-slice":{"verb":"斜切","object":"白线","count":1,"family":2,"slot":1,"group":28},
  "skill-saika-partner-drill":{"verb":"疾走","object":"白线","count":1,"family":3,"slot":2,"group":28},
  "skill-saika-triple-lunge":{"verb":"双刺","object":"白线","count":3,"family":1,"slot":3,"group":28},
  "skill-saika-breeze-parry":{"verb":"格挡","object":"白线","count":1,"family":5,"slot":4,"group":28},
  "skill-saika-court-dash":{"verb":"贯穿","object":"白线","count":1,"family":1,"slot":5,"group":28},
  "skill-saika-equal-duel":{"verb":"挑刺","object":"白线","count":1,"family":1,"slot":6,"group":28},
  "ult-saika-morning-seven":{"verb":"双刺","object":"白线","count":7,"family":1,"slot":7,"group":28},
  "char-zaimokuza-verify":{"verb":"换幕","object":"魔剑","count":1,"family":6,"slot":0,"group":29},
  "basic-zaimokuza-wide-chop":{"verb":"重劈","object":"魔剑","count":1,"family":2,"slot":1,"group":29},
  "skill-zaimokuza-bluff-slash":{"verb":"火弧","object":"魔剑","count":1,"family":2,"slot":2,"group":29},
  "skill-zaimokuza-steady-guard":{"verb":"格挡","object":"魔剑","count":1,"family":5,"slot":3,"group":29},
  "skill-zaimokuza-heavy-drop":{"verb":"震地","object":"魔剑","count":1,"family":7,"slot":4,"group":29},
  "skill-zaimokuza-lore-cheer":{"verb":"净化","object":"魔剑","count":1,"family":4,"slot":5,"group":29},
  "skill-zaimokuza-shaky-shield":{"verb":"护幕","object":"魔剑","count":1,"family":5,"slot":6,"group":29},
  "skill-zaimokuza-steel-cleave":{"verb":"重劈","object":"魔剑","count":2,"family":2,"slot":7,"group":29},
  "ult-zaimokuza-true-sword":{"verb":"圣裁","object":"魔剑","count":4,"family":7,"slot":8,"group":29},
  "char-hayato-aid":{"verb":"净化","object":"臂章","count":1,"family":4,"slot":0,"group":30},
  "basic-hayato-sword":{"verb":"斜切","object":"臂章","count":1,"family":2,"slot":1,"group":30},
  "skill-hayato-silver-arc":{"verb":"低扫","object":"臂章","count":1,"family":2,"slot":2,"group":30},
  "skill-hayato-public-aegis":{"verb":"护幕","object":"臂章","count":3,"family":5,"slot":3,"group":30},
  "skill-hayato-decisive-cut":{"verb":"冲阵","object":"臂章","count":1,"family":3,"slot":4,"group":30},
  "skill-hayato-steady-line":{"verb":"治愈","object":"臂章","count":1,"family":4,"slot":5,"group":30},
  "skill-hayato-intercept":{"verb":"格挡","object":"臂章","count":1,"family":5,"slot":6,"group":30},
  "skill-hayato-icebreaker":{"verb":"重劈","object":"臂章","count":1,"family":2,"slot":7,"group":30},
  "ult-hayato-knight-verdict":{"verb":"圣裁","object":"臂章","count":4,"family":7,"slot":8,"group":30},
  "char-asuna-gap-mark":{"verb":"校验","object":"细剑","count":1,"family":6,"slot":0,"group":31},
  "basic-asuna-linear-thrust":{"verb":"突刺","object":"细剑","count":1,"family":1,"slot":1,"group":31},
  "skill-asuna-double-step":{"verb":"双刺","object":"细剑","count":2,"family":1,"slot":2,"group":31},
  "skill-asuna-ordered-step":{"verb":"疾走","object":"细剑","count":1,"family":3,"slot":3,"group":31},
  "skill-asuna-arc-lunge":{"verb":"冲阵","object":"细剑","count":1,"family":3,"slot":4,"group":31},
  "skill-asuna-clean-switch":{"verb":"换位","object":"细剑","count":1,"family":3,"slot":5,"group":31},
  "skill-asuna-quad-cadence":{"verb":"双刺","object":"细剑","count":4,"family":1,"slot":6,"group":31},
  "skill-asuna-strict-riposte":{"verb":"格挡","object":"细剑","count":1,"family":5,"slot":7,"group":31},
  "ult-asuna-dawn-flurry":{"verb":"穿星","object":"细剑","count":5,"family":1,"slot":8,"group":31},
  "char-argo-bounty-tag":{"verb":"悬赏","object":"利爪","count":1,"family":6,"slot":0,"group":32},
  "basic-argo-claw-swipe":{"verb":"双爪","object":"利爪","count":3,"family":2,"slot":1,"group":32},
  "skill-argo-smoke-dust":{"verb":"烟幕","object":"利爪","count":1,"family":11,"slot":2,"group":32},
  "skill-argo-flank-hop":{"verb":"隐步","object":"利爪","count":1,"family":3,"slot":3,"group":32},
  "skill-argo-scouting-claw":{"verb":"飞刃","object":"利爪","count":1,"family":0,"slot":4,"group":32},
  "skill-argo-decoy-deal":{"verb":"设伏","object":"利爪","count":1,"family":6,"slot":5,"group":32},
  "skill-argo-hamstring-rip":{"verb":"交错","object":"利爪","count":2,"family":2,"slot":6,"group":32},
  "skill-argo-exit-ledger":{"verb":"疾走","object":"利爪","count":1,"family":3,"slot":7,"group":32},
  "ult-argo-no-loss-deal":{"verb":"归账","object":"利爪","count":3,"family":7,"slot":8,"group":32},
  "char-sachi-quiet-lantern":{"verb":"追光","object":"灯窗","count":1,"family":4,"slot":0,"group":33},
  "basic-sachi-spear-ward":{"verb":"退射","object":"灯窗","count":1,"family":1,"slot":1,"group":33},
  "skill-sachi-warm-breath":{"verb":"治愈","object":"灯窗","count":1,"family":4,"slot":2,"group":33},
  "skill-sachi-frost-halt":{"verb":"冰棱","object":"灯窗","count":1,"family":9,"slot":3,"group":33},
  "skill-sachi-quiet-wish":{"verb":"护幕","object":"灯窗","count":3,"family":5,"slot":4,"group":33},
  "skill-sachi-say-no":{"verb":"净化","object":"灯窗","count":1,"family":4,"slot":5,"group":33},
  "skill-sachi-crystal-veil":{"verb":"廊幕","object":"灯窗","count":1,"family":11,"slot":6,"group":33},
  "skill-sachi-window-rest":{"verb":"治愈","object":"灯窗","count":2,"family":4,"slot":7,"group":33},
  "ult-sachi-homeward-light":{"verb":"帷灯","object":"灯窗","count":7,"family":11,"slot":8,"group":33},
  "char-lisbeth-temper-tap":{"verb":"淬火","object":"锻锤","count":1,"family":4,"slot":0,"group":34},
  "basic-lisbeth-hammer-tap":{"verb":"重劈","object":"锻锤","count":1,"family":2,"slot":1,"group":34},
  "skill-lisbeth-armor-dent":{"verb":"重劈","object":"锻锤","count":1,"family":2,"slot":2,"group":34},
  "skill-lisbeth-anvil-guard":{"verb":"防线","object":"锻锤","count":1,"family":5,"slot":3,"group":34},
  "skill-lisbeth-forge-sweep":{"verb":"火弧","object":"锻锤","count":1,"family":2,"slot":4,"group":34},
  "skill-lisbeth-quick-rivet":{"verb":"淬火","object":"锻锤","count":1,"family":4,"slot":5,"group":34},
  "skill-lisbeth-molten-crack":{"verb":"碎裂","object":"锻锤","count":1,"family":7,"slot":6,"group":34},
  "skill-lisbeth-hearth-rally":{"verb":"鼓舞","object":"锻锤","count":3,"family":4,"slot":7,"group":34},
  "ult-lisbeth-master-anvil":{"verb":"铸星","object":"锻锤","count":5,"family":7,"slot":8,"group":34},
  "char-silica-partner-whistle":{"verb":"连线","object":"短羽","count":1,"family":10,"slot":0,"group":35},
  "basic-silica-reverse-stab":{"verb":"挑刺","object":"短羽","count":1,"family":1,"slot":1,"group":35},
  "skill-silica-quick-cut":{"verb":"隐步","object":"短羽","count":1,"family":3,"slot":2,"group":35},
  "skill-silica-alert-call":{"verb":"追光","object":"短羽","count":1,"family":4,"slot":3,"group":35},
  "skill-silica-twin-toss":{"verb":"飞刃","object":"短羽","count":2,"family":0,"slot":4,"group":35},
  "skill-silica-honey-bread":{"verb":"治愈","object":"短羽","count":2,"family":4,"slot":5,"group":35},
  "skill-silica-assist-lash":{"verb":"交错","object":"短羽","count":1,"family":2,"slot":6,"group":35},
  "skill-silica-no-burden":{"verb":"轻身","object":"短羽","count":1,"family":3,"slot":7,"group":35},
  "ult-silica-spiral-dagger":{"verb":"羽旋","object":"短羽","count":4,"family":2,"slot":8,"group":35},
  "char-mana-share":{"verb":"送星","object":"糖翼","count":1,"family":0,"slot":0,"group":36},
  "basic-mana-tap":{"verb":"落星","object":"糖翼","count":1,"family":9,"slot":1,"group":36},
  "skill-mana-half":{"verb":"治愈","object":"糖翼","count":1,"family":4,"slot":2,"group":36},
  "skill-mana-wing":{"verb":"护幕","object":"糖翼","count":2,"family":5,"slot":3,"group":36},
  "skill-mana-cruller":{"verb":"回旋","object":"糖翼","count":2,"family":0,"slot":4,"group":36},
  "skill-mana-window":{"verb":"花田","object":"糖翼","count":2,"family":11,"slot":5,"group":36},
  "skill-mana-voice":{"verb":"星阵","object":"糖翼","count":4,"family":11,"slot":6,"group":36},
  "skill-mana-envelope":{"verb":"鼓舞","object":"糖翼","count":1,"family":4,"slot":7,"group":36},
  "ult-mana-two-horizons":{"verb":"双环","object":"糖翼","count":6,"family":11,"slot":8,"group":36},
  "basic-utaha-rose-grimoire": {"verb":"飞页","object":"墨迹","count":1},
  "skill-utaha-plant-rose": {"verb":"羽笔","object":"蔷薇","count":1},
  "skill-utaha-detonate-close": {"verb":"合书","object":"蔷薇","count":1},
  "skill-utaha-venom-critique": {"verb":"批注","object":"墨迹","count":1},
  "skill-utaha-plot-pull": {"verb":"收线","object":"荆棘","count":1},
  "skill-utaha-crimson-chapter": {"verb":"交章","object":"蔷薇","count":1},
  "skill-utaha-rewrite-draft": {"verb":"逆写","object":"书盾","count":1},
  "ult-utaha-metronome-finale": {"verb":"终章","object":"蔷薇","count":1},
  "basic-eriri-brush-staff": {"verb":"弧弹","object":"彩墨","count":1},
  "char-eriri-summon-spirit": {"verb":"召唤","object":"画笔","count":3},
  "skill-eriri-splash-stroke": {"verb":"泼洒","object":"彩墨","count":3},
  "skill-eriri-touch-up": {"verb":"修补","object":"画笔","count":1},
  "skill-eriri-palette-bloom": {"verb":"构阵","object":"调色盘","count":3},
  "skill-eriri-recompose": {"verb":"换位","object":"画笔","count":2},
  "skill-eriri-canvas-burst": {"verb":"碎裂","object":"彩墨","count":6},
  "ult-eriri-masterpiece-finale": {"verb":"盖印","object":"调色盘","count":6},
  "basic-megumi-silver-dagger": {"verb":"挥斩","object":"银匕","count":1},
  "skill-megumi-quiet-slip": {"verb":"隐步","object":"贝雷帽","count":1},
  "skill-megumi-back-cut": {"verb":"反切","object":"银匕","count":1},
  "skill-megumi-calm-note": {"verb":"标注","object":"药瓶","count":1},
  "skill-megumi-passing-blade": {"verb":"贯穿","object":"银匕","count":2},
  "skill-megumi-shadow-swap": {"verb":"换位","object":"贝雷帽","count":1},
  "skill-megumi-unnoticed-flurry": {"verb":"连斩","object":"银匕","count":3},
  "ult-megumi-quiet-protagonist": {"verb":"闪现","object":"贝雷帽","count":3},
  "basic-izumi-starflower-scroll": {"verb":"弧弹","object":"星花","count":1},
  "char-izumi-quick-tint": {"verb":"展卷","object":"卷轴","count":3},
  "skill-izumi-petal-heal": {"verb":"治愈","object":"画笔","count":1},
  "skill-izumi-cherry-brush": {"verb":"绽放","object":"樱瓣","count":6},
  "skill-izumi-ink-scatter": {"verb":"散射","object":"星花","count":5},
  "skill-izumi-golden-draft": {"verb":"连线","object":"画笔","count":1},
  "skill-izumi-scroll-bloom": {"verb":"花雨","object":"卷轴","count":7},
  "skill-izumi-palette-transfer": {"verb":"镜像","object":"卷轴","count":2},
  "ult-izumi-grand-starflower-scroll": {"verb":"绽放","object":"星花","count":8},
  "basic-michiru-thunder-daggers": {"verb":"挥斩","object":"雷刃","count":2},
  "char-michiru-beat-dash": {"verb":"迅步","object":"拨片","count":1},
  "skill-michiru-twin-riff": {"verb":"连斩","object":"雷刃","count":2},
  "skill-michiru-zip-slash": {"verb":"贯穿","object":"闪电","count":1},
  "skill-michiru-amp-up": {"verb":"鼓舞","object":"拨片","count":3},
  "skill-michiru-spark-kick": {"verb":"旋斩","object":"雷刃","count":2},
  "skill-michiru-zigzag-bolt": {"verb":"折射","object":"闪电","count":3},
  "skill-michiru-overdrive-flurry": {"verb":"连斩","object":"雷刃","count":4},
  "ult-michiru-icy-tail-thunder": {"verb":"雷场","object":"闪电","count":6},
  "basic-shizuka-iron-knuckle": {"verb":"震拳","object":"铁拳","count":1},
  "skill-shizuka-combo-jab": {"verb":"连击","object":"铁拳","count":3},
  "skill-shizuka-bell-charge": {"verb":"贯穿","object":"圣钟","count":1},
  "skill-shizuka-uppercut-break": {"verb":"升击","object":"铁拳","count":1},
  "skill-shizuka-sanctuary-slam": {"verb":"震地","object":"圣钟","count":1},
  "skill-shizuka-pursuit-hook": {"verb":"反切","object":"铁拳","count":1},
  "skill-shizuka-church-stance": {"verb":"护幕","object":"圣钟","count":1},
  "ult-shizuka-haymaker": {"verb":"圣裁","object":"铁拳","count":3},
  "basic-haruno-mirror-glint": {"verb":"射线","object":"镜片","count":1},
  "char-haruno-place-mirror": {"verb":"召唤","object":"红镜","count":1},
  "skill-haruno-crimson-beam": {"verb":"反射","object":"镜片","count":1},
  "skill-haruno-velvet-charm": {"verb":"牵线","object":"红心","count":1},
  "skill-haruno-mirror-step": {"verb":"换位","object":"红镜","count":1},
  "skill-haruno-shatter-bloom": {"verb":"碎裂","object":"镜片","count":7},
  "skill-haruno-curtain-call": {"verb":"舞台","object":"红镜","count":3},
  "skill-haruno-unmask-refraction": {"verb":"扫描","object":"镜片","count":3},
  "ult-haruno-crimson-kaleidoscope": {"verb":"镜像","object":"红镜","count":6},
  "basic-saki-twin-frost": {"verb":"连斩","object":"冰刃","count":2},
  "char-saki-cross-reckon": {"verb":"交斩","object":"冰刃","count":1},
  "skill-saki-twin-shears": {"verb":"反切","object":"冰刃","count":2},
  "skill-saki-frost-dash": {"verb":"贯穿","object":"冰晶","count":1},
  "skill-saki-reinforced-seam": {"verb":"修补","object":"针线","count":1},
  "skill-saki-winter-sweep": {"verb":"旋斩","object":"冰刃","count":3},
  "skill-saki-zero-reckoning": {"verb":"断裂","object":"针线","count":1},
  "skill-saki-frost-parry": {"verb":"截击","object":"冰刃","count":1},
  "ult-saki-frost-final-ledger": {"verb":"冰环","object":"冰晶","count":6},
  "basic-iroha-fan-breeze": {"verb":"扇击","object":"折扇","count":1},
  "char-iroha-pact-dividend": {"verb":"契约","object":"金蝶","count":1},
  "skill-iroha-friendzone-gust": {"verb":"旋风","object":"信笺","count":4},
  "skill-iroha-please-senpai": {"verb":"牵线","object":"金蝶","count":1},
  "skill-iroha-pass-the-buck": {"verb":"换位","object":"金蝶","count":2},
  "skill-iroha-butterfly-breeze": {"verb":"扇击","object":"金蝶","count":5},
  "skill-iroha-group-buy": {"verb":"治愈","object":"金币","count":3},
  "skill-iroha-renegotiate": {"verb":"赌注","object":"金币","count":2},
  "ult-iroha-golden-butterfly-mandate": {"verb":"蝶群","object":"金蝶","count":8},
  "basic-yui-sunflower-ray": {"verb":"弧弹","object":"向日葵","count":1},
  "char-yui-sunflower-rescue": {"verb":"牵引","object":"花冠","count":1},
  "skill-yui-yahallo-heal": {"verb":"鼓舞","object":"向日葵","count":1},
  "skill-yui-warm-biscuit": {"verb":"治愈","object":"饼干","count":1},
  "skill-yui-sunbeam-bolt": {"verb":"光箭","object":"花冠","count":1},
  "skill-yui-gentle-mediation": {"verb":"净化","object":"花冠","count":5},
  "skill-yui-emergency-potion": {"verb":"传递","object":"药瓶","count":1},
  "skill-yui-sunflower-field": {"verb":"花田","object":"向日葵","count":5},
  "ult-yui-sunflower-bloom": {"verb":"绽放","object":"向日葵","count":8},
  "basic-komachi-star-flick": {"verb":"星坠","object":"金星","count":1},
  "char-komachi-high-score": {"verb":"鼓舞","object":"金星","count":3},
  "skill-komachi-pocket-potion": {"verb":"治愈","object":"药瓶","count":1},
  "skill-komachi-escape-route": {"verb":"导向","object":"金星","count":1},
  "skill-komachi-star-dazzle": {"verb":"眩光","object":"金星","count":1},
  "skill-komachi-group-budget": {"verb":"护幕","object":"金币","count":4},
  "skill-komachi-tag-along": {"verb":"跟进","object":"金星","count":1},
  "skill-komachi-star-scatter": {"verb":"散射","object":"金星","count":5},
  "ult-komachi-perfect-score": {"verb":"星雨","object":"金星","count":8},
  "basic-yumiko-ruby-bolt": {"verb":"弧弹","object":"红宝石","count":1},
  "char-yumiko-ruby-verdict": {"verb":"圣裁","object":"王冠","count":1},
  "skill-yumiko-twin-corona": {"verb":"连弹","object":"日冕","count":2},
  "skill-yumiko-corona-sigil": {"verb":"召唤","object":"日冕","count":1},
  "skill-yumiko-gilded-fall": {"verb":"炎雨","object":"红宝石","count":7},
  "skill-yumiko-vendetta-volley": {"verb":"连弹","object":"红宝石","count":3},
  "skill-yumiko-crown-surge": {"verb":"鼓舞","object":"王冠","count":1},
  "skill-yumiko-ember-ring": {"verb":"震地","object":"日冕","count":3},
  "ult-yumiko-solar-cannon": {"verb":"光炮","object":"王冠","count":1},
  "ult-yumiko-flame-rain": {"verb":"炎雨","object":"日冕","count":9},
  "basic-yukino-frost-dart": {"verb":"光箭","object":"冰晶","count":1},
  "char-yukino-hex-resonance": {"verb":"碎裂","object":"雪花","count":6},
  "skill-yukino-hex-bolt": {"verb":"十字","object":"冰晶","count":1},
  "skill-yukino-frost-lance": {"verb":"贯穿","object":"冰晶","count":1},
  "skill-yukino-frost-step": {"verb":"迅步","object":"雪花","count":1},
  "skill-yukino-zero-verdict": {"verb":"锁定","object":"冰晶","count":1},
  "skill-yukino-twin-refract": {"verb":"反射","object":"冰晶","count":2},
  "skill-yukino-crystal-recast": {"verb":"冰环","object":"雪花","count":6},
  "ult-yukino-cryo-nuke": {"verb":"断裂","object":"冰晶","count":6},
  "ult-yukino-mirror-winter": {"verb":"冰环","object":"雪花","count":8},
  "basic-ebina-quill-spark": {"verb":"弧弹","object":"羽笔","count":1},
  "char-ebina-rewrite-pair": {"verb":"连线","object":"羽笔","count":1},
  "skill-ebina-highlight-note": {"verb":"标注","object":"羽笔","count":1},
  "skill-ebina-dual-storyboard": {"verb":"牵线","object":"星盘","count":2},
  "skill-ebina-tactful-edit": {"verb":"修补","object":"羽笔","count":1},
  "skill-ebina-crimson-ink": {"verb":"扇击","object":"羽笔","count":5},
  "skill-ebina-plot-twist": {"verb":"双生","object":"羽笔","count":2},
  "skill-ebina-astrolabe-mark": {"verb":"扫描","object":"星盘","count":1},
  "ult-ebina-twin-script": {"verb":"双生","object":"羽笔","count":6},
  "basic-ryo-silver-bow": {"verb":"光箭","object":"琴弦","count":1},
  "char-ryo-knuckle-tap": {"verb":"声波","object":"拨片","count":1},
  "char-ryo-beg-ap": {"verb":"赌注","object":"金币","count":3},
  "char-ryo-eat-grass": {"verb":"治愈","object":"青叶","count":1},
  "skill-ryo-frost-cut": {"verb":"低扫","object":"琴弦","count":1},
  "skill-ryo-sidestep-shot": {"verb":"隐步","object":"琴弦","count":1},
  "skill-ryo-anchor-burst": {"verb":"截击","object":"冰箭","count":1},
  "skill-ryo-cost-calc": {"verb":"连弹","object":"金币","count":3},
  "skill-ryo-dual-pierce": {"verb":"贯穿","object":"冰箭","count":2},
  "ult-ryo-silent-bassline": {"verb":"弦击","object":"冰箭","count":4},
  "basic-ikuyo-treble-staff": {"verb":"射线","object":"太阳","count":1},
  "char-ikuyo-kitaura-burst": {"verb":"光环","object":"太阳","count":1},
  "skill-ikuyo-sunny-treble": {"verb":"眩光","object":"星芒","count":1},
  "skill-ikuyo-warm-heal": {"verb":"治愈","object":"太阳","count":1},
  "skill-ikuyo-dazzle-flash": {"verb":"弦击","object":"星芒","count":1},
  "skill-ikuyo-spotlight-cheer": {"verb":"聚光","object":"太阳","count":1},
  "skill-ikuyo-golden-rain": {"verb":"花雨","object":"琴弦","count":6},
  "ult-ikuyo-solar-encore": {"verb":"光炮","object":"太阳","count":1},
  "basic-seika-star-scepter": {"verb":"震拳","object":"星盘","count":1},
  "char-seika-starry-anchor": {"verb":"召唤","object":"星盘","count":1},
  "skill-seika-repulse-wave": {"verb":"斥力","object":"轨道","count":1},
  "skill-seika-starry-curtain": {"verb":"护幕","object":"星盘","count":1},
  "skill-seika-gravity-ring": {"verb":"牵引","object":"轨道","count":1},
  "skill-seika-sister-guard": {"verb":"连线","object":"星盘","count":1},
  "skill-seika-astrolabe-fall": {"verb":"星坠","object":"轨道","count":3},
  "ult-seika-starry-never-closes": {"verb":"星雨","object":"星盘","count":6},
  "basic-pa-san-pulse-key": {"verb":"光箭","object":"紫晶","count":1},
  "char-pa-san-gain-boost": {"verb":"增幅","object":"推子","count":2},
  "skill-pa-san-notch-bolt": {"verb":"锁定","object":"闪电","count":1},
  "skill-pa-san-noise-gate": {"verb":"静场","object":"推子","count":1},
  "skill-pa-san-echo-chain": {"verb":"折射","object":"闪电","count":4},
  "skill-pa-san-phase-align": {"verb":"换位","object":"推子","count":1},
  "skill-pa-san-overload-chord": {"verb":"雷场","object":"紫晶","count":4},
  "ult-pa-san-master-mute": {"verb":"静场","object":"紫晶","count":6},
  "char-pa-san-gain-1": {"verb":"增幅","object":"推子","count":1},
  "char-pa-san-gain-2": {"verb":"增幅","object":"推子","count":3},
  "char-kikuri-small-sip": {"verb":"小酌","object":"酒盏","count":1},
  "char-kikuri-full-drink": {"verb":"畅饮","object":"酒盏","count":3},
  "basic-kikuri-curved-blade": {"verb":"挥斩","object":"血月","count":1},
  "char-kikuri-wild-chop": {"verb":"连斩","object":"鬼角","count":3},
  "char-kikuri-berserk-leap": {"verb":"迅步","object":"鬼角","count":1},
  "char-kikuri-blood-boil": {"verb":"鼓舞","object":"酒盏","count":1},
  "char-kikuri-bone-shatter": {"verb":"震地","object":"鬼角","count":1},
  "char-kikuri-oni-awakening": {"verb":"觉醒","object":"鬼角","count":2},
  "char-kikuri-crimson-maelstrom": {"verb":"旋斩","object":"血月","count":4},
  "char-kikuri-drunken-oni-finisher": {"verb":"断裂","object":"血月","count":6},
  "basic-hitori-electric-guitar": {"verb":"弦击","object":"拨片","count":1},
  "char-hitori-hide-corner": {"verb":"隐步","object":"纸箱","count":1},
  "char-hitori-palm-mute": {"verb":"连击","object":"琴弦","count":4},
  "char-hitori-syncopated-slide": {"verb":"迅步","object":"琴弦","count":1},
  "char-hitori-distortion-harmonic": {"verb":"声波","object":"拨片","count":3},
  "char-hitori-fretboard-overdrive": {"verb":"增幅","object":"琴弦","count":3},
  "char-hitori-silent-roar": {"verb":"静场","object":"纸箱","count":1},
  "char-hitori-guitar-hero-solo": {"verb":"震地","object":"琴弦","count":6},
  "basic-nijika-starlight-drumsticks": {"verb":"震拳","object":"鼓槌","count":1},
  "char-nijika-place-pillar": {"verb":"召唤","object":"鼓面","count":1},
  "char-nijika-double-stroke": {"verb":"连击","object":"鼓槌","count":2},
  "char-nijika-accent-gather": {"verb":"牵引","object":"鼓面","count":1},
  "char-nijika-warm-cue": {"verb":"治愈","object":"鼓面","count":1},
  "char-nijika-drum-barricade": {"verb":"连线","object":"鼓槌","count":2},
  "char-nijika-cymbal-detonate": {"verb":"震地","object":"鼓面","count":3},
  "char-nijika-encore-crescendo": {"verb":"声波","object":"鼓槌","count":6},
  "char-oshi-ai-basic-scepter": {"verb":"弧弹","object":"星眸","count":1},
  "char-oshi-ai-false-love": {"verb":"镜像","object":"红心","count":1},
  "char-oshi-ai-true-love": {"verb":"双生","object":"红心","count":1},
  "char-oshi-ai-lie": {"verb":"断裂","object":"星眸","count":1},
  "char-oshi-ai-encore": {"verb":"聚光","object":"红心","count":3},
  "char-oshi-ai-idol": {"verb":"舞台","object":"星眸","count":6},
  "char-oshi-aqua-basic-sword": {"verb":"刺击","object":"短剑","count":1},
  "oshi-aqua-precision-entry": {"verb":"迅步","object":"短剑","count":1},
  "oshi-aqua-azure-star-combo": {"verb":"连斩","object":"蓝星","count":3},
  "oshi-aqua-tactical-response": {"verb":"截击","object":"短剑","count":1},
  "oshi-aqua-tactical-order": {"verb":"标注","object":"准星","count":1},
  "oshi-aqua-basic-care": {"verb":"治愈","object":"药瓶","count":1},
  "oshi-aqua-symptomatic-care": {"verb":"净化","object":"药瓶","count":3},
  "oshi-aqua-emergency-care": {"verb":"修补","object":"蓝星","count":1},
  "oshi-aqua-vow-of-return": {"verb":"锁定","object":"蓝星","count":5},
  "char-oshi-ruby-basic-rapier": {"verb":"刺击","object":"双星","count":1},
  "oshi-ruby-star-step": {"verb":"迅步","object":"双星","count":1},
  "oshi-ruby-shine-declaration": {"verb":"眩光","object":"星芒","count":1},
  "oshi-ruby-starlight-duet": {"verb":"双生","object":"双星","count":2},
  "oshi-ruby-dream-meteor": {"verb":"星坠","object":"双星","count":1},
  "oshi-ruby-own-the-stage": {"verb":"聚光","object":"星芒","count":4},
  "oshi-ruby-supernova": {"verb":"星雨","object":"双星","count":8},
  "kana-stage-switch": {"verb":"换幕","object":"聚光灯","count":1},
  "char-oshi-kana-basic-sword": {"verb":"挥斩","object":"短剑","count":1},
  "kana-active-01": {"verb":"聚光","object":"短剑","count":1},
  "kana-active-02": {"verb":"垂泪","object":"泪滴","count":1},
  "kana-active-03": {"verb":"跟进","object":"短剑","count":1},
  "kana-active-04": {"verb":"双生","object":"聚光灯","count":2},
  "kana-active-05": {"verb":"舞台","object":"聚光灯","count":1},
  "kana-active-06": {"verb":"鼓舞","object":"星芒","count":3},
  "kana-active-07": {"verb":"交斩","object":"星芒","count":1},
  "kana-active-08": {"verb":"舞台","object":"星芒","count":6},
  "char-oshi-mem-basic-wand": {"verb":"散射","object":"信号","count":3},
  "char-oshi-mem-full-cheer": {"verb":"鼓舞","object":"红心","count":3},
  "char-oshi-mem-prank": {"verb":"标注","object":"鬼角","count":1},
  "char-oshi-mem-viral-spread": {"verb":"扩散","object":"信号","count":3},
  "char-oshi-mem-sustain": {"verb":"光环","object":"信号","count":1},
  "char-oshi-mem-reverse-edit": {"verb":"反切","object":"胶片","count":1},
  "char-oshi-mem-pin-trend": {"verb":"升击","object":"信号","count":1},
  "char-oshi-mem-tempo-control": {"verb":"静场","object":"胶片","count":1},
  "char-oshi-mem-all-trending": {"verb":"雷场","object":"信号","count":6},
  "char-oshi-miyako-basic-bangle": {"verb":"扇击","object":"羽风","count":1},
  "char-oshi-miyako-wind-veil": {"verb":"护幕","object":"羽风","count":1},
  "char-oshi-miyako-set-domain": {"verb":"构阵","object":"护盾","count":1},
  "char-oshi-miyako-repel-gale": {"verb":"斥力","object":"羽风","count":3},
  "char-oshi-miyako-risk-rebalance": {"verb":"修补","object":"金币","count":3},
  "char-oshi-miyako-aura-suppress": {"verb":"震地","object":"护盾","count":1},
  "char-oshi-miyako-tailwind-shift": {"verb":"导向","object":"羽风","count":1},
  "char-oshi-miyako-crimson-bastion": {"verb":"护幕","object":"护盾","count":4},
  "char-oshi-frill-basic-blade": {"verb":"挥斩","object":"银刃","count":1},
  "char-oshi-frill-silver-arc": {"verb":"截击","object":"银刃","count":1},
  "char-oshi-frill-mark-step": {"verb":"锁定","object":"紫晶","count":1},
  "char-oshi-frill-cross-slash": {"verb":"反切","object":"银刃","count":2},
  "char-oshi-frill-calm-stance": {"verb":"隐步","object":"紫晶","count":1},
  "char-oshi-frill-execution-arc": {"verb":"跟进","object":"银刃","count":1},
  "char-oshi-frill-swallowtail-feint": {"verb":"旋斩","object":"银刃","count":2},
  "char-oshi-frill-amethyst-finale": {"verb":"贯穿","object":"紫晶","count":3},
  "char-akane-basic-grimoire": {"verb":"弧弹","object":"书页","count":1},
  "char-akane-analyze": {"verb":"扫描","object":"面具","count":1},
  "char-akane-enact": {"verb":"换幕","object":"面具","count":1},
  "char-akane-psychological-sketch": {"verb":"标注","object":"书页","count":1},
  "char-akane-star-page": {"verb":"星坠","object":"书页","count":1},
  "char-akane-flaw-calculus": {"verb":"锁定","object":"星盘","count":1},
  "char-akane-ensemble": {"verb":"舞台","object":"面具","count":3},
  "char-akane-behavior-rehearsal": {"verb":"镜像","object":"书页","count":3},
  "char-akane-improvisation": {"verb":"展卷","object":"书页","count":1},
  "char-akane-dual-role": {"verb":"双生","object":"面具","count":2},
  "char-akane-empathic-sketch": {"verb":"治愈","object":"红心","count":1},
  "char-akane-self-interpretation": {"verb":"觉醒","object":"面具","count":1},
  "char-akane-solo-finale": {"verb":"独幕","object":"面具","count":6}
}
const fallback={"tomori":"basic-tomori-soft-hum","soyo":"basic-soyo-ripple-tap","taki":"basic-taki-beat-slash","rana":"basic-rana-twin-claw","anon":"basic-anon-rose-flick","sakiko":"basic-sakiko-key-note","mutsumi":"basic-mutsumi-puppet-thread","nyamu":"basic-nyamu-mirror-snap","uika":"basic-uika-star-arrow","umiri":"basic-umiri-spear-thrust","nina":"basic-nina-slash","momoka":"basic-momoka-cut","subaru":"basic-subaru-twin-poke","tomo":"basic-tomo-note","rupa":"basic-rupa-axe","kirito":"basic-kirito-slant","klein":"basic-klein-cut","agil":"basic-agil-axe-chop","diabel":"basic-diabel-strike","kibaou":"basic-kibaou-heavy-slash","heathcliff":"basic-heathcliff-thrust","keita":"basic-keita-staff-tap","tetsuo":"basic-tetsuo-mace-hit","sasamaru":"basic-sasamaru-poke","ducker":"basic-ducker-slash","tomoya":"basic-tomoya-page-bolt","iori":"basic-iori-bead-shot","hachiman":"basic-hachiman-cynic-dart","saika":"basic-saika-rapier-poke","zaimokuza":"basic-zaimokuza-wide-chop","hayato":"basic-hayato-sword","asuna":"basic-asuna-linear-thrust","argo":"basic-argo-claw-swipe","sachi":"basic-sachi-spear-ward","lisbeth":"basic-lisbeth-hammer-tap","silica":"basic-silica-reverse-stab","mana":"basic-mana-tap","utaha":"basic-utaha-rose-grimoire","eriri":"basic-eriri-brush-staff","megumi":"basic-megumi-silver-dagger","izumi":"basic-izumi-starflower-scroll","michiru":"basic-michiru-thunder-daggers","shizuka":"basic-shizuka-iron-knuckle","haruno":"basic-haruno-mirror-glint","saki":"basic-saki-twin-frost","iroha":"basic-iroha-fan-breeze","yui":"basic-yui-sunflower-ray","komachi":"basic-komachi-star-flick","yumiko":"basic-yumiko-ruby-bolt","yukino":"basic-yukino-frost-dart","ebina":"basic-ebina-quill-spark","ryo":"basic-ryo-silver-bow","ikuyo":"basic-ikuyo-treble-staff","seika":"basic-seika-star-scepter","pasan":"basic-pa-san-pulse-key","kikuri":"char-kikuri-small-sip","hitori":"basic-hitori-electric-guitar","nijika":"basic-nijika-starlight-drumsticks","ai":"char-oshi-ai-basic-scepter","aqua":"char-oshi-aqua-basic-sword","ruby":"char-oshi-ruby-basic-rapier","kana":"char-oshi-kana-basic-sword","mem":"char-oshi-mem-basic-wand","miyako":"char-oshi-miyako-basic-bangle","frill":"char-oshi-frill-basic-blade","akane":"char-akane-basic-grimoire"}
export function strokeFor(role,id){return strokes[id]||strokes[fallback[role]]}
// Shared presentation state, owned by one StageRenderer. No simulation writes.
const banks={
  "tomori":"manuscript",
  "soyo":"ripple",
  "taki":"strike",
  "rana":"rush",
  "anon":"burst",
  "sakiko":"storm",
  "mutsumi":"silk",
  "nyamu":"silk",
  "uika":"breeze",
  "umiri":"storm",
  "nina":"burst",
  "momoka":"rush",
  "subaru":"shadow",
  "tomo":"storm",
  "rupa":"strike",
  "kirito":"rush",
  "klein":"burst",
  "agil":"strike",
  "diabel":"breeze",
  "kibaou":"strike",
  "heathcliff":"strike",
  "keita":"breeze",
  "tetsuo":"strike",
  "sasamaru":"rush",
  "ducker":"shadow",
  "tomoya":"manuscript",
  "iori":"shadow",
  "hachiman":"shadow",
  "saika":"breeze",
  "zaimokuza":"burst",
  "hayato":"strike",
  "asuna":"rush",
  "argo":"shadow",
  "sachi":"breeze",
  "lisbeth":"strike",
  "silica":"silk",
  "mana":"ripple",
 utaha:'manuscript',eriri:'ripple',izumi:'silk',megumi:'shadow',michiru:'rush',
 shizuka:'strike',yui:'breeze',haruno:'shadow',saki:'strike',iroha:'silk',ebina:'silk',komachi:'ripple',yukino:'storm',yumiko:'burst',
 hitori:'rush',nijika:'strike',ryo:'shadow',ikuyo:'burst',seika:'breeze',kikuri:'storm',pasan:'rush',
 ruby:'burst',kana:'strike',akane:'shadow',ai:'breeze',aqua:'storm',mem:'rush',miyako:'breeze',frill:'strike'
}
export function soundKey(style,kind,id){
 if(style.ultimate)return id==='ult-yumiko-flame-rain'?'storm':id==='ult-yukino-cryo-nuke'?'strike':banks[style.role]
 const score=strokeFor(style.role,id)
 if(score?.family!=null)return style.grade==='basic'?'tap':['brush','swipe','swipe','swipe','lift','lift','brush','fall','fall','cast','brush','cast'][score.family]
 const verb=score?.verb
 if(/合书|震地|碎裂|射线|升击|断裂|雷场|圣裁|星坠|交章|泼洒|交斩|牵引|收线|震拳|连击/.test(verb))return 'fall'
 if(/逆写|修补|鼓舞|增幅|护幕|治愈|净化|契约|传递|花田|觉醒|绽放/.test(verb))return 'lift'
 if(/挥斩|连斩|刺击|隐步|反切|旋斩|迅步|跟进|贯穿|批注|低扫|换位|截击/.test(verb))return 'swipe'
 if(/展卷|换幕|飞页|羽笔|扇击|标注/.test(verb))return 'brush'

 if(kind==='healing'||/heal|shield|heart/.test(style.cue))return 'lift'
 if(/paint|petals|pages|rose|order/.test(style.cue))return 'brush'
 if(/slash|step|thrust|crescent|pierce/.test(style.cue))return 'swipe'
 if(/nova|triple|cross|flare/.test(style.cue))return 'fall'
 return style.grade==='basic'?'tap':'cast'
}
export function prepareScore(stage,plan,options){
 const {source,meta}=plan,style=meta.signature
 if(!source||!style||!banks[style.role]||plan.movement||!meta.skillId||typeof Path2D==='undefined'||typeof document==='undefined'||!stage.worldCanvas)return
 const ult=style.ultimate,rose=ult&&style.role==='utaha'
 const id=meta.skillId,part=strokes[id],hit=rose?3410:ult?(part?.group!=null?1510+35*(part.group%5):1550):style.grade==="basic"?plan.impact:Math.max(part?.family!=null?302:260,plan.impact)
 const lead=Math.max(0,hit-plan.impact)
 const length=Math.max(lead+plan.duration+plan.freeze,rose?5600:ult?(part?.family!=null?hit+1520:3200):style.grade==="basic"?880:part?.family!=null?1120:980)
 const cam=stage.cameraInfo?.()||{x:0,y:0,scale:1,w:2000,h:1400}
 const bounds={x:-cam.x/cam.scale,y:-cam.y/cam.scale,w:cam.w/cam.scale,h:cam.h/cam.scale}
 const actor=plan.models.get(source)
 const portrait=options.sourcePortrait
 const hero=portrait?.image?.naturalWidth?portrait.image:actor?.image
 const badge=stage.duelStage?.closest?.('.game')?.querySelector('#actorCard .rh-art')
 const emblem=badge?.closest('.relic-hud')?.dataset.relic===({pasan:'pa-san',ebina:'hina-ebina'}[style.role]||style.role)?badge:null
 const art={style,ult,rose,id,hit,lead,length,line:strokeFor(style.role,id),eco:stage.eco,bounds,scale:Math.min(1.3,bounds.h/796,bounds.w/890),
   hero,portrait,emblem,name:id==='ult-mortis-crimson-finale'?'若叶睦 · 墨提斯':source.出场称呼,title:String(meta.name||'终章'),
   bursts:plan.marks.filter(m=>m.kind==='rose'&&m.burst&&m.point),
   leave:options.state?.roseMarks?.some(m=>m.ownerId===source.出场称呼&&m.mature&&m.col===plan.aimCell?.列&&m.row===plan.aimCell?.行)}
 stage.artist??=createArtist()
 if(ult||style.role==='utaha')stage.artist.init(ult,!!stage.eco)
 if(rose){
  for(const move of plan.tracks)if(move.unit!==source){
   move.start=2020-lead;move.step=365/Math.max(1,move.path.length-1);move.end=move.start+365
  }
 }
 if(stage.soundEnabled&&stage.soundLevel>0&&typeof Audio!=='undefined'){
  const key=soundKey(style,meta.kind,id)
  const player=stage.voice??=new Audio()
  player.pause()
  const url=new URL('../../assets/effects/sound/'+key+'.mp3',import.meta.url).href
  if(player.src!==url)player.src=url
  else player.currentTime=0
  stage.voiceGain=ult ? .90 : style.grade==='basic' ? .37 : .49
  player.volume=stage.soundLevel*stage.voiceGain
  player.playbackRate=stage.speed
  art.soundStart=ult?0:Math.max(0,hit-135)
  art.player=player
 }
 return art
}
export function scoreFrame(stage,plan,ms){
 const a=plan.art
 if(!a)return
 if(a.player&&!a.started&&ms>=a.soundStart){
  a.started=true
  a.player.play().catch(()=>{})
 }
 const title=a.ult&&ms>(a.rose?348:57)&&ms<(a.rose?1750:1100)
 if(title!==a.titleUp){
  stage.duelStage?.classList.toggle('ms-cut',title)
  a.titleUp=title
 }
 if(!a.muted){
  try{stage.artist.draw(stage.mapCtx,a,plan,ms)}
  catch(e){a.muted=true;console.warn('角色演出已切回基础效果',e)}
 }
}
export function stopScore(stage){
 stage.duelStage?.classList.remove('ms-cut')
 if(stage.voice?.hasAttribute('src')){stage.voice.pause();stage.voice.removeAttribute('src');stage.voice.load()}
}
export function createArtist(){
 let c=null,lite=false
 const W=1280,H=720

const {sin,cos,PI,sqrt,pow,abs,min,max,floor}=Math,TAU=PI*2;
const sat=x=>min(1,max(0,x)),mix=(a,b,v)=>a+(b-a)*v,step=(a,b,x)=>sat((x-a)/(b-a));
const sm=v=>v*v*(3-2*v),s=(a,b,x)=>sm(step(a,b,x)),out=v=>1-(1-v)**3;
const gate=(a,b,d,e,x)=>s(a,b,x)*(1-s(d,e,x)),bell=x=>Math.exp(-x*x);
const gold='#ffd384',cream='#fff4c9',hot='#ff294d',blood='#ac0734',ink='#180519';
const serif='"Songti SC","SimSun","STSong",serif',kai='"KaiTi","STKaiti","Kaiti SC","FangSong",serif';
let seed=3842; const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dice=Array.from({length:238},()=>Array.from({length:10},random));
function push(x=0,y=0,r=0,w=1,h=w,alpha=1){c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(w,h);c.globalAlpha*=sat(alpha)}
function pop(){c.restore()}
function alpha(q,fn){if(q<=.001)return;c.save();c.globalAlpha*=sat(q);fn();pop()}
function grad(g,stops){stops.forEach((v,k)=>Array.isArray(v)?g.addColorStop(...v):g.addColorStop(k/(stops.length-1),v));return g}
function lin(x,y,x1,y1,...a){return grad(c.createLinearGradient(x,y,x1,y1),a)}
function radial(x,y,r,...a){return grad(c.createRadialGradient(x,y,0,x,y,r),a)}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
const paths=new Map();function cached(d){let v=paths.get(d);if(!v){v=new Path2D(d);if(paths.size<196)paths.set(d,v)}return v}
function path(d,fill,stroke,lw=1){let p=typeof d==='string'?cached(d):d;if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke(p)}}
function line(x,y,X,Y,lw,col){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=lw;c.strokeStyle=col;c.stroke()}
function circle(x,y,r,col,lw=1,a=0,b=TAU){if(r<=0)return;c.beginPath();c.arc(x,y,r,a,b);c.lineWidth=lw;c.strokeStyle=col;c.stroke()}
function ellipse(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fillStyle=color;c.fill()}
function type(t,x,y,size,color,face=serif,weight=700,align='center'){
 c.font=weight+' '+size+'px '+face;c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y)
}
// Static source tiles are read by drawImage many times per cast. Keep their
// backing stores independent of the large, continuously redrawn board.
function make(w,h,fn){
 const surface=document.createElement('canvas'),prev=c
 surface.width=w;surface.height=h
 c=surface.getContext('2d',{willReadFrequently:true})
 try{fn()}finally{c=prev}
 return surface
}
function blit(i,x,y,w,h=w){c.drawImage(i,x-w/2,y-h/2,w,h)}
const burns=new Map();
function glow(x,y,w,h,color,opacity=1){
 if(opacity<.003||w<=0||h<=0)return;
 let a=burns.get(color)
 if(!a){
   // Reuse at most 24 small gradient canvases, even if the whole roster is previewed.
   if(burns.size>=24){
     const oldest=burns.keys().next().value
     a=burns.get(oldest);burns.delete(oldest)
   }else{a=document.createElement('canvas');a.width=a.height=96}
   const prev=c;c=a.getContext('2d',{willReadFrequently:true});c.clearRect(0,0,96,96)
   box(0,0,96,96,radial(48,48,48,[0,color],[.16,color+'c4'],[.44,color+'57'],[.72,color+'14'],[1,color+'00']))
   c=prev;burns.set(color,a)
 }
 c.save();c.globalAlpha*=sat(opacity);c.globalCompositeOperation='lighter';blit(a,x,y,w*2,h*2);pop()
}
const star=new Path2D('M0 -1 Q.01 -.09 .19 -.18 Q.08 -.035 .69 0 Q.07 .025 .16 .15 Q.016 .06 0 1 Q-.02 .072 -.18 .18 Q-.075 .022 -.69 0 Q-.07 -.022 -.17 -.17 Q-.02 -.08 0 -1Z');
function glint(x,y,r,angle=0,color=cream){if(r<=0)return;push(x,y,angle,r);path(star,color);pop()}
function diamond(x,y,r,h,col,edge){push(x,y,0,r,h);path('M0 -1 L1 0 0 1 -1 0Z',col,edge,1/r);pop()}
function flash(x,y,r,angle,a=1){if(a<=0)return;push(x,y,angle,1,1,a);glow(0,0,r*1.9,r*.64,'#ff3429',.72);glow(0,0,r*.8,r*.8,'#ffb12a');glow(0,0,r*3,r*.07,'#ffe680');glint(0,0,r*.86,0,'#fff9df');diamond(0,0,r*2.3,2,'#fffdd9');pop()}
function parchment(w,h){
 box(0,0,w,h,'#ffe1b7');box(3,3,w-6,h-6,'#f6cb9e');box(5,5,w-10,h-10,'#fff0d0');
 for(let i=0;i<9;i++){let nx=12+i*7;box(nx,14,2,64+(i%5)*6,'#5c1c39');for(let j=0;j<15;j++)box(nx,13+j*6.5,3,2,'#fff0d0')}
 box(8,8,w-16,2,blood);box(8,h-10,w-16,2,blood);box(55,h-30,14,14,blood);
}
let sheet,seal,clock,stage,shards,marktex;
function orbit(metronome){
 const n=metronome?12:16;
 push(610,610,0,1.8);
 const rim=lin(-275,-269,218,255,'#fff2a2','#ce7643','#fff9ba','#ffb859','#bc4535','#ffeeb0');
 for(const [r,w] of [[314,.7],[308,2],[302,.8],[266,1.6],[260,.7],[246,1]])circle(0,0,r,rim,w);
 for(let j=0;j<144;j++){
   push(0,0,TAU*j/144);line(0,-302,0,j%12===0?-278:j%3===0?-291:-297,j%3===0?1.8:.8,rim);pop()
 }
 for(let i=0;i<n;i++){
   push(0,0,TAU*i/n);
   if(metronome){
    type(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i],0,-232,26,rim,'Georgia',400);
    diamond(0,-310,3,9,cream);
   }else{
    glint(0,-283,i%2?11:18,0,cream);
    path('M0 -323 L10 -287 0 -251 -10 -287Z',null,rim,1.2);
    path('M0 -269 Q-3 -243 0 -217 Q21 -262 51 -257 Q11 -268 0 -247 M0 -247 Q-10 -268 -51 -257 Q-21 -262 0 -217',null,rim,.9);
    path('M0 -240 Q-27 -276 -72 -195 Q-50 -239 0 -231 Q50 -239 72 -195 Q25 -271 0 -240Z',rim);
    diamond(0,-238,3,12,cream);
   }
   if(!metronome&&i%2===0){
    circle(0,-92,142,rim,1.7);circle(0,-92,137,rim,.7)
   }
   pop()
 }
 if(!metronome){
  for(let j=0;j<8;j++){push(0,0,PI*j/4);path('M0 -210 Q28 -87 97 -97 Q10 -62 0 0 Q-12 -64 -97 -97 Q-28 -87 0 -210Z',null,rim,1.25);pop()}
  circle(0,0,98,rim,2);circle(0,0,110,rim);circle(0,0,122,rim);
 }
 pop()
}
function bake(large=true,eco=false){
 const size=large?(eco?320:576):(eco?224:320)
 const dial=(dim,kind)=>make(dim,dim,()=>{c.scale(dim/1220,dim/1220);orbit(kind)})
 if(large&&(!clock||clock.width<size))clock=dial(size,true)
 if(!seal||seal.width<size)seal=dial(size,false)
 if(sheet)return
 sheet=make(88,126,()=>parchment(88,126));
 shards=[0,1,2].map(j=>make(88,68,()=>{
  push(44,34,.09,.89);
  let d='M-42 -9 C-31 -41 -10 -32 -4 -24 Q13 -39 31 -24 C46 -8 26 16 3 27 Q-6 29 -10 23 Z';
  path(d,j===2?lin(-34,-24,32,28,'#ffe88f','#ffbd5b','#bf2032'):lin(-23,-36,26,28,j?'#ffbdae':'#ff4a67','#ff1740','#ce002d','#4d0529'),'#ff9879',1);
  path('M-42 -9 Q-32 14 0 28 C-20 5 -25 -23 -42 -9Z',lin(-42,-18,0,28,'#ffdfa9','#ef1646','#710322'));
  path('M-35 -21 Q-26 -37 -5 -24 Q-25 -33 -35 -21','#fff4ac');pop()
 }));
 const dim=eco?200:320
 marktex=make(dim,dim,()=>{push(dim/2,dim/2,0,.85*dim/320);rose(1,0,0);pop()})
}

// The curled lip and the shaded inner face of each petal open at different rates.
function rose(open,t,burst){
 let index=0;
 const rows=[[7,173,104,0],[6,144,90,.43],[5,112,79,.23],[5,87,65,.77],[4,67,56,.26],[4,48,40,.94],[3,33,31,.38],[3,23,20,1]];
 for(let k=0;k<rows.length;k++){
  const [n,r,w,initial]=rows[k],u=sat(open*1.59-(7-k)*.08);
  if(!u)continue;
  for(let j=0;j<n;j++){
   const [a,b,d,f,g,h]=dice[10+index++],v=sat(burst*1.55-(k/10+a/3)),z=sm(u);
   if(v>=.99)continue;
   const angle=initial+TAU*(j+a*.18)/n+.17*sin(t*1.8+initial)+k*.25+.41*(1-z);
   const width=w*(.83+.36*b)*(.3+.7*z),height=r*(.86+.29*d)*(.42+.58*z);
   push(0,0,angle);
   push((a-.5)*v*180,-v*v*(370+f*350),v*(b-.44)*5,width*.01*(1-v*.72),height*.01*(1-v*.62),s(0,.31,u)*(1-v*v));
   const tilt=(b-.5)*30,top=-100+tilt,flap=-10+15*f,side=24+22*a;
   let outside=new Path2D();
   outside.moveTo(-22,1);
   outside.bezierCurveTo(-59,-21,-116,-44,-92,-72);
   outside.bezierCurveTo(-82,-99,-52,top-9,-27,top+1);
   outside.bezierCurveTo(7,top+6+f*10,27,-116,60,-100);
   outside.bezierCurveTo(107,-81,123,-57,67,-23);outside.quadraticCurveTo(35,-4,-22,1);
   const thick=k>3?.6:1;
   const tint=lin(13,1,-11,top,[0,'#110314'],[.49,'#290117'],[.68,'#520015'],[.85,a>.45?'#bf001e':'#98041e'],[1,'#ff453b']);
   path(outside,tint,'#43001b',2.6);
   c.save();c.clip(outside);
   path('M-98 -78 C-112 -46 -28 -48 47 -95 Q-12 -35 -40 -19 L-110 -39Z',lin(-4,-90,-28,-20,'#ff433b98','#4400186a','#4301160a'));
   path('M88 -95 Q68 -53 9 -24 Q52 -34 110 -56Z',lin(0,-85,0,-30,'#ff504a22','#fc304733','#80011e22'));
   for(let i=0;i<6;i++){
     let m=new Path2D();m.moveTo(-28+i*10,-43);m.quadraticCurveTo(-30+i*21,-62,-46+i*22,-95);path(m,null,'#ff87642a',.52)
   }
   pop();
   let lip=new Path2D();lip.moveTo(-92,-72);
   lip.bezierCurveTo(-82,-99,-52,top-9,-27,top+1);lip.bezierCurveTo(7,top+6+f*10,27,-116,60,-100);
   lip.bezierCurveTo(83,-91,102,-74,96,-56);
   lip.bezierCurveTo(76,-98+flap,side,-95+flap,-18,-76+flap);
   lip.bezierCurveTo(-60,-55+flap,-88,-75+flap,-94,-64);
   lip.quadraticCurveTo(-98,-66,-92,-72);
   const front=lin(-86,-68,96,-89,[0,'#790119'],[.10,'#de052a'],[.22,'#ff3040'],[.38,'#ff6d62'],[.53,'#ea0825'],[.79,'#97001b'],[1,'#410121']);
   path(lip,front);
   let rim=new Path2D();rim.moveTo(-94,-64);rim.bezierCurveTo(-88,-75+flap,-60,-55+flap,-18,-76+flap);rim.bezierCurveTo(side,-95+flap,76,-98+flap,96,-56);
   path(rim,null,'#ff4835',3.8*thick);
   path(rim,null,lin(-95,-72,86,-94,'#fa3927','#ffe4b3','#ffad78','#bc0216','#ffc078'),1.6*thick);
   const edge=new Path2D();edge.moveTo(-92,-72);edge.bezierCurveTo(-82,-99,-52,top-9,-27,top+1);edge.bezierCurveTo(7,top+6+f*10,27,-116,60,-100);
   path(edge,null,lin(-90,-70,66,-99,'#ffb57d','#ff4350','#ffc583','#ffe199'),1.55);
   pop();pop()
  }
 }
 const a=open*(1-s(.23,.68,burst));
 if(a>0)alpha(a,()=>{
  push(0,0,.7,1);path('M-21 -2 Q-12 -28 12 -13 Q-14 -6 5 4 Q11 4 10 -4 Q18 -7 17 -11 C26 9 -7 17 -12 -4 Q-3 -16 -21 -2Z','#ff654f','#ffbb6b',1.3);pop();
  glow(0,-4,51,46,'#ff4b14',.29)
 })
}
function falling(x,y,r,angle,spin,kind=0){
 push(x,y,angle,1,1);
 blit(shards[kind],0,0,r,r*(.12+.69*abs(cos(spin))));pop()
}
function page(x,y,sz,angle,rot){
 push(x,y,angle,sz/120,sz/120);c.transform(.27+.73*abs(cos(rot)),.31*sin(rot),0,1,0,0);
 for(let i=0;i<7;i++){
   const X=i*12.5-44,Y=15*sin(i*.59+rot),bend=15*sin((i+1)*.59+rot)-Y;
   c.save();c.transform(1,bend/12.5,0,1,X,Y);
   c.drawImage(sheet,i*12.5,0,12.5,126,0,-63,12.9,126);
   box(0,-63,12.9,126,'rgba(97,18,39,'+(.16+.146*cos(i*.59+rot))+')');pop()
 }
 pop()
}
function cubic(q,v){
 let u=1-v,p=3*v*u*u,h=3*u*v*v,k=v**3;return [q[0]*u**3+q[2]*p+q[4]*h+q[6]*k,q[1]*u**3+q[3]*p+q[5]*h+q[7]*k]
}
function flourish(q,from,to,width,color,thorns=false){
 if(to-from<.003)return;
 const a=new Path2D(),b=new Path2D(),back=[],np=42;let offset;
 for(let k=0;k<=np;k++){
  const f=k/np,p=mix(from,to,f),[x,y]=cubic(q,p),[X,Y]=cubic(q,p+.0004);
  const ang=Math.atan2(Y-y,X-x),l=width*(.01+pow(sin(f*PI),.84))*(.84+.2*sin(13*p+q[0]));
  const dx=sin(ang)*l,dy=-cos(ang)*l;
  if(k===0){a.moveTo(x+dx,y+dy);b.moveTo(x+dx,y+dy)}
  else{a.lineTo(x+dx,y+dy);b.lineTo(x+dx,y+dy)}
  back.push([x-dx,y-dy]);
  if(thorns&&k>2&&k%6===0&&k<39){
   push(x,y,ang,l/7,k%12?l/7:-l/7);
   path('M-12 0 Q-4 -3 10 -26 Q8 -10 18 0Z',color,'#ffa050',.85);
   pop()
  }
 }
 for(let k=np;k>=0;k--)a.lineTo(...back[k]);a.closePath();
 path(a,color);
 path(b,null,thorns?'#ffaf5b':'#ffe48b',thorns?1.5:1.1)
}
function starfield(t,num,centerX,centerY,spread,wind){
 for(let j=0;j<num;j++){
  const [a,b,g,h,d,e]=dice[j];
  const x=centerX+(a-.5)*spread+41*sin(7*b+t*2)+wind*(t-3)*g;
  const f=(b+t*(.2+.26*h))%1,y=centerY+(f-.5)*700;
  alpha(sin(PI*f)*(.36+.58*cos(3*g+4*t)**2),()=>{
   if(j%9===0)glint(x,y,3+10*e,t*.3,gold);
   else diamond(x,y,1+2*d,2+5*e,a>.52?'#ffe5a4':'#ff5476')
  })
 }
}
function intro(t,actor){
 const fade=gate(.33,.61,1.49,1.81,t);
 if(fade<=.001)return;
 const l=step(.33,1.82,t),enter=out(step(.33,.82,t)),leave=step(1.49,1.84,t)**2;
 push(0,0,0,1,1,min(1,fade*4.2));
 const wipe=1600*(1-out(step(.33,.65,t))),end=1600*(s(1.51,1.83,t));
 let mask=new Path2D();mask.moveTo(-40+end,0);mask.lineTo(1570-wipe,0);mask.lineTo(1295-wipe,H);mask.lineTo(-330+end,H);mask.closePath();c.clip(mask);
 box(0,0,W,H,lin(0,0,1100,640,'#120b23','#651029','#210419','#0e091d'));
 const off=(1-enter)*445+leave*420;
 for(let i=0;i<92;i++){
  const [a,b,g,h,e]=dice[i],x=a*1780-400+l*470;
  line(x,-40,x-450,800,h<.77?.7:2+h*8,h<.86?'#ff957413':'#c9224117')
 }
 glow(272,417,530,680,'#ce073d',.63);
 push(360,399,-.2+t*.34,1,1,.81);blit(clock,0,0,894);pop();
 alpha(.62,()=>starfield(t,110,762,443,1830,200));
 for(let j=0;j<12;j++){
  const [a,b,d,e,f]=dice[j];page((a*1670+(t-.33)*(160+280*d))%1670-108,b*970-180+48*sin(t*3+f*6),28+75*e,-t*1.3+7*f,t*6+3*b)
 }
 push(0,0,-.055);
 path('M700 -180 L1360 -110 1390 826 301 950Z',lin(540,0,1410,820,'#640822c4','#300718fa','#100a1d'));
 line(710,-200,299,935,3,'#cd7254');line(722,-200,311,935,.8,gold);
 pop();
 const ax=283-off-57*l,ay=770+24*l,h=1380+62*l;
 drawActor(actor,ax+19,ay-h*.43,h);
 box(0,305,W,428,lin(0,305,0,729,'#12091b00','#0908180c','#0b0419ed'));
 let m=sin((t-.77)*5.14);
 push(888+off,299);
 alpha(.62,()=>{push(0,-36,-.15*l,1,1);blit(clock,0,0,564);pop()});
 push(0,-255,.59*m);
 line(0,0,0,433,7,'#630826');line(0,0,0,430,2.7,gold);diamond(0,448,14,39,'#b02041',gold);diamond(0,450,5,14,'#fff9d2');flash(0,455,22,0,.9);pop();
 glow(0,19,465,172,'#aa0325',.53);pop();
 push(off,0);
 alpha(enter,()=>{
  for(let j=0;j<8;j++){
    let a=dice[j];flourish([414,488+36*a[2],638,411+a[0]*105,1056,579+a[1]*41,1340,334+47*a[2]],0,1,j===0?21:1.8+a[1]*4,j===0?'#c00b36':'#81052580');
  }
  line(679,203,805,203,1.55,gold);line(1010,203,1134,203,1.55,gold);
  glint(663,203,13);glint(1149,203,13);type('恋 爱 节 拍 器',906,204,25,cream,serif,600);
 });
 const text='终章赤蔷薇';
 for(let i=0;i<5;i++){
  let a=out(step(.50+.046*i,.77+.046*i,t));if(!a)continue;
  let sz=[130,122,161,130,128][i]*(1+.52*(1-a));
  push(630+i*126+43*(1-a),[353,358,340,331,318][i]-10*l,-.11+.14*dice[i+1][3],1,1,a);
  c.transform(1,0,-.12,1,0,0);type(text[i],3,9,sz,'#200419',kai,900);
  type(text[i],0,0,sz,lin(0,-56,0,65,...(i===2?['#ffe1a2','#ff6a59','#ff1638','#ff5e37']:['#ffc36b','#fffce6','#ffe6a3','#c87839'])),kai,900);pop()
 }
 alpha(s(.76,1,t),()=>{
  type(actor.name,898,548,28,cream,serif,500);diamond(769,548,5,9,gold);diamond(1029,548,5,9,gold)
 });
 const f=out(step(.73,1.35,t));flash(543+684*f,478+19*sin(f*PI)-74*f,47,-.19,sin(f*PI));
 pop();
 for(let j=0;j<48;j++){
  let [a,b,g,h,d,e]=dice[80+j],x=-110+(a*1912+l*(330+530*d))%1710,y=-35+845*b+104*sin(l*2+h*6);
  let face=bell((x-271)/210)*bell((y-172)/170),word=max(bell((x-874)/437)*bell((y-330)/150),bell((x-898)/178)*bell((y-548)/60));
  alpha(1-s(.24,.69,max(face,word)),()=>falling(x,y,(j<4?96:8)+(j<4?36:30)*e,-3*g+l*3,b+9*l,j%2))
 }
 for(let y of [48,H-48]){line(0,y,W,y,1.3,'#dda766');line(0,y+5,W,y+5,.7,'#b67546')}
 pop();
 if(wipe>0||end>0){
  const x=wipe>0?1430-wipe:end-185;
  push(x,360,.368);glow(0,0,129,750,'#ff2042',.7);diamond(0,0,12,715,'#fff6c9');pop()
 }
}
const cx=869,cy=483;
function ground(x,y,r,angle,a,mode){
 if(a<=0||r<=1)return;
 push(x,y,0,1,.47,a);
 if(mode){
  ellipse(0,0,r*.925,r*.925,radial(0,0,r,'#1b021ceb','#27031deb','#7c072ce0','#ff3151ae','#cb064300'));
  circle(0,0,r*.96,'#ff3158',6);
  circle(0,0,r*.97,'#ffb350',1.75);
  circle(0,0,r*.81,'#c5103d',8)
 }else ellipse(0,0,r*.98,r*.98,'#530521af');
 c.rotate(angle);
 blit(seal,0,0,2.1*r);pop()
}
function afterMark(x,y,age,a,active=true,large=false){
 if(a<=0)return;
 const grow=s(0,.23,age),sc=large?1.34:1;
 push(x,y,0,sc,sc,a);ground(0,0,64*grow,age*.6,.95,false);
 glow(0,0,82,22,'#ff032a',.7);glow(0,-17,22,69,'#ff463d',.5);
 if(active){
  let d=26*grow;line(0,-4,0,-d,2.3,gold);
  path('M0 -4 Q-19 -2 -24 -16 Q-3 -16 0 -4 M0 -8 Q7 -23 19 -17 Q12 -5 0 -8','#7a1b2d',gold,.95);
  blit(marktex,0,-d-7,52*grow);
  glint(-18,-44,11);glint(13,-27,7);
 }else{
  diamond(0,-20,12,20,'#a10a35',gold);diamond(0,-21,6,10,'#fc4364');
 }
 pop()
}
function radiate(x,y,age,count,speed,life,seed,thick=false){
 if(lite)count=Math.ceil(count*.55)
 if(age<0||age>=life)return;
 for(let i=0;i<count;i++){
  const [a,b,d,e,f,g,h]=dice[(seed+i)%dice.length],q=step(0,life*(.5+e*.5),age);
  if(q>=1)continue;
  const r=speed*(.14+.93*d)*(1-(1-q)**2.6),ang=TAU*b;
  const X=x+r*cos(ang),Y=y+r*.76*sin(ang)+116*q*q;
  push(X,Y,ang,1,1,(1-q)*1.6);
  diamond(0,0,max(2,(1-q)**2*(thick?68:30)*f),1.3+g*(thick?3:1.2),a>.4?'#ffedb9':a>.2?'#ff4973':gold);
  pop()
 }
}
function vineField(t){
 const u=step(2.02,2.88,t),fade=gate(2,2.32,3.49,4.07,t);
 if(!fade)return;
 alpha(fade,()=>{
  for(let i=0;i<12;i++){
   const [a,b,d,e,f,g]=dice[i+7],sign=i%2===0?-1:1,x=cx+sign*(216+226*b),y=125+174*g;
   const q=[cx+sign*24,cy+28,cx+sign*(142+220*a),cy+56,x-sign*(175+78*d),y+60,x,y-40+sin(t*5+a*7)*30];
   const end=out(sat((u-e*.4)*1.65));
   const from=.22*s(3.31,3.8,t);
   const gradient=lin(cx,cy,x,y,'#980630','#120313','#330420','#fe254a');
   flourish(q,from,end,5+7*a,gradient,true);
   if(i<7&&end>.05){let [xx,yy]=cubic(q,end);glint(xx,yy,10+sin(t*5)*4,.6,cream)}
  }
 })
}
function bloom(t,actor,tx,ty,scaleBoard){
 const start=2.31,end=3.42,show=gate(start,2.55,3.52,3.94,t);
 if(show<=.001)return;
 const growth=out(step(start,3.24,t)),radius=1+sin((t-2.62)*4)*.05;
 const x=cx-25*growth,y=mix(cy-8,240,growth),crack=step(end,3.88,t),shrink=s(3.22,3.4,t);
 const tension=gate(2.35,2.89,3.37,3.53,t);
 push(x,y,0,1,1,show);
 glow(0,0,455,342,'#e20839',.71*tension);
 push(0,0,t*.56,.867*growth,.867*growth,.74*(1-crack));
 blit(clock,0,0,533);circle(0,0,262,gold,1.4,.29,1.83);circle(0,0,260,'#ff4654',2.3,2.38,4.98);
 for(let j=0;j<8;j++){
  push(0,0,j*TAU/8);diamond(0,-242,7,34,'#56031d',gold);glint(0,-239,13,0);pop()
 }
 pop();
 for(let i=0;i<actor.bursts.length;i++){
  const item=actor.bursts[i].point,px=cx+(item.x-tx)/scaleBoard,py=cy+(item.y-ty)/scaleBoard;let dy=py-y,dx=px-x,side=dx>0?1:-1;
  let q=[dx,dy,dx*2,dy-130,side*47,dy*.48,0,0];
  flourish(q,crack,out(step(2.32+i*.04,2.87,t)),6.8,lin(dx,dy,0,0,'#520226','#ff2946','#670824'),true);
 }
 if(tension>0){
  glow(0,0,330,210,'#ff3956',tension*.66);
  for(let j=0;j<48;j++){
   let [a,b,h,d]=dice[46+j];
   push(0,0,a*TAU+t*.13,1,1,tension*.76);
   diamond(0,-172-76*b,.5+h,9+d*68,j%2?'#ff3041':'#ffa254');pop()
  }
 }
 let scale=.89*growth*radius*(1-.13*shrink);
 if(scale>.01){
  push(0,0,-.2+(t-2.54)*.29,scale,scale*.89);rose(step(2.34,3.03,t),t,crack);pop()
 }
 if(tension>0){
  glow(0,0,119,103,'#ff3019',.26*tension);
  for(let i=0;i<12;i++){
   let [a,b,d,g,h]=dice[66+i];
   alpha(tension*(.32+.68*sin(t*7+i)**2),()=>{glint((a-.5)*355,(b-.5)*265,g*10+4,PI*.08)})
  }
 }
 pop();
}
function slash(t){
 const f=step(3.21,3.55,t);if(!f||f>=1)return;
 const a=gate(3.21,3.27,3.45,3.55,t);
 push(cx-25,240,-.35,1,1,a);
 const end=out(step(3.21,3.41,t))*1220-655;
 const x=step(3.39,3.55,t)*1400-835;
 if(end>x){
   box(x,-3,end-x,6,lin(x,0,end,0,'#ff103300','#fff4c5','#fff8df'));
   glow((x+end)/2,0,(end-x)*.69,22,'#ff3a26',.95);
   glow((x+end)/2,0,(end-x)*.67,4,'#fffebb');
   flash(end,0,68,0);
 }
 const z=gate(3.29,3.37,3.41,3.52,t);
 if(z>0){diamond(0,0,900,9*z,cream);flash(0,0,164,0,z);glow(0,0,436,277,'#ff7e38',z*.84)}
 pop()
}
function nova(x,y,t,seed){
 if(t<0||t>1.16)return;
 const sc=out(step(0,.72,t)),a=1-s(.07,.62,t),p=step(0,.63,t);
 push(x,y);
 push(0,0,0,1,.44,1-s(0,.7,t));
 circle(0,0,22+245*sc,'#ff244d',11*(1-sc)+1);
 circle(0,0,18+242*sc,'#fff7b4',3);
 circle(0,0,34+237*sc,'#ffa455',1.4);
 pop();
 if(a>0){
  push(0,0,0,1,1,a);
  let len=out(step(0,.16,t));
  glow(0,-128,136,395,'#ee0037',a);
  glow(0,-158,50,403,'#ff5736',a);
  for(let j=0;j<11;j++){
   let [b,g,h,d,e]=dice[j+seed];
   push((h-.5)*84,-6,(b-.5)*.88,1,1);
   let up=(172+452*h)*len,wd=5+13*d;
   let gradA=lin(0,-up,0,0,'#fa113e00',j%2?'#ff1444':'#340522','#ff2837','#fff5bd');
   let m=new Path2D();m.moveTo(0,-up);m.quadraticCurveTo(-wd*.4,-up*.23,-wd,2);m.lineTo(wd,0);m.closePath();path(m,gradA);
   if(j%3===0)line(0,-up*.8,0,0,2,'#ffefa9');pop()
  }
  push(0,-121,-.09,1,1);diamond(0,0,max(6,26-38*p),318*len,cream);pop();
  flash(0,-35,98-p*90,.09);
  pop()
 }
 pop();
 radiate(x,y-36,t,47,279,1.11,seed,true)
}
function petals(t,near){
 const q=t-3.425;
 if(q<0||q>=2.18)return;
 let n=near?26:112;
 for(let j=0;j<n;j++){
  const [a,b,d,e,k,g,h,l]=dice[j+(near?129:0)],dt=q-.2*d;
  if(dt<0)continue;
  let life=dt/(1.33+.66*l),drag=1-Math.exp(-2.1*dt),r=(near?760:511)*drag*(.42+.84*g);
  if(life>1)continue;
  let angle=TAU*a;
  let x=cx+cos(angle)*r-158*dt+29*sin(dt*5.7+h*4.9),y=267+sin(angle)*r*.71-93*dt+(104+h*117)*dt*dt;
  if(y<-65||y>800||x<-70||x>1360)continue;
  alpha((1-s(.61,1,life))*s(0,.06,dt),()=>{
   falling(x,y,(near?66+49*b:11+30*b)*(.54+drag*.72),dt*(1+d*7)+6*g,h*4+dt*(4+d*7),k<.18?2:k>.69?1:0)
  })
 }
}

// Shapes are projected onto the active board. Their parameters come from the skill cue.
function gem(x,y,r,n,rot,col,bright){
 push(x,y,rot,r,r);
 c.beginPath()
 for(let i=0;i<n*2;i++){
  const a=i*PI/n,k=i%2?.43:1
  c.lineTo(k*cos(a),k*sin(a))
 }
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=bright;c.lineWidth=1.7/r;c.stroke()
 for(let i=0;i<n;i++){const a=i*TAU/n;line(0,0,.97*cos(a),.97*sin(a),1.3/r,bright)}
 pop()
}
function petal(x,y,r,a,col,edge){
 push(x,y,a,r,r);
 path('M0 0 C-1 -.38 -.8 -1.9 -.28 -2 Q-.09 -2.1 0 -1.82 Q.12 -2.1 .3 -2 C.93 -1.94 .89 -.55 0 0',col,edge,1.2/r)
 path('M0 0 Q-.21 -.53 .04 -1.75 Q.22 -.52 0 0',edge)
 pop()
}
function wing(x,y,r,a,f,col,hi){
 push(x,y,a,r,r)
 for(const side of [-1,1]){
  push(0,0,0,side*(.18+.82*abs(sin(f))),1)
  path('M0 0 Q.17 -.9 1 -1 Q1.08 -.36 .4 0 C.95 .19 .67 .6 .73 .94 Q.06 .68 0 0',col,hi,.047)
  path('M.05 0 Q.24 -.6 .85 -.85 Q.52 -.32 .05 0 M.08 .03 Q.64 .19 .59 .6 Q.28 .49 .08 .03',hi)
  pop()
 }
 pop()
}
function arcBlade(a,r,w,color,hi){
 push(0,0,a)
 c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-w*2,r,0);c.quadraticCurveTo(0,-w*1.15,-r,0);c.closePath()
 c.fillStyle=color;c.fill();c.strokeStyle=hi;c.lineWidth=1;c.stroke();pop()
}
function bolt(x,y,X,Y,k,col,hi){
 c.beginPath();c.moveTo(x,y)
 for(let j=1;j<10;j++){
  const f=j/10,r=(dice[(j+k)%230][1]-.5)*.24
  c.lineTo(mix(x,X,f)+(Y-y)*r,mix(y,Y,f)-(X-x)*r)
 }
 c.lineTo(X,Y);c.lineJoin='bevel'
 c.lineWidth=8;c.strokeStyle=col;c.stroke();c.lineWidth=2.6;c.strokeStyle=hi;c.stroke()
}
function facet(x,y,w,h,r,color,hi){
 push(x,y,r)
 diamond(0,0,w,h,color,hi)
 path('M0 '+(-h)+' L0 '+h+' '+w+' 0Z',hi+'86')
 line(0,-h,0,h,1.1,hi)
 pop()
}
function ice(r,angle,color,hi){
 push(0,0,angle)
 for(let i=0;i<6;i++){
  push(0,0,i*PI/3)
  facet(0,-r*.51,r*.094,r*.49,0,color,hi)
  for(let j of [-1,1]){
   line(0,-r*.34,j*r*.215,-r*.57,r*.036,hi)
   line(0,-r*.56,j*r*.138,-r*.71,r*.028,hi)
  }
  pop()
 }
 gem(0,0,r*.35,6,0,color,hi);pop()
}

// AURORA. All timings advance on the stage clock. Neither saving nor rewinding uses Math.random.
// A single cached vector vocabulary also paints the portable, low-resolution stage.
function auroraGlyph(style,r,t,strong,variant){
 const score=strokes[variant]
 if(score?.family==null)return false
 const {primary:P,gold:G,role:k}=style
 if(r<1)return true
 const W='#fffcea',N='#120f21',turn=t*TAU,ink=lin(-68,-81,68,90,G,P,N),shine=lin(-32,-70,16,92,W,G,P)
 const wheel=(n,f,off=0)=>{for(let i=0;i<n;i++){push(0,0,off+i*TAU/n);f(i);pop()}}
 const mirror=f=>{for(let d of [-1,1]){push(0,0,0,d,1);f(d);pop()}}
 const spear=(y=-62)=>{facet(0,y,9,45,0,P,G);line(0,y+15,0,57,4,G);line(0,y,0,52,1.2,W);diamond(0,y+35,18,4,P,G)}
 const pint=(n,off=0)=>wheel(n,i=>{glint(0,-88,8,0,G);facet(0,-75,2,10,0,P,W)},off)
 const stepper=.8+.2*sin(8*t)
 push(0,0,0,r/100)
 c.lineCap='round';c.lineJoin='round'
 if(strong){
  push(0,0,turn*.06)
  for(let i=0;i<4;i++){c.rotate(PI/2);circle(0,0,98,G,1.2,.08,1.44);circle(0,0,102,P,3,.2,.99);diamond(98,0,9,4,G,W)}pop()
 }
 switch(k){
 case 'tomori':
  mirror(()=>{path('M0 4 Q40 -22 82 -6 L93 58 Q40 41 0 72Z',ink,G,3);path('M0 5 Q38 -28 74 -16 L82 45 Q38 32 0 65Z',N,G,2)
   for(let i=0;i<4;i++)path('M11 '+(11+i*11)+' q31 -20 55 -15',null,i%2?G:P,1.8)})
  gem(0,-38+sin(turn)*5,50,6,turn*.08,P,G);glint(0,-38,30,0,W);pint(5,turn*.05);break
 case 'soyo':
  wheel(3,()=>{path('M-12 -90 C47 -105 101 -58 89 5 Q67 -51 25 -32 Q57 -45 39 -64Z',shine,G,1.4);ellipse(68,-3,6,6,G)},turn*.14)
  path('M0 -70 C-15 -39 -65 -4 -39 33 Q0 82 39 33 C65 -4 15 -39 0 -70Z',ink,W,2.6)
  path('M0 -55 Q-55 18 -5 37 Q-32 8 0 -55Z',G);glint(16,16,25,0,W);break
 case 'taki':
  mirror(()=>{path('M0 -85 L34 -62 L76 -56 L64 11 Q52 55 0 93Z',ink,G,3)
   path('M0 -65 L56 -45 L48 10 L0 74Z',N,G,1.6);line(0,-40,51,-19,3,G);line(0,5,44,31,4,P)})
  facet(0,-3,31,66,0,P,G);glint(0,-9,32,0,W);break
 case 'rana':
  for(let i=-1;i<=1;i++){push(i*31,4+i*8,.4)
   path('M0 -103 Q-38 -23 0 83 Q-15 -18 0 -103Z',shine,G,2);pop()}
  mirror(d=>{push(48,-28,-.45);path('M-31 0 Q-1 -29 27 0 Q-8 29 -31 0',d<0?P:G,W,2);diamond(0,0,5,15,N);pop()});break
 case 'anon':
  for(let j=0;j<3;j++)wheel(6,()=>petal(0,3,42-10*j,.27,j%2?N:P,G),turn*.12+j*.55)
  gem(0,0,23,5,0,G,W);break
 case 'sakiko':
  path('M43 -90 C-87 -62 -41 68 81 33 C38 128 -113 82 -92 -27 Q-71 -105 43 -90Z',ink,G,3)
  for(let i=0;i<14;i++){push(1,2,i*.235+.81);box(-6,64,11,20,i%3?W:G);box(-5,61,3,10,P);pop()}
  glint(20,-26,61,turn*.05,G);glint(53,-56,13,0,W);break
 case 'mutsumi':
  if(style.mortis||variant.startsWith('ult-mortis')){
   wheel(6,()=>{path('M0 -98 L19 -54 L7 -59 Q30 -19 0 6 L-13 -37 L-29 -33Z',ink,G,2)},-.25*t)
   facet(0,0,21,62,0,P,W)
  }else{
   push(0,-63,-.13);diamond(0,0,94,8,P,G);diamond(0,0,11,30,G,W);pop()
   mirror(()=>{line(65,-62,47,13,1.8,G);line(31,-66,18,37,1.4,P);line(15,39,31,78,9,G);line(6,12,47,11,7,G)})
   ellipse(0,-17,19,19,shine);path('M-8 5 L8 5 L38 53 L-38 53Z',ink,G,2);glint(0,18,16,0,W)
  }break
 case 'nyamu':
  wheel(8,()=>{path('M-46 -61 A77 77 0 0 1 10 -76 L38 0 L14 -26Z',ink,G,1.6)},turn*.16)
  circle(0,0,41,W,2);circle(0,0,37,P,6);ellipse(0,0,27,27,N);glint(0,0,35,.22,G);pint(4);break
 case 'uika':
  mirror(()=>{path('M0 -83 C-11 -52 69 -64 86 7 L61 -3 Q68 -37 0 -50Z',ink,G,2);line(86,7,0,67,1.3,W)})
  spear(-48);glint(0,-43,40,0,W);pint(4,.78);break
 case 'umiri':
  for(let i=-1;i<=1;i++){push(i*41,5+20*abs(i),i*.19,1,.96-.19*abs(i));spear(-57);pop()}
  path('M-86 21 L0 79 L86 21 L62 60 L0 99 L-62 60Z',ink,G,3);break
 case 'nina':
  for(let i=-2;i<=2;i++){
   push(i*24,22+abs(i)*8,i*.17,1,1-.11*abs(i))
   path('M0 -101 C-15 -58 37 -32 -8 9 Q-24 -3 -29 -26 C-48 54 45 57 27 -34Z',i%2?P:ink,G,1.7);pop()
  }
  push(0,20,.8);facet(0,0,20,101,0,G,W);pop();break
 case 'momoka':
  for(let j=-2;j<=2;j++)line(-94,j*12+31,94,j*12-31,2,j?P:G)
  path('M12 -95 L-56 16 L-2 4 L-18 98 L61 -23 L10 -5 L46 -95Z',ink,G,2.4);glint(0,0,29,0,W);break
 case 'subaru':
  mirror(d=>{path('M0 -24 Q36 -74 94 -51 Q85 24 51 28 Q26 23 0 52Z',d>0?ink:N,G,3);path('M13 -5 Q26 -36 70 -27 Q49 4 13 -5Z',d>0?N:P,G,1.5);diamond(47,15,6,21,G)})
  facet(0,-22,9,30,0,P,W);pint(5,turn*.03);break
 case 'tomo':
  for(let j=-4;j<=4;j++){const A=87-abs(j)*9+5*sin(10*t+j)
   facet(j*16,-4,7,A,0,P,G);box(j*16-5,10,10,A*.54,j%2?W:N)}
  ice(56,turn*.08,P,W);break
 case 'rupa':
  wheel(5,()=>{path('M0 13 Q-6 -30 -43 -66 Q0 -111 43 -66 Q6 -30 0 13Z',ink,G,2);for(let j=-1;j<=1;j++)line(0,-4,j*25,-71,1.6,G)},turn*.05)
  facet(0,0,20,32,0,P,G);break
 case 'asuna':
  pint(8,turn*.06);push(0,0,.64);spear(-53);circle(0,37,22,G,4,-.9,4.7);diamond(0,21,47,5,P,W);pop()
  for(let i=-1;i<=1;i++)arcBlade(-.32+i*.19,85+12*i,17,P,G);break
 case 'argo':
  wheel(3,()=>{path('M-12 68 Q-94 -9 0 -93 Q-59 -4 17 38Z',ink,G,2)},turn*.2)
  circle(0,0,38,G,6);circle(0,0,30,P,2);diamond(0,0,12,22,G);break
 case 'sachi':
  for(let i=-1;i<=1;i++){push(i*46,abs(i)*18,0,.89,i?.72:1)
   path('M-25 60 V-31 Q-25 -55 0 -88 Q25 -55 25 -31 V60Z',ink,G,3)
   line(0,-65,0,59,2.7,G);line(-24,-6,24,-6,3,G)
   glint(0,-6,i?23:45,0,W);pop()}break
 case 'lisbeth':
  path('M-86 16 L86 16 Q79 43 34 51 L25 68 L53 83 L-57 83 L-28 68 L-34 50Z',ink,G,3)
  push(-5,-36,.43);line(0,-25,0,80,11,G);path('M-53 -36 H45 L61 -18 L50 9 H-61 L-65 -21Z',ink,W,3);pop()
  glint(0,14,45,0,G);break
 case 'silica':
  wheel(2,()=>{path('M-67 62 Q-135 -61 15 -93 Q-69 -62 -43 4 L-59 -9Z',ink,G,2);glint(10,-88,12,0,G)},t*.78)
  push(0,0,-.37);spear(-24);pop();break
 case 'mana':
  mirror(()=>{for(let i=0;i<3;i++){push(24,8+i*11,i*.23);path('M0 2 Q46 -45 97 -52 Q75 12 0 2Z',shine,W,1.4);pop()}})
  path('M0 55 C-11 41 -75 4 -39 -32 Q-17 -48 0 -23 Q25 -52 45 -21 C67 9 15 45 0 55Z',ink,G,3)
  push(0,-54,0,1,.29);circle(0,0,45,G,8);pop();glint(0,6,27,0,W);break
 default:
  // Simpler, weapon-first crests for the remaining sixteen.
  for(let i=0;i<3;i++)circle(0,0,92-i*8,i===1?P:G,i===1?5:1,turn*.18+i*1.6,turn*.18+i*1.6+4.1)
  if(['keita','tomoya','hachiman','iori'].includes(k)){gem(0,0,62,4+score.group%3,t*.32,ink,G);glint(0,0,31,0,W)}
  else if(['agil','tetsuo','kibaou','heathcliff'].includes(k)){path('M-58 -42 L0 -69 L58 -42 L47 27 L0 75 L-47 27Z',ink,G,3);diamond(0,0,14,48,G,W);diamond(0,-8,40,8,G,W)}
  else{wheel(k==='ducker'?3:2,()=>spear(-41),.7+score.group*.7);glint(0,0,24,0,G)}
 }
 pop()
 return true
}
function auroraIntro(a,p){
 const f=gate(0,.13,.83,1,p)
 if(f<=0)return
 const {style,hero,portrait}=a,{primary:P,gold:G,role}=style
 const lineInfo=a.line,plain=lineInfo.group>=15&&lineInfo.group<31
 const W='#fffae7',shade='#100e22',wipe=out(step(0,.28,p)),leave=s(.81,1,p),off=1-wipe+leave
 push(0,0,0,1,1,f)
 c.beginPath();c.rect(0,0,1280,720);c.clip()
 box(0,0,1280,720,lin(0,652,1130,0,'#090913',P,shade))
 box(0,0,1280,720,'#0c0919a2')
 glow(344,300,432,459,P,.85)
 push(292,341,p*.37,1,1,.62);blit(clock,0,0,927);pop()
 for(let j=0;j<(lite?17:42);j++){
  const [u,v,z]=dice[j],X=(u*1840+p*499)%1840-186
  line(X,10,X-375,720,1+z*z*10,j%2?P+'54':G+'38')
 }
 drawActor(a,355-55*p-off*380,219,plain?1260:1410)
 box(0,425,800,295,lin(0,425,0,720,'#0f0a1a00','#060614f4'))
 path('M687 0H1280V720H449Z',lin(550,0,1210,520,'#141022','#121021','#080716'),G,1.8)
 path('M664 0L421 720H437L678 0Z',lin(530,0,630,690,P,G,P))
 line(652,0,409,720,1,G)
 push(909+off*453,349)
 glow(0,-21,461,330,P,.52)
 push(0,0,-p*.23,1,1,.6);blit(seal,0,0,602);pop()
 alpha(.7,()=>auroraGlyph(style,235,p,true,a.id))
 for(let i=-1;i<=1;i++){
  const y=22*i
  push(0,y,.08*i,1,.38,.78)
  circle(0,0,331+16*i,G,2,3.32+p*.33,6.43+p*.33);pop()
 }
 box(-425,-105,839,205,lin(-416,0,366,0,'#08071600','#100920e0','#100920fd','#100920ef','#08071600'))
 const split=a.title.split(/\s*[·•｜]\s*/),main=split.pop(),sub=split.join(' · ')||lineInfo.object
 const size=min(104,Math.floor(634/max(1,[...main].length)))
 const captionW=min(328,54+max(2,[...sub].length)*17)
 box(-captionW,-155,captionW*2,55,lin(-captionW,0,captionW,0,'#10091700','#0f091ecf','#0f091ee8','#0f091ecf','#10091700'))
 type(sub,0,-126,min(32,525/[...sub].length),W,serif)
 line(-298,-95,298,-95,1.6,G)
 type(main,0,7,size,'#04010d',kai,900)
 type(main,0,0,size,lin(0,-56,0,60,G,'#fffef4',G),kai,900)
 line(-300,89,300,89,2,G);diamond(-300,89,12,5,G);diamond(300,89,12,5,G)
 glint(mix(-306,306,out(step(.15,.79,p))),89,46,0,W)
 const ownerW=min(274,57+max(3,[...a.name].length)*17)
 box(-ownerW,103,ownerW*2,54,lin(-ownerW,0,ownerW,0,'#10091700','#0e081dd9','#0e081de8','#0e081dd9','#10091700'))
 diamond(-ownerW+26,131,7,5,G);diamond(ownerW-26,131,7,5,G)
 type(a.name,0,132,28,W,serif)
 pop()
 for(let n=0;n<(lite?12:31);n++){
  const [u,v,z]=dice[n+66],x=(u*1700+115*p+195*z*p)%1450,y=693*v+102*(.4-p)
  if(role==='anon'||role==='rupa')petal(x,y,5+10*z,u*8+p,P,G)
  else if(role==='sachi'||role==='tomo'||role==='umiri')facet(x,y,3+z*3,5+z*18,.49,P,G)
  else glint(x,y,z*16,p,n%3?G:W)
 }
 for(let y of [31,688]){line(0,y,1280,y,1.5,G);line(0,y+5,1280,y+5,.7,G)}
 pop()
}


function auroraAction(a,plan,ms,origin,to,heroHeight){
 const {style,line:L,ult,id}=a,{primary:P,gold:G,role:k}=style,{family:I,slot:J,count:n,verb:V,group:B}=L
 const small=style.grade==='basic',plain=B>=15&&B<31
 const age=(ms-a.hit)/1000,t=ms*.001,h=a.hit*.001,span=max(.18,min((a.length-a.hit)*.00096,ult?1.35:small?.68:.88))
 const r=step(-min(h,ult?.68:.36),0,age),u=out(r),q=step(0,span,age),z=out(q)
 const A=s(0,.4,r)*(1-s(.45,1,q))
 if(A<.001)return
 const K=(ult?1.35:small?.62:.9)*min(1.37,max(.72,to.scale||1))
 const W='#fffbea',D='#100921',from=origin.x,fy=origin.y-heroHeight*.56
 const tx=to.x,ty=to.y,dy=ty-62*K
 const angle=Math.atan2(dy-fy,tx-from),turn=J*1.37+B*.31
 const big=ult&&!plain,burst=bell(age/(ult?.16:.1)),eco=lite||small
 const wheel=(n,paint,off=0)=>{for(let i=0;i<n;i++){push(0,0,off+i*TAU/n);paint(i);pop()}}
 const ring=(x,y,r,flat,color,rot=0,weight=2,alpha=1)=>{
  push(x,y,rot,1,flat,alpha);circle(0,0,r,color,weight);pop()
 }
 const glyph=(x,y,R,f=.9,b=false)=>{
  if(f<.01||R<1)return
  push(x,y,0,1,1,f);auroraGlyph(style,R,t,b,id);pop()
 }
 const shard=(x,y,ang,radius,size)=>{
  push(x,y,ang);facet(radius,0,size*.25,size,PI/2,P,W);pop()
 }
 const ribbon=(X,Y,h,amp=0,thick=5,fade=1)=>{
  const a=[from,fy,mix(from,X,.28)+amp,fy-h,mix(from,X,.73)-amp,Y-h,X,Y]
  const p=step(.05,1,r),start=step(.35,1.37,r+.83*q)
  if(p<=start)return
  alpha(fade,()=>{
   traceArc(a,start,p,thick*K,P,G)
   const [x,y]=cubic(a,p);glow(x,y,44*K,32*K,P,.82);glint(x,y,18*K,turn+t,W)
   if(!eco)for(let j=0;j<7;j++){const [x,y]=cubic(a,mix(start,p,j/7));glint(x,y,4+.66*j,j,G)}
  })
 }
 const slice=(theta,length,thick,pg,sweep=0)=>{
  if(pg<=0||pg>=1)return
  const edge=sin(PI*pg),d=(out(pg)-.7)*length*.6
  push(0,0,theta,1,1,edge**.58);c.translate(d,-12)
  glow(0,0,length*1.27,thick*3.1,P,.85)
  if(sweep) {
   c.translate(0,sweep)
   arcBlade(0,length,sweep,P,G);arcBlade(.014,length*.99,.91*sweep,W,G)
  }else{
   diamond(0,0,length,thick,P,G)
   diamond(0,0,length*1.09,thick*.26,W)
  }
  glint(length*.72,0,thick*2.1,PI/2,W);pop()
 }
 const point=(cnt=0)=>{ 
  glow(0,0,85,58,P,.63)
  glint(0,0,17+42*burst,t*.62,W)
  if(age<0)return
  for(let i=0;i<cnt;i++){
   const [b,e,f]=dice[i+39],ang=b*TAU,d=(51+127*e)*z
   push(0,0,ang,1,1,(1-q)**1.6)
   diamond(d,0,2+(1-q)*24*f,1.6+f*2,i%3?G:W)
   pop()
  }
 }
 const soft=I===4||I===5||I===6||I===11
 const charge=plan.meta?.raw?.标签?.includes('咏唱技')&&!plan.strikes?.length
 push(0,0,0,1,1,A)
 c.lineJoin='round';c.lineCap='round'
 if(!small){
  glow(from,fy,73*K,57*K,P,(1-q)*.8)
  glyph(from,fy-7,30*K*(.6+u),.77*(1-s(.8,1,r)))
  if(!plain&&r<1){ring(from,origin.y,88*K*r,.32,G,0,2.1,.84);ring(from,origin.y,69*K*r,.32,P,0,4)}
 }
 if(ult) {
  signatureRing(style,tx,ty,(plain?139:184)*K*u,t,(1-s(.52,1,q))*.85)
  glyph(tx,ty-(96+51*u)*K,(plain?86:109)*K*u,.88*(1-s(.02,.54,q)),true)
 }else if(!small){
  ring(tx,ty,(47+41*u+55*z)*K,.34,P,0,4,1-q)
  ring(tx,ty,(45+33*u+47*z)*K,.34,G,0,1.7,1-q)
 }
 if(I===0||I===4||I===5||I===6||I===10||I===11||ult) {
  ribbon(tx,dy,(ult?192:64)*K,(J%3-1)*37,ult?7:4)
  if(!eco&&(n>1||ult))ribbon(tx,dy,-(ult?50:24)*K,(J%3-1)*-51,2.1,.76)
 }
 if(I===1||I===3||I===2&&Math.hypot(tx-from,dy-fy)>182) {
  const x=mix(from,tx,u),y=mix(fy,dy,u)
  const len=Math.hypot(x-from,y-fy)
  push(x,y,angle,1,1,1-s(.02,.45,q));glow(0,0,72,12,P,.8)
  diamond(-len*.39,0,len*.6+16,(I===3?13:6)*K,P,G);diamond(-len*.4,0,len*.64+13,1.7*K,W)
  if(I===3){for(let j of [-1,1])line(-len*.72,j*26,-3,j*3,2.6,G)}
  else if(k==='uika'){path('M26 0 L-8 -12 L-3 0 L-8 12Z',G,W,1.2)}
  pop()
 }
 if(I===8&&k==='momoka'&&r>.55)bolt(from,fy,tx,dy,(ms/57|0)%118,P,W)
 if(I===10){
  for(let i=0;i<min(5,n+1);i++)ribbon(tx+(i-(n*.5))*15*K,dy-22*K,(i-n*.5)*87,46,2.3,.77)
 }
 push(tx,dy,0,K,K)
 const R=64+7*(J%4)+z*21,bellHit=1-s(.02,.86,q)
 if(!small&&soft)glyph(0,-32-44*z,42*(.4+u),bellHit*.92)
 switch(I){
 case 0:
  if(V==='回旋'||V==='飞刃')wheel(2,()=>arcBlade(0,65*u,28,P,G),t*13)
  else glyph(0,-3,32+14*z,.8*bellHit)
  for(let i=0;i<n;i++)ring(0,0,(42+7*i)*u+32*z,.66,G,.36-i,1.8,bellHit)
  break
 case 1:case 2:case 3:{
  const count=min(8,n),thrust=I===1
  for(let i=0;i<count;i++){
   const stagger=count<=1?0:i/(count-1)*min(.42,span*.7)
   const p=step(-.158+stagger,.19+stagger,age)
   const theta=thrust?angle+(i-(n-1)*.5)*.16:V==='重劈'?1.06+i*.64:V==='低扫'?-.05:V==='旋斩'?t*5:.21+turn*.7+i*1.52
   push(0,(i-(count-1)*.5)*10);slice(theta,thrust?180:130,V==='重劈'?21:thrust?7:12,p,thrust?0:V==='旋斩'?62:36);pop()
   if(k==='rana'||k==='argo')for(let j of [-1,1]){push(0,j*17);slice(theta,108,3,p,22);pop()}
  }
  if(k==='anon'||k==='klein')for(let i=0;i<(eco?4:11);i++)petal((32+95*z)*cos(i*11),(45+71*z)*sin(i*11)-q*53,5+4*dice[i][2],i+t*9,P,G)
  if(V==='换位'||V==='隐步')for(let j of [-1,1])ring(j*(1-z)*90,-17,65,.34,P,1.19*j,3,.8)
  break
 }
 case 4:case 5:{
  const guard=I===5
  for(let i=0;i<3;i++)ring(0,53-i*22-51*z,R-i*9,.35,i===1?P:G,.13*sin(t*6+i),i===1?5:2,1-i*.15)
  if(guard) {
    push(0,-5,0,u,u,bellHit)
    path('M0 -87 L74 -55 L64 12 Q61 42 0 82 Q-61 42 -64 12 L-74 -55Z',lin(0,-87,0,82,P+'d2',P+'1a',G+'72'),G,3)
    for(let d of [-1,1]){line(0,-66,58*d,-45,2,W);line(0,68,51*d,18,1.5,G)}
    glyph(0,-9,44,1);pop()
  }else{
    for(let j=0;j<(eco?7:15);j++){
     const [b,e,z1]=dice[j+39],x=(b-.5)*131,y=74-189*((e+.71*(q+.75*r))%1)
     if(j%3)glint(x,y,6+10*z1,0,W)
     else{line(x-7,y,x+7,y,4,G);line(x,y-7,x,y+7,4,G)}
    }
  }break
 }
 case 6:{
  push(0,-11,-.33*(1-u)+.3*q)
  for(let i=0;i<4;i++){c.rotate(PI/2);circle(0,0,R-24,G,2.8,.11,1.42);diamond(0,-R+21,5,16,P,W)}
  if(V==='对焦'||V==='抓拍'||V==='瞄准'||V==='狩印'||V==='悬赏'||V==='校验') {
   for(let i=0;i<4;i++){c.rotate(PI/2);path('M-25 -64 L-64 -64 L-64 -24',null,W,3);line(0,-46,0,-21,1.5,G)}
   box(-68,-39+78*z,136,1.8,W)
  }else glyph(0,0,56*u,.93)
  pop();break
 }
 case 7:{
  push(0,47,0,1,.51)
  for(let i=0;i<3;i++)circle(0,0,12+(R+39-i*17)*z,i===1?P:G,5-i*1.25)
  wheel(9,()=>{path('M0 0 L9 32 L4 42 L22 68 L17 83 L46 114',null,P,5);path('M0 0 L9 32 L4 42 L22 68 L17 83 L46 114',null,G,1.9)},turn);pop()
  for(let i=0;i<(eco?5:12);i++){const [b,e,d]=dice[i+18];facet((b-.5)*(65+196*z),64-(72+142*e)*sin(q*PI),5+5*d,9+13*d,t*11+i,P,G)}
  if(k==='nina'||k==='lisbeth')for(let i=-2;i<=2;i++) {
   push(i*27,37,.1*i,.6,.34+u*.82,bellHit);path('M-30 0 Q-46 -61 6 -100 Q-3 -58 14 -42 L16 -71 Q44 -29 18 0Z',lin(0,0,0,-91,W,G,P+'17'));pop()
  }break
 }
 case 8:{
  const count=eco?2:min(n+2,7)
  for(let j=0;j<count;j++){
   const x=(j-(count-1)*.5)*38
   if(charge){
    ring(x*.8,58,24+4*sin(t*13),.41,j%2?P:G,0,2)
    line(x*.8,-80,x*.8,56,2,P);glint(x*.8,41-90*((u+.33*j+q)%1),17,0,G)
   }else if(r>.27)alpha(bellHit,()=>bolt(x*1.5+71,-241,x,25+12*sin(j),j+floor(t*12),P,G))
  }
  if(!charge)ring(0,34,R+29*z,.53,G,0,3,1-q)
  break
 }
 case 9:{
  for(let i=0;i<(eco?3:min(11,3+n));i++){
   const [b,e,d]=dice[i+6],p=out(step(.16+.53*b,1,r+.8*q))
   const x=(d-.5)*165+79*(1-p),y=23-270*(1-p)+19*sin(i*5)
   if(k==='tomori')gem(x,y,12+10*e,5,turn+t,P,G)
   else if(k==='anon')petal(x,y,8+9*e,turn+i+t*5,P,G)
   else facet(x,y,6+e*9,20+e*37,.35,P,W)
   glint(x,y,10+e*5,t,G)
  }
  if(k==='tomo'||k==='umiri')ice(60+44*z,.33*q,P,W)
  break
 }
 case 10:{
  for(let j=0;j<max(3,min(10,n+2));j++){
   const a=turn+j*TAU/(n+2)+q*.6
   const X=R*cos(a),Y=R*sin(a)
   const th=(j+2)*TAU/(n+2)+turn+q*.6
   line(X,Y,R*cos(th),R*sin(th),1.4,G);line(X,Y,0,-137,1.5,P);facet(X,Y,5,12,a,P,G)
  }break
 }
 case 11:{
  const circles=eco?3:6
  for(let i=0;i<circles;i++){
    let a=turn+i*TAU/circles+q*.62
    const X=R*cos(a),Y=R*sin(a)*.5-20*z
    if(V==='烟幕'){glow(X,Y,R,R,P,.44);glow(X,Y,.7*R,.7*R,'#362d54',.45)}
    else if(k==='sakiko'||k==='tomo') {push(X,Y,-.36);box(-7,-47,14,61,i%2?G:P);pop()}
    else if(k==='mutsumi'){line(X,-180,X,Y,1.5,G);facet(X,Y,8,21,a,P,G)}
    else if(k==='mana'||k==='soyo')ring(X,Y,25,.85,i%2?P:G,a,3)
    else glyph(X,Y,27,.88)
  }
  ring(0,51,112*u,.34,G,0,2);break
 }
 }
 if(big)auroraFinale(a,age,r,u,q,z,turn,burst)
 if(!charge)point(soft&&!ult?4:eco?7:ult?28:14)
 if(big||!small&&!plain) {
  const count=eco?6:big?21:10
  for(let i=0;i<count;i++){
   const [b,e,f]=dice[132+i],ang=turn+b*TAU+t*.74
   const R=(big?132:87)*(.4+e)*(.43+.57*u+.27*z)
   glint(R*cos(ang),R*sin(ang)*.6-(q+.31)*87*f,(4+11*e)*A,i+t,i%3?G:W)
  }
 }
 pop()
 // Mark only actual secondary targets. Keep their damage text unobscured.
 const pool=soft&&plan.buffs.length?plan.buffs:plan.strikes
 if(!eco&&pool.length>1){
  const seen=new Set()
  for(const e of pool){
   const m=e.target?.point||e.point
   if(!m||seen.has(m)||Math.abs(m.x-tx)+Math.abs(m.y-ty)<4)continue
   if(seen.size>=7)break
   seen.add(m)
   ring(m.x,m.y,(29+24*z)*K,.32,G,0,1.9,bellHit)
   glint(m.x,m.y-48*K,(11+14*burst)*K,.1,G)
   if(I===8||I===10)line(tx,dy,m.x,m.y-47*K,1.7,G)
  }
 }
 pop()
}
function auroraFinale(a,age,r,u,q,z,turn,burst){
 const {primary:P,gold:G,role:k}=a.style,W='#fffbe7',N='#171122',k0=1-s(.22,.85,q)
 const axis=(count,f,offset=0)=>{for(let j=0;j<count;j++){push(0,0,offset+j*TAU/count);f(j);pop()}}
 const glyph=(x,y,size)=>{push(x,y);auroraGlyph(a.style,size,age,true,a.id);pop()}
 const blast=()=>{
  glow(0,0,225,73,P,burst);glow(0,0,100,85,G,burst)
  push(0,0,-.14,1,1,burst);diamond(0,0,262,3,W);glint(0,0,77,0,W);pop()
 }
 push(0,0,0,1,1,k0)
 switch(k){
 case 'tomori':{
  let last=null
  for(let i=0;i<8;i++){
   const a=i*TAU/8+.16,rad=i%2?139:204,x=cos(a)*rad*u,y=sin(a)*rad*.74*u-55
   gem(x,y,13+6*(i%2),6,.34+q,P,W)
   if(last){line(...last,x,y,1.4,G);line(0,-51,x,y,1,P)}
   last=[x,y]
   if(sheet)page(x,y+86*q,27+i*2,.7*sin(i+age),age*4+i)
  }break
 }
 case 'soyo':
  for(let j=0;j<7;j++){push(0,0,-.44+.05*j,1,.32+.035*j)
    circle(0,0,100+j*18+29*z,j%2?G:P,3+j*.38,.22*j+age*3,4.2+.23*j+age*3);pop()}
  for(let j=0;j<12;j++){const x=(dice[j][0]-.5)*415,y=-240*((q*.75+dice[j][1])%1)+65
   circle(x,y,4+12*dice[j][2],G,1.3);glint(x+5,y-8,7,0,W)}break
 case 'taki':case 'umiri':case 'rupa':case 'sachi':
  for(let j=-3;j<=3;j++){
   const x=j*57,base=39-abs(j)*7,h=(136+52*cos(j*3))*(.14+.86*out(step(.16+abs(j)*.09,1,r)))
   push(x,base,0,1,h/130)
   if(k==='sachi'){path('M-26 0 V-95 Q-23 -126 0 -148 Q24 -126 26 -95 V0Z',lin(0,-132,0,0,G+'bb',P+'36',P+'00'),G,2);line(0,-123,0,0,1.4,W);glint(0,-81,29,0,W)}
   else if(k==='umiri'){facet(0,-123,17,69,0,P,W);line(0,-86,0,0,4,G);diamond(0,-48,24,5,G,P)}
   else {path('M-31 0 L-24 -91 L2 -139 L28 -104 L32 0Z',lin(0,0,0,-163,P+'24',P,G),G,2);path('M-29 0 L2 -139 L6 -21Z',N+'65')}
   pop()
   if(k==='rupa')petal(x,-75-90*z,13,j+4*q,G,W)
  }break
 case 'rana':case 'subaru':case 'asuna':case 'silica':case 'argo':
  for(let j=0;j<(k==='subaru'?7:5);j++){
   const x=step(-.14+j*.06,.21+j*.06,age)
   if(x===0||x===1)continue
   push(0,0,(k==='asuna'?.25:j*2.38)+.65*turn,1,1,sin(x*PI))
   const off=(j-2)*24
   diamond((x-.5)*181,off,237,9,P,G);diamond((x-.5)*211,off,257,2,W)
   glint((x-.5)*294,off,27,.42,W);pop()
  }
  if(k==='argo')axis(8,i=>{push(0,-123-78*z,.6,.37+.63*abs(cos(i+age*12)),1);circle(0,0,18,G,5);diamond(0,0,6,13,G);pop()},q*1.45)
  if(k==='silica')axis(2,()=>arcBlade(.05,213,118,P,G),age*4)
  break
 case 'anon':
  for(let i=0;i<3;i++){push(0,-13,i*.32+age*.33,1,.54)
   alpha(.48,()=>axis(8,()=>petal(0,0,58+24*i+z*13,.25,P,G)));pop()}
  break
 case 'sakiko':
  push(0,-86,-.5,1,.53)
  for(let j=0;j<29;j++){push(0,0,-1.65+j*.116+.46*age);box(-9,-241,18,65+14*cos(j+age*17),j%5?W:P);if(j%3)box(4,-241,9,34,N);pop()}
  pop();if(r>.72)for(let i=-2;i<=2;i++)bolt(54*i-49,-340,i*64,45,i+31+floor(age*18),P,W);break
 case 'mutsumi':
  if(a.style.mortis||a.id.startsWith('ult-mortis')){
   axis(7,()=>{path('M0 15 Q-68 -98 42 -204 L3 -132 L32 -148 L-3 -85 L-19 -102 L16 -67Z',P+'cf',G,1.5)},.6*q)
  }else{
   for(let j of [-2,-1,1,2]){const x=86*j,y=17+19*sin(turn+q*8+j)
    line(x-23,-260,x-26,y-35,1.2,G);line(x+23,-260,x+26,y-35,1.2,G);glyph(x,y,54)}
  }break
 case 'nyamu':
  for(let i=-2;i<=2;i++){push(i*90,-294,(-i*.24+.15*sin(age*8)))
    path('M-10 0 H10 L101 370 L-101 370Z',lin(0,0,0,370,W+'db',P+'37',G+'08'))
    glint(0,0,28,0,W);pop()}
  for(let j=0;j<4;j++){push(0,0,j*PI/2);path('M-90 -147 H-179 V-57',null,W,4);pop()}break
 case 'uika':
  push(0,0,.43)
  diamond(0,-114,29,362,P,G);diamond(0,-115,7,371,W);diamond(0,37,44,8,W)
  for(let j of [-1,1]){push(0,-67,0,j,1)
   for(let n=0;n<5;n++){push(13,n*18,.12*n);path('M0 32 Q59 -28 155 -65 Q112 24 0 32Z',lin(0,0,129,-61,W,G,P),W,1.2);pop()}pop()}pop();break
 case 'nina':
  for(let j of [-1,1]){push(0,0,0,j,1)
   for(let i=0;i<6;i++){push(33*i,51,.16*i,.88,1.2-.085*i)
    path('M0 0 C30 -71 -41 -128 28 -238 Q21 -168 51 -107 L55 -150 Q98 -94 33 0',lin(0,0,0,-250,G+'b7',P,P+'00'));pop()}pop()}break
 case 'momoka':case 'tomo':
  for(let j=-7;j<=7;j++){
   const x=j*27+2,y=102+108*abs(sin(j*2.1+age*7))
   if(k==='tomo')facet(x,33-y*.5,15,y*.62,0,P,G)
   else {line(-227,8*j-38,227,8*j-81,1.1,j%3?P:G);if(j%2)bolt(x+31,-y,x,21,91+j+floor(50*q),P,G)}
  }
  if(k==='tomo')ice(166*u,q*.37,P,W);break
 case 'lisbeth':
  push(0,58-320*(1-u),-.34+.28*u,.98,.98,1-s(.06,.45,q))
  path('M-124 -98 H85 L112 -69 V-25 L89 0 H-126 L-142 -53Z',lin(0,-95,0,0,G,P,N),G,4)
  box(-12,-334,21,237,G);facet(-8,-48,41,34,0,P,G);glint(-8,-48,36,0,W);pop();break
 case 'mana':
  for(let j of [-1,1]){push((1-.41*u)*125*j,-53,0,1,.72);circle(0,0,109,G,8);circle(0,0,117,P,4);pop()}
  glyph(0,-31,113*u);break
 }
 blast();pop()
}

function motif(style,r,t,strong,variant){
 if(auroraGlyph(style,r,t,strong,variant))return
 const {role,primary:P,gold:G}=style
 const light=cream,paint=P+'da',a=t*TAU,half=r*.5,N=strong?12:6
 const wheel=(n,fn,turn=a*.21)=>{for(let i=0;i<n;i++){push(0,0,turn+TAU*i/n);fn(i);pop()}}
 switch(role){
 case 'utaha':
  blit(marktex,0,0,r*1.75)
  wheel(5,()=>glint(0,-r,10,0,G));break
 case 'eriri':
  wheel(6,i=>{
   const tone=['#ff3961','#ffcd21','#51ddff'][i%3]
   arcBlade(0,r*.94,r*.64,tone,light)
   for(let j=1;j<7;j++){let d=dice[j+i*9];ellipse(r*d[0]*.8,-r*(.48+d[1]*.72),r*.07*d[2]+1,r*.055*d[2]+1,tone)}
  },a*.43);break
 case 'megumi':
  wheel(3,i=>{arcBlade(-.55,r,r*.56,paint,G);facet(0,-half,r*.062,half*.86,.32,P,light)},a*.62)
  glint(0,0,r*.64,.3,light);break
 case 'izumi':
  wheel(9,i=>petal(0,0,half,0,['#ff73ae','#4bdcb7','#ffb337'][i%3],light),a*.14)
  gem(0,0,r*.46,5,.4,G,light);break
 case 'michiru':
  wheel(5,i=>bolt(0,0,r*(.93+.18*sin(t*27+i)),0,Math.floor(t*13)+i*5,P,light),a*.18)
  arcBlade(a,r,half,paint,G);arcBlade(a+PI,r,half,paint,G);break
 case 'yukino':
  if(variant.includes('cryo-nuke')){
   wheel(8,i=>facet(0,-half,r*.115,r*(.52+.13*sin(i)),.12,paint,light))
   facet(0,0,r*.31,r*.78,0,P,light)
  }else{
   ice(r,a*.12,paint,light)
   if(strong)wheel(6,()=>facet(0,-r,r*.083,r*.22,0,P,G),a*.12)
  }break
 case 'komachi':
  wheel(5,()=>gem(0,-r*.77,r*.23,5,-a,P,light))
  gem(0,0,r*.56,5,-PI*.5,G,light);break
 case 'yumiko':
  if(variant.includes('rain'))for(let i=0;i<N;i++){const v=(i/N+t*1.7)%1;facet((dice[i][0]-.5)*2*r,2*r*(v-.5),r*.062,r*.35,.38,P,G)}
  else {wheel(8,()=>facet(0,-r*.69,r*.138,r*.34,.18,P,G));facet(0,0,r*.41,r*.61,0,P,light);circle(0,0,r*.56,G,3)}
  break
 case 'ebina':
  for(let k of [-1,1]){
   push(k*r*.38,0,k*.48,r/80)
   path('M0 65 Q-45 -18 14 -80 Q54 -22 0 65Z',paint,G,1.8)
   for(let j=0;j<6;j++){line(0,43-j*15,20,-j*12,2,light);line(0,39-j*15,-16,10-j*12,1.5,G)}
   line(0,93,9,-59,2,light);pop()
  }
  gem(0,0,r*.22,4,0,G,light);break
 case 'shizuka':
  wheel(3,i=>circle(0,0,r*(.5+.5*((t*2+i/3)%1)),G,2.5),0)
  push(0,0,0,r/90);path('M-53 24 Q-31 4 -33 -19 Q-34 -46 -8 -52 L0 -69 9 -52 Q35 -44 34 -18 Q31 3 52 24Z',paint,G,3);diamond(0,-1,9,42,light);diamond(0,-10,24,5,light);ellipse(0,35,12,10,G);pop();break
 case 'saki':
  wheel(6,()=>facet(0,-half,r*.077,r*.61,.42,P,light),a*.42)
  for(let k of [-1,1])arcBlade(k*.8,r,r*.18,paint,G)
  break
 case 'haruno':
  wheel(8,()=>{facet(0,-half,r*.169,r*.43,0,paint,G);glint(0,-r*.65,10)},a*.28)
  circle(0,0,half,P,10,.6,5);circle(r*.08,0,r*.42,G,3,.7,5.1);break
 case 'iroha':
  wheel(strong?6:3,i=>wing(0,-r*.83,r*.2,.1,t*17+i,paint,G))
  wing(0,0,half,-.13,t*13,G,light);break
 case 'yui':
  wheel(14,()=>petal(0,-r*.23,r*.36,0,paint,G),a*.08)
  ellipse(0,0,r*.33,r*.33,'#7b3619');circle(0,0,r*.34,light,2)
  wheel(11,()=>ellipse(0,-r*.22,r*.022,r*.022,G));break
 case 'hitori':case 'ryo':
  for(let j=0;j<(role==='ryo'?4:6);j++){
   let wide=role==='ryo';push(0,(j-(wide?1.5:2.5))*r*.114,wide?-.26:.18)
   c.beginPath();for(let i=-42;i<=42;i++)c.lineTo(i*r/40,sin(i*.35+a*3+j)*(1-abs(i)/43)*r*(wide?.11:.38))
   c.strokeStyle=j%2?G:P;c.lineWidth=wide?4:2.7;c.stroke();pop()
  }
  if(role==='ryo')facet(0,0,r*.11,r*1.2,1.31,P,light)
  else bolt(-half,-r,half,r,Math.floor(t*11),P,light)
  break
 case 'nijika':
  for(let j=0;j<4;j++)circle(0,0,r*(.14+.84*((t*1.35+j/4)%1)),j%2?P:G,j%2?4:2)
  for(let k of [-1,1]){push(0,0,k*.77);line(0,-r*.8,0,r*.64,r*.069,G);ellipse(0,-r*.81,r*.066,r*.113,light);pop()}
  break
 case 'ikuyo':
  wheel(18,i=>diamond(0,-r*.66,i%2?4:9,r*(.31+.16*sin(t*10+i)),i%2?G:P))
  glow(0,0,r,r,P,.66);gem(0,0,half,6,-a*.14,P,light);break
 case 'seika':
  wheel(3,()=>{push(0,0,0,1,.42);circle(0,0,r,G,3);gem(r,0,19,4,a,P,light);pop()})
  gem(0,0,r*.4,4,.23,P,G);break
 case 'kikuri':
  wheel(4,i=>{arcBlade(.3,r*(1-.1*i),r*.67,paint,G);ellipse(0,-r,7,12,G)},a*.58)
  for(let k of [-1,1])facet(k*r*.27,-r*.25,r*.1,r*.51,k*.5,P,G)
  break
 case 'pasan':
  for(let i=-9;i<=9;i++){const h=r*(.09+.72*sin(a*2+3.4*i)**2)*(1-abs(i)*.05);box(i*r*.105,-h,r*.062,h*2,i%3?paint:G)}
  bolt(-r,0,r,0,Math.floor(t*15),P,light);break
 case 'ai':
  for(let k of [-1,1]){push(k*r*.32,-r*.1,.42*k,r/119);path('M0 80C-152 -59 -23 -80 0 -34C26 -80 120 -36 0 80Z',paint,G,2.2);gem(0,1,35,6,a,light,G);pop()}
  wheel(9,()=>glint(0,-r,13,0,G));break
 case 'aqua':
  wheel(4,()=>{circle(0,0,r*.76,P,6,.06,1.39);line(0,-r,0,-half,3,G)},a*.15)
  circle(0,0,r*.52,G,2);gem(0,0,r*.3,4,0,P,light);break
 case 'ruby':
  for(let k of [-1,1]){push(k*r*.42,k*r*.15,a*.19);arcBlade(.24,r*.74,half,k===1?P:'#53dfff',G);gem(0,0,half,6,-a,k===1?P:'#53dfff',light);pop()}
  break
 case 'kana':
  for(let k of [-1,1]){
   push(0,0,k*.46)
   path('M0 '+(-r)+' L'+(-half)+' '+r+' H'+half+' Z',lin(0,-r,0,r,light,P+'18'))
   pop()
  }
  gem(0,0,half,5,-PI/2,P,G);break
 case 'mem':
  for(let i=0;i<3;i++){let h=r*(.3+.62*((t+i/3)%1));circle(0,r*.34,h,G,5,PI*1.19,PI*1.81)}
  bolt(r*.5,-half,-r*.36,r*.67,3,P,light);break
 case 'miyako':
  wheel(4,()=>arcBlade(0,r,r*.8,paint,G),-a*.5)
  push(0,0,0,r/95);path('M0 -68L56 -51Q60 42 0 72Q-60 42 -56 -51Z',P,G,4);glint(0,-1,48);pop();break
 case 'frill':
  wheel(3,()=>arcBlade(0,r,r*.74,paint,light),a*.38)
  facet(0,0,r*.19,r*.57,.5,P,G);break
 case 'akane':
  wheel(6,()=>facet(0,-r*.8,r*.09,r*.22,.15,P,G))
  push(0,0,0,r/100);path('M-68 -42Q0 -18 68 -42Q70 45 0 73Q-70 42 -68 -42Z',paint,G,3)
  path('M-51 -16Q-34 8 -7 4Q-32 -16 -51 -16 M51 -16Q34 8 7 4Q32 -16 51 -16','#190a29',light,1.4);glint(0,32,16);pop();break
 }
}


function drawActor(actor,x,y,h){
 const {portrait,hero,emblem}=actor
 if(hero?.naturalWidth&&!portrait?.crest&&!portrait?.fallback){
  const [ax,ay,aw,ah]=portrait?.avatar||[.26,.04,.48,.26]
  const ratio=hero.naturalWidth/hero.naturalHeight
  const H=min(3400,max(900,h*.2/max(.08,ah))),w=H*ratio
  push(0,0);c.beginPath();c.moveTo(0,0);c.lineTo(681,0);c.lineTo(478,720);c.lineTo(0,720);c.clip()
  c.drawImage(hero,x-w*(ax+aw/2),y-H*(ay+ah/2),w,H)
  pop()
 }else if(emblem?.naturalWidth)blit(emblem,x,y+151,484)
 else {push(x,y+135);motif(actor.style,180,.32,true,actor.id);pop()}
}
function opening(a,p){
 const {primary:P,gold:G}=a.style
 const show=gate(0,.17,.81,1,p)
 if(show<=0)return
 const ease=1-out(step(0,.31,p)),exit=s(.8,1,p)
 push(0,0,0,1,1,show)
 box(0,0,W,H,lin(0,0,1190,660,'#100e20',P,'#120c1b'))
 box(0,0,W,H,'#0f081a99')
 push(286,372,p*.56,1,1,.73);blit(clock,0,0,922);pop()
 for(let i=0;i<43;i++){
  let [u,b,d]=dice[i],x=(u*1660+380*p)%1660
  line(x,0,x-366,720,1+d*7,i%3?P+'30':G+'25')
 }
 path('M690 0H1280V720H383Z',lin(495,0,1278,665,'#14091bbb','#171322ed','#0c0a1a'),G,2)
 drawActor(a,323-62*p-460*(ease+exit),200,1440)
 box(0,412,W,308,lin(0,412,0,720,'#130b1c00','#11081adb'))
 push(896+500*(ease+exit),333)
 push(0,0,-p*.32,1,1,.34);blit(seal,0,0,597);pop()
 push(0,0,0,1,1,.52);motif(a.style,201,p*.72,true,a.id);pop()
 box(-444,-96,850,207,lin(-444,0,393,0,'#100b1b00','#100b1bee','#100b1bef','#100b1b00'))
 const split=a.title.split(/\s*[·•｜]\s*/),title=split.pop()
 const caption=split.join(' · ')||a.name
 const size=min(106,Math.floor(653/max(1,[...title].length)))
 type(caption,0,-129,min(32,516/caption.length),cream,serif)
 type(title,0,5,size,ink,kai,900);type(title,0,0,size,lin(0,-42,0,50,G,'#fffdef',G),kai,900)
 if(split.length)type(a.name,0,149,28,cream)
 line(-312,98,312,98,1.7,G);glint(-319,98,13);glint(319,98,13);flash(mix(-333,333,out(step(.25,.73,p))),98,48,0,bell((p-.48)/.19));pop()
 for(let j=0;j<26;j++){const [u,b,d]=dice[j];glint((u*1600+560*p)%1540,40+b*615,d*17,p,G)}
 for(let y of [39,681]){line(0,y,W,y,1.5,G);line(0,y+4,W,y+4,.9,G)}
 pop()
}
function titleFrame(a,t){
 const crop=a.bounds
 const x=max(0,crop.x),y=max(0,crop.y),w=max(1,min(2000,crop.x+crop.w)-x),h=max(1,min(1400,crop.y+crop.h)-y)
 const scale=min(w/W,h/H)
 const shade=a.rose?gate(.12,.38,1.47,1.78,t):gate(.025,.16,.89,1.13,t)
 if(shade>0)alpha(shade,()=>box(x,y,w,h,'#0b0916'))
 push(x+w/2,y+h/2,0,scale)
 c.translate(-640,-360)
 if(a.rose)intro(t,a)
 else if(a.line?.family!=null)auroraIntro(a,step(.025,1.13,t))
 else opening(a,step(.025,1.13,t))
 pop()
}
// Ground seal for non-rose roles. Silhouette and ornament share the actor's palette.
function signatureRing(style,x,y,r,t,opacity){
 if(r<2)return
 const {primary:P,gold:G,role}=style
 const band=/^(hitori|ryo|ikuyo|pasan|kikuri|nijika|seika|michiru)$/.test(role)
 const stageRole=/^(ruby|ai|kana|aqua|akane|mem|frill|miyako)$/.test(role)
 const blades=/^(yukino|saki|shizuka|haruno|yumiko|megumi)$/.test(role)
 push(x,y,t*.011,1,.45,opacity)
 ellipse(0,0,r,r,radial(0,0,r,P+'1f','#120b28c9',P+'6b',P+'24'))
 circle(0,0,r,P,4);circle(0,0,.965*r,G,1.6);circle(0,0,.73*r,P,2.5)
 push(0,0,t*.45,1,1,.52);blit(seal,0,0,r*1.55);pop()
 c.rotate(-t*.6)
 const n=band?36:stageRole?10:blades?6:12
 for(let i=0;i<n;i++){
  c.rotate(TAU/n)
  if(band){
   const v=(.1+.23*sin(i*13+t*9)**2)*r
   diamond(0,-r*.84,r*.029,v*.5,i%3?P:G)
  }else if(stageRole){
   diamond(0,-r*.838,r*.04,r*.143,G)
   diamond(0,-r*.838,r*.087,r*.023,P)
  }else if(blades){
   push(0,0,0,r/100);path('M0 -98L8 -79L0 -33L-8 -79Z',P+'86',G,1);line(0,-106,0,-62,1.5,G);pop()
  }else petal(0,-r*.72,r*.138,.34,P+'9b',G)
  if(!band)circle(0,0,.854*r,G,2,.088,TAU/n-.088)
 }
 pop()
}
// A tightly folded bud indicates a newly planted cross. A mature mark always uses the open rose.
function inkBud(x,y,r,fade,angle=0){
 if(r<.1||fade<=.001)return
 push(x,y,angle*.42,r/62,r/62,fade)
 glow(0,-4,109,95,'#bd34ff',.81)
 const edge='#ffe1fa',plum='#300d39'
 for(const k of [-1,1]){
  push(0,0,0,k,1)
  path('M-3 44C-14 16 -49 29 -57 3Q-26 -1 -3 44',lin(-54,0,1,42,'#34092e','#913870',plum),gold,1.6)
  path('M-46 11Q-28 14 -5 40',null,'#f7c48e',1.6)
  pop()
 }
 path('M-7 25Q-40 -21 -9 -56C1 -69 24 -49 27 -17Q31 5 -7 25',lin(-30,-55,22,14,'#fff0ed','#ec71c2','#ae1b77',plum),edge,1.8)
 path('M9 -42C-17 -28 -28 -46 -7 -53Q14 -58 17 -38Q11 -26 1 -29Q13 -35 9 -42',plum,'#ffd2db',1.8)
 path('M-12 36Q-51 -1 -20 -39C-21 -14 26 -23 15 21L1 43Z',lin(0,-34,4,37,'#ed86be','#912072','#3b123d'),edge,2)
 path('M-18 20Q-13 0 28 -33Q49 7 0 43Z',lin(29,-28,-9,32,'#ffbbd2','#bd3289',plum),edge,1.9)
 path('M-28 -12Q-17 17 16 18L-4 42Q-36 22 -28 -12Z',lin(-28,-11,5,42,'#f686bd','#ab1560','#320e31'),'#eac1ff',1.6)
 path('M-34 18Q-10 22 0 39Q8 18 34 19Q18 46 0 48Q-20 44 -34 18Z','#551547',gold,1.9)
 glint(-24,-26,14,.4,cream);glint(12,-49,8,.1,edge)
 pop()
}
function roseAt(m,x,y,r,fade,spin=0){
 if(m?.phase==='bud')inkBud(x,y,r,fade,spin)
 else inkBloom(x,y,r,fade,spin)
}


// Utaha: handwriting follows committed map locations.
function feather(x,y,th,r,fade){
 push(x,y,th,r,r,fade)
 const plum=lin(0,0,0,139,'#ffdf98','#ff6d8a','#ac0734','#3c042b')
 path('M0 4L-6 24 -3 34 0 30 4 35 7 23Z',lin(-6,0,7,0,'#9d461d',cream,'#d17931'),gold,1)
 path('M0 30 Q-19 47 -20 69L-12 63 -20 75 Q-24 89 -12 117L-12 101 -8 123 Q-6 134 5 141Q20 122 23 107L9 101 23 102 Q31 82 20 65L11 63 18 59Q11 38 0 30Z',plum,cream,1.2)
 for(let j=0;j<9;j++){
  let y=42+j*9,l=sin((j+1)/10*PI)
  line(0,y,-16*l,y+7,.9,'#ffb28bcc');line(0,y+3,21*l,y+19,1.5,'#ffc892ba')
 }
 path('M0 9Q-7 59 5 136',null,cream,2.1)
 glint(0,2,13,0,cream);pop()
}
function inkBloom(x,y,r,fade,angle=0){
 push(x,y,angle,r/100,r/100,fade)
 glow(0,0,150,125,'#ef002b',.84)
 blit(marktex,0,0,195)
 glint(46,-57,20,.4,cream)
 pop()
}
function sealCircle(x,y,r,t,amount,flat=.47){
 if(amount<.001||r<1)return
 push(x,y,0,1,flat,amount)
 ellipse(0,0,r,r,radial(0,0,r,'#2a031dc9','#78072bdb','#ff193365'))
 c.rotate(t);blit(seal,0,0,2.06*r)
 circle(0,0,r,hot,5);circle(0,0,r+4,cream,1.5)
 for(let j=0;j<8;j++){c.rotate(TAU/8);diamond(0,-r,3,11,cream);diamond(0,-r,9,3,gold)}
 pop()
}
function burstPetals(x,y,dt,h,n,seed=0){
 if(lite)n=Math.ceil(n*.56)
 if(dt<0||dt>.84)return
 for(let i=0;i<n;i++){
   let [l,r,u,k,p,q]=dice[seed+i],a=r*TAU,f=step(0,.58+q*.25,dt),d=(.28+.76*k)*h*out(f)
   if(f===1)continue
   const X=x+d*cos(a)+21*f*f,Y=y+d*sin(a)*.57-134*f+172*f*f
   push(X,Y,f*5+r*8,1,.31+.69*abs(sin(f*6+i)),(1-s(.45,1,f))*.97)
   petal(0,0,3+u*8,.4,l>.56?'#ea0938':'#890020','#ffaf8c')
   pop()
 }
}
function verse(a,plan,ms,x,y,lx,ly){
 const t=ms*.001,hit=a.hit*.001,age=t-hit,range=a.length*.001,id=a.id
 const q=s(0,hit,t),trail=step(0,hit,t),fade=1-s(range-.26,range,t),marks=plan.marks.filter(m=>m.point&&m.kind==='rose')
 const light='#fff1bb',dark='#290623',pink='#ff2751'
 const hand=[lx+23,ly+9]
 function arc(X,Y,bend,k,down=0,w=5,thorn=false,red=hot){
   const from=hand[0],h=hand[1]
   const a=[from,h,mix(from,X,.28),h-bend,mix(from,X,.65),Y-bend*.56,X,Y]
   flourish(a,down,k,w,red,thorn)
   return cubic(a,k)
 }
 function penTrace(stroke,to,back,wd=10){
   if(to<=back)return
   flourish(stroke,back,to,wd+3,'#410126')
   flourish(stroke,back,to,wd,'#dc0028')
   flourish(stroke,back,to,wd*.27,cream)
   let [a,b]=cubic(stroke,to);glow(a,b,68,56,hot,.93);glint(a,b,20,.31)
 }
 function flower(m,delay,r){
   const age=t-delay,p=m.point,amt=out(step(0,.17,age)),v=gate(0,.09,.39,.65,age)*fade
   if(!v)return
   sealCircle(p.x,p.y,r*1.43*amt,t,v)
   roseAt(m,p.x,p.y-r*.52,r*amt,v,.13*sin(4*t))
   radiate(p.x,p.y-28,age,13,101,.42,12)
 }
 const finish=gate(0,.055,range-.22,range,t)
 if(finish)box(0,0,2000,1400,'rgba(21,2,24,'+finish*.18+')')
 push(0,0,0,1,1,fade)
 if(id.includes('grimoire')){
   const linePath=[...hand,lx+132,ly-105,x-97,y-45,x,y-50]
   penTrace(linePath,trail,step(.036,.36,t),4.2)
   for(let i=0;i<4;i++){
     const p=step(i*.03,hit+.04+i*.048,t),[u,v]=cubic(linePath,p)
     alpha(sin(p*PI)*.95,()=>page(u,v-sin(p*PI)*25,38+i*5,-.8+p*1.1,p*4+i))
   }
   burstPetals(x,y-43,age,111,13,18)
   flash(x,y-51,56,-.5,bell((age-.03)/.09))
   for(const m of marks)flower(m,hit+.055,32)
 }else if(id.includes('plant-rose')){
   const inkPath=[...hand,lx+80,ly-107,x-130,y-26,x,y]
   penTrace(inkPath,trail,step(.08,.39,t),4)
   const [u,v]=cubic(inkPath,trail)
   const open=out(step(.12,.48,t))
   sealCircle(x,y,96*open,t,gate(.1,.25,.62,.82,t))
   for(const d of [-1,1]){
     const stem=[x,y,x+d*42,y-21,x+d*99,y-82,x+d*77,y-135]
     flourish(stem,0,open,6,'#761336',true)
     if(open>.1){const [a,b]=cubic(stem,open);glint(a,b,14,t,light)}
   }
   roseAt(marks.find(m=>!m.burst),x,y-53*open,62*open,open,-.35+.37*open)
   feather(u+35*s(hit,hit+.18,t),v-81*s(hit,hit+.18,t),-2.59-.32*sin(t*8),1.07,gate(.01,.065,.25,.47,t))
   flash(x,y,80,0,bell(age/.07));burstPetals(x,y-40,age,133,15,30)
 }else if(id.includes('venom')){
   const f=gate(.02,.14,.51,.84,t),z=out(step(.025,.21,t))
   arc(x,y-62,58,q,s(.08,.31,t),5,true,'#53031c')
   sealCircle(x,y,82*z,t*.7,f)
   for(const d of [-1,1]){
    let path1=[x+109*d,y+27,x-36*d,y+21,x+152*d,y-27,x+28*d,y-102]
    flourish(path1,0,z,6,dark,true)
   }
   for(const [i,d] of [-1,1].entries()){
    let k=step(i*.088+.055,i*.088+.173,t),end=step(.52,.82,t)
    const path1=[x-d*84,y-116,x-d*55,y-67,x+d*30,y-51,x+d*85,y+9]
    penTrace(path1,k,end,7)
    const [xx,yy]=cubic(path1,k)
    feather(xx,yy,-2.63,.78,gate(.077,.175,.262,.387,t)*i)
   }
   inkBloom(x+78,y-74,24,s(.21,.32,t)*f,-.34)
   radiate(x,y-57,age,23,141,.46,9)
 }else if(id.includes('plot-pull')){
   const k=out(step(.06,.33,t)),tight=s(.41,.738,t)
   const rim=mix(187,53,tight)*k
   const amt=gate(.035,.28,.82,1.18,t)
   sealCircle(x,y,rim,-1.8*t,amt)
   for(let j=0;j<8;j++){
     const a=j*PI/4-.24+1.8*tight,dx=cos(a),dy=sin(a)
     const wire=[x+dx*rim,y+dy*rim*.58,x+dx*rim*.86-dy*73,y+dy*rim*.35-69,x-dy*38,y-24,x,y-29]
     alpha(amt,()=>flourish(wire,0,k,4.6,'#b60c37',true))
     glint(wire[0],wire[1],10*amt,t)
   }
   for(const tr of plan.tracks){
     const v=tr.path?.[0],dest=plan.models.get(tr.unit)?.foot
     if(!dest||!v)continue
     const pt=tr.model?.point||tr.points?.[0]||dest
     const mx=pt.x,my=pt.y
     for(let z of [-1,1]){
       const rope=[x,y-28,x+66,y-10+z*72,mx+48,my-89+z*67,mx,my-56]
       alpha(amt,()=>flourish(rope,0,s(.14,.38,t),5,'#ee1640',true))
     }
   }
   alpha(amt,()=>arc(x,y-36,93,q,s(.42,.7,t),5,true))
   roseAt(marks.find(m=>!m.burst),x,y-21,33,s(.13,.29,t)*amt,-t)
   flash(x,y-31,81,-.15,bell((t-.72)/.078));burstPetals(x,y-30,t-.68,136,19)
 }else if(id.includes('crimson-chapter')){
   for(const [j,m] of marks.filter(m=>!m.burst).entries()){
     const {x:u,y:v}=m.point,st=t-j*.048
     const q=s(.03,.385,st)
     const pt=arc(u,v-28,j?134:42,q,s(.32,.62,st),6,true,j?'#ed1d4c':'#b00528')
     if(q>0&&q<1)page(pt[0],pt[1],58,q-j*.8,st*6)
     flower(m,.322+j*.045,43)
   }
   const a1=gate(.19,.408,.57,.92,t),r=out(step(.16,.44,t))
   push(x,y-33,-.025,1,1,a1)
   for(let j=0;j<4;j++){
     push(0,0,j*PI/2);const len=(j%2?164:221)*r
     glow(0,-len*.38,38,len*.95,hot,.95)
     diamond(0,-len/2,12,len/2,blood);diamond(0,-len/2,5,len/2,hot)
     diamond(0,-len/2,2.2,len/2,light)
     glint(0,-len*.94,19,t)
     pop()
   }
   pop()
   radiate(x,y-34,age,39,187,.56,11)
   for(const m of marks)burstPetals(m.point.x,m.point.y-32,age-.055,105,14,48)
 }else if(id.includes('rewrite')){
   const v=out(step(0,.225,t)),f=gate(0,.09,.42,.72,t)
   sealCircle(x,y,101*v,t*2,f)
   for(const m of marks){
     const p=m.point,u=s(.015,.215,t)
     arc(p.x,p.y,122,u,s(.165,.393,t),4.1)
     flower(m,.141,39)
   }
   push(x,y-83,0,v,v,f)
   ellipse(0,0,86,107,radial(0,0,109,'#e8284a0a','#99032418','#b9083870','#ffdea1c9'))
   for(const side of [1,-1]){
    push(0,0,0,side,1)
    path('M0 -111 Q24 -84 85 -80 C97 -34 79 71 0 102',null,'#8b0927',6)
    path('M0 -111 Q24 -84 85 -80 C97 -34 79 71 0 102',null,'#ffe7ab',2)
    glint(86,-80,15,t)
    pop()
   }
   for(let i=0;i<8;i++){
    let a=t*6+TAU*i/8
    page(cos(a)*117,13+sin(a)*36,36+9*sin(a),sin(a)*.24,t*6+i)
   }
   inkBloom(0,76,26,1,.2)
   pop()
   radiate(x,y-41,age,29,139,.58,56)
 }else if(id.includes('detonate')){
   const dm=marks.filter(m=>m.burst)
   const moment=m=>m.at*.001+((m.at>plan.first)?plan.freeze*.001:0)
   for(let j=0;j<dm.length;j++){
    const {x:px,y:py}=dm[j].point,dt=t-moment(dm[j]),r=dm.length>1?.41:.53
    const theta=gate(-.375,-.14,-.02,.13,dt)
    if(theta>0){
     sealCircle(px,py,106-47*s(-.3,0,dt),dt*3,theta)
     inkBloom(px,py-48,52*(.64+.36*theta),theta,dt*2)
     const pageTurn=s(-.29,-.01,dt)
     for(const side of [-1,1]){
       push(px+side*(1-pageTurn)*55,py-55,side*(-.36+.45*pageTurn),side,1,theta)
       path('M-39 -58L37 -53 40 52 -42 56Z',blood,light,2)
       page(0,0,98,.035,0)
       pop()
     }
    }
    if(dt>=0&&dt<.79){
     push(px,py,0,r,r,.92);nova(0,0,dt,j*27);pop()
     burstPetals(px,py-47,dt,179,23,j*23)
     radiate(px,py-46,dt,20,166,.48,j*23)
    }
    if(j>0){
      const p=dm[j-1].point,curve=[p.x,p.y-26,p.x-37,p.y-119,px+90,py-103,px,py-14]
      penTrace(curve,s(-.31,0,dt),s(-.119,.153,dt),5)
    }else arc(px,py-44,80,q,s(.29,.52,t),4.8,true)
   }
 }
 pop()
}



// Handheld objects, emblems and projectiles. The local +X axis is the direction of flight.
function emblem(a,x,y,size,t,spin=0,object=a.line.object,opacity=1){
 if(size<1||opacity<=.001)return
 const {primary:P,gold:G}=a.style,W='#fffbea',B='#16112c',D='#40112b'
 const paint=linColor=>lin(-25,-22,21,25,W,linColor,P,B)
 push(x,y,spin,size/32,size/32,opacity)
 c.lineJoin='round';c.lineCap='round'
 const symbol=(d,fill=P,stroke=G,width=1.45)=>path(d,fill,stroke,width)
 const coin=(x,y,r,cl=G)=>{ellipse(x,y,r,r,cl);circle(x,y,r,W,1.5)}
 const fans=(n,fn,r=0)=>{for(let j=0;j<n;j++){push(0,0,r+TAU*j/n);fn(j);pop()}}
 const spectrum=['#ff4670','#ffca41','#4dcffe']
 switch(object){
 case '彩墨':case '调色盘':
  if(object==='调色盘')symbol('M-30 0C-27 -42 30 -30 28 -2 Q26 12 10 6 Q-3 7 5 21 Q17 37 -11 29 Q-33 22 -30 0Z',paint(G))
  fans(3,j=>{
   const col=spectrum[j]
   if(object==='彩墨'){symbol('M0 9Q-32 -5 -7 -29Q-18 -12 0 -12Q22 -8 0 9',col,W,1);ellipse(9,-23,3,5,col)}
   else coin(0,-17,7,col)
  },object==='彩墨'?t*3.4:0);break
 case '画笔':case '针线':
  if(object==='画笔'){
   symbol('M-35 -1 Q-38 -6 9 -5L11 5Q-21 4-35 -1Z',paint(P))
   symbol('M4 -6L11 -6 11 6 4 6Z',G,W)
   symbol('M11 -4Q19 -15 33 1 Q26 -1 22 5 Q14 12 11 4Z',lin(14,-6,26,5,W,'#ff6495','#e91d4f'))
  }else{
   symbol('M-30 0Q-20 -7 34 0Q-21 6-30 0Z',W,G)
   path('M-22 0 Q-30 -21 -37 -5T-18 10',null,P,2.3)
  }
  break
 case '银匕':case '雷刃':case '冰刃':case '短剑':case '银刃':case '冰箭':
  symbol('M-28 -3H-12V3H-28Z',B)
  symbol('M-16 -14L-11 -3 -6 0 -11 3 -16 14 -18 0Z',G,W)
  symbol('M-11 -4Q13 -5 38 0L9 6H-11Z',lin(0,-6,0,7,P,W,G,B),W,1.3)
  line(-7,0,28,0,1.4,P)
  if(object==='雷刃')bolt(-8,6,25,1,6,P,W)
  if(object==='银刃'||object==='冰刃')symbol('M-8 -4Q6 -19 32 -3 Q10 -11 -8 -3Z',P,W,1)
  if(object==='冰箭')for(let k of [-1,1])line(-14,0,-25,k*10,3,G)
  break
 case '贝雷帽':
  symbol('M-32 8C-36 -21 6 -22 23 -14Q43 0 22 8L-10 15Z',lin(0,-17,0,17,W,G,P,'#674975'),W)
  symbol('M-23 13L22 3 20 10-21 19Z',B);glint(20,-3,10,t,G);break
 case '药瓶':
  symbol('M-8 -27H8V-12C40 13 14 27 0 27S-40 13 -8 -12Z','#321931dc',W,2.6)
  symbol('M-17 1 Q-4 -4 17 0 Q22 22 1 23 Q-23 22 -17 1Z',paint(G),G,1)
  box(-10,-28,20,6,G);line(0,3,0,17,4,W);line(-7,10,7,10,4,W);break
 case '樱瓣':case '星花':case '花冠':case '向日葵':
  if(object==='樱瓣'){petal(0,22,22,.14,'#ff82b5',W);break}
  if(object==='花冠'){circle(0,0,22,G,4);fans(9,j=>{push(0,-21);gem(0,0,9,6,j,G,W);ellipse(0,0,3,3,D);pop()},t*.5);break}
  fans(object==='向日葵'?13:7,j=>petal(0,-6,11,.12,object==='向日葵'?j%2?'#ffc018':'#ff9212':spectrum[j%3],W),t*.61)
  if(object==='向日葵'){coin(0,0,10,'#61200c');fans(7,j=>ellipse(6,0,1.1,1.1,G))}
  else gem(0,0,13,5,t,G,W)
  break
 case '书页':case '信笺':case '卷轴':
  symbol('M-20 -23Q-7 -30 18 -24L22 24 Q4 21 -18 27Z',lin(-20,0,18,0,G,W,'#ffda9e'),G)
  if(object==='卷轴')for(let k of [-1,1]){line(-21,k*25,23,k*25,6,B);line(-22,k*25,24,k*25,3,G)}
  for(let i=0;i<6;i++)line(-11,i*5-14,10-(i%3)*2,i*5-15,1.5,D)
  coin(12,12,6,P);glint(12,12,5,.4,W);break
 case '拨片':
  symbol('M0 30Q-36 -1 -22 -22Q0 -33 22 -22Q36 -1 0 30Z',paint(P),W)
  gem(0,-6,13,4,.3,G,B);break
 case '闪电':
  symbol('M-34 10L-7 -7 -9 -2 35 -16 2 10 2 3Z',paint(P),W,2);break
 case '铁拳':
  symbol('M-21 -9L-25 -21Q-5 -35 19 -24L24 -14 21 9 11 25H-15L-23 10Z',paint(P),G,2)
  for(let j=0;j<4;j++){push(-18+j*11,-10);symbol('M-6 -9Q0 -15 6 -9L5 5Q1 10 -6 7Z',paint(G),D);pop()}
  symbol('M-23 16L-26 -1Q-23 -10 -15 -7L-2 0Q2 9 -12 10Z',P,W);line(-15,21,13,21,4,G);break
 case '圣钟':
  symbol('M-24 12Q-16 7 -16 -6Q-15 -24 0 -24Q16 -24 16 -6Q16 7 24 12Z',paint(G),W,2)
  coin(0,17,6);diamond(0,-5,3.7,14,W);diamond(0,-8,10,2,W);line(-25,14,25,14,3,G);break
 case '红镜':case '镜片':
  if(object==='红镜'){ellipse(0,0,19,28,lin(-19,-17,20,27,B,P,W,'#7b0d36',B));push(0,0,0,.68,1);circle(0,0,29,G,3);circle(0,0,33,G,1);pop();glint(9,-19,10,t,W)}
  else symbol('M-27 12L-4 -26 25 -15 21 17 -5 26Z',paint(P),W,2)
  break
 case '红心':
  symbol('M0 26 C-71 -17 -12 -39 0 -14 C14 -39 66 -14 0 26',lin(-9,-24,12,28,W,'#ff5773',P,D),W,2)
  glint(-13,-12,6,t,W);break
 case '冰晶':case '红宝石':case '紫晶':
  if(object==='冰晶')facet(0,0,11,35,PI/2,P,W)
  else{
   symbol('M-27 -8L-14 -22H13L28 -8 0 26Z',paint(P),G,2)
   symbol('M-27 -8H28 M-14 -21L-10 -8 0 26 10 -8 13 -22 M-10 -8L0 -22 10 -8',null,W,1.2)
   glint(12,-10,10,t)
  }
  break
 case '折扇':
  push(0,15)
  for(let i=-5;i<=5;i++){
   push(0,0,i*.225)
   symbol('M0 0L-5 -34Q0 -41 5 -34Z',i%2?P:G,W,.9)
   line(0,0,-4,-31,1.3,'#6d4031');pop()
  }
  coin(0,0,4);pop();break
 case '金蝶':wing(0,0,29,0,t*12+1,G,W);break
 case '金币':case '饼干':
  push(0,0,0,object==='饼干'?1:.4+.6*abs(cos(7*t)),1)
  coin(0,0,25,object==='金币'?'#d78418':'#b76834');circle(0,0,21,G,3)
  if(object==='饼干'){for(let i=0;i<11;i++){let d=dice[i];ellipse((d[1]-.5)*30,(d[3]-.5)*29,2.65,3,'#412117')}}
  else gem(0,0,17,5,-1.57,G,W)
  pop();break
 case '金星':case '蓝星':case '星芒':case '双星':
  if(object==='双星'){gem(-11,-4,21,5,t,'#53d6ff',W);gem(11,4,21,5,-t,P,W)}
  else gem(0,0,31,object==='金星'?5:6,-PI/2+t*.86,object==='金星'?G:P,W);break
 case '王冠':symbol('M-29 -15L-13 -2 0 -24 13 -2 29 -15 20 17H-20Z',paint(G),W,2);line(-20,21,20,21,4,G);diamond(0,3,6,11,P,W);break
 case '日冕':case '太阳':
  fans(12,j=>diamond(0,20,j%2?3:5,j%2?7:13,j%2?G:P),t*1.5)
  coin(0,0,14,radial(0,0,14,W,G,P));break
 case '雪花':ice(30,t,P,W);break
 case '羽笔':feather(-15,21,-2.52,.41,1);break
 case '星盘':case '轨道':
  for(let i=0;i<3;i++){push(0,0,t+i*PI/3,1,.38);circle(0,0,31,i?P:G,2.1);pop()}
  gem(0,0,14,4,.16,G,W);break
 case '琴弦':for(let i=-2;i<=2;i++){line(-31,7*i,31,7*i,2,i?P:G);glint(21*sin(t*7+i),i*7,6,0,W)}break
 case '青叶':symbol('M-21 19Q-23 -22 25 -24 Q26 22 -21 19Z','#4eb283','#d1ffa2',2);line(-29,26,16,-17,2,W);break
 case '推子':for(let j=-1;j<=1;j++){let dy=sin(11*t+3*j)*16;line(16*j,-26,16*j,26,5,P);line(j*16-6,dy,j*16+6,dy,7,W)}break
 case '酒盏':
  symbol('M-28 -10Q-16 17 0 17Q19 17 28 -10Z',paint(P),W)
  ellipse(0,-9,28,8,G);ellipse(0,-9,22,5,'#a30844')
  line(-12,19,12,19,4,G);break
 case '血月':case '鬼角':
  if(object==='血月')symbol('M15 -29A32 32 0 1 0 30 14Q-23 21 15 -29Z',paint(P),W)
  else for(const sign of [-1,1]){push(0,0,0,sign,1);symbol('M7 0Q24 -3 19 -33Q40 -10 16 8Z',paint(P),W);diamond(11,14,9,3,G);pop()}
  break
 case '纸箱':symbol('M-28 -12L-8 -23 28 -16 28 13 7 24 -28 19Z','#bf8656',G)
  symbol('M-28 -12L8 -7 28 -16M8 -7L7 24 M-11 -20L18 -12',null,'#59384a',2)
  line(-19,7,-6,9,4,B);break
 case '鼓槌':for(let k of [-1,1]){line(-21*k,26,18*k,-22,5,G);coin(18*k,-22,5,W)}break
 case '鼓面':symbol('M-28 -9V12Q0 32 28 12V-9Z',P,G);ellipse(0,-8,28,12,W);ellipse(0,-8,22,9,G)
  for(let i=-2;i<=2;i++)line(i*10,4,i*10,16,1.4,W);break
 case '星眸':symbol('M-34 0Q0 -34 34 0Q0 34 -34 0Z',B,G);coin(0,0,14,P);gem(0,0,14,6,t,W,G);break
 case '准星':circle(0,0,21,G,2);fans(4,()=>diamond(18,0,16,3,P),0);glint(0,0,7,.4,W);break
 case '聚光灯':symbol('M-24 -11H12L30 -20V20L12 11H-24Z',paint(P),G);ellipse(28,0,5,19,W);break
 case '泪滴':symbol('M0 -31C-7 -12 -24 4 -19 15Q0 38 18 13C22 -4 10 -9 0 -31Z',lin(0,-30,0,23,W,'#61daff',P),W);glint(-9,7,7,0,W);break
 case '信号':for(let i=0;i<3;i++)circle(0,15,11+i*10,i===1?P:G,4,PI*1.23,PI*1.77);coin(0,17,4,W);break
 case '胶片':box(-32,-15,64,30,B);box(-26,-9,52,18,P);for(let k of [-1,1])for(let j=0;j<7;j++)box(-29+j*9,12*k-1.5,4,3,W);break
 case '羽风':fans(3,()=>arcBlade(.1,29,20,P,W),t*2);break
 case '护盾':symbol('M0 -26Q12 -17 24 -17Q26 16 0 30Q-26 16 -24 -17Q-14 -17 0 -26Z',paint(P),G,2);glint(0,0,19,0,W);break
 case '面具':push(0,0,0,.42);symbol('M-68 -42Q0 -18 68 -42Q70 45 0 73Q-70 42 -68 -42Z',paint(P),G,3);symbol('M-51 -16Q-34 8 -7 4Q-32 -16 -51 -16 M51 -16Q34 8 7 4Q32 -16 51 -16',B,W);pop();break
 default:motif(a.style,29,t,false,a.id)
 }
 pop()
}



// All coordinates are projected by StageRenderer. The clock is the same one used for damage labels.
function traceArc(q,from,to,w,P,G){
 if(to-from<.003)return
 const path=new Path2D(),n=16
 for(let i=0;i<=n;i++){const [x,y]=cubic(q,mix(from,to,i/n));if(i)path.lineTo(x,y);else path.moveTo(x,y)}
 c.strokeStyle=P+'46';c.lineWidth=w*2.6;c.stroke(path)
 c.strokeStyle=P;c.lineWidth=w;c.stroke(path)
 c.strokeStyle=G;c.lineWidth=max(.86,w*.24);c.stroke(path)
}
function scoreMove(a,plan,ms,base,focus,heroHeight){
 const {role,primary:P,gold:G,grade}=a.style
 const {verb:V,object:O,count:n}=a.line
 const ult=a.ult,small=grade==='basic',t=ms*.001,hit=a.hit*.001,age=t-hit
 const K=ult?1.27:small?.66:1,W='#fff9e4',dark='#120d29'
 const duration=a.length*.001,decay=duration-hit
 const span=max(.09,min(ult?.87:.66,decay*.93))
 const u=step(hit-min(.54,hit),hit,t),r=out(u),q=step(0,span,age)
 const f=gate(hit-min(.57,hit),hit-min(.18,hit*.54),hit+.27*span,hit+span,t)
 const drift=sin(t*6),a0=plan.models.get(plan.source)
 const target=plan.models.get(plan.primary)
 const hitPoint=plan.aim||target?.point||focus
 const strike=plan.strikes.find(h=>h.actor===plan.source&&!h.miss)
 const destination=target?.point||strike?.target?.point||hitPoint
 const support=plan.buffs.find(b=>b?.unit!==plan.source)?.point||hitPoint
 const from=a0?.point||base,sx=from.x,sy=from.y-heroHeight*.57
 const scaled=clampSize=>min(1.28,max(.72,clampSize||1))
 const sc=scaled(hitPoint.scale),eco=a.eco
 const X=hitPoint.x,Y=hitPoint.y,tx=destination.x,ty=destination.y-58*scaled(destination.scale)
 const over=plan.marks.find(m=>m.point&&!m.burst)?.point
 const M=over||hitPoint
 const N=eco?min(n,5):n
 const color=i=>role==='eriri'||role==='izumi'?['#ff4569','#ffce41','#3ec9ff'][i%3]:i%2?G:P
 const bloom=(x,y,k,v,shade=P)=>{
   if(v<.005)return
   glow(x,y,k*2.1,k*1.4,shade,.81*v);glow(x,y,k,k,G,.65*v)
   glint(x,y,k*.76*v,t*.45,W)
 }
 function floorSeal(x,y,z,h=t,m=f){
   if(z<1||m<.002)return
   push(x,y,0,1,.415,m)
   ellipse(0,0,z,z,radial(0,0,z,P+'18','#160f32b0',P+'4a'))
   circle(0,0,z+3,P,3);circle(0,0,z,G,1.5);circle(0,0,z*.72,P,2)
   c.rotate(h)
   for(let i=0;i<6;i++){
    c.rotate(TAU/6)
    circle(0,0,z*.86,i%2?G:W,2.5,.13,.88)
    diamond(z*.87,0,z*.195,3.7,G)
   }
   pop()
 }
 function item(x,y,l,j=0,w=O,opacity=1){emblem(a,x,y,l*K*sc,t,j,w,opacity)}
 function shardRing(x,y,radius,count,amp,object=O,offset=0){
  if(amp<.01)return
  for(let i=0;i<count;i++){
   const h=i*TAU/count+offset
   item(x+cos(h)*radius,y+sin(h)*radius*.57,14+5*sin(h)**2,h*.33,object,amp)
  }
 }
 function spray(x,y,dt,d,amt=14){
   if(dt<0||dt>.65)return
   for(let i=0;i<(eco?Math.ceil(amt*.5):amt);i++){
     const [k,l,v,w,j]=dice[i+35],u=step(0,.36+.26*j,dt)
     if(u>=1)continue
     const b=k*TAU,r=d*(.33+.67*w)*out(u),dx=x+cos(b)*r,dy=y+sin(b)*.63*r-95*u+131*u*u
     push(dx,dy,b+u*2,1,1,1-u*u)
     if(['yui','izumi','iroha'].includes(role)&&i%2)petal(0,0,6+l*4,u*3,color(i),W)
     else if(['saki','yukino','haruno','frill'].includes(role))facet(0,0,2+l*4,4+v*14,u,P,G)
     else if(i%4===0)glint(0,0,6+7*l,u,G)
     else diamond(0,0,(6+19*v)*(1-u*.83),1.75,i%2?W:color(i))
     pop()
   }
 }
 function flight(x,y,v,bend=86,j=0,obj=O,radius=23,start=[sx,sy]){
   if(v<.004||v>1.35)return
   const [x0,y0]=start,trail=[x0,y0,mix(x0,x,.32),y0-bend,mix(x0,x,.72),y-bend*.98,x,y]
   const tail=sat(v-.48),p=sat(v),[a,b]=cubic(trail,p),[c,d]=cubic(trail,p-.005)
   const k=1-s(1,1.35,v)
   alpha(k,()=>{
    traceArc(trail,tail,p,6*K,color(j),W)
    glow(a,b,48,43,color(j),.8)
    item(a,b,radius,Math.atan2(b-d,a-c),obj)
    glint(a,b,13,t,G)
   })
 }
 function ray(x,y,xx,yy,width,accent=P){
   const d=Math.hypot(xx-x,yy-y)
   if(d<1)return
   push((x+xx)/2,(y+yy)/2,Math.atan2(yy-y,xx-x))
   glow(0,0,d*.68,37*K,accent,.91)
   diamond(0,0,d*.62,width,accent);diamond(0,0,d*.53,width*.44,G);diamond(0,0,d*.52,width*.16,W)
   pop()
 }
 function sword(x,y,rad,theta,j,a1=1){
   push(x,y,theta,rad/100,rad/100,a1)
   glow(4,-5,115,59,P,.57)
   path('M-112 19Q-8 -60 109 -12Q2 -35 -112 19Z',lin(-110,0,110,0,P+'12',color(j),G,W),G,1.4)
   path('M-81 5Q-9 -43 109 -12Q7 -33 -81 5Z',W)
   path('M-90 18Q-28 -22 75 -12',null,G,1.5)
   glint(93,-15,17,t,W);pop()
 }
 // Actual strike positions take priority over decorative repetitions.
 for(let i=0;i<min(eco?4:9,plan.strikes.length);i++){
   const h=plan.strikes[i],p=h.target?.point
   if(!p||h.miss||h.actor!==plan.source)continue
   const dt=(ms-a.lead-h.at-(h.at>plan.first?plan.freeze:0))*.001
   if(dt<0||dt>.42)continue
   const y=p.y-53*(p.scale||1)
   bloom(p.x,y,35*K,bell((dt-.028)/.09))
   if(i||!f)spray(p.x,y,dt,76*K,8)
   if(h.at!==plan.impact&&/连斩|连击|贯穿|反切|交斩/.test(V))sword(p.x,y,82*K,(i%2?1:-1)*.56,i,1-s(.02,.25,dt))
 }
 if(!f)return
 push(0,0,0,1,1,min(1,f*1.2))
 c.lineCap='round';c.lineJoin='round'
 const wave=(u+q),front=out(q),a1=1-s(.08,.84,q)
 if(!ult&&!small&&!eco){
    push(sx,sy,-t,1,1,.49*(1-s(.01,.26,age)))
    motif(a.style,27+9*r,t,false,a.id)
    pop()
 }
 switch(V){
 case '弧弹':case '光箭':case '连弹':case '散射':case '泼洒':case '传递':{
   const d=V==='传递'?support:destination
   for(let i=0;i<N;i++){
    const j=i-(N-1)*.5,target=plan.strikes[i]?.target?.point||d
    const fan=V==='散射'||V==='泼洒'
    flight(target.x+(fan?j*22:0),target.y-54+(fan?j*6:0),u+age*(age>0?3:0)-i*.34/N,V==='光箭'?13:62+j*49,i,O,small?19:24)
   }
   if(V==='泼洒')for(let i=0;i<11;i++){
     const [b,k,l]=dice[i]
     push(tx+cos(b*TAU)*front*101,ty+sin(b*TAU)*front*62,b*6,1,1,q)
     ellipse(0,0,6+k*12,4+l*6,color(i));pop()
   }
   if(V==='光箭'&&r>.52)ray(tx-80*(1-front),ty+20,tx+54*front,ty-14,5)
   spray(d.x,d.y-50,age,114*K,small?8:19)
   break
 }
 case '挥斩':case '连斩':case '反切':case '交斩':case '截击':case '低扫':case '刺击':case '跟进':case '贯穿':case '断裂':case '旋斩':{
   const stab=/刺击|贯穿|跟进/.test(V),cross=V==='交斩',spin=V==='旋斩',back=V==='反切'
   const count=cross?2:spin?max(2,N):N
   const cx=tx,cy=V==='低扫'?ty+46:ty
   if(V==='截击'||V==='跟进')floorSeal(cx,cy+58,72*r,t*.6)
   if(V==='截击')for(let k of [-1,1]){line(cx+80*k,cy-44,cx+32*k,cy+44,4,P);glint(cx+80*k,cy-44,13,t,W)}
   if(stab){
    const start=plan.tracks.find(m=>m.unit===plan.source)?.points?.[0]||base
    const angle=Math.atan2(cy-(start.y-68),cx-start.x)
    const dx=cos(angle),dy=sin(angle)
    for(let i=0;i<N;i++){
     const off=(i-(N-1)*.5)*23
     const x=mix(start.x,cx,r)+(front*105+23)*dx,y=mix(start.y-70,cy,r)+(front*105+23)*dy+off
     ray(mix(start.x,x,front*.62),mix(start.y-70,y,front*.62)+off,x,y,13*K,color(i))
     item(x,y,34,angle)
    }
   }else for(let i=0;i<count;i++){
     const b=wave-i*(cross?.08:.51/count),e=gate(.12,.77,1.19,1.75,b)
     if(!e)continue
     let theta=spin?i*TAU/count+t*5:V==='低扫'?.04:back?-.71+i*1.23:V==='断裂'?1.31+i*.45:(i%2?1:-1)*.57
     const k=(s(.14,1.28,b)-.54)*138*(back?-1:1)
     const px=cx+cos(theta)*k,py=cy+sin(theta)*k
     sword(px,py,(spin?128:111)*K,theta,i,e)
     if(!spin||i===0)item(px+cos(theta)*54*K,py+sin(theta)*54*K-17*K,22,theta,O,e*.86)
   }
   if(V==='断裂')shardRing(tx,ty,106*front,6,q,O,t)
   spray(cx,cy,age,139*K);break
 }
 case '隐步':case '迅步':case '换位':case '闪现':case '镜像':case '换幕':{
   const tr=plan.tracks.find(m=>m.unit===plan.source)
   const p=tr?.points?.[0]||base,d=tr?.points?.at(-1)||hitPoint
   const self=Math.hypot(d.x-p.x,d.y-p.y)<35
   const width=self?91:0,k=V==='换位'||V==='换幕'?1:-1
   for(const sign of [-1,1]){
    const start=[p.x-sign*width,p.y-54],xx=d.x+width*sign,yy=d.y-54
    flight(xx,yy,wave,sign*(V==='迅步'?33:86),sign+1,O,28,start)
    if(V==='换幕'||V==='镜像'||V==='隐步')item(d.x+sign*72*(1+front),d.y-94+drift*7,41,k*sign*.21,O,.8*a1)
    if(V==='迅步'||V==='闪现')sword(sx-38*sign,sy+29*sign,82,sign*.24,0,.75)
   }
   if(V==='换位'||V==='换幕')floorSeal(p.x,p.y,84*r,t*2)
   if(V==='隐步')item(d.x,d.y-109,48,-.26,O,.93)
   floorSeal(d.x,d.y,83*r*(1+.26*front),-t*2)
   spray(d.x,d.y-38,age,130);break
 }
 case '震拳':case '连击':case '升击':case '震地':case '圣裁':case '星坠':{
   const high=V==='升击',fall=V==='圣裁'||V==='星坠',land=V==='震地',cy=land?Y-25:ty,cx=land?X:tx
   if(fall||land)floorSeal(cx,cy+36,(73+98*front)*r,t)
   for(let i=0;i<N;i++){
    const fist=V==='连击'||V==='震拳'
    let w=wave-(fist?.9:.45)*i/N,z=out(sat(w)),side=i%2?1:-1
    if(fist){
      const a1=gate(.27,.7,1.03,1.34,w)
      if(a1<=0)continue
      const dir=sx>cx?-1:1,dy=(i-(N-1)*.5)*24
      const d=step(.29,1.06,w),dx=dir*mix(-156,9,out(d))
      push(cx+dx,cy+dy*(2-d),side*(.31-.17*d),dir,1,a1)
      glow(-34,0,99,36,P,.66)
      for(let j=-2;j<=2;j++)diamond(-57-abs(j)*13,j*10,49+13*sin(i+j),j?1.5:5,j?G:W)
      if(role==='shizuka'){
        push(3,0,0,.47,1)
        circle(0,0,41+17*d,G,2.4,-1.35,1.84)
        circle(0,0,39+9*d,W,3.5,-.66,1.26)
        pop()
      }
      item(-9,0,26+6*d,.2*side,O,.92)
      glint(12,3,19*d,.2,W)
      pop()
      continue
    }
    let dx=fall?(i-(N-1)/2)*49:high?0:(z-1)*124*side
    let dy=fall?(z-1)*219:high?(1-z)*125-front*123:land?-119*(1-z):side*(1-z)*36
    if(fall||high)ray(cx+dx,cy+(fall?-210:75),cx+dx,cy+dy,13*K)
    item(cx+dx,cy+dy,33,high?q*.77:side*(.23-.12*z),O,1-s(1.10,1.64,w))
   }
   push(cx,cy,0,1,land?.42:1)
   for(let j=0;j<3;j++)if(q>j*.15)circle(0,0,(land?208:123)*K*out(step(.15*j,1,q)),j%2?P:G,6-j*1.7)
   pop();spray(cx,cy,age,151*K,22);break
 }
 case '射线':case '反射':case '折射':case '光炮':case '连线':case '牵线':case '导向':case '双生':{
   if(a.id==='skill-ebina-dual-storyboard'){
     // The two bound partners hold the constellation. Keep endpoints on their
     // projected feet even if the camera or view scale changes.
     const pair=a.partners??=(plan.source.ebinaPair||[]).map(n=>plan.models.get(plan.units.get(n))).filter(m=>m?.point&&m.unit?.当前资源?.生命>0)
     if(pair.length===2){
       const [l,b]=pair.map(m=>({...m.point,y:m.point.y-55*m.point.scale}))
       const dx=b.x-l.x,dy=b.y-l.y,sep=max(1,Math.hypot(dx,dy)),lift=min(73,sep*.29)
       const cx=(l.x+b.x)/2,cy=(l.y+b.y)/2
       for(let i=0;i<2;i++){
         const p=i?b:l,sign=i?1:-1,k=out(step(0,.86,u))
         floorSeal(p.x,p.y+55*p.scale,53*k,sign*t)
         item(p.x,p.y,36*k,t*sign,'星盘')
         const bend=lift*sign*(1-k*.68)
         const arc=[p.x,p.y,mix(p.x,cx,.34)-dy/sep*bend,mix(p.y,cy,.34)+dx/sep*bend,mix(p.x,cx,.78)-dy/sep*bend,mix(p.y,cy,.78)+dx/sep*bend,cx,cy]
         traceArc(arc,0,k,5.5,i?P:G,W)
         const [x,y]=cubic(arc,k)
         if(u<.95)item(x,y,19,.52*sign,'羽笔')
       }
       const pulse=bell(age/.116)
       if(u>.57){
         alpha(step(.57,1,u),()=>ray(l.x,l.y,b.x,b.y,5+12*pulse))
         const count=min(eco?4:8,Math.ceil(sep/60)+1)
         for(let i=1;i<count;i++){
           const s=i/count
           glint(mix(l.x,b.x,s),mix(l.y,b.y,s),6+10*pulse,t+i,G)
         }
       }
       bloom(cx,cy,55,pulse);spray(cx,cy,age,91)
       break
     }
   }
   const special=V==='导向'||V==='牵线'||V==='连线',d=special?support:destination
   const xx=d.x,yy=d.y-61
   let px=sx,py=sy
   const ref=V==='反射'||V==='折射',duet=V==='双生'
   const points=ref?(strike?.refracted||[]):[]
   const targets=plan.marks.filter(m=>m.point&&m.kind==='drum')
   if(targets.length>=2){px=targets[0].point.x;py=targets[0].point.y-42}
   const end=targets[1]?.point,ex=end?.x??xx,ey=end?end.y-42:yy
   const near=Math.hypot(px-ex,py-ey)<45
   if(near){px-=104;py-=17}
   if(ref){
    const count=min(4,points.length||max(N-1,1))
    for(let i=0;i<=count;i++){
     const x=i===count?ex:points[i]?.x??mix(sx,ex,(i+1)/(count+1)),y=i===count?ey:points[i]?points[i].y-57:mix(sy,ey,(i+1)/(count+1))+(i%2?35:-104)
     const v=s(i/(count+1),(i+1)/(count+1),u)
     if(v>0){
       if(V==='折射')bolt(px,py,mix(px,x,v),mix(py,y,v),i+floor(t*23),P,G)
       else if(role==='yukino'){
        for(const side of [-1,1]){
         const path=[px,py,px+(x-px)*.3,py+42*side,x+(px-x)*.32,y+54*side,x,y]
         traceArc(path,0,v,6,side>0?P:'#6f8aff',W)
         const [hx,hy]=cubic(path,v)
         item(hx,hy,19,Math.atan2(y-py,x-px),'冰晶')
        }
       }else ray(px,py,mix(px,x,v),mix(py,y,v),8)
       item(x,y,28*v,.14+i)
     }
     px=x;py=y
    }
   }else if(duet||special){
    for(let sign of [-1,1]){
     const d=near?ex+86:ex
     const path=[px,py,px+32,py+sign*91,d-53,ey+sign*69,d,ey]
     traceArc(path,front*.57,r,4.5,color(sign+1),G)
     const [i,j]=cubic(path,sat(wave*.72))
     item(i,j,duet?36:23,sign*.21,O)
    }
    if(V==='导向')for(let i=0;i<4;i++){let m=(i+u)/5;glint(mix(px,ex,m),mix(py,ey,m),14,-.13,G)}
   }else{
    ray(px,py,mix(px,ex,r),mix(py,ey,r),V==='光炮'?38:10)
    item(px,py,V==='光炮'?57:31,t)
   }
   bloom(ex,ey,58*K,bell(age/.12));spray(ex,ey,age,120);break
 }


 case '护幕':case '修补':case '治愈':case '鼓舞':case '净化':case '光环':case '契约':case '赌注':case '觉醒':case '标注':case '眩光':case '垂泪':case '小酌':case '畅饮':{
   const mark=V==='标注'||V==='眩光'||V==='垂泪',shield=V==='护幕'||V==='修补',drink=V==='小酌'||V==='畅饮'
   const p=mark?destination:support,x=p.x,y=p.y
   const A=V==='觉醒'||V==='鼓舞'||V==='光环'
   if(Math.hypot(x-sx,y-from.y)>85)flight(x,y-76,wave,91,0,O,22)
   floorSeal(x,y,(A?109:74)*r,t)
   if(shield){
    push(x,y-76,0,r,r)
    ellipse(0,0,78,104,radial(0,0,104,P+'0a',P+'0f',G+'88'))
    for(const sign of [-1,1]){
     push(0,0,0,sign,1)
     path('M0 -101 Q43 -80 76 -84 Q81 41 0 95',null,P,6)
     path('M0 -101 Q43 -80 76 -84 Q81 41 0 95',null,W,1.7)
     if(V==='修补')for(let j=0;j<6;j++)line(28+j*6,-23+9*j,40+j*6,-33+9*j,2.5,G)
     glint(75,-80,16,t);pop()
    }
    pop()
   }else if(A||V==='净化'){
    const h=front*150+24
    push(x,y-h,0,1,.3);circle(0,0,88*r,G,5);circle(0,0,80*r,P,2.4);pop()
    for(let i=0;i<10;i++){let dx=75*sin(i*2.4),z=((t*1.53+i*.081)%1);line(x+dx,y-z*143,x+dx,y-z*143-24,2,color(i))}
   }else if(V==='治愈'){
    for(let i=0;i<6;i++){
     const a=t*3.8+i*TAU/6,k=(u*.35+q*.65+i*.17)%1
     const xx=x+71*cos(a),yy=y-162*k+18*sin(a)
     push(xx,yy,0,1,1,sin(k*PI));line(-8,0,8,0,4,G);line(0,-8,0,8,4,W);pop()
    }
   }else if(drink){
    for(let j=0;j<8;j++)ellipse(x+44+sin(j*6.7)*29,y-146+sin(t*4+j)*41,3,4,G)
   }else if(V==='眩光'){
    for(let i=0;i<7;i++){push(x,y-77,t+i*TAU/7);diamond(75,0,65*r,5,G);pop()}
   }else if(V==='垂泪')for(const s1 of [-1,1])item(x+43*s1,y-172+144*front,17,0)
   else if(V==='契约'||V==='赌注')shardRing(x,y-75,79*r,N,.93,O,t*3)
   const px=drink?x+41:x,py=shield?y-27:drink?y-114:y-(mark?100:107)-32*r-17*front
   item(px,py,(shield?33:41)*r,drink?-.82*wave:-.12*drift)
   bloom(px,py,34,bell(age/.113))
   if(plan.buffs.length>1)for(const b of plan.buffs.slice(0,eco?3:6)){
    if(!b.point||b.point===p)continue
    const {x:px,y:py}=b.point
    floorSeal(px,py,56*r,t,.78);item(px,py-86-40*front,22,0,O,.86)
   }
   spray(x,y-77,age,92,11);break
 }
 case '冰环':case '碎裂':case '十字':case '雷场':case '锁定':case '扫描':case '扩散':{
   const x=X,y=Y-52,iceRing=V==='冰环',electric=V==='雷场',lock=V==='锁定'||V==='扫描'
   const d=lock?115-r*62:iceRing?71*r+113*front:86*r+55*front
   if(!ult)flight(x,y,wave,52,0,O,24)
   if(lock){
    push(x,y,-t,1,1)
    circle(0,0,d,P,3.2);circle(0,0,d+8,G,1.8)
    for(let i=0;i<4;i++){c.rotate(PI/2);diamond(d,0,24,4,W);circle(0,0,d+16,G,4,.21,1.29)}
    pop()
    if(V==='扫描')ray(x-88,y+128*(wave-1),x+88,y+128*(wave-1),4)
    item(x,y,29*r,0,O,.92)
   }else{
    floorSeal(x,Y,d,-t*.74)
    const m=V==='十字'?4:max(5,N)
    for(let i=0;i<m;i++){
     const h=i*TAU/m+(V==='十字'?0:t*.8)
     const u=x+cos(h)*d,v=y+sin(h)*d*.75
     if(electric)bolt(u,v-129,u+14*drift,v,i+floor(24*t),P,W)
     if(V==='十字')ray(x,y,u,v,9)
     item(u,v,(iceRing?32:27)*r,h,O,V==='碎裂'?1-q:1)
    }
    if(V==='扩散')for(let i=0;i<3;i++)circle(x,y,158*((wave+i/3)%1),color(i),3)
    if(V==='碎裂'||iceRing)item(x,y,52*r,t,O,a1)
   }
   spray(x,y,age,171*K,28);break
 }
 case '花雨':case '星雨':case '炎雨':case '蝶群':case '扇击':case '旋风':{
   const fan=V==='扇击'||V==='蝶群',tornado=V==='旋风',m=max(4,N)
   const x=X,y=Y-51
   if(fan||tornado)item(sx+33,sy,44,-.83+wave*1.46,O)
   for(let j=0;j<m;j++){
    const g=dice[j+9],h=j*TAU/m,p=step(.59*j/m,1+.5*j/m,wave)
    if(fan)flight(x+cos(h)*85,y+sin(h)*56,p*1.26,67+sin(h)*109,j,a.style.role==='iroha'?'金蝶':O,20)
    else if(tornado){
     const u=h+t*7
     item(x+cos(u)*(45+96*p),Y-173*p+sin(u)*41,28,u)
    }else{
     const px=x+mix(-133,133,(j+.5)/m)+49*(1-p),py=y-227*(1-p)+g[1]*79
     push(px,py,.24);diamond(0,-51,4,70,color(j));pop()
     item(px,py,22+g[2]*14,t+h,O,sin(PI*p))
     if(p>.76)bloom(px,py,43,sin(p*PI))
    }
   }
   if(!fan)floorSeal(x,Y,137*r,t*.6)
   spray(x,y,age,145*K,18);break
 }
 case '弦击':case '声波':case '增幅':case '静场':case '斥力':case '牵引':{
   const inward=V==='牵引',amp=V==='增幅',damp=V==='静场',outward=V==='斥力'
   const x=amp?sx:X,y=amp?from.y:Y
   const d=amp?90:damp?127:inward?180-119*front:84*r+118*front
   const centerX=x,centerY=y-69
   floorSeal(x,y,d,t*.53)
   if(V==='弦击'||V==='声波'){
    for(let j=0;j<min(6,N+2);j++){
     c.beginPath()
     for(let i=0;i<=46;i++){
      const v=i/46
      c.lineTo(mix(sx,x,v),mix(sy,centerY,v)+(j-1)*9+sin(v*35-t*32+j)*sin(v*PI)*32*r)
     }
     c.strokeStyle=color(j);c.lineWidth=2.7;c.stroke()
    }
    for(let i=0;i<3;i++)circle(x,centerY,109*((wave+i/3)%1),i%2?P:G,3.2)
   }else if(amp||damp){
    const bars=7+N*2
    for(let j=-bars;j<=bars;j++){
     const h=(9+abs(sin(t*17+j*.64))*(amp?26+N*12:63))*(damp?1-.93*s(.7,1.48,wave):r)
     box(x+j*7,y-62-h/2,4,h,color(abs(j)))
    }
    if(damp)ray(x-115,y-62,x+115,y-62,2.5)
   }else{
    for(let i=0;i<6;i++){
     const theta=i*PI/3+t,dx=cos(theta)*d,dy=sin(theta)*.47*d
     push(x+dx,y+dy,theta+(inward?PI:0),1,1)
     path('M-18 -14L12 0L-18 14L-6 0Z',G,P,2);pop()
    }
    if(outward)glow(x,y,172,56,P,.8)
   }
   item(centerX,centerY+((damp||amp)?-44:0),39*r,drift*.17)
   spray(x,y-60,age,120*K);break
 }
 case '召唤':case '构阵':case '盖印':case '展卷':case '绽放':case '花田':case '舞台':case '聚光':case '独幕':{
   const x=M.x,y=M.y,show=V==='舞台'||V==='聚光'||V==='独幕',plant=V==='花田'||V==='绽放'
   const z=(V==='召唤'?76:120)*r
   floorSeal(x,y,z,t)
   if(show){
    for(let i=-1;i<=1;i++){
     const high=x+i*129+drift*64
     c.beginPath();c.moveTo(high,y-240);c.lineTo(x-62+i*19,y);c.lineTo(x+62+i*19,y);c.closePath()
     c.fillStyle=lin(high,y-240,x,y,color(i+1)+'b5',P+'44',G+'00');c.fill()
     glint(high,y-240,17,t,W)
    }
    if(a.id==='kana-active-08')for(const m of plan.buffs){
      if(!m.point||!m.unit?.nextBoost?.encore||m.unit===plan.source||m.unit.阵营!==plan.source.阵营)continue
      const {x:bx,y:by}=m.point,h=scaled(m.point.scale),k=out(step(.12,.99,u))
      if(k<=.01)continue
      const bx0=bx+(x-bx)*.28,by0=by-182*h
      c.beginPath();c.moveTo(bx0,by0);c.lineTo(bx-37*k*h,by);c.lineTo(bx+37*k*h,by);c.closePath()
      c.fillStyle=lin(bx0,by0,bx,by,G+'ba',P+'52',G+'04');c.fill()
      floorSeal(bx,by,51*h*k,t)
      item(bx0,by0,22*h*k,drift*.12,'星芒',.93)
      if(!eco)bloom(bx0,by0,19*h,bell(age/.115),G)
    }
   }else if(V==='展卷'){
    push(x,y-71,0,r,1)
    box(-116,-41,232,81,lin(-112,0,110,0,G,W,G))
    for(let i=-9;i<10;i++){line(i*11,-27,i*11,23+6*sin(i),2,'#6c2941')}
    for(let k of [-1,1])item(k*121,0,46,0)
    pop()
   }else if(V==='构阵'||V==='花田'){
    for(let j=0;j<min(9,plan.polygons.length);j++){
     const pts=plan.polygons[j]
     if(!pts[0]||!pts[2])continue
     item((pts[0].x+pts[2].x)/2,(pts[0].y+pts[2].y)/2-r*26,19*r,t,O,.78)
    }
   }
   if(N!==1||plant)shardRing(x,y-56,99*r,max(N,4),.92,role==='izumi'?'樱瓣':O,t*(plant?2:1.5))
   if(V==='召唤')flight(x,y-25,wave,106,0,O,21)
   item(x,y-35-(V==='盖印'?127*(1-r):r*48),49*r,drift*.16)
   spray(x,y-52,age,142*K,21);break
 }
 default:throw new Error('未定义演出 '+V)
 }
 // A second beat tied to the character's own tool or movement. Keep damage labels above the focal point clear.
 if(!small&&!ult){
   const w=gate(-.19,-.056,.1,.38,age),strip=1-s(.04,.33,age)
   const reach=out(step(-.18,.17,age))
   const roleTarget=plan.primary?destination:hitPoint
   const x=roleTarget.x,y=roleTarget.y-56,m=eco?3:6
   const sign=x<sx?-1:1
   const sweep=(l,rot,v,col=P)=>{
    push(x,y,rot,l/100,l/100,v)
    path('M-117 27 C-87 -48 -13 -67 115 -14 C-21 -48 -79 -38 -117 27Z',lin(-114,0,117,0,col+'00',col,G,W),G,.9)
    pop()
   }
   if(w>.003){
    push(0,0,0,1,1,w)
    switch(role){
     case 'eriri':{
      // Wet strokes split into three pigments, then spread into tapered droplets.
      for(let i=-1;i<=1;i++){
       const j=i+1,xx=x+73*i,yy=y+13+24*abs(i)
       const bend=[sx,sy,sx+sign*68,sy-92+i*63,x-sign*127+i*51,y-125+i*83,xx,yy]
       const v=s(-.24+j*.036,.05+j*.03,age)
       if(v)traceArc(bend,front*.88,v,4+2*j,color(j),W)
       if(q>0){
         push(xx,yy,1.5*i+q,.97,1,.85*a1)
         for(let k=0;k<m;k++){
          c.rotate(TAU/m)
          ellipse(0,-21-31*front,3+3*dice[k][3],6+14*dice[k][1],color(j))
         }
         pop()
       }
      }
      break
     }
     case 'megumi':
      if(/连斩|反切|贯穿/.test(V)){
       const h=s(-.083,.13,age)
       const bend=[x-sign*116,y+54,x-sign*132,y-49,x+88*sign,y-78,x+146*sign,y+4]
       traceArc(bend,front*.6,h,2.8,'#c7afff',W)
       for(let k=0;k<3;k++){
         const b=step(k*.17,.64+k*.15,h),[i,j]=cubic(bend,b)
         item(i,j,18,-1.2+.94*b,'银匕',sin(PI*b)*.85)
       }
      }
      break
     case 'izumi':{
       const colorSet=['#ffb5c7','#87ffdf','#ffe786']
       for(let i=0;i<m+2;i++){
        const z=i*2.4,v=(i*.137+t*.94)%1
        const dx=x+cos(z+v)*128,dy=y+sin(z+v)*45-133*v+74
        petal(dx,dy,9+4*dice[i][1],z+v*5,colorSet[i%3],W)
       }
       break
     }
     case 'michiru':{
       const ends=plan.tracks[0]?.points
       const a=ends?.[0]||base,b=ends?.at(-1)||roleTarget
       let dx=b.x-a.x,dy=b.y-a.y
       if(Math.hypot(dx,dy)<50){dx=176;dy=28}
       const t0=front*.65
       for(let j=-1;j<=1;j+=2){
        const ax=a.x+dx*t0,ay=a.y-55+dy*t0+j*12
        bolt(ax,ay,a.x+dx*r,a.y-53+dy*r+j*39*(1-front),43+floor(t*25)+j,j<0?'#6377ff':P,j<0?'#accaff':W)
       }
       break
     }
     case 'shizuka':{
       if(O!=='铁拳')break
       push(x,y,.16,.58,1,strip)
       for(let k=0;k<3;k++)circle((k-1)*55,0,32+reach*(50+k*11),k%2?G:P,3.3-k*.64,-1.53,1.6)
       pop()
       if(age>=0)for(let j=0;j<m+3;j++){
        const a=-1.07+j*2.15/(m+2)
        push(x,y,sign>0?a:a+PI,1,1,a1)
        diamond(46+reach*99,0,39-11*cos(j*3),j%2?3:1.7,j%2?W:G)
        pop()
       }
       break
     }
     case 'haruno':{
       const mirrors=plan.mirrors||[]
       if(V==='碎裂'||V==='镜像'||V==='反射'){
        for(const k of [-1,1]){
         push(x+k*(74+reach*59),y-27+44*q,.29*k,.63,1,.88*strip)
         ellipse(0,0,37,66,lin(0,-67,0,67,'#430f37ca','#eb1f68b4','#350b31c0'))
         push(0,0,0,.55,1)
         circle(0,0,68,G,2.4);circle(0,0,60,P,2.7)
         for(let j=-1;j<2;j++)line(-36,-26+16*j,35,-53+16*j,3,W)
         pop()
         if(mirrors.length||q>.04)path('M-10 -58L9 -12 -11 1 6 17 -14 56 M-11 1L-34 -6 M6 17L31 4',null,W,1.4)
         pop()
        }
       }
       break
     }
     case 'saki':
       for(const k of [-1,1]){
        const a=[x-127,y+k*82,x-37,y-k*76,x+49,y+k*79,x+134,y-k*85]
        traceArc(a,front*.64,reach,3,P,G)
        const [u,v]=cubic(a,reach)
        facet(u,v,3,25,-.76*k,W,G)
        for(let i=1;i<6;i++){
         const [p,d]=cubic(a,i/6)
         if(reach>i/6)line(p-2,d-6,p+2,d+6,2,W)
        }
       }
       break
     case 'iroha':
       for(let k=0;k<m;k++){
         const v=(k+.5)/m,h=TAU*v+age*4,z=54+out(q)*78
         wing(x+cos(h)*z,y+sin(h)*z*.54-20,16+.65*k,h+.8,t*17+k,P,G)
       }
       break
     case 'yui':
       if(V==='花田'||V==='绽放'){
        for(let k=-2;k<=2;k++){
         const v=s(-.23+k*.03,.091+k*.03,age)
         if(v<.01)continue
         const x0=x+54*k,y0=y+63+cos(1.34*k)*34,d=34+20*sin(8*k+t)
         push(x0,y0,.11*sin(8*k+t*6),v*.89,v*.89)
         line(0,0,0,-d,4,'#386a43');line(-1,0,-1,-d,1.4,'#e1ec8a')
         path('M0 -7 Q-21 -2 -22 -21 Q-5 -23 0 -7 M0 -16 Q5 -35 21 -29 Q16 -12 0 -16Z','#69a944','#f9e997',1)
         item(0,-d,21,-.4*k,'向日葵');pop()
        }
       }
       break
     case 'komachi':{
       let lastPoint=null
       for(let k=0;k<5;k++){
         const h=k*TAU/5-PI/2
         const point=[x+cos(h)*84*reach,y+sin(h)*48*reach-18]
         if(lastPoint)line(...lastPoint,...point,1.8,G)
         gem(...point,6+4*abs(sin(k+t*6)),5,h,P,W)
         lastPoint=point
       }
       break
     }
     case 'yumiko':
       for(let k=-2;k<=2;k++){
        const a=sin(k*3+t)*.12
        push(x+k*45,y+66+18*cos(k*2),a,1,1,1-q)
        const h=.53+abs(sin(k*4+t*6))*.9
        push(0,0,0,1,h*reach)
        path('M0 0Q-23 -19 -11 -46L-6 -29Q13 -48 3 -87C29 -59 8 -35 17 -24Q17 -4 0 0',lin(0,0,0,-84,'#fff3ac','#ff6f19',P+'00'))
        path('M0 0Q-13 -12 1 -36Q11 -15 0 0',W);pop();pop()
       }
       break
     case 'yukino':
       push(x,y,-.18+q*.25,1,1,.73*strip)
       if(reach>.1)ice(82*reach,.09,'#97e8fa',W)
       pop()
       for(let j=0;j<m;j++){
        const a=TAU*j/m+.2
        facet(x+cos(a)*110*reach,y+sin(a)*72*reach,6,17,PI/2+a,P,G)
       }
       break
     case 'ebina':
       for(const k of [-1,1]){
         push(x+k*(71+reach*19),y-19,.34*k,1,1,.84*strip)
         box(-21,-28,42,56,'#1b122db8')
         path('M-22 -29H22V29H-22Z',null,G,1.5)
         for(let i=0;i<4;i++)line(-16,-18+i*10,16-5*(i%2),-18+i*10,2.4,W)
         pop()
       }
       break


     case 'ryo':{
       if(!/光箭|低扫|贯穿|截击|连弹|声波/.test(V))break
       const v=s(-.17,.01,age)
       for(let i=0;i<3;i++){
         const d=(i-1)*12,h=42*sin(33*age+i)*strip
         const bow=[sx,sy+d,sx-23*sign,sy+d+h,x-76*sign,y+d-h,x,y+d]
         traceArc(bow,front*.75,v,2.3,i===1?P:G,W)
         if(i===1){
          const [a,b]=cubic(bow,v)
          item(a,b,24,sign<0?PI:0,'冰箭',a1)
         }
       }
       break
     }
     case 'ikuyo':{
       const d=50+reach*69
       push(x,y,t*.9,1,1,strip)
       for(let i=0;i<12;i++){
         c.rotate(PI/6)
         diamond(0,d,2.6,i%2?24:44,i%2?W:G)
       }
       circle(0,0,d-16,G,1.6);pop()
       break
     }
     case 'seika':
       for(const k of [-1,1]){
         push(x,y,.56*k,1,.33,.9)
         const d=101+23*reach
         circle(0,0,d,G,2.6,t*k*4,t*k*4+5.7)
         c.rotate(5*t*k)
         gem(d,0,13,4,.8,P,W)
         glint(-d,0,14,.6,G);pop()
       }
       break
     case 'pasan':{
       const bars=eco?6:11,peak=V==='静场'?1-front:reach
       for(let j=-bars;j<=bars;j++){
        const h=(11+abs(sin(t*16+j*.5))*39)*peak
        const dy=y+82-11*cos(j*.31),i=x+j*10
        line(i,dy,i,dy-h,4,j%2?G:P);line(i,dy-h-5,i,dy-h-2,4,W)
       }
       break
     }
     case 'kikuri':
       if(O==='血月'||O==='鬼角'){
        push(x,y,.42-1.1*reach,1,1,.9)
        const col=lin(-112,0,110,0,'#5b0b39','#fa204e','#ffe3ac')
        path('M-112 -18C-93 106 65 129 116 -8C62 67 -72 86 -112 -18Z',col,'#ffa681',2.3)
        circle(0,0,118,G,1.8,.27,2.11);glint(108,-2,14,t,W);pop()
       }
       break
     case 'hitori':{
       if(V==='隐步'||V==='静场')break
       push(sx,sy,.12,1,1,strip)
       for(let k=-2;k<=2;k++){
         const y=k*9
         line(-45,y,45,y,1.7,k%2?G:P)
         diamond(22*sin(t*16+k),y,4,4,W)
       }
       for(let k=-2;k<=2;k++)line(k*19,-21,k*19,21,1.5,G)
       pop();break
     }
     case 'nijika':{
       const drums=plan.marks.filter(b=>b.point&&b.kind==='drum')
       for(const [i,d] of drums.slice(0,3).entries()){
        const z=step(-.2+i*.07,.14+i*.07,age)
        if(z<=.01)continue
        const {x:dx,y:dy}=d.point
        push(dx,dy-10,0,1,.415)
        ellipse(0,0,57*z,57*z,'#621b1e99')
        circle(0,0,57*z,G,4);circle(0,0,47*z,P,3)
        for(let j=0;j<9;j++){c.rotate(TAU/9);diamond(0,52*z,4,5,W)}
        pop()
        item(dx,dy-35-44*sin(z*PI),24,.42*(1-z),'鼓槌')
       }
       break
     }
     case 'ai':{
       for(let k of [-1,1]){
        const d=85+17*reach
        const z=[x,y+5,x-115*k,y-53,x-k*d,y-115,x,y-64]
        traceArc(z,0,r,3.5,P,G)
        gem(x+k*64,y-61,14,6,k*t,G,W)
       }
       break
     }
     case 'aqua':
      push(x,y,0,1,1,.89)
      for(let i=0;i<4;i++){
       c.rotate(PI/2)
       push(61-22*reach,61-22*reach)
       path('M-23 0H0V-23',null,W,2.9)
       path('M-14 6H6V-14',null,P,1.8)
       pop()
      }
      pop();break
     case 'ruby':
      for(let k of [-1,1]){
       const start=k*.68+t*5
       const d=69+38*reach
       push(x,y,-.32*k,1,.54)
       circle(0,0,d,k>0?P:G,3,start,start+2.3)
       const a=start+2.3,i=cos(a)*d,j=sin(a)*d
       push(i,j,0,1,1.85)
       gem(0,0,13,5,a,k>0?P:G,W);pop();pop()
      }
      break
     case 'kana':
      if(V==='垂泪'){
        for(const k of [-1,1]){
         const z=step(-.18,.24,age+(k>0?.12:0))
         const xx=x+k*(39+15*z)
         item(xx,y-130+z*167,12+3*z,0,'泪滴',sin(PI*z))
         if(z>.71){
          push(xx,y+43,0,1,.35,1-s(.9,1.2,z))
          circle(0,0,39*step(.71,1,z),W,2.4)
          circle(0,0,25*step(.71,1,z),P,2.5)
          pop()
         }
        }
      }else{
        for(let k of [-1,1]){
         const lead=x+132*k,top=y-186
         push(lead,top,.36*k,1,1,.56)
         path('M-4 0L-42 202H42L4 0Z',lin(0,0,0,202,G,W+'70',P+'00'))
         glint(0,0,17,0,W);pop()
        }
      }
      break
     case 'mem':
       for(let j=0;j<m;j++){
        const a=j*TAU/m+t*.6,l=109*reach
        const px=x+cos(a)*l,py=y+sin(a)*l*.64
        line(x,y,px,py,1.5,G)
        push(px,py,.07*sin(j+t*4),1,1,.86)
        path('M-19 -13H19V9H4L-2 16V9H-19Z','#251839df',P,1.65)
        for(let k=-1;k<=1;k++)ellipse(k*8,-2,2.3,2.3,W)
        pop()
       }
       break
     case 'miyako':
       for(const k of [-1,1]){
        const d=[x+k*8,y+65,x+k*96,y+26,x+k*109,y-62,x+k*62,y-129]
        traceArc(d,front*.59,r,4,P,W)
        for(let j=0;j<4;j++){
         const [p,u]=cubic(d,(j+.55)/4)
         petal(p,u,10+4*reach,k*(1.8-j*.52),P+'b6',G)
        }
       }
       break
     case 'frill':
       sweep(98,-.83+.27*reach,.94)
       sweep(83,1.24-.32*reach,.8,G)
       for(let j=0;j<m;j++){
        const z=step(-.16+j*.011,.3,age)
        const px=x-182*sign*(1-z)+65*sin(j*8),py=y-33*sin(j*5)+71*(1-z)
        facet(px,py,3,18,.74,P,W)
       }
       break
     case 'akane':
       for(let k of [-1,1]){
        const z=s(-.15,.18,age)
        push(x+k*(62+32*z),y-13-58*z,k*(.35-z*.31),1,1,.89)
        path('M-21 -29H12L22 -19V29H-21Z',lin(-21,0,22,0,'#412e70','#292146'),G,1.4)
        path('M12 -29V-19H22',null,G,1.5)
        for(let j=-2;j<=2;j++)line(-14,j*8,-14+27*step(-.18+j*.03,.106+j*.022,age),j*8,1.9,W)
        pop()
       }
       break
    }
    pop()
   }
 }


 pop()
}

function actionFrame(a,plan,ms){
 const t=ms/1000,age=(ms-a.hit)/1000,hero=plan.models.get(plan.source),origin=hero?.point
 if(!origin)return
 const {primary:P,gold:G,role,cue,grade}=a.style,ult=a.ult
 let to=plan.aim||plan.models.get(plan.primary)?.point||plan.marks.find(m=>m.point)?.point||plan.buffs[0]?.point||origin
 const x=to.x,y=to.y,z=to.scale||1
 const v=step(0,a.hit,ms),left=origin.x,top=origin.y-(hero.height||174)*.61
 const full=gate(0,.1,.89,1,ms/a.length)
 if(!ult){
   if(a.line?.family!=null)auroraAction(a,plan,ms,origin,to,hero.height||164)
   else if(role==='utaha')verse(a,plan,ms,x,y,left,top)
   else scoreMove(a,plan,ms,origin,to,hero.height||164)
   return
 }
 let shade=gate(.01,.3,a.hit/1000+.28,a.length/1000,t)
 if(shade)alpha(shade,()=>box(0,0,2000,1400,'#10081a62'))
 if(a.rose?t<1.83:t<1.16){
   titleFrame(a,t)
   if(a.rose?t>.36&&t<1.54:t<.91)return
 }
 const f=gate(a.rose?1.58:.86,a.rose?2.05:1.32,a.hit/1000+.27,a.length/1000,t)
 if(!f)return
 if(a.line?.family!=null){
    alpha(f,()=>auroraAction(a,plan,ms,origin,to,hero.height||164))
    return
  }
  if(!a.rose&&ms>=a.hit-112)alpha(.77,()=>scoreMove(a,plan,ms,origin,to,hero.height||164))
 const V=out(step(a.rose?1.65:.94,a.hit*.001,t))
 const sc=min(1.34,max(.71,z))*a.scale
 const height=hero.height||160
 alpha(f,()=>{
   if(a.rose)ground(left,origin.y,114*origin.scale,-t*.42,.88,false)
   else signatureRing(a.style,left,origin.y,114*origin.scale,-t,.8)
   glow(left,top,96,86,P,.57);glint(left,top,29,t,G)
   if(age<.26){
    const curve=[left,top,left+(x-left)*.38,top-215*sc,x-112*sc,y-118*sc,x,y-42*sc]
    const from=s(-.1,.25,age)
    flourish(curve,from,V,8*sc,P)
    if(V>from){const pt=cubic(curve,V);flash(pt[0],pt[1],36*sc,0,.95)}
   }
   if(a.rose){
    for(let i=0;i<7;i++){
     const v=(t*.53+i/7)%1
     alpha(sin(v*PI),()=>page(mix(left,x,v)+sin(i*5+t)*40, mix(top,y-62,v)-194*sin(PI*v),42+26*dice[i][1],v*3+i,t*4+i))
    }
    const k=sc
    for(let i=0;i<a.bursts.length;i++){
      let b=a.bursts[i],age=(ms-a.lead-b.at-(b.at>plan.first?plan.freeze:0))*.001
      push(b.point.x,b.point.y,0,k,k)
      if(age<0)afterMark(0,0,t-1.8,f,true)
      if(age>=0)nova(0,0,age,i*26+3)
      pop()
    }
    push(x,y,0,k,k);c.translate(-cx,-cy)
    ground(cx,cy,310*V,t*.35,1-s(3.7,4.72,t),true)
    vineField(t);bloom(t,a,x,y,k);slash(t);petals(t,false)
    if(t>3.41)radiate(cx-25,cy-245,t-3.41,54,417,.83,6,true)
    if(a.leave&&t>4.48)afterMark(0+cx,cy,t-4.48,s(4.48,4.77,t),true,true)
    pop()
   }else{
    push(x,y,0,sc,sc)
    signatureRing(a.style,0,0,246*V,t,.96)
    const room=max(134,(y-a.bounds.y)/sc)
    const ch=1-s(.01,.55,age),b=step(-.55,0,age),h=min(67+145*V,room*.45)
    const radius=min(158,room*.36)
    glow(0,-h,260,240,P,.5*ch)
    if(ch>.005){
     push(0,-h,0,1,1,ch)
     push(0,0,t*.55,1,1,.55);blit(clock,0,0,2.42*radius*V);pop()
     motif(a.style,radius*(.45+.55*out(b))*(1+.51*s(0,.45,age)),t,true,a.id)
     pop()
    }
    if(cue.includes('beam')||a.id.includes('cannon')){
     push(0,-90,-.47,1,1,bell(age/.21));diamond(0,0,490,31,P);diamond(0,0,533,8,lightColor);pop()
    }
    if(age>0){
     radiate(0,-85,age,45,342,.9,6,true)
     push(0,0,0,1,.41,1-s(.05,.65,age));circle(0,0,324*out(step(0,.67,age)),G,5);pop()
    }
    push(0,-min(118,h),-.31,1,1,bell(age/.095))
    glow(0,0,262,84,P,.85);glow(0,0,113,113,G)
    glint(0,0,96,0,lightColor);diamond(0,0,254,2,lightColor);pop()
    for(let i=0;i<23;i++){
      const [u,d,g,h]=dice[i+26],ang=t*1.7+u*TAU,rad=187+46*h
      const px=rad*cos(ang),py=rad*sin(ang)*.42-288*((t*.72+d)%1)
      if(role==='iroha')wing(px,py,14,ang,t*15+i,P,G)
      else if(cue.includes('petals'))petal(px,py,10,ang,P,G)
      else if(cue.includes('rain'))facet(px,py,6,26,-.28,P,G)
      else glint(px,py,7+9*g,ang,i%2?P:G)
    }
    pop()
   }
 })
}
const lightColor='#fff9dd'
function init(large=true,eco=false){bake(large,eco)}
return {
 init,
 draw(ctx,a,plan,ms){
   c=ctx;lite=!!a.eco
   c.save()
   try{actionFrame(a,plan,ms)}finally{c.restore();c=null}
 },
 clear(){
   for(const b of [sheet,seal,clock,marktex,...shards||[],...burns.values()])if(b)b.width=b.height=1
   sheet=seal=clock=marktex=shards=null
   burns.clear();paths.clear()
 }
}
}

