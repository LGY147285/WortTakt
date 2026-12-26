// 德语（含冠词）|复数或词性|中文|德语例句|中文例句
// 每行对应一个独立词条。分组、导入和验证见 src/core.js。
const WORDBOOKS = [
  {
    id: 'alltag',
    level: 'A1',
    title: '日常生活',
    rows: `
der Apfel|Äpfel|苹果|Ich esse jeden Tag einen Apfel.|我每天吃一个苹果。
das Brot|Brote|面包|Das Brot ist noch warm.|面包还是热的。
die Milch|–|牛奶|Ich trinke meinen Kaffee mit Milch.|我喝咖啡加牛奶。
das Wasser|–|水|Ein Glas Wasser, bitte.|请给我一杯水。
der Käse|–|奶酪|Der Käse kommt aus der Schweiz.|这块奶酪来自瑞士。
die Banane|Bananen|香蕉|Die Banane ist noch grün.|这根香蕉还是青的。
das Ei|Eier|鸡蛋|Möchtest du ein Ei zum Frühstück?|你早饭想吃个鸡蛋吗？
der Kaffee|Kaffees|咖啡|Der Kaffee ist zu heiß.|咖啡太烫了。
die Küche|Küchen|厨房|Wir sitzen in der Küche.|我们坐在厨房里。
der Tisch|Tische|桌子|Die Suppe steht auf dem Tisch.|汤放在桌上。
der Stuhl|Stühle|椅子|Ist dieser Stuhl noch frei?|这把椅子还空着吗？
das Fenster|Fenster|窗户|Mach bitte das Fenster auf.|请把窗户打开。
die Tür|Türen|门|Die Tür ist offen.|门开着。
das Haus|Häuser|房子|Unser Haus hat einen Garten.|我们家有个花园。
das Zimmer|Zimmer|房间|Mein Zimmer ist klein und hell.|我的房间小而明亮。
das Bett|Betten|床|Ich gehe jetzt ins Bett.|我现在去睡觉。
die Lampe|Lampen|灯|Die Lampe hängt über dem Tisch.|灯挂在桌子上方。
der Schlüssel|Schlüssel|钥匙|Wo ist mein Schlüssel?|我的钥匙在哪儿？
die Tasche|Taschen|包|Meine Tasche liegt auf dem Stuhl.|我的包放在椅子上。
das Buch|Bücher|书|Ich lese gerade ein Buch.|我正在读一本书。
essen|动词|吃|Wir essen um zwölf Uhr.|我们十二点吃饭。
trinken|动词|喝|Was möchtest du trinken?|你想喝什么？
kaufen|动词|买|Wo kann ich Obst kaufen?|我在哪儿能买到水果？
kochen|动词|做饭、烹饪|Wir kochen heute zusammen.|今天我们一起做饭。
schlafen|动词|睡觉|Die Kinder schlafen schon.|孩子们已经睡了。
wohnen|动词|居住|Wir wohnen in Berlin.|我们住在柏林。
lesen|动词|阅读|Ich möchte die Zeitung lesen.|我想读报纸。
brauchen|动词|需要|Wir brauchen mehr Zeit.|我们需要更多时间。
suchen|动词|寻找|Wir suchen eine Wohnung.|我们在找住房。
finden|动词|找到、觉得|Ich kann meine Brille nicht finden.|我找不到我的眼镜。
groß|形容词|大的|Wie groß ist deine Wohnung?|你的住房有多大？
klein|形容词|小的|Die Wohnung ist zu klein.|这套公寓太小了。
schön|形容词|漂亮的、美好的|Der Garten ist sehr schön.|花园很漂亮。
warm|形容词|温暖的|Heute ist es warm.|今天很暖和。
kalt|形容词|冷的|Der Tee ist schon kalt.|茶已经凉了。
früh|副词|早|Ich stehe jeden Tag früh auf.|我每天早起。
heute|副词|今天|Was machen wir heute?|我们今天做什么？
morgen|副词|明天|Ich komme morgen wieder.|我明天再来。
immer|副词|总是|Er ist immer pünktlich.|他总是很准时。
zusammen|副词|一起|Wir lernen zusammen Deutsch.|我们一起学德语。
`,
  },
  {
    id: 'stadt',
    level: 'A1',
    title: '城市与出行',
    rows: `
der Bahnhof|Bahnhöfe|火车站|Der Bahnhof ist gleich um die Ecke.|火车站就在拐角处。
die Straße|Straßen|街道|Diese Straße ist sehr lang.|这条街很长。
das Fahrrad|Fahrräder|自行车|Ich fahre mit dem Fahrrad zur Arbeit.|我骑自行车上班。
der Bus|Busse|公共汽车|Wann kommt der Bus?|公交车什么时候来？
die Bahn|Bahnen|轨道交通、铁路|Ich fahre mit der Bahn.|我乘轨道交通出行。
der Zug|Züge|火车|Der Zug fährt nach Hamburg.|这班火车开往汉堡。
die Fahrkarte|Fahrkarten|车票|Ich brauche eine Fahrkarte nach Bonn.|我需要一张去波恩的车票。
das Auto|Autos|汽车|Unser Auto steht vor dem Haus.|我们的车停在房前。
die Stadt|Städte|城市|Die Stadt liegt am Rhein.|这座城位于莱茵河畔。
der Park|Parks|公园|Wir treffen uns im Park.|我们在公园碰面。
die Schule|Schulen|学校|Die Schule beginnt um acht Uhr.|学校八点开始上课。
die Arbeit|Arbeiten|工作|Nach der Arbeit gehe ich nach Hause.|下班后我回家。
das Hotel|Hotels|酒店|Das Hotel ist in der Nähe.|酒店就在附近。
der Markt|Märkte|市场|Der Markt ist heute geöffnet.|市场今天开放。
die Uhr|Uhren|钟、表|Meine Uhr geht falsch.|我的表走得不准。
der Tag|Tage|天、白天|Der Tag ist fast vorbei.|这一天快结束了。
die Woche|Wochen|星期、周|Nächste Woche habe ich frei.|我下周休息。
das Jahr|Jahre|年|Ein Jahr hat zwölf Monate.|一年有十二个月。
der Freund|Freunde|男性朋友|Das ist mein Freund Max.|这是我的朋友马克斯。
die Freundin|Freundinnen|女性朋友|Meine Freundin kommt aus Wien.|我的朋友来自维也纳。
sein|动词|是、处于|Ich möchte zu Hause sein.|我想待在家里。
haben|动词|有|Wir haben noch zehn Minuten.|我们还有十分钟。
gehen|动词|去、步行|Wir gehen zu Fuß.|我们走路去。
kommen|动词|来、来自|Woher kommen Sie?|您从哪里来？
fahren|动词|乘车、驾驶|Wir fahren morgen nach Köln.|我们明天乘车去科隆。
warten|动词|等待|Wir warten auf den Bus.|我们在等公交车。
fragen|动词|询问|Darf ich Sie etwas fragen?|可以问您一件事吗？
sprechen|动词|说、讲话|Sprechen Sie Deutsch?|您说德语吗？
heißen|动词|名叫|Wie heißen Sie?|您叫什么名字？
bezahlen|动词|付款|Kann ich mit Karte bezahlen?|我能刷卡付款吗？
links|副词|向左、在左边|Biegen Sie hier links ab.|请在这里左转。
rechts|副词|向右、在右边|Die Post ist rechts.|邮局在右边。
geradeaus|副词|一直向前|Gehen Sie bitte geradeaus.|请一直向前走。
hier|副词|这里|Ich bin hier.|我在这里。
dort|副词|那里|Dort ist die Haltestelle.|车站在那里。
schnell|形容词|快的|Der Zug ist schnell.|火车很快。
langsam|形容词|慢的|Bitte sprechen Sie langsam.|请您慢点说。
danke|感叹词|谢谢|Ja, danke!|好的，谢谢！
bitte|副词|请|Zwei Fahrkarten, bitte.|请给我两张车票。
willkommen|形容词|受欢迎的|Herzlich willkommen in Berlin!|热烈欢迎来到柏林！
`,
  },
  {
    id: 'menschen',
    level: 'A2',
    title: '人际与生活',
    rows: `
die Familie|Familien|家庭|Unsere Familie isst abends zusammen.|我们家晚上一起吃饭。
die Eltern|仅复数|父母|Meine Eltern wohnen auf dem Land.|我的父母住在乡下。
der Bruder|Brüder|兄弟|Mein Bruder spielt gern Fußball.|我哥哥喜欢踢足球。
die Schwester|Schwestern|姐妹|Meine Schwester besucht mich morgen.|我姐姐明天来看我。
das Kind|Kinder|孩子|Das Kind malt ein Bild.|孩子在画画。
der Nachbar|Nachbarn|邻居（男）|Mein Nachbar hilft mir oft.|我的邻居常常帮助我。
der Geburtstag|Geburtstage|生日|Wann hast du Geburtstag?|你什么时候过生日？
das Geschenk|Geschenke|礼物|Vielen Dank für das Geschenk!|非常感谢这份礼物！
die Einladung|Einladungen|邀请|Danke für die Einladung.|谢谢你的邀请。
die Nachricht|Nachrichten|消息|Hast du meine Nachricht bekommen?|你收到我的消息了吗？
das Gespräch|Gespräche|谈话|Das Gespräch dauert eine Stunde.|谈话持续一小时。
der Termin|Termine|预约、约定时间|Ich habe morgen einen Termin.|我明天有个预约。
die Wohnung|Wohnungen|住房、公寓|Die Wohnung hat zwei Zimmer.|这套公寓有两个房间。
die Miete|Mieten|租金|Wie hoch ist die Miete?|房租是多少？
der Umzug|Umzüge|搬家|Beim Umzug helfen uns Freunde.|朋友们帮我们搬家。
der Balkon|Balkone|阳台|Wir frühstücken auf dem Balkon.|我们在阳台上吃早餐。
die Rechnung|Rechnungen|账单|Die Rechnung kommt per Post.|账单会邮寄过来。
der Urlaub|Urlaube|休假|Wir machen im Juli Urlaub.|我们七月休假。
die Reise|Reisen|旅行|Die Reise dauert drei Tage.|旅程持续三天。
das Wochenende|Wochenenden|周末|Wie war dein Wochenende?|你周末过得怎么样？
anrufen|可分动词|打电话给|Kannst du mich später anrufen?|你晚点能给我打电话吗？
einladen|可分动词|邀请|Ich möchte dich zum Essen einladen.|我想请你吃饭。
mitbringen|可分动词|带来|Soll ich etwas mitbringen?|我要带什么东西来吗？
abholen|可分动词|去接、领取|Ich werde dich am Bahnhof abholen.|我会去车站接你。
aufstehen|可分动词|起床|Ich muss um sechs Uhr aufstehen.|我得六点起床。
einkaufen|可分动词|购物|Wir gehen samstags einkaufen.|我们每周六去买东西。
besuchen|动词|拜访、参观|Wir besuchen unsere Großeltern.|我们去看望祖父母。
schenken|动词|赠送|Was sollen wir ihr schenken?|我们送她什么好呢？
helfen|动词|帮助|Können Sie mir helfen?|您能帮我吗？
erzählen|动词|讲述|Möchtest du eine Geschichte erzählen?|你想讲个故事吗？
antworten|动词|回答|Bitte antworten Sie bis Freitag.|请您在周五之前回复。
feiern|动词|庆祝|Wir feiern heute meinen Geburtstag.|我们今天庆祝我的生日。
freundlich|形容词|友好的|Die Leute sind sehr freundlich.|这里的人很友好。
gemütlich|形容词|舒适惬意的|Das Wohnzimmer ist gemütlich.|客厅很舒适。
glücklich|形容词|幸福的、高兴的|Sie sieht glücklich aus.|她看起来很开心。
müde|形容词|疲倦的|Nach der Reise bin ich müde.|旅行后我很累。
leider|副词|遗憾的是|Leider habe ich keine Zeit.|可惜我没时间。
manchmal|副词|有时|Manchmal gehen wir ins Kino.|我们有时去看电影。
vielleicht|副词|也许|Vielleicht regnet es morgen.|明天可能会下雨。
wieder|副词|又、再次|Wann sehen wir uns wieder?|我们什么时候再见面？
`,
  },
  {
    id: 'lernen',
    level: 'A2',
    title: '校园与学习',
    rows: `
die Universität|Universitäten|大学|Die Universität liegt im Zentrum.|大学位于市中心。
die Bibliothek|Bibliotheken|图书馆|Die Bibliothek ist bis acht Uhr geöffnet.|图书馆开放到八点。
der Kurs|Kurse|课程|Der Kurs beginnt im März.|课程三月开始。
die Prüfung|Prüfungen|考试|Die Prüfung dauert neunzig Minuten.|考试持续九十分钟。
die Aufgabe|Aufgaben|任务、习题|Die erste Aufgabe ist leicht.|第一道题很简单。
der Fehler|Fehler|错误|Ich habe einen Fehler gemacht.|我犯了一个错误。
die Frage|Fragen|问题|Ich habe noch eine Frage.|我还有一个问题。
die Antwort|Antworten|回答、答案|Die Antwort ist richtig.|答案是正确的。
das Beispiel|Beispiele|例子|Können Sie ein Beispiel nennen?|您能举个例子吗？
das Wort|Wörter|单词|Was bedeutet dieses Wort?|这个词是什么意思？
der Satz|Sätze|句子|Schreiben Sie einen kurzen Satz.|请写一个短句。
die Sprache|Sprachen|语言|Welche Sprache lernst du?|你在学哪门语言？
das Wörterbuch|Wörterbücher|词典|Ich suche das Wort im Wörterbuch.|我在词典里查这个词。
der Stift|Stifte|笔|Kann ich deinen Stift benutzen?|我能用你的笔吗？
das Heft|Hefte|练习本|Ich schreibe alles ins Heft.|我把所有内容写进练习本。
der Computer|Computer|电脑|Der Computer ist neu.|这台电脑是新的。
die Seite|Seiten|页、面|Öffnen Sie bitte das Buch auf Seite zehn.|请将书翻到第十页。
die Pause|Pausen|休息、课间|Machen wir eine Pause?|我们休息一下好吗？
der Unterricht|–|授课、课堂教学|Der Unterricht fällt heute aus.|今天停课。
das Fach|Fächer|科目|Mein Lieblingsfach ist Physik.|我最喜欢的科目是物理。
lernen|动词|学习|Wir lernen jeden Tag Deutsch.|我们每天学德语。
üben|动词|练习|Wir üben die Aussprache.|我们练习发音。
schreiben|动词|写|Ich muss einen Brief schreiben.|我得写一封信。
verstehen|动词|理解|Können Sie mich verstehen?|您能理解我的意思吗？
erklären|动词|解释|Können Sie das noch einmal erklären?|您能再解释一遍吗？
wiederholen|动词|重复、复习|Bitte wiederholen Sie den Satz.|请您重复这个句子。
vergessen|动词|忘记|Ich habe mein Heft vergessen.|我忘记带练习本了。
buchstabieren|动词|逐字母拼读|Können Sie Ihren Namen buchstabieren?|您能拼一下您的名字吗？
zuhören|可分动词|倾听|Du musst genau zuhören.|你得仔细听。
anfangen|可分动词|开始|Wann können wir anfangen?|我们什么时候可以开始？
bestehen|动词|通过（考试）|Ich möchte die Prüfung bestehen.|我想通过考试。
studieren|动词|在大学学习|Wir studieren in München.|我们在慕尼黑上大学。
einfach|形容词|简单的|Die Regel ist einfach.|这条规则很简单。
schwierig|形容词|困难的|Diese Frage ist schwierig.|这个问题很难。
richtig|形容词|正确的|Ist meine Lösung richtig?|我的解答正确吗？
falsch|形容词|错误的|Die Nummer ist falsch.|号码不对。
wichtig|形容词|重要的|Guter Schlaf ist wichtig.|良好的睡眠很重要。
deutlich|形容词|清楚的|Bitte sprechen Sie deutlich.|请您说清楚些。
zuerst|副词|首先|Lies zuerst den Text.|先读这篇课文。
danach|副词|之后|Danach besprechen wir die Fragen.|之后我们讨论这些问题。
`,
  },
  {
    id: 'beruf',
    level: 'B1',
    title: '求职与工作',
    rows: `
die Ausbildung|Ausbildungen|职业培训|Im August beginnt meine Ausbildung.|我的职业培训八月开始。
der Beruf|Berufe|职业|Was sind Sie von Beruf?|您的职业是什么？
die Bewerbung|Bewerbungen|求职申请|Ich schicke meine Bewerbung heute ab.|我今天发出求职申请。
der Lebenslauf|Lebensläufe|简历|Mein Lebenslauf ist zwei Seiten lang.|我的简历有两页。
das Zeugnis|Zeugnisse|证书、成绩单|Legen Sie bitte Ihr Zeugnis bei.|请附上您的证书。
das Praktikum|Praktika|实习|Ich mache ein Praktikum in einer Werkstatt.|我在一家车间实习。
die Erfahrung|Erfahrungen|经验、经历|Haben Sie Erfahrung im Verkauf?|您有销售经验吗？
die Stelle|Stellen|职位|Die Stelle ist noch frei.|这个职位仍然空缺。
das Unternehmen|Unternehmen|企业|Das Unternehmen sucht neue Mitarbeiter.|这家企业在招聘新员工。
das Vorstellungsgespräch|Vorstellungsgespräche|面试|Morgen habe ich ein Vorstellungsgespräch.|我明天有面试。
der Vertrag|Verträge|合同|Der Vertrag gilt für zwei Jahre.|这份合同有效期为两年。
das Gehalt|Gehälter|薪水|Das Gehalt wird monatlich gezahlt.|工资按月发放。
die Abteilung|Abteilungen|部门|In welcher Abteilung arbeiten Sie?|您在哪个部门工作？
die Besprechung|Besprechungen|会议、商谈|Die Besprechung beginnt um neun.|会议九点开始。
die Frist|Fristen|期限|Die Frist endet am Montag.|期限到周一截止。
die Voraussetzung|Voraussetzungen|前提、必要条件|Gutes Deutsch ist eine Voraussetzung.|良好的德语水平是必要条件。
die Fähigkeit|Fähigkeiten|能力|Diese Fähigkeit kann man lernen.|这种能力可以通过学习获得。
der Vorschlag|Vorschläge|建议|Dein Vorschlag gefällt mir.|我喜欢你的建议。
die Lösung|Lösungen|解决办法|Wir suchen gemeinsam eine Lösung.|我们一起寻找解决办法。
die Entscheidung|Entscheidungen|决定|Die Entscheidung fällt nächste Woche.|下周会作出决定。
sich bewerben|反身动词|申请职位|Sie möchte sich um die Stelle bewerben.|她想申请这个职位。
teilnehmen|可分动词|参加|Ich möchte am Kurs teilnehmen.|我想参加这门课程。
vereinbaren|动词|约定|Können wir einen Termin vereinbaren?|我们能约个时间吗？
verschieben|动词|推迟、改期|Wir müssen das Treffen verschieben.|我们得把会面改期。
vorbereiten|可分动词|准备|Ich muss die Präsentation vorbereiten.|我得准备报告。
unterschreiben|动词|签字|Bitte unterschreiben Sie hier.|请您在这里签字。
erreichen|动词|达到、联系到|Wie kann ich Sie erreichen?|我怎样才能联系到您？
empfehlen|动词|推荐|Können Sie mir einen Kurs empfehlen?|您能给我推荐一门课程吗？
erledigen|动词|办妥、完成|Das kann ich heute erledigen.|这件事我今天可以办妥。
verbessern|动词|改善、提高|Ich möchte mein Deutsch verbessern.|我想提高我的德语水平。
sich entscheiden|反身动词|作出选择|Man muss sich heute entscheiden.|今天就得作出选择。
erwarten|动词|期待、预期|Was erwarten Sie von uns?|您对我们有什么期待？
zuverlässig|形容词|可靠的|Meine Kollegin ist sehr zuverlässig.|我的同事很可靠。
pünktlich|形容词|准时的|Der Zug ist heute pünktlich.|火车今天准点。
verantwortlich|形容词|负责的|Wer ist dafür verantwortlich?|这由谁负责？
beruflich|形容词|职业上的|Ich bin beruflich in Berlin.|我因公在柏林。
erfolgreich|形容词|成功的|Das Projekt war erfolgreich.|项目很成功。
gemeinsam|副词|共同地|Wir planen die Reise gemeinsam.|我们共同计划这次出行。
deshalb|副词|因此|Ich bin krank, deshalb bleibe ich zu Hause.|我病了，所以待在家里。
trotzdem|副词|尽管如此|Es regnet, trotzdem gehe ich joggen.|下雨了，我仍然去慢跑。
`,
  },
  {
    id: 'forschung',
    level: 'B2',
    title: '科研与表达',
    rows: `
die Forschung|–|研究、科研|Die Forschung braucht Zeit.|科研需要时间。
die Untersuchung|Untersuchungen|调查、研究|Die Untersuchung dauerte ein Jahr.|这项研究持续了一年。
die Erkenntnis|Erkenntnisse|认识、发现|Diese Erkenntnis verändert unsere Sicht.|这一发现改变了我们的看法。
der Zusammenhang|Zusammenhänge|关联|Es besteht ein enger Zusammenhang.|这之间有密切联系。
die Annahme|Annahmen|假设|Wir überprüfen diese Annahme.|我们检验这个假设。
das Ergebnis|Ergebnisse|结果|Das Ergebnis überrascht uns.|这个结果让我们吃惊。
die Methode|Methoden|方法|Diese Methode spart Zeit.|这种方法节省时间。
der Versuch|Versuche|实验、尝试|Wir wiederholen den Versuch.|我们重复这项实验。
die Messung|Messungen|测量|Die Messung dauert wenige Sekunden.|测量只需要几秒钟。
die Abweichung|Abweichungen|偏差|Die Abweichung ist gering.|偏差很小。
die Ursache|Ursachen|原因|Die Ursache ist noch unklar.|原因尚不清楚。
die Auswirkung|Auswirkungen|影响、作用|Welche Auswirkungen hat das?|这有什么影响？
der Einfluss|Einflüsse|影响力、影响|Der Einfluss der Temperatur ist gering.|温度的影响很小。
die Wellenlänge|Wellenlängen|波长|Die Wellenlänge wird in Nanometern angegeben.|波长用纳米表示。
die Linse|Linsen|透镜|Die Linse bündelt das Licht.|透镜使光会聚。
der Strahl|Strahlen|光线、射线|Der Strahl trifft auf den Spiegel.|光线照射到镜面上。
die Oberfläche|Oberflächen|表面|Die Oberfläche ist glatt.|表面很光滑。
das Verfahren|Verfahren|工艺、方法|Das Verfahren ist weit verbreitet.|这种方法应用广泛。
die Schlussfolgerung|Schlussfolgerungen|结论、推论|Welche Schlussfolgerung ziehen Sie daraus?|您由此得出什么结论？
der Unterschied|Unterschiede|区别、差异|Wo liegt der Unterschied?|差别在哪里？
untersuchen|动词|研究、调查|Wir untersuchen die Ursache.|我们研究原因。
vergleichen|动词|比较|Wir vergleichen die beiden Kurven.|我们比较这两条曲线。
nachweisen|可分动词|证实、检出|Lässt sich der Effekt nachweisen?|能够证实这种效应吗？
begründen|动词|说明理由|Bitte begründen Sie Ihre Entscheidung.|请说明您作出这一决定的理由。
berücksichtigen|动词|考虑到|Wir müssen die Kosten berücksichtigen.|我们得把费用考虑进去。
beschreiben|动词|描述|Wie würden Sie den Verlauf beschreiben?|您会怎样描述这个变化过程？
bestimmen|动词|确定、测定|Wir bestimmen die Brennweite.|我们测定焦距。
durchführen|可分动词|实施、进行|Wir wollen eine Messung durchführen.|我们想进行一次测量。
auswerten|可分动词|分析、评估|Wir müssen die Daten auswerten.|我们需要分析数据。
erläutern|动词|阐释|Können Sie das genauer erläutern?|您能更详细地解释一下吗？
voraussetzen|可分动词|以…为前提|Das dürfen wir nicht voraussetzen.|我们不能预先作此假定。
darstellen|可分动词|呈现、表示|Man kann die Daten grafisch darstellen.|可以用图形呈现数据。
wesentlich|形容词|本质的、关键的|Dieser Punkt ist wesentlich.|这一点至关重要。
eindeutig|形容词|明确的、无歧义的|Das Ergebnis ist eindeutig.|结果很明确。
abhängig|形容词|依赖的、取决于…的|Der Wert ist von der Temperatur abhängig.|该数值取决于温度。
unabhängig|形容词|独立的|Die Ereignisse sind voneinander unabhängig.|这些事件相互独立。
allerdings|副词|不过、然而|Das ist allerdings teuer.|不过那很昂贵。
hingegen|副词|与此相反|Die zweite Methode hingegen spart Zeit.|相比之下，第二种方法更节省时间。
folglich|副词|因而、所以|Die Daten fehlen, folglich bleibt die Frage offen.|缺少数据，因此问题仍无定论。
insbesondere|副词|尤其、特别|Das gilt insbesondere für kleine Werte.|这尤其适用于较小的数值。
`,
  },
];
if (typeof module !== 'undefined') module.exports = WORDBOOKS;
