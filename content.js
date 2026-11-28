/* Built-in content: language list, starter courses and grammar topics.
   Card format: "front|back|example|example translation" (front = target language, back = Polish). */
window.CONTENT = {
  languages: [
    ['en-GB', 'angielski (UK)'], ['en-US', 'angielski (USA)'], ['de-DE', 'niemiecki'], ['es-ES', 'hiszpański'],
    ['fr-FR', 'francuski'], ['it-IT', 'włoski'], ['pt-PT', 'portugalski'], ['pt-BR', 'portugalski (Brazylia)'],
    ['nl-NL', 'niderlandzki'], ['sv-SE', 'szwedzki'], ['nb-NO', 'norweski'], ['da-DK', 'duński'], ['fi-FI', 'fiński'],
    ['cs-CZ', 'czeski'], ['sk-SK', 'słowacki'], ['uk-UA', 'ukraiński'], ['ru-RU', 'rosyjski'], ['hu-HU', 'węgierski'],
    ['ro-RO', 'rumuński'], ['hr-HR', 'chorwacki'], ['sr-RS', 'serbski'], ['sl-SI', 'słoweński'], ['bg-BG', 'bułgarski'],
    ['lt-LT', 'litewski'], ['lv-LV', 'łotewski'], ['et-EE', 'estoński'], ['el-GR', 'grecki'], ['tr-TR', 'turecki'],
    ['ca-ES', 'kataloński'], ['ja-JP', 'japoński'], ['ko-KR', 'koreański'], ['zh-CN', 'chiński (mandaryński)'],
    ['ar-SA', 'arabski'], ['he-IL', 'hebrajski'], ['hi-IN', 'hindi'], ['vi-VN', 'wietnamski'], ['th-TH', 'tajski'],
    ['id-ID', 'indonezyjski']
  ],

  courses: [
    {
      id: 'en-legal', langs: ['en'], name: 'Angielski prawniczy i finansowy', level: 'B2–C1',
      desc: 'Umowy, nadzór, fundusze inwestycyjne.',
      cards: [
        'governing law|prawo właściwe|The governing law of the contract is English law.|Prawem właściwym dla umowy jest prawo angielskie.',
        'jurisdiction|jurysdykcja; właściwość sądu|The courts of Warsaw shall have exclusive jurisdiction.|Wyłączną jurysdykcję mają sądy w Warszawie.',
        'breach of contract|naruszenie umowy|The supplier was liable for breach of contract.|Dostawca odpowiadał za naruszenie umowy.',
        'liability|odpowiedzialność (prawna)|Our liability is limited to the fees paid.|Nasza odpowiedzialność jest ograniczona do zapłaconych opłat.',
        'indemnify|zwolnić z odpowiedzialności; zrekompensować szkodę|The client shall indemnify the bank against all losses.|Klient zwolni bank z odpowiedzialności za wszelkie straty.',
        'warranty|zapewnienie umowne; gwarancja|The seller gives no warranty as to the condition of the goods.|Sprzedawca nie udziela żadnych zapewnień co do stanu towaru.',
        'representations|oświadczenia (umowne)|Each party makes the following representations.|Każda ze stron składa następujące oświadczenia.',
        'termination|rozwiązanie (umowy)|Either party may give notice of termination.|Każda ze stron może wypowiedzieć umowę.',
        'notice period|okres wypowiedzenia|The notice period is three months.|Okres wypowiedzenia wynosi trzy miesiące.',
        'force majeure|siła wyższa|Neither party is liable for delays caused by force majeure.|Żadna ze stron nie odpowiada za opóźnienia spowodowane siłą wyższą.',
        'confidentiality|poufność|The confidentiality obligations survive termination.|Obowiązki poufności obowiązują także po rozwiązaniu umowy.',
        'severability|rozdzielność postanowień (klauzula salwatoryjna)|The severability clause keeps the rest of the contract valid.|Klauzula salwatoryjna utrzymuje w mocy resztę umowy.',
        'amendment|zmiana (umowy); aneks|Any amendment must be made in writing.|Każda zmiana wymaga formy pisemnej.',
        'in writing|na piśmie; w formie pisemnej|All notices must be given in writing.|Wszystkie zawiadomienia muszą być złożone na piśmie.',
        'shall|(w umowie) zobowiązuje się; jest obowiązany|The Manager shall provide monthly reports.|Zarządzający jest obowiązany przekazywać comiesięczne raporty.',
        'hereinafter|zwany dalej|ABC Ltd (hereinafter the "Company") is the seller.|ABC Ltd (zwana dalej „Spółką”) jest sprzedającym.',
        'whereas|zważywszy, że (w preambule)|Whereas the parties wish to cooperate, they agree as follows.|Zważywszy, że strony pragną współpracować, uzgadniają, co następuje.',
        'in accordance with|zgodnie z|Data is processed in accordance with the GDPR.|Dane są przetwarzane zgodnie z RODO.',
        'applicable law|obowiązujące przepisy|The fund complies with all applicable law.|Fundusz przestrzega wszystkich obowiązujących przepisów.',
        'without prejudice to|bez uszczerbku dla|This is without prejudice to any other rights of the client.|Pozostaje to bez uszczerbku dla innych praw klienta.',
        'subject to|z zastrzeżeniem; pod warunkiem|Subject to clause 5, the fee is payable monthly.|Z zastrzeżeniem pkt 5 opłata jest płatna miesięcznie.',
        'power of attorney|pełnomocnictwo|She signed the agreement under a power of attorney.|Podpisała umowę na podstawie pełnomocnictwa.',
        'articles of association|umowa spółki; statut|The articles of association require board approval.|Statut wymaga zgody zarządu.',
        'management board|zarząd|The management board approved the budget.|Zarząd zatwierdził budżet.',
        'supervisory board|rada nadzorcza|The supervisory board meets every quarter.|Rada nadzorcza zbiera się co kwartał.',
        'shareholder|akcjonariusz; wspólnik|The sole shareholder adopted the resolution.|Jedyny akcjonariusz podjął uchwałę.',
        'regulator|organ nadzoru|The regulator approved the prospectus.|Organ nadzoru zatwierdził prospekt.',
        'compliance|zgodność z przepisami (compliance)|The compliance department reviews all marketing materials.|Dział compliance sprawdza wszystkie materiały marketingowe.',
        'anti-money laundering|przeciwdziałanie praniu pieniędzy|New clients go through anti-money laundering checks.|Nowi klienci przechodzą weryfikację AML.',
        'due diligence|badanie due diligence; należyta staranność|The buyer completed legal due diligence.|Kupujący zakończył prawne badanie due diligence.',
        'conflict of interest|konflikt interesów|Any conflict of interest must be disclosed.|Każdy konflikt interesów musi zostać ujawniony.',
        'in breach of|z naruszeniem|The transfer was made in breach of the agreement.|Przelewu dokonano z naruszeniem umowy.',
        'investment fund|fundusz inwestycyjny|The investment fund invests mainly in bonds.|Fundusz inwestycyjny inwestuje głównie w obligacje.',
        'management company|towarzystwo funduszy inwestycyjnych; spółka zarządzająca|The management company is authorised by the regulator.|Towarzystwo ma zezwolenie organu nadzoru.',
        'depositary|depozytariusz|The depositary safekeeps the fund\'s assets.|Depozytariusz przechowuje aktywa funduszu.',
        'prospectus|prospekt informacyjny|The prospectus describes the investment policy.|Prospekt opisuje politykę inwestycyjną.',
        'key information document|dokument zawierający kluczowe informacje (KID)|Investors receive the key information document before subscription.|Inwestorzy otrzymują KID przed nabyciem jednostek.',
        'net asset value|wartość aktywów netto|The net asset value is calculated every business day.|Wartość aktywów netto jest wyceniana w każdym dniu roboczym.',
        'units|jednostki uczestnictwa|Investors purchase units of the fund.|Inwestorzy nabywają jednostki uczestnictwa funduszu.',
        'redemption|odkupienie (jednostek)|Redemption requests are settled within three business days.|Zlecenia odkupienia są rozliczane w ciągu trzech dni roboczych.',
        'subscription|nabycie (zapis)|The subscription fee is 1%.|Opłata za nabycie wynosi 1%.',
        'unitholder|uczestnik funduszu|Unitholders are notified of any changes to the statute.|Uczestnicy są zawiadamiani o każdej zmianie statutu.',
        'portfolio|portfel (inwestycyjny)|The portfolio is diversified across sectors.|Portfel jest zdywersyfikowany między sektory.',
        'asset allocation|alokacja aktywów|The asset allocation is reviewed every month.|Alokacja aktywów jest przeglądana co miesiąc.',
        'benchmark|wzorzec (benchmark)|The fund outperformed its benchmark.|Fundusz osiągnął wynik lepszy od benchmarku.',
        'yield|rentowność|Bond yields rose sharply last week.|Rentowności obligacji mocno wzrosły w zeszłym tygodniu.',
        'liquidity|płynność|Liquidity risk is monitored daily.|Ryzyko płynności jest monitorowane codziennie.',
        'leverage|dźwignia finansowa|The fund does not use leverage.|Fundusz nie stosuje dźwigni finansowej.',
        'performance fee|opłata za wyniki|A performance fee is charged above the benchmark.|Opłata za wyniki jest pobierana powyżej benchmarku.',
        'retail investor|inwestor detaliczny|This product is not suitable for every retail investor.|Ten produkt nie jest odpowiedni dla każdego inwestora detalicznego.',
        'professional client|klient profesjonalny|Only professional clients may invest in this fund.|W ten fundusz mogą inwestować tylko klienci profesjonalni.',
        'annual report|sprawozdanie roczne|The annual report is audited by an external firm.|Sprawozdanie roczne bada zewnętrzna firma.',
        'merger|połączenie (spółek lub funduszy)|The merger of the two funds requires approval.|Połączenie dwóch funduszy wymaga zgody.',
        'liquidation|likwidacja|The fund went into liquidation in 2024.|Fundusz został postawiony w stan likwidacji w 2024 roku.',
        'business day|dzień roboczy|Payment is due on the next business day.|Płatność jest wymagalna w następnym dniu roboczym.'
      ]
    },
    {
      id: 'en-b2', langs: ['en'], name: 'Angielski: phrasal verbs i kolokacje', level: 'B1–B2',
      desc: 'Zwroty do pracy i rozmowy.',
      cards: [
        'carry out|przeprowadzić|We carried out a detailed review.|Przeprowadziliśmy szczegółowy przegląd.',
        'look into|zbadać; przyjrzeć się|I\'ll look into the matter tomorrow.|Przyjrzę się sprawie jutro.',
        'put off|odłożyć (na później)|They put off the meeting until Friday.|Przełożyli spotkanie na piątek.',
        'come up with|wymyślić; zaproponować|She came up with a better solution.|Wymyśliła lepsze rozwiązanie.',
        'figure out|rozgryźć; zrozumieć|I can\'t figure out how this works.|Nie mogę rozgryźć, jak to działa.',
        'turn down|odrzucić (propozycję)|He turned down the offer.|Odrzucił ofertę.',
        'set up|założyć; zorganizować|They set up a new company.|Założyli nową firmę.',
        'run out of|skończyć się (komuś)|We have run out of time.|Skończył nam się czas.',
        'get along with|dogadywać się z|I get along with my colleagues.|Dogaduję się ze współpracownikami.',
        'bring up|poruszyć (temat)|Don\'t bring up the budget today.|Nie poruszaj dziś tematu budżetu.',
        'follow up|wrócić do sprawy; ponowić kontakt|I\'ll follow up with an email.|Wrócę do sprawy mailowo.',
        'point out|zwrócić uwagę (na)|She pointed out a mistake in clause 4.|Zwróciła uwagę na błąd w punkcie 4.',
        'deal with|zająć się; poradzić sobie z|Who deals with complaints?|Kto zajmuje się reklamacjami?',
        'take over|przejąć|A larger firm took over the company.|Większa firma przejęła spółkę.',
        'go through|przejrzeć; omówić krok po kroku|Let\'s go through the draft together.|Przejrzyjmy razem projekt.',
        'make a decision|podjąć decyzję|We need to make a decision by Monday.|Musimy podjąć decyzję do poniedziałku.',
        'meet a deadline|dotrzymać terminu|We worked late to meet the deadline.|Pracowaliśmy do późna, żeby dotrzymać terminu.',
        'take into account|wziąć pod uwagę|Please take into account the new rules.|Proszę wziąć pod uwagę nowe zasady.',
        'raise a concern|zgłosić zastrzeżenie|The auditor raised a concern about the valuation.|Audytor zgłosił zastrzeżenie co do wyceny.',
        'reach an agreement|osiągnąć porozumienie|The parties reached an agreement.|Strony osiągnęły porozumienie.',
        'on behalf of|w imieniu|I am writing on behalf of my client.|Piszę w imieniu mojego klienta.',
        'as soon as possible|jak najszybciej|Please reply as soon as possible.|Proszę o jak najszybszą odpowiedź.',
        'by the way|przy okazji|By the way, did you get my message?|Przy okazji, dostałeś moją wiadomość?',
        'look forward to|czekać z niecierpliwością na|I look forward to hearing from you.|Czekam na odpowiedź.',
        'it\'s up to you|to zależy od ciebie|We can meet today or tomorrow, it\'s up to you.|Możemy się spotkać dziś albo jutro, jak wolisz.',
        'to be honest|szczerze mówiąc|To be honest, I prefer the first version.|Szczerze mówiąc, wolę pierwszą wersję.',
        'make sense|mieć sens|Does this clause make sense to you?|Czy ten zapis ma dla ciebie sens?',
        'in the meantime|w międzyczasie|In the meantime, please review the draft.|W międzyczasie proszę przejrzeć projekt.',
        'catch up|nadrobić; spotkać się i pogadać|Let\'s catch up over coffee.|Spotkajmy się na kawie i pogadajmy.',
        'keep in mind|pamiętać; mieć na uwadze|Keep in mind that the office closes at five.|Pamiętaj, że biuro zamykają o piątej.'
      ]
    },
    {
      id: 'de-a1', langs: ['de'], name: 'Niemiecki od podstaw', level: 'A1',
      desc: 'Powitania, codzienne słowa i czasowniki.',
      cards: [
        'Guten Morgen|dzień dobry (rano)|Guten Morgen, Frau Schmidt!|Dzień dobry, pani Schmidt!',
        'Guten Tag|dzień dobry|Guten Tag, wie kann ich helfen?|Dzień dobry, w czym mogę pomóc?',
        'danke|dziękuję|Danke für Ihre Hilfe.|Dziękuję za pomoc.',
        'bitte|proszę|Einen Kaffee, bitte.|Kawę, proszę.',
        'Entschuldigung|przepraszam|Entschuldigung, wo ist der Bahnhof?|Przepraszam, gdzie jest dworzec?',
        'Wie geht es Ihnen?|Jak się pan/pani ma?|Guten Tag! Wie geht es Ihnen?|Dzień dobry! Jak się pani ma?',
        'ich heiße|nazywam się|Ich heiße Anna.|Nazywam się Anna.',
        'Ich verstehe nicht.|Nie rozumiem.|Entschuldigung, ich verstehe nicht.|Przepraszam, nie rozumiem.',
        'Wie viel kostet das?|Ile to kosztuje?|Wie viel kostet das Ticket?|Ile kosztuje bilet?',
        'Auf Wiedersehen|do widzenia|Danke und auf Wiedersehen!|Dziękuję i do widzenia!',
        'tschüss|cześć (na pożegnanie)|Tschüss, bis morgen!|Cześć, do jutra!',
        'bis morgen|do jutra|Ich sehe dich bis morgen.|Do zobaczenia jutro.',
        'das Wasser|woda|Ein Glas Wasser, bitte.|Szklankę wody, proszę.',
        'der Kaffee|kawa|Der Kaffee ist heiß.|Kawa jest gorąca.',
        'das Brot|chleb|Ich kaufe Brot.|Kupuję chleb.',
        'die Arbeit|praca|Die Arbeit beginnt um acht.|Praca zaczyna się o ósmej.',
        'das Haus|dom|Das Haus ist groß.|Dom jest duży.',
        'die Stadt|miasto|Berlin ist eine große Stadt.|Berlin jest dużym miastem.',
        'der Bahnhof|dworzec|Der Bahnhof ist nicht weit.|Dworzec nie jest daleko.',
        'die Straße|ulica|Ich wohne in dieser Straße.|Mieszkam na tej ulicy.',
        'das Auto|samochód|Das Auto ist neu.|Samochód jest nowy.',
        'die Familie|rodzina|Meine Familie wohnt in Polen.|Moja rodzina mieszka w Polsce.',
        'der Tag|dzień|Heute ist ein schöner Tag.|Dziś jest piękny dzień.',
        'die Woche|tydzień|Ich arbeite fünf Tage pro Woche.|Pracuję pięć dni w tygodniu.',
        'die Zeit|czas|Ich habe keine Zeit.|Nie mam czasu.',
        'der Freund|przyjaciel; chłopak|Mein Freund heißt Paul.|Mój przyjaciel ma na imię Paul.',
        'sein|być|Ich bin müde.|Jestem zmęczona.',
        'haben|mieć|Wir haben einen Hund.|Mamy psa.',
        'gehen|iść|Ich gehe nach Hause.|Idę do domu.',
        'machen|robić|Was machst du heute?|Co dziś robisz?',
        'sprechen|mówić|Ich spreche ein bisschen Deutsch.|Mówię trochę po niemiecku.',
        'kommen|przychodzić; pochodzić|Ich komme aus Polen.|Pochodzę z Polski.',
        'wohnen|mieszkać|Wo wohnst du?|Gdzie mieszkasz?',
        'essen|jeść|Wir essen um sieben.|Jemy o siódmej.',
        'trinken|pić|Was möchtest du trinken?|Co chcesz do picia?',
        'arbeiten|pracować|Ich arbeite in Warschau.|Pracuję w Warszawie.',
        'heute|dziś|Heute habe ich frei.|Dziś mam wolne.',
        'morgen|jutro|Morgen fahre ich nach Berlin.|Jutro jadę do Berlina.',
        'gut|dobry; dobrze|Das Essen ist sehr gut.|Jedzenie jest bardzo dobre.',
        'klein|mały|Die Wohnung ist klein.|Mieszkanie jest małe.',
        'teuer|drogi|Das Hotel ist zu teuer.|Hotel jest za drogi.',
        'viel|dużo|Ich habe viel Arbeit.|Mam dużo pracy.'
      ]
    },
    {
      id: 'es-a1', langs: ['es'], name: 'Hiszpański od podstaw', level: 'A1',
      desc: 'Powitania, codzienne słowa i czasowniki.',
      cards: [
        'hola|cześć|¡Hola! ¿Qué tal?|Cześć! Jak leci?',
        'buenos días|dzień dobry (rano)|Buenos días, señora García.|Dzień dobry, pani García.',
        'buenas tardes|dzień dobry (po południu)|Buenas tardes, ¿en qué puedo ayudarle?|Dzień dobry, w czym mogę pomóc?',
        'gracias|dziękuję|Muchas gracias por tu ayuda.|Bardzo dziękuję za pomoc.',
        'por favor|proszę|Un café, por favor.|Kawę, proszę.',
        'perdón|przepraszam|Perdón, ¿dónde está la estación?|Przepraszam, gdzie jest dworzec?',
        '¿Cómo estás?|Jak się masz?|Hola, Marta, ¿cómo estás?|Cześć, Marta, jak się masz?',
        'me llamo|nazywam się|Me llamo Anna.|Nazywam się Anna.',
        'No entiendo.|Nie rozumiem.|Lo siento, no entiendo.|Przykro mi, nie rozumiem.',
        '¿Cuánto cuesta?|Ile kosztuje?|¿Cuánto cuesta el billete?|Ile kosztuje bilet?',
        'adiós|do widzenia|Adiós, hasta mañana.|Do widzenia, do jutra.',
        'hasta luego|na razie; do zobaczenia|Hasta luego, chicos.|Na razie, chłopaki.',
        'el agua|woda|Un vaso de agua, por favor.|Szklankę wody, proszę.',
        'el café|kawa|El café está caliente.|Kawa jest gorąca.',
        'el pan|chleb|Compro pan todos los días.|Codziennie kupuję chleb.',
        'el trabajo|praca|El trabajo empieza a las ocho.|Praca zaczyna się o ósmej.',
        'la casa|dom|La casa es grande.|Dom jest duży.',
        'la ciudad|miasto|Madrid es una ciudad bonita.|Madryt to piękne miasto.',
        'la estación|dworzec; stacja|La estación está cerca.|Dworzec jest blisko.',
        'la calle|ulica|Vivo en esta calle.|Mieszkam na tej ulicy.',
        'el coche|samochód|Mi coche es rojo.|Mój samochód jest czerwony.',
        'la familia|rodzina|Mi familia vive en Polonia.|Moja rodzina mieszka w Polsce.',
        'el día|dzień|Hoy es un día bonito.|Dziś jest piękny dzień.',
        'la semana|tydzień|Trabajo cinco días a la semana.|Pracuję pięć dni w tygodniu.',
        'el tiempo|czas; pogoda|No tengo tiempo.|Nie mam czasu.',
        'el amigo|przyjaciel; kolega|Mi amigo se llama Pablo.|Mój przyjaciel ma na imię Pablo.',
        'ser|być (cecha stała)|Soy polaca.|Jestem Polką.',
        'estar|być (stan, miejsce)|Estoy cansada.|Jestem zmęczona.',
        'tener|mieć|Tenemos un perro.|Mamy psa.',
        'ir|iść; jechać|Voy a casa.|Idę do domu.',
        'hacer|robić|¿Qué haces hoy?|Co dziś robisz?',
        'hablar|mówić|Hablo un poco de español.|Mówię trochę po hiszpańsku.',
        'vivir|mieszkać; żyć|¿Dónde vives?|Gdzie mieszkasz?',
        'comer|jeść|Comemos a las dos.|Jemy o drugiej.',
        'beber|pić|¿Qué quieres beber?|Co chcesz do picia?',
        'trabajar|pracować|Trabajo en Varsovia.|Pracuję w Warszawie.',
        'hoy|dziś|Hoy no trabajo.|Dziś nie pracuję.',
        'mañana|jutro|Mañana voy a Madrid.|Jutro jadę do Madrytu.',
        'bueno|dobry|La comida es muy buena.|Jedzenie jest bardzo dobre.',
        'pequeño|mały|El piso es pequeño.|Mieszkanie jest małe.',
        'caro|drogi|El hotel es muy caro.|Hotel jest bardzo drogi.',
        'mucho|dużo|Tengo mucho trabajo.|Mam dużo pracy.'
      ]
    },
    {
      id: 'fr-a1', langs: ['fr'], name: 'Francuski od podstaw', level: 'A1',
      desc: 'Powitania, codzienne słowa i czasowniki.',
      cards: [
        'bonjour|dzień dobry|Bonjour, madame Martin.|Dzień dobry, pani Martin.',
        'bonsoir|dobry wieczór|Bonsoir, tout le monde !|Dobry wieczór wszystkim!',
        'salut|cześć|Salut, ça va ?|Cześć, jak leci?',
        'merci|dziękuję|Merci beaucoup pour votre aide.|Bardzo dziękuję za pomoc.',
        's\'il vous plaît|proszę (forma grzecznościowa)|Un café, s\'il vous plaît.|Kawę, proszę.',
        'excusez-moi|przepraszam|Excusez-moi, où est la gare ?|Przepraszam, gdzie jest dworzec?',
        'Comment allez-vous ?|Jak się pan/pani ma?|Bonjour ! Comment allez-vous ?|Dzień dobry! Jak się pani ma?',
        'je m\'appelle|nazywam się|Je m\'appelle Anna.|Nazywam się Anna.',
        'Je ne comprends pas.|Nie rozumiem.|Pardon, je ne comprends pas.|Przepraszam, nie rozumiem.',
        'Combien ça coûte ?|Ile to kosztuje?|Le billet, combien ça coûte ?|Ile kosztuje bilet?',
        'au revoir|do widzenia|Merci et au revoir !|Dziękuję i do widzenia!',
        'à demain|do jutra|Bonne soirée et à demain !|Miłego wieczoru i do jutra!',
        'l\'eau|woda|Un verre d\'eau, s\'il vous plaît.|Szklankę wody, proszę.',
        'le café|kawa|Le café est chaud.|Kawa jest gorąca.',
        'le pain|chleb|J\'achète du pain.|Kupuję chleb.',
        'le travail|praca|Le travail commence à huit heures.|Praca zaczyna się o ósmej.',
        'la maison|dom|La maison est grande.|Dom jest duży.',
        'la ville|miasto|Paris est une grande ville.|Paryż to duże miasto.',
        'la gare|dworzec|La gare n\'est pas loin.|Dworzec nie jest daleko.',
        'la rue|ulica|J\'habite dans cette rue.|Mieszkam na tej ulicy.',
        'la voiture|samochód|La voiture est neuve.|Samochód jest nowy.',
        'la famille|rodzina|Ma famille habite en Pologne.|Moja rodzina mieszka w Polsce.',
        'le jour|dzień|C\'est un beau jour.|To piękny dzień.',
        'la semaine|tydzień|Je travaille cinq jours par semaine.|Pracuję pięć dni w tygodniu.',
        'le temps|czas; pogoda|Je n\'ai pas le temps.|Nie mam czasu.',
        'l\'ami|przyjaciel|Mon ami s\'appelle Paul.|Mój przyjaciel ma na imię Paul.',
        'être|być|Je suis fatiguée.|Jestem zmęczona.',
        'avoir|mieć|Nous avons un chien.|Mamy psa.',
        'aller|iść; jechać|Je vais à la maison.|Idę do domu.',
        'faire|robić|Qu\'est-ce que tu fais aujourd\'hui ?|Co dziś robisz?',
        'parler|mówić|Je parle un peu français.|Mówię trochę po francusku.',
        'habiter|mieszkać|Où habites-tu ?|Gdzie mieszkasz?',
        'manger|jeść|Nous mangeons à midi.|Jemy w południe.',
        'boire|pić|Qu\'est-ce que tu veux boire ?|Co chcesz do picia?',
        'travailler|pracować|Je travaille à Varsovie.|Pracuję w Warszawie.',
        'aujourd\'hui|dziś|Aujourd\'hui, je ne travaille pas.|Dziś nie pracuję.',
        'demain|jutro|Demain, je vais à Paris.|Jutro jadę do Paryża.',
        'bon|dobry|Le repas est très bon.|Posiłek jest bardzo dobry.',
        'petit|mały|L\'appartement est petit.|Mieszkanie jest małe.',
        'cher|drogi|L\'hôtel est trop cher.|Hotel jest za drogi.',
        'beaucoup|dużo; bardzo|J\'ai beaucoup de travail.|Mam dużo pracy.'
      ]
    },
    {
      id: 'it-a1', langs: ['it'], name: 'Włoski od podstaw', level: 'A1',
      desc: 'Powitania, codzienne słowa i czasowniki.',
      cards: [
        'ciao|cześć|Ciao, come va?|Cześć, jak leci?',
        'buongiorno|dzień dobry|Buongiorno, signora Rossi.|Dzień dobry, pani Rossi.',
        'buonasera|dobry wieczór|Buonasera a tutti!|Dobry wieczór wszystkim!',
        'grazie|dziękuję|Grazie mille per l\'aiuto.|Bardzo dziękuję za pomoc.',
        'per favore|proszę|Un caffè, per favore.|Kawę, proszę.',
        'scusi|przepraszam (forma grzecznościowa)|Scusi, dov\'è la stazione?|Przepraszam, gdzie jest dworzec?',
        'Come sta?|Jak się pan/pani ma?|Buongiorno! Come sta?|Dzień dobry! Jak się pani ma?',
        'mi chiamo|nazywam się|Mi chiamo Anna.|Nazywam się Anna.',
        'Non capisco.|Nie rozumiem.|Scusi, non capisco.|Przepraszam, nie rozumiem.',
        'Quanto costa?|Ile kosztuje?|Quanto costa il biglietto?|Ile kosztuje bilet?',
        'arrivederci|do widzenia|Grazie e arrivederci!|Dziękuję i do widzenia!',
        'a domani|do jutra|Buona serata, a domani!|Miłego wieczoru, do jutra!',
        'l\'acqua|woda|Un bicchiere d\'acqua, per favore.|Szklankę wody, proszę.',
        'il caffè|kawa|Il caffè è caldo.|Kawa jest gorąca.',
        'il pane|chleb|Compro il pane ogni giorno.|Codziennie kupuję chleb.',
        'il lavoro|praca|Il lavoro comincia alle otto.|Praca zaczyna się o ósmej.',
        'la casa|dom|La casa è grande.|Dom jest duży.',
        'la città|miasto|Roma è una città bellissima.|Rzym to przepiękne miasto.',
        'la stazione|dworzec|La stazione non è lontana.|Dworzec nie jest daleko.',
        'la strada|ulica; droga|Abito in questa strada.|Mieszkam na tej ulicy.',
        'la macchina|samochód|La macchina è nuova.|Samochód jest nowy.',
        'la famiglia|rodzina|La mia famiglia vive in Polonia.|Moja rodzina mieszka w Polsce.',
        'il giorno|dzień|Oggi è un bel giorno.|Dziś jest piękny dzień.',
        'la settimana|tydzień|Lavoro cinque giorni alla settimana.|Pracuję pięć dni w tygodniu.',
        'il tempo|czas; pogoda|Non ho tempo.|Nie mam czasu.',
        'l\'amico|przyjaciel; kolega|Il mio amico si chiama Marco.|Mój przyjaciel ma na imię Marco.',
        'essere|być|Sono stanca.|Jestem zmęczona.',
        'avere|mieć|Abbiamo un cane.|Mamy psa.',
        'andare|iść; jechać|Vado a casa.|Idę do domu.',
        'fare|robić|Che cosa fai oggi?|Co dziś robisz?',
        'parlare|mówić|Parlo un po\' di italiano.|Mówię trochę po włosku.',
        'abitare|mieszkać|Dove abiti?|Gdzie mieszkasz?',
        'mangiare|jeść|Mangiamo all\'una.|Jemy o pierwszej.',
        'bere|pić|Che cosa vuoi bere?|Co chcesz do picia?',
        'lavorare|pracować|Lavoro a Varsavia.|Pracuję w Warszawie.',
        'oggi|dziś|Oggi non lavoro.|Dziś nie pracuję.',
        'domani|jutro|Domani vado a Roma.|Jutro jadę do Rzymu.',
        'buono|dobry|Il pranzo è molto buono.|Obiad jest bardzo dobry.',
        'piccolo|mały|L\'appartamento è piccolo.|Mieszkanie jest małe.',
        'caro|drogi|L\'albergo è troppo caro.|Hotel jest za drogi.',
        'molto|dużo; bardzo|Ho molto lavoro.|Mam dużo pracy.'
      ]
    }
  ],

  /* Grammar: explanation (trusted HTML written here) + gap exercises. q uses ___ for the gap. */
  grammar: {
    en: [
      {
        id: 'en-pp', title: 'Present Perfect czy Past Simple', level: 'B1',
        expl: `<p><b>Past Simple</b> – zakończona czynność w <b>określonym czasie</b> w przeszłości (yesterday, in 2020, last week, ago).</p>
<p><b>Present Perfect</b> (have/has + III forma) – skutek widoczny teraz, doświadczenie życiowe albo okres, który trwa (today, this year, ever, never, already, yet, since, for).</p>
<table><tr><th>Past Simple</th><th>Present Perfect</th></tr>
<tr><td>I <span class="ex-s">signed</span> the contract yesterday.</td><td>I <span class="ex-s">have</span> already <span class="ex-s">signed</span> the contract.</td></tr>
<tr><td>She <span class="ex-s">worked</span> there in 2019.</td><td>She <span class="ex-s">has worked</span> here since 2019.</td></tr></table>
<p>Pułapka: po polsku „pracuję tu od 5 lat” – po angielsku <i>I have worked here for five years</i>, nie <i>I work</i>.</p>`,
        ex: [
          { q: 'I ___ the report yesterday.', hint: 'send', a: ['sent'] },
          { q: 'We ___ the draft yet.', hint: 'not / finish', a: ["haven't finished", 'have not finished'] },
          { q: 'She ___ in this firm since 2018.', hint: 'work', a: ['has worked', 'has been working'] },
          { q: 'Have you ever ___ to Japan?', hint: 'be', a: ['been'] },
          { q: 'The regulator ___ the prospectus two weeks ago.', hint: 'approve', a: ['approved'] },
          { q: 'I ___ my keys! I can\'t get in.', hint: 'lose', a: ['have lost', "'ve lost"] },
          { q: 'They ___ the agreement last Monday.', hint: 'sign', a: ['signed'] },
          { q: 'He ___ three emails this morning, and it\'s only 10 a.m.', hint: 'write', a: ['has written', "'s written"] }
        ]
      },
      {
        id: 'en-cond', title: 'Zdania warunkowe (conditionals)', level: 'B1–B2',
        expl: `<table><tr><th>Typ</th><th>Budowa</th><th>Przykład</th></tr>
<tr><td>0 – fakty</td><td>if + Present, Present</td><td>If you heat ice, it melts.</td></tr>
<tr><td>1 – realne</td><td>if + Present, will</td><td>If they pay late, we will charge interest.</td></tr>
<tr><td>2 – hipotetyczne</td><td>if + Past, would</td><td>If I had more time, I would learn Italian.</td></tr>
<tr><td>3 – przeszłość, nierealne</td><td>if + Past Perfect, would have + III</td><td>If we had known, we would have acted.</td></tr></table>
<p>Po <b>if</b> nie używamy <b>will</b> ani <b>would</b> (wyjątek: grzeczne prośby). W języku formalnym: <i>Should you have any questions…</i> = If you have any questions…</p>`,
        ex: [
          { q: 'If the client ___ late, we will charge interest.', hint: 'pay', a: ['pays'] },
          { q: 'If I ___ more time, I would learn Spanish.', hint: 'have', a: ['had'] },
          { q: 'If we had known about the risk, we ___ earlier.', hint: 'act', a: ['would have acted'] },
          { q: 'If you heat water to 100°C, it ___.', hint: 'boil', a: ['boils'] },
          { q: 'I ___ the offer if I were you.', hint: 'accept', a: ['would accept', "'d accept"] },
          { q: '___ you have any questions, please contact us.', hint: 'formalnie: jeśli', a: ['Should'] },
          { q: 'If she ___ the deadline, the deal would have collapsed.', hint: 'miss', a: ['had missed'] }
        ]
      },
      {
        id: 'en-modal', title: 'Shall, will, may, must w umowach', level: 'B2–C1',
        expl: `<ul>
<li><b>shall</b> – obowiązek strony (tradycyjny styl): <i>The Seller shall deliver the goods.</i> = Sprzedawca jest obowiązany dostarczyć.</li>
<li><b>shall not</b> – zakaz: <i>The Client shall not assign this Agreement.</i></li>
<li><b>may</b> – uprawnienie, możliwość: <i>Either party may terminate…</i></li>
<li><b>must</b> – warunek konieczny (plain English zamiast shall): <i>Notices must be in writing.</i></li>
<li><b>will</b> – w nowoczesnych umowach też obowiązek lub przyszłe zdarzenie.</li>
<li><b>is entitled to</b> – ma prawo do; <b>is liable for</b> – odpowiada za.</li></ul>
<p>Nie mieszaj <i>shall</i> i <i>will</i> w tym samym znaczeniu w jednym dokumencie.</p>`,
        ex: [
          { q: 'The Seller ___ deliver the goods within 14 days.', hint: 'obowiązek, styl tradycyjny', a: ['shall'] },
          { q: 'Either party ___ terminate this Agreement on 30 days\' notice.', hint: 'uprawnienie', a: ['may'] },
          { q: 'The Client ___ assign its rights without consent.', hint: 'zakaz, styl tradycyjny', a: ['shall not'] },
          { q: 'The Buyer is ___ to a refund if the goods are defective.', hint: 'ma prawo', a: ['entitled'] },
          { q: 'The Contractor is ___ for any damage caused by its staff.', hint: 'odpowiada', a: ['liable'] },
          { q: 'All notices ___ be made in writing.', hint: 'plain English: obowiązek', a: ['must'] }
        ]
      },
      {
        id: 'en-art', title: 'Przedimki a / an / the', level: 'A2–B2',
        expl: `<ul><li><b>a/an</b> – pierwszy raz, jedna z wielu: <i>We signed a contract.</i> (an przed samogłoską w wymowie: an hour, a university)</li>
<li><b>the</b> – konkretna, znana rzecz: <i>The contract was signed in May.</i></li>
<li><b>brak</b> – ogólnie, liczba mnoga i niepoliczalne: <i>Contracts must be clear. Information is power.</i></li></ul>
<p>Uwaga: <i>information, advice, legislation, equipment</i> są niepoliczalne – bez a/an i bez -s.</p>`,
        ex: [
          { q: 'We need ___ lawyer who speaks German.', a: ['a'] },
          { q: 'I\'ll call you in ___ hour.', a: ['an'] },
          { q: '___ contract you sent me has a typo.', a: ['The'] },
          { q: 'Can you give me some ___ on this?', hint: 'rada', a: ['advice'] },
          { q: 'She studied at ___ university in Kraków.', a: ['a'] },
          { q: '___ Moon goes around the Earth.', a: ['The'] }
        ]
      }
    ],
    de: [
      {
        id: 'de-art', title: 'Rodzajniki i biernik (Akkusativ)', level: 'A1',
        expl: `<table><tr><th></th><th>m.</th><th>ż.</th><th>n.</th><th>l.mn.</th></tr>
<tr><td>Nominativ (kto? co?)</td><td>der / ein</td><td>die / eine</td><td>das / ein</td><td>die / –</td></tr>
<tr><td>Akkusativ (kogo? co?)</td><td><b>den / einen</b></td><td>die / eine</td><td>das / ein</td><td>die / –</td></tr></table>
<p>W bierniku zmienia się tylko rodzaj męski: <i>Der Kaffee ist heiß.</i> → <i>Ich trinke <b>den</b> Kaffee.</i> Przeczenie: <b>kein / keine / keinen</b>.</p>
<p>Ucz się rzeczowników zawsze z rodzajnikiem.</p>`,
        ex: [
          { q: 'Ich trinke ___ Kaffee.', hint: 'der → biernik', a: ['den'] },
          { q: 'Wir haben ___ Hund.', hint: 'ein → biernik', a: ['einen'] },
          { q: '___ Stadt ist sehr schön.', hint: 'die/der/das?', a: ['Die'] },
          { q: 'Ich kaufe ___ Brot.', hint: 'nieokreślony', a: ['ein'] },
          { q: 'Ich habe ___ Zeit.', hint: 'przeczenie, die Zeit', a: ['keine'] },
          { q: 'Siehst du ___ Bahnhof?', hint: 'der → biernik', a: ['den'] }
        ]
      },
      {
        id: 'de-verb', title: 'Odmiana czasowników w czasie teraźniejszym', level: 'A1',
        expl: `<table><tr><th>osoba</th><th>wohnen</th><th>sein</th><th>haben</th></tr>
<tr><td>ich</td><td>wohn<b>e</b></td><td>bin</td><td>habe</td></tr>
<tr><td>du</td><td>wohn<b>st</b></td><td>bist</td><td>hast</td></tr>
<tr><td>er/sie/es</td><td>wohn<b>t</b></td><td>ist</td><td>hat</td></tr>
<tr><td>wir</td><td>wohn<b>en</b></td><td>sind</td><td>haben</td></tr>
<tr><td>ihr</td><td>wohn<b>t</b></td><td>seid</td><td>habt</td></tr>
<tr><td>sie/Sie</td><td>wohn<b>en</b></td><td>sind</td><td>haben</td></tr></table>
<p>Czasowniki z oboczną samogłoską: sprechen → du sprichst, er spricht; essen → du isst, er isst; fahren → du fährst.</p>`,
        ex: [
          { q: 'Wo ___ du?', hint: 'wohnen', a: ['wohnst'] },
          { q: 'Ich ___ müde.', hint: 'sein', a: ['bin'] },
          { q: 'Er ___ gut Deutsch.', hint: 'sprechen', a: ['spricht'] },
          { q: 'Wir ___ in Warschau.', hint: 'arbeiten', a: ['arbeiten'] },
          { q: '___ ihr Zeit?', hint: 'haben', a: ['Habt'] },
          { q: 'Sie (ona) ___ aus Polen.', hint: 'kommen', a: ['kommt'] },
          { q: 'Du ___ zu viel Schokolade.', hint: 'essen', a: ['isst'] }
        ]
      },
      {
        id: 'de-word', title: 'Szyk zdania: czasownik na 2. miejscu', level: 'A1–A2',
        expl: `<p>W zdaniu oznajmującym odmieniony czasownik stoi na <b>drugim miejscu</b>. Jeśli zaczniesz od czasu lub miejsca, podmiot przechodzi za czasownik:</p>
<ul><li><i>Ich <b>fahre</b> morgen nach Berlin.</i></li><li><i>Morgen <b>fahre</b> ich nach Berlin.</i></li></ul>
<p>W pytaniu bez zaimka pytającego czasownik jest na początku: <i><b>Hast</b> du Zeit?</i> Po <b>weil, dass, wenn</b> czasownik idzie na koniec: <i>…, weil ich keine Zeit <b>habe</b>.</i></p>`,
        ex: [
          { q: 'Heute ___ ich frei.', hint: 'haben', a: ['habe'] },
          { q: 'Morgen ___ wir nach Berlin.', hint: 'fahren', a: ['fahren'] },
          { q: '___ du Zeit?', hint: 'haben', a: ['Hast'] },
          { q: 'Ich komme nicht, weil ich krank ___.', hint: 'sein', a: ['bin'] },
          { q: 'Am Montag ___ der Kurs.', hint: 'beginnen', a: ['beginnt'] }
        ]
      }
    ],
    es: [
      {
        id: 'es-serestar', title: 'Ser czy estar', level: 'A1–A2',
        expl: `<p>Oba znaczą „być”.</p><ul>
<li><b>ser</b> – kim/czym ktoś jest, cechy stałe, narodowość, zawód, godzina: <i>Soy abogada. Es alto. Son las tres.</i></li>
<li><b>estar</b> – stan chwilowy, samopoczucie, położenie: <i>Estoy cansada. Madrid está en España.</i></li></ul>
<table><tr><th></th><th>ser</th><th>estar</th></tr><tr><td>yo</td><td>soy</td><td>estoy</td></tr><tr><td>tú</td><td>eres</td><td>estás</td></tr><tr><td>él/ella/usted</td><td>es</td><td>está</td></tr><tr><td>nosotros</td><td>somos</td><td>estamos</td></tr><tr><td>vosotros</td><td>sois</td><td>estáis</td></tr><tr><td>ellos/ustedes</td><td>son</td><td>están</td></tr></table>`,
        ex: [
          { q: 'Yo ___ abogada.', hint: 'zawód', a: ['soy'] },
          { q: 'Hoy ___ muy cansada.', hint: 'stan', a: ['estoy'] },
          { q: 'Madrid ___ en España.', hint: 'położenie', a: ['está'] },
          { q: 'Nosotros ___ polacos.', hint: 'narodowość', a: ['somos'] },
          { q: '¿Dónde ___ la estación?', hint: 'położenie', a: ['está'] },
          { q: 'Ellos ___ muy simpáticos.', hint: 'cecha', a: ['son'] }
        ]
      },
      {
        id: 'es-pres', title: 'Czas teraźniejszy: -ar, -er, -ir', level: 'A1',
        expl: `<table><tr><th></th><th>hablar</th><th>comer</th><th>vivir</th></tr>
<tr><td>yo</td><td>habl<b>o</b></td><td>com<b>o</b></td><td>viv<b>o</b></td></tr>
<tr><td>tú</td><td>habl<b>as</b></td><td>com<b>es</b></td><td>viv<b>es</b></td></tr>
<tr><td>él/ella</td><td>habl<b>a</b></td><td>com<b>e</b></td><td>viv<b>e</b></td></tr>
<tr><td>nosotros</td><td>habl<b>amos</b></td><td>com<b>emos</b></td><td>viv<b>imos</b></td></tr>
<tr><td>vosotros</td><td>habl<b>áis</b></td><td>com<b>éis</b></td><td>viv<b>ís</b></td></tr>
<tr><td>ellos</td><td>habl<b>an</b></td><td>com<b>en</b></td><td>viv<b>en</b></td></tr></table>
<p>Zaimek zwykle się pomija: <i>Hablo español</i> = mówię po hiszpańsku.</p>`,
        ex: [
          { q: 'Yo ___ en Varsovia.', hint: 'trabajar', a: ['trabajo'] },
          { q: '¿Dónde ___ tú?', hint: 'vivir', a: ['vives'] },
          { q: 'Nosotros ___ a las dos.', hint: 'comer', a: ['comemos'] },
          { q: 'Ella ___ tres idiomas.', hint: 'hablar', a: ['habla'] },
          { q: 'Ellos ___ café.', hint: 'beber', a: ['beben'] },
          { q: 'Nosotros ___ en Cracovia.', hint: 'vivir', a: ['vivimos'] }
        ]
      },
      {
        id: 'es-gustar', title: 'Gustar – lubić', level: 'A1–A2',
        expl: `<p><b>Gustar</b> działa jak polskie „podobać się”: to, co lubimy, jest podmiotem.</p>
<ul><li><i>Me <b>gusta</b> el café.</i> (jedna rzecz lub czasownik: <i>Me gusta leer.</i>)</li><li><i>Me <b>gustan</b> los libros.</i> (liczba mnoga)</li></ul>
<p>Zaimki: me, te, le, nos, os, les. <i>¿Te gusta?</i> – Podoba ci się?</p>`,
        ex: [
          { q: 'Me ___ el chocolate.', a: ['gusta'] },
          { q: 'Me ___ los perros.', a: ['gustan'] },
          { q: '¿___ gusta viajar? (tobie)', a: ['Te'] },
          { q: 'Nos ___ mucho esta ciudad.', a: ['gusta'] },
          { q: 'A ella ___ gustan las películas.', a: ['le'] }
        ]
      }
    ],
    fr: [
      {
        id: 'fr-etre', title: 'Être i avoir', level: 'A1',
        expl: `<table><tr><th></th><th>être (być)</th><th>avoir (mieć)</th></tr>
<tr><td>je / j'</td><td>suis</td><td>ai</td></tr><tr><td>tu</td><td>es</td><td>as</td></tr>
<tr><td>il/elle/on</td><td>est</td><td>a</td></tr><tr><td>nous</td><td>sommes</td><td>avons</td></tr>
<tr><td>vous</td><td>êtes</td><td>avez</td></tr><tr><td>ils/elles</td><td>sont</td><td>ont</td></tr></table>
<p>Wiek wyrażamy przez <b>avoir</b>: <i>J'ai trente ans.</i> Przed samogłoską je → <b>j'</b>.</p>`,
        ex: [
          { q: 'Je ___ avocate.', hint: 'être', a: ['suis'] },
          { q: 'Nous ___ un chien.', hint: 'avoir', a: ['avons'] },
          { q: 'Elle ___ trente ans.', hint: 'avoir', a: ['a'] },
          { q: 'Vous ___ français ?', hint: 'être', a: ['êtes'] },
          { q: 'Ils ___ fatigués.', hint: 'être', a: ['sont'] },
          { q: 'Tu ___ le temps ?', hint: 'avoir', a: ['as'] }
        ]
      },
      {
        id: 'fr-art', title: 'Rodzajniki: le, la, les, un, une, des', level: 'A1',
        expl: `<table><tr><th></th><th>m.</th><th>ż.</th><th>l.mn.</th></tr>
<tr><td>określony</td><td>le (l')</td><td>la (l')</td><td>les</td></tr>
<tr><td>nieokreślony</td><td>un</td><td>une</td><td>des</td></tr>
<tr><td>cząstkowy (trochę)</td><td>du (de l')</td><td>de la (de l')</td><td>des</td></tr></table>
<p>Przed samogłoską: <i>l'eau, l'ami</i>. Po przeczeniu un/une/des/du → <b>de</b>: <i>Je n'ai pas <b>de</b> voiture.</i></p>`,
        ex: [
          { q: '___ maison est grande.', a: ['La'] },
          { q: 'J\'achète ___ pain.', hint: 'trochę', a: ['du'] },
          { q: 'C\'est ___ bonne idée.', hint: 'nieokreślony', a: ['une'] },
          { q: '___ enfants jouent.', hint: 'określony, l.mn.', a: ['Les'] },
          { q: 'Je n\'ai pas ___ voiture.', a: ['de'] },
          { q: 'Il boit ___ eau.', hint: 'trochę, przed samogłoską', a: ["de l'"] }
        ]
      },
      {
        id: 'fr-neg', title: 'Przeczenie ne … pas', level: 'A1',
        expl: `<p>Czasownik otaczamy dwiema częściami: <b>ne</b> + czasownik + <b>pas</b>. Przed samogłoską ne → <b>n'</b>.</p>
<ul><li><i>Je <b>ne</b> travaille <b>pas</b>.</i></li><li><i>Je <b>n'</b>ai <b>pas</b> le temps.</i></li></ul>
<p>Inne: ne … jamais (nigdy), ne … plus (już nie), ne … rien (nic). W mowie potocznej „ne” często znika.</p>`,
        ex: [
          { q: 'Je ___ comprends pas.', a: ['ne'] },
          { q: 'Elle n\'aime ___ le café.', a: ['pas'] },
          { q: 'Nous ___ avons pas de voiture.', a: ["n'"] },
          { q: 'Il ne fume ___. (już nie)', a: ['plus'] },
          { q: 'Je ne mange ___ de viande. (nigdy)', a: ['jamais'] }
        ]
      }
    ],
    it: [
      {
        id: 'it-essere', title: 'Essere i avere', level: 'A1',
        expl: `<table><tr><th></th><th>essere (być)</th><th>avere (mieć)</th></tr>
<tr><td>io</td><td>sono</td><td>ho</td></tr><tr><td>tu</td><td>sei</td><td>hai</td></tr>
<tr><td>lui/lei/Lei</td><td>è</td><td>ha</td></tr><tr><td>noi</td><td>siamo</td><td>abbiamo</td></tr>
<tr><td>voi</td><td>siete</td><td>avete</td></tr><tr><td>loro</td><td>sono</td><td>hanno</td></tr></table>
<p>„h” w <i>ho, hai, ha, hanno</i> jest nieme. Wiek: <i>Ho trent'anni.</i></p>`,
        ex: [
          { q: 'Io ___ avvocata.', hint: 'essere', a: ['sono'] },
          { q: 'Noi ___ un cane.', hint: 'avere', a: ['abbiamo'] },
          { q: 'Lei ___ italiana?', hint: 'essere', a: ['è'] },
          { q: 'Loro ___ molto lavoro.', hint: 'avere', a: ['hanno'] },
          { q: 'Tu ___ stanca?', hint: 'essere', a: ['sei'] },
          { q: 'Voi ___ tempo?', hint: 'avere', a: ['avete'] }
        ]
      },
      {
        id: 'it-pres', title: 'Czas teraźniejszy: -are, -ere, -ire', level: 'A1',
        expl: `<table><tr><th></th><th>parlare</th><th>vedere</th><th>dormire</th></tr>
<tr><td>io</td><td>parl<b>o</b></td><td>ved<b>o</b></td><td>dorm<b>o</b></td></tr>
<tr><td>tu</td><td>parl<b>i</b></td><td>ved<b>i</b></td><td>dorm<b>i</b></td></tr>
<tr><td>lui/lei</td><td>parl<b>a</b></td><td>ved<b>e</b></td><td>dorm<b>e</b></td></tr>
<tr><td>noi</td><td>parl<b>iamo</b></td><td>ved<b>iamo</b></td><td>dorm<b>iamo</b></td></tr>
<tr><td>voi</td><td>parl<b>ate</b></td><td>ved<b>ete</b></td><td>dorm<b>ite</b></td></tr>
<tr><td>loro</td><td>parl<b>ano</b></td><td>ved<b>ono</b></td><td>dorm<b>ono</b></td></tr></table>
<p>Część czasowników na -ire dodaje -isc-: capire → capisco, capisci, capisce, capiamo, capite, capiscono.</p>`,
        ex: [
          { q: 'Io ___ a Varsavia.', hint: 'lavorare', a: ['lavoro'] },
          { q: 'Dove ___ tu?', hint: 'abitare', a: ['abiti'] },
          { q: 'Noi ___ alle otto.', hint: 'mangiare', a: ['mangiamo'] },
          { q: 'Lei ___ tre lingue.', hint: 'parlare', a: ['parla'] },
          { q: 'Loro ___ fino a tardi.', hint: 'dormire', a: ['dormono'] },
          { q: 'Non ___ (io).', hint: 'capire', a: ['capisco'] }
        ]
      },
      {
        id: 'it-art', title: 'Rodzajniki określone', level: 'A1',
        expl: `<table><tr><th></th><th>l.poj.</th><th>l.mn.</th></tr>
<tr><td>m. przed spółgłoską</td><td>il libro</td><td>i libri</td></tr>
<tr><td>m. przed s+spółgł., z, gn, ps</td><td>lo studente</td><td>gli studenti</td></tr>
<tr><td>m. przed samogłoską</td><td>l'amico</td><td>gli amici</td></tr>
<tr><td>ż. przed spółgłoską</td><td>la casa</td><td>le case</td></tr>
<tr><td>ż. przed samogłoską</td><td>l'acqua</td><td>le acque</td></tr></table>`,
        ex: [
          { q: '___ libro è interessante.', a: ['Il'] },
          { q: '___ studente è bravo.', a: ['Lo'] },
          { q: '___ casa è grande.', a: ['La'] },
          { q: 'Dove sono ___ amici?', a: ['gli'] },
          { q: '___ ragazze parlano inglese.', a: ['Le'] },
          { q: 'Bevo ___ acqua.', a: ["l'"] }
        ]
      }
    ]
  }
};
