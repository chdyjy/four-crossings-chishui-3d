// 每行单独保留来源中的主语、统计对象和数量词，不计算合计值。
const battleSources=[
 ['中国第二历史档案馆《机动制胜 力挽战局》','https://www.shac.net.cn/mgcq/mgmr/202612/t20261203_4438.html'],
 ['四渡赤水纪念馆 · 吴林侠《三渡赤水：变被动为主动》','https://www.sdcs1935.com/html/yanjiu/sdcs/202009/97abd2a50fcdf4c2.shtml'],
 ['四渡赤水纪念馆 · 吴林侠《二渡赤水渡口——二郎滩》','https://www.sdcs1935.com/html/yanjiu/sdcsyz/202011/f0f5234ecd0b2429.shtml'],
 ['《贵阳日报》2025 年 6 月 2 日《娄山关大捷的历史意义及时代价值》','https://rb.gywb.cn/ipaper/gyrb/html/2025-06/02/content_7364.htm'],
 ['国防部网《遵义战役》','http://www.mod.gov.cn/gfbw/gfjy_index/16104098.html'],
 ['四渡赤水纪念馆《“寻找革命烈士后人” 四渡赤水纪念馆在行动》','https://www.sdcs1935.com/html/news/trends/201808/0915935976373284.shtml'],
 ['四渡赤水纪念馆《叙永战斗遗址》','https://www.sdcs1935.com/html/yanjiu/sdcsyz/202009/b79f815fcc528396.shtml'],
 ['四渡赤水纪念馆 · 吴林侠《浅谈鲁班场之战的战略意义》','https://www.sdcs1935.com/html/yanjiu/sdcs/202009/40319dac3490e4db.shtml'],
 ['人民网党史频道《中央红军给刘湘的第一次惩创》','http://dangshi.people.com.cn/n/2014/0320/c85037-24692316.html'],
 ['四渡赤水纪念馆《老鸦山战斗遗址》','https://www.sdcs1935.com/html/yanjiu/sdcsyz/202010/b897dbbbfc885414.shtml']
]
const battles={
 tu:{site:'青杠坡',name:'土城 · 青杠坡',date:'1 月 28 日',red:'红三、红五军团等',enemy:'川军郭勋祺等部',summary:'川军增援，红军撤出战斗，改向西渡。青杠坡战果与郭部战后查看的范围不同。',brief:'青杠坡 · 红军伤亡 3,000 多人',
 rows:[[5,'四渡赤水纪念馆','伤亡 3,000 多人，其中牺牲 1,000 多人','原文称“歼敌 3,000 多人”'],[8,'人民网党史频道 · 郭勋祺战后查看土城战场','该段未列','所查各部伤亡官兵共 1,000 余人']],note:'牺牲人数已含在伤亡内。郭部所查不代表全部川军，不与上项相加。'},
 xu:{site:'叙永',name:'叙永攻城',date:'2 月 2 — 5 日',red:'红一军团红二师',enemy:'川军守军',summary:'2 日攻城未克。3 日起红二师在城周牵制守军，掩护右纵队其他部队西进，5 日撤退。',brief:'叙永 · 攻城未克',
 rows:[[6,'四渡赤水纪念馆','夺占两座石碉，未列红军伤亡','攻碉时“歼守军两个排”']],note:'两个排仅指攻碉战果，不折算人数。'},
 er:{site:'二郎滩',name:'二郎滩背水战',date:'2 月 18 日傍晚起',red:'红三军团第 12、13 团先遣部队',enemy:'黔军守军',summary:'红军以木船突击，打开东岸通道，连夜渡河。下列战果为纪念馆文章记载的二郎滩背水战。',brief:'二郎滩 · 俘敌 500 余人',
 rows:[[2,'四渡赤水纪念馆','缴枪千数，未列红军伤亡','两个团被击溃，500 余人被俘']],note:'被俘单列。击溃两个团不等于这两个团的人员全部伤亡。'},
 lou:{site:'娄山关',name:'娄山关战斗',date:'2 月 25 — 26 日',red:'红三军团等',enemy:'王家烈部黔军',summary:'夺取关口制高点，打开南下遵义的通道。本战已包含在遵义战役内。',brief:'娄山关 · 红军伤亡约百人',
 rows:[[3,'贵阳日报','伤亡约百人','被歼数百人']],note:'按《贵阳日报》所述二月战斗列示。不可再加到遵义战役总数里。'},
 zun:{site:'遵义',name:'遵义战役 · 全役统计',date:'2 月 24 日 — 3 月 1 日',red:'中央红军',enemy:'黔军、中央军吴奇伟部等',summary:'攻取桐梓、娄山关，再占遵义，击退援军。下列统计包括娄山关，不单指遵义城内战斗。',brief:'遵义全役 · 毙伤 2,400 余，俘 3,000 余',
 rows:[[4,'国防部网','缴获步枪 2,000 余支，未列红军伤亡','毙伤 2,400 余人，另有 3,000 余人被俘'],[9,'纪念馆 · 2 月 28 日老鸦山局部，非全役总数','张宗逊负伤，钟伟剑阵亡','与红三军团争夺主峰，后被击退']],note:'全役统计未分列死亡与受伤。统计期延续到 3 月 1 日，不重复加算其中各战点。'},
 lu:{site:'鲁班场',name:'鲁班场战斗 · 不同记载',date:'3 月 15 日',red:'中央红军主力',enemy:'中央军周浑元纵队',summary:'守军依托工事，红军进攻未克，撤出战斗后转向茅台。各篇统计有出入。',brief:'鲁班场 · 三份战斗记载',
 rows:[[0,'中国第二历史档案馆','伤亡 400 多人','原文称“歼敌 400 余人”'],[7,'吴林侠《浅谈鲁班场之战的战略意义》','牺牲 489 人，伤 1,000 多人','打死打伤 1,000 余人'],[1,'吴林侠《三渡赤水：变被动为主动》','牺牲 480 人，伤 1,000 余人','原文称“歼敌 300 余人”']],note:'各条不合并，不将“歼敌”换算为伤亡人数。'}
}
function battleReport(b){
 const target=$('tallies')
 target.replaceChildren()
 function add(parent,tag,value){const e=document.createElement(tag);e.textContent=value;parent.append(e);return e}
 const sides=add(target,'div','')
 add(sides,'strong',b.red);add(sides,'strong',b.enemy)
 $('evidence').replaceChildren()
 for(const [source,credit,a,c] of b.rows){
  add(target,'small',credit)
  const row=add(target,'div','')
  add(row,'span',a);add(row,'span',c)
  add($('evidence'),'p',battleSources[source].join('　'))
 }
 $('limits').textContent=b.note+' “歼敌”或“被歼”不等于死亡。'
}
