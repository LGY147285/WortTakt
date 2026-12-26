// 每行一组德中对照。练习始终按句子原顺序进行。
const ARTICLES = [
  {
    id: 'morgen',
    level: 'A1',
    title: 'Ein Morgen in Berlin',
    zh: '柏林的早晨',
    rows: `
Ich wohne in Berlin.|我住在柏林。
Am Morgen öffne ich das Fenster.|早晨我打开窗户。
Die Luft ist frisch.|空气很清新。
Ich esse einen Apfel und trinke Tee.|我吃一个苹果，喝点茶。
Dann fahre ich mit dem Fahrrad zur Schule.|然后我骑自行车去学校。
`,
  },
  {
    id: 'cafe',
    level: 'A1',
    title: 'Im Café',
    zh: '咖啡馆点单',
    rows: `
Guten Tag!|您好！
Was möchten Sie trinken?|您想喝点什么？
Einen Kaffee mit Milch, bitte.|请给我一杯加奶的咖啡。
Möchten Sie auch ein Stück Kuchen?|您还想要一块蛋糕吗？
Ja, sehr gern!|好啊，非常乐意！
Was kostet das zusammen?|一共多少钱？
Das macht sechs Euro.|一共六欧元。
`,
  },
  {
    id: 'weg',
    level: 'A1',
    title: 'Wo ist der Bahnhof?',
    zh: '去车站怎么走',
    rows: `
Entschuldigung, wo ist der Bahnhof?|打扰一下，火车站在哪里？
Gehen Sie geradeaus bis zur Ampel.|请直走到红绿灯那里。
Biegen Sie dann rechts ab.|然后请右转。
Der Bahnhof ist auf der linken Seite.|车站在左手边。
Vielen Dank für Ihre Hilfe!|非常感谢您的帮助！
`,
  },
  {
    id: 'umzug',
    level: 'A2',
    title: 'Die neue Wohnung',
    zh: '搬进新家',
    rows: `
Am Samstag ziehe ich um.|我星期六搬家。
Meine neue Wohnung hat einen kleinen Balkon.|我的新房有一个小阳台。
Zwei Freunde helfen mir beim Umzug.|两个朋友帮我搬家。
Wir tragen die Bücher in die Wohnung.|我们把书搬进公寓。
Danach essen wir zusammen auf dem Balkon.|之后我们一起在阳台上吃饭。
`,
  },
  {
    id: 'kurs',
    level: 'A2',
    title: 'Im Sprachkurs',
    zh: '语言班的一天',
    rows: `
Mein Sprachkurs beginnt um neun Uhr.|我的语言课九点开始。
Zuerst hören wir ein kurzes Gespräch.|我们先听一段简短的对话。
Dann schreiben wir die neuen Wörter auf.|然后我们记下新单词。
In der Pause sprechen wir über das Wochenende.|休息时我们聊周末的事。
Zu Hause wiederhole ich die Sätze laut.|回家后我大声复述这些句子。
`,
  },
  {
    id: 'ticket',
    level: 'A2',
    title: 'Ein anderer Zug',
    zh: '改乘另一班火车',
    rows: `
Mein Zug hat heute Verspätung.|我的火车今天晚点了。
Ich frage am Schalter nach einer anderen Verbindung.|我在窗口询问别的乘车方案。
In zehn Minuten fährt ein Zug nach Köln.|十分钟后有一班开往科隆的列车。
Dort muss ich einmal umsteigen.|在那里我需要换乘一次。
Zum Glück gilt meine Fahrkarte auch für diesen Zug.|幸好我的车票也能坐这班车。
`,
  },
  {
    id: 'brief',
    level: 'B1',
    title: 'Eine Bewerbung',
    zh: '申请职业培训',
    rows: `
Auf Ihrer Webseite habe ich eine interessante Anzeige gefunden.|我在贵方网站上看到一则很有吸引力的广告。
Ich möchte mich um einen Ausbildungsplatz bewerben.|我想申请一个职业培训岗位。
Zurzeit studiere ich in China.|我目前在中国上大学。
In einem Praktikum habe ich erste Erfahrungen gesammelt.|我在一段实习中积累了初步经验。
Über eine Einladung zum Gespräch würde ich mich sehr freuen.|如能获得面谈邀请，我将非常高兴。
`,
  },
  {
    id: 'termin',
    level: 'B1',
    title: 'Eine Bitte per E-Mail',
    zh: '用邮件改约时间',
    rows: `
Vielen Dank für Ihre schnelle Antwort.|非常感谢您的快速回复。
Leider muss ich unseren Termin verschieben.|很遗憾，我得把我们的约会改期。
Am Mittwoch habe ich eine Prüfung.|星期三我有一场考试。
Wäre ein Gespräch am Freitag möglich?|星期五能否面谈？
Ich freue mich auf Ihre Rückmeldung.|期待您的回复。
`,
  },
  {
    id: 'team',
    level: 'B1',
    title: 'Unser erstes Projekt',
    zh: '第一次团队合作',
    rows: `
Unser Team arbeitet an einem neuen Projekt.|我们团队在做一个新项目。
Zuerst verteilen wir die Aufgaben.|我们先分配任务。
Ich bin für die Messungen verantwortlich.|我负责测量。
Bei Fragen kann ich mich an meine Kollegin wenden.|遇到问题可以向我的同事请教。
Am Freitag stellen wir die Ergebnisse vor.|星期五我们介绍结果。
`,
  },
  {
    id: 'optik',
    level: 'B2',
    title: 'Licht durch eine Linse',
    zh: '光线穿过透镜',
    rows: `
Im Labor untersuchen wir eine Sammellinse.|我们在实验室研究一枚会聚透镜。
Das Licht fällt parallel zur optischen Achse ein.|光平行于光轴入射。
Hinter der Linse befindet sich ein Schirm.|透镜后方有一块屏幕。
Wir verschieben ihn, bis der Lichtfleck möglichst klein ist.|我们移动屏幕，直到光斑尽可能小。
So können wir die Lage des Brennpunkts abschätzen.|这样就能估计焦点的位置。
`,
  },
  {
    id: 'wissen',
    level: 'B2',
    title: 'Lernen mit Fragen',
    zh: '带着问题学习',
    rows: `
Wer eine Formel kennt, versteht sie nicht unbedingt.|知道公式的人不一定理解它。
Deshalb suche ich zuerst nach einem einfachen Beispiel.|因此我先找一个简单的例子。
Anschließend verändere ich eine Bedingung.|接着我改变一个条件。
Bevor ich rechne, versuche ich das Ergebnis vorherzusagen.|在计算前，我试着预测结果。
Eine Abweichung zeigt mir, wo ich genauer hinsehen sollte.|偏差提示我应该在哪里看得更仔细。
`,
  },
  {
    id: 'daten',
    level: 'B2',
    title: 'Von Daten zu Aussagen',
    zh: '从数据到结论',
    rows: `
Die erste Messung liefert einen unerwarteten Wert.|第一次测量得到了意料之外的数值。
Um die Ursache zu finden, wiederholen wir den Versuch.|为了找到原因，我们重复实验。
Dabei halten wir die Temperatur konstant.|在此期间我们保持温度恒定。
Die neuen Ergebnisse weichen nur geringfügig voneinander ab.|新结果之间只有轻微偏差。
Für eine eindeutige Aussage benötigen wir jedoch weitere Daten.|不过，要得出明确结论还需要更多数据。
`,
  },
];
if (typeof module !== 'undefined') module.exports = ARTICLES;
