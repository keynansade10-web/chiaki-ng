// Lesson text. "#stage|city|title|explanation", "=" example, "+" word|pronunciation|meaning, "!" American tip,
// ">" dialogue line, "c" choice: prompt|answer|why|wrong;wrong, "b" build and "t" translate: Hebrew|English / alternative|why, "l" dictation|why, "~" homework.
// Progress is stored by position: add new lessons at the END of this file.
const LESSONS_TEXT = String.raw`
#1|New York|Present Simple: החיים שלך|הרגלים ועובדות: פועל בסיס. עם he/she/it מוסיפים s. שאלה: Do/Does. שלילה: don't/doesn't, ואז הפועל בלי s.
=I work with computers.|אני עובד עם מחשבים.
=She doesn't live here.|היא לא גרה כאן.
+hang out|הֶנג אָאוט|לבלות
+usually|יוּז'וּאָלי|בדרך כלל
+neighborhood|נֵייבֶּרהוּד|שכונה
!What do you do? = במה אתה עובד. נשמע בדיבור: Whaddaya do?
>Hey, I'm Mike. What do you do?
>I work with computers. How about you?
>I'm a nurse. I live in this neighborhood.
c She ___ in Brooklyn.|lives|she מקבלת s|live;living
b איפה אתה גר?|Where do you live?|מילת שאלה + do + נושא + פועל
t הוא לא עובד כאן|He doesn't work here|אחרי doesn't הפועל בלי s
l I usually hang out with my friends.|usually לפני הפועל
c ___ he like pizza?|Does|he מקבל Does|Do;Is
~כתוב 5 משפטים על היום שלך ואמור אותם בקול.
#1|Philadelphia|Present Continuous: מה קורה עכשיו|am/is/are + פועל עם ing: דבר שקורה עכשיו או תוכנית קרובה. פועלי מצב כמו know, want, like נשארים בדרך כלל ב-Simple.
=I'm looking for my phone.|אני מחפש את הטלפון שלי.
=We're meeting tonight.|אנחנו נפגשים הערב.
+look for|לוּק פוֹר|לחפש
+right now|רַייט נָאוּ|ממש עכשיו
+be on my way|אוֹן מַיי וֵויי|להיות בדרך
!What's up? הוא ברכה חברית. עונים: Not much, you?
>What are you doing right now?
>I'm on my way. Are you waiting?
>Yeah, I'm looking for a table.
c I ___ waiting for you.|am|I + am|is;do
b מה אתה עושה עכשיו?|What are you doing right now?|are לפני הנושא
t אני מחפש את המפתחות שלי|I'm looking for my keys|look for = לחפש
l I'm on my way.|בדיבור נשמע מחובר: onmyway
c I ___ the answer.|know|know הוא פועל מצב|am knowing;knowing
~תאר בקול במשך דקה מה קורה סביבך.
#1|Chicago|Past Simple: מה עשית|עבר שהסתיים: ed או צורה מיוחדת (go/went, see/saw). שאלה ושלילה: did/didn't + פועל בסיס.
=I went to a party.|הלכתי למסיבה.
=I didn't see your text.|לא ראיתי את ההודעה שלך.
+text|טֶקסט|הודעה
+last night|לַאסט נַייט|אתמול בלילה
+have a blast|הֶב אַ בְּלַאסט|ליהנות מאוד
!How was your weekend? שאלת small talk נפוצה ביום שני. didja = did you.
>How was your weekend?
>I went to a party. I had a blast!
>Nice! Did you meet anyone?
c We ___ a movie last night.|saw|see הופך ל-saw|see;seen
b מה עשית אתמול בלילה?|What did you do last night?|did + פועל בסיס
t לא הלכתי לעבודה אתמול|I didn't go to work yesterday|אחרי didn't בא go, לא went
l Did you have fun last night?|did you נשמע didja
c Did you ___ him?|call|אחרי did פועל בסיס|called;calling
~ספר בקול על סוף השבוע שלך ב-5 משפטים.
#1|Denver|עתיד: gonna ו-will|going to: תוכנית. will: החלטה ברגע זה או הבטחה. gonna בדיבור בלבד ולפני פועל; במייל רשמי כותבים going to.
=I'm gonna move to the US.|אני הולך לעבור לארה"ב.
=I'll help you.|אני אעזור לך.
+gonna|גָאנָה|הולך ל-
+wanna|ווֹנָה|רוצה ל-
+figure out|פִיגיֶר אָאוט|להבין, למצוא פתרון
!I'm down = אני בעניין. מתאים לחברים, לא למייל לבוס.
>You wanna grab food tonight?
>I'm down. What time?
>I'll text you at six.
c The phone is ringing. I ___ get it!|will|החלטה ברגע זה|did;am
b מה אתה הולך לעשות מחר?|What are you going to do tomorrow?|are + you + going to
t אני הולך לקנות מחשב חדש|I'm going to buy a new computer / I'm gonna buy a new computer|am + going to + פועל
l I'm gonna figure it out.|going to מתקצר ל-gonna
c במייל רשמי כותבים:|I am going to attend.|gonna לא רשמי|I'm gonna attend.;I gonna attend.
~אמור 5 תוכניות לשנה הקרובה עם gonna.
#2|Las Vegas|הזמנת אוכל וקניות|Can I get ופשוט I'll have הן הדרכים הטבעיות להזמין. I want נשמע ישיר מדי.
=Can I get a coffee, please?|אפשר קפה בבקשה?
=I'm just looking, thanks.|אני רק מסתכל, תודה.
+check|צֶ'ק|חשבון במסעדה
+to go|טוּ גוֹאוּ|לקחת
+receipt|רִיסִיט|קבלה
!For here or to go? נאמר מהר מאוד. במסעדה עם מלצר נהוג להשאיר טיפ, לרוב כ-18 עד 20 אחוז.
>Hi, what can I get you?
>Can I get a burger, please?
>For here or to go?
>To go, thanks.
c הדרך הטבעית להזמין:|Can I get a coffee?|מנומס וטבעי|Give me coffee.;I want coffee now.
b אפשר לקבל את החשבון בבקשה?|Can we get the check please?|check = חשבון
t אני רק מסתכל, תודה|I'm just looking thanks / I'm just looking thank you|just = רק
l For here or to go?|or נשמע er
c The p in 'receipt' is ___.|silent|לא מבטאים את ה-p|loud
~שחק בקול את שני הצדדים בהזמנה במסעדה.
#5|San Francisco|לדבר על טכנולוגיה ו-AI|מסבירים פרויקט פשוט: I'm building... It helps people... It runs on... כך מתחילה שיחה עם מפתחים.
=I'm building an app that uses AI.|אני בונה אפליקציה שמשתמשת ב-AI.
=The server is down.|השרת נפל.
+server|סֶרוֶור|שרת
+set up|סֶט אַפּ|להקים, להגדיר
+bug|בַּאג|תקלה בקוד
!The server went down = השרת הפסיק לעבוד. It's kinda slow = הוא קצת איטי.
>What are you working on?
>I'm building an AI app.
>Cool! What does it do?
>It helps people learn English.
c The site doesn't work. The server is ___.|down|down = לא פעיל|under;low
b על מה אתה עובד?|What are you working on?|work on, המילה on בסוף
t אני צריך להגדיר את השרת|I need to set up the server / I need to set the server up|set up = להגדיר
l It helps people learn English.|helps עם s
c It ___ on a cloud server.|runs|it מקבל s|run;running
~הסבר בקול פרויקט שלך במשך דקה.
#1|Boston|To be, there is וסדר המשפט|באנגלית חייבים נושא ופועל: "קר" הוא It's cold. יש = there is ליחיד, there are לרבים. שאלה: הופכים את הסדר, Are you ready?
=It's cold today.|קר היום.
=There are two bedrooms.|יש שני חדרי שינה.
=Is there a bank near here?|יש בנק קרוב לכאן?
+near|נִיר|קרוב ל-
+ready|רֶדִי|מוכן
+a couple of|אַ קָאפֶּל אוֹב|כמה, שניים
+actually|אַקְצ'וּאָלִי|בעצם, למעשה
!actually הוא "בעצם" ולא "עכשיו". There's a couple of things נפוץ בדיבור, אף שלפי הספר כותבים There are.
>Is there a coffee shop near here?
>Yeah, there are a couple of places on this street.
>Are they open now?
>Actually, it's Sunday. They're closed.
c ___ cold in here.|It's|חייבים נושא|Is;There
c There ___ three people outside.|are|רבים|is;be
b יש בנק קרוב לכאן?|Is there a bank near here?|Is לפני there
t אני לא מוכן|I'm not ready|שלילה של am היא am not
l There are a couple of places on this street.|a couple of נשמע a coupla
~תאר את החדר שלך ב-6 משפטים עם there is ו-there are.
#1|Washington|שאלות וזמנים ביחד|בוחרים זמן לפי המשמעות: הרגל I work, עכשיו I'm working, אתמול I worked, תוכנית I'm going to work. מילת השאלה תמיד ראשונה.
=How often do you work out?|כל כמה זמן אתה מתאמן?
=How long did it take?|כמה זמן זה לקח?
=Who told you that?|מי אמר לך את זה?
+how often|הָאוּ אוֹפֶן|כל כמה זמן
+work out|ווֹרק אָאוּט|להתאמן
+take|טֵייק|לקחת, גם לזמן
+every other day|אֶבְרִי אָדֶ'ר דֵיי|יום כן יום לא
!כש-who הוא הנושא אין did: Who called? ולא Who did call?
>Do you work out?
>Yeah, every other day. I'm going to the gym now, actually.
>How long does it take to get there?
>Like ten minutes. Wanna come?
c Who ___ you that?|told|who הוא הנושא ולכן אין did|did tell;tell
c Look! It ___.|is raining|קורה עכשיו|rains;rained
b כמה זמן זה לקח?|How long did it take?|did ואז take
t כל כמה זמן אתה מתאמן?|How often do you work out|How often + do
l I'm going to the gym now.|תוכנית או פעולה עכשיו
~כתוב 8 שאלות לחבר חדש, שתיים בכל זמן.
#2|Miami|להציג את עצמך טבעי|לא צריך נאום. שם, מאיפה, מה אתה עושה, ושאלה חזרה. I'm from Israel ולא I from Israel.
=Hey, I'm Keynan. Nice to meet you.|היי, אני קינן. נעים להכיר.
=I'm originally from Israel.|אני במקור מישראל.
=I'm really into tech.|אני ממש בעניין של טכנולוגיה.
+originally|אוֹרִיגִ'ינָלִי|במקור
+be into|בִּי אִינטוּ|להיות בעניין של
+move here|מוּב הִיר|לעבור לכאן
+how about you|הָאוּ אַבָּאוּט יוּ|ומה איתך
!Nice to meet you רק בפעם הראשונה. אחר כך Good to see you.
>Hey, I don't think we've met. I'm Sarah.
>Hi, I'm Keynan. Nice to meet you.
>Where are you from?
>I'm originally from Israel. I just moved here. How about you?
c פגשת מישהו בפעם השנייה. אומרים:|Good to see you|meet רק בפעם הראשונה|Nice to meet you
c I'm really ___ music.|into|be into = בעניין של|in;on
b אני במקור מישראל|I'm originally from Israel|originally אחרי am
t אני ממש בעניין של טכנולוגיה|I'm really into tech / I'm really into technology|be into
l I don't think we've met.|we've נשמע חלש מאוד
~הקלט הצגה עצמית של 30 שניות, שלוש פעמים, בלי לקרוא.
#2|Atlanta|משפחה וחברים|have לקרובים: I have two brothers. לתיאור אדם: What's he like? שואל על אופי, ו-What does he look like? על מראה.
=I have an older brother.|יש לי אח גדול.
=What's she like?|איך היא, מה האופי שלה?
=We grew up together.|גדלנו יחד.
+grow up|גְרוֹאוּ אַפּ|לגדול, להתבגר
+get along|גֶט אַלוֹנג|להסתדר עם
+close|קְלוֹאוּס|קרוב רגשית
+roommate|רוּמֵייט|שותף לדירה
!close התואר נשמע עם s, ו-close לסגור נשמע עם z.
>Do you have any brothers or sisters?
>Yeah, I have an older brother. We're really close.
>What's he like?
>He's super funny. We get along great.
c לשאול על אופי:|What's he like?|like כאן אינו לאהוב|What does he look like?;What does he like?
c I ___ up in Israel.|grew|עבר של grow|grow;grown
b אנחנו מסתדרים מצוין|We get along great|get along = להסתדר
t יש לי אח גדול|I have an older brother / I've an older brother|older למשפחה
l We grew up together.|grew up מתחבר
~תאר שני אנשים קרובים: אופי, מראה, ואיך נפגשתם.
#2|Nashville|לקבוע תוכניות|הצעה: Wanna...?, Do you want to...?, How about + פועל עם ing. סירוב נעים: I'd love to, but... תמיד עם הצעה למועד אחר.
=Are you free on Friday?|אתה פנוי ביום שישי?
=How about grabbing lunch?|מה דעתך לתפוס ארוחת צהריים?
=Can I take a rain check?|אפשר לדחות לפעם אחרת?
+grab|גְרַאבּ|לתפוס, לקחת מהר
+make it|מֵייק אִיט|להספיק, להגיע
+rain check|רֵיין צֶ'ק|דחייה למועד אחר
+sounds good|סָאוּנדז גוּד|נשמע טוב
!We should hang out sometime הוא לפעמים נימוס בלבד. תוכנית אמיתית כוללת יום ושעה.
>Hey, are you free on Friday?
>I'd love to, but I can't make it. Rain check?
>Sure. How about Sunday?
>Sunday sounds good. Let's say noon.
c How about ___ lunch?|grabbing|אחרי how about בא ing|grab;to grab
c I can't come, אבל בנימוס:|I'd love to, but I can't|מרכך את הסירוב|No, I don't want;I refuse
b אתה פנוי ביום שישי?|Are you free on Friday?|on לפני יום
t אני לא יכול להגיע הערב|I can't make it tonight / I can't come tonight|make it = להצליח להגיע
l Sunday sounds good.|תגובה טבעית להסכמה
~כתוב 4 הודעות: הצעה, הסכמה, סירוב מנומס ושינוי מועד.
#2|New Orleans|להביע דעה|I think, I feel like, If you ask me. לא להסכים בעדינות: I see your point, but... המשפט I'm agree שגוי: אומרים I agree.
=I feel like it's too expensive.|אני מרגיש שזה יקר מדי.
=I totally agree.|אני מסכים לגמרי.
=I'm not sure about that.|אני לא בטוח לגבי זה.
+overrated|אוֹבֶרְרֵייטֶד|מוערך יתר על המידה
+totally|טוֹאוּטָלִי|לגמרי
+point|פּוֹינט|נקודה, טענה
+honestly|אוֹנֶסטלִי|בכנות
!אמריקאים מרככים: You're wrong נשמע תוקפני. עדיף I see it differently.
>Honestly, I feel like that movie is overrated.
>Really? I loved it!
>I see your point, but it was too long.
>Okay, I agree with that.
c I ___ with you.|agree|agree הוא פועל, בלי am|am agree;agreeing
c אי הסכמה עדינה:|I see it differently|לא תוקף את האדם|You're wrong;That's stupid
b אני מבין את הנקודה שלך, אבל זה יקר|I see your point but it's expensive|see your point
t אני מסכים לגמרי|I totally agree / I completely agree|totally לפני הפועל
l I'm not sure about that.|אי הסכמה מנומסת
~הבע דעה על 5 דברים, עם סיבה לכל אחד.
#2|Austin|סמול טוק וחברים חדשים|סמול טוק: הערה על המצב, ואז שאלה פתוחה. תגובה קצרה ושאלת המשך מחזיקות את השיחה.
=How's it going?|מה קורה?
=No way! Tell me more.|אין מצב! ספר לי עוד.
=Let me give you my number.|אתן לך את המספר שלי.
+crazy weather|קְרֵייזִי ווֶדֶ'ר|מזג אוויר משוגע
+no way|נוֹאוּ ווֵיי|אין מצב
+catch up|קֶץ' אַפּ|להתעדכן
+keep in touch|קִיפּ אִין טַץ'|לשמור על קשר
!How's it going? הוא ברכה. עונים Good, you? ולא דו"ח בריאות.
>Crazy weather, huh?
>I know, right? So, how do you know Mike?
>We work together. How about you?
>We went to school together. We were just catching up.
c How's it going?|Good, you?|זו ברכה|I'm going home;By car
c תגובה להפתעה:|No way!|אין מצב|No road!;Not way!
b איך אתה מכיר את מייק?|How do you know Mike?|do + know
t בוא נשמור על קשר|Let's keep in touch / Let's stay in touch|keep in touch
l So, how do you know Mike?|do you נשמע d'ya
~פתח שיחה קצרה עם AI או עם אדם, ושאל 3 שאלות המשך.
#3|Detroit|Present Perfect|have/has + צורה שלישית. ניסיון חיים בלי זמן מוגדר: I've been to Paris. משהו שהתחיל ונמשך: I've lived here for two years. עם yesterday חוזרים ל-Past Simple.
=I've never been to Texas.|מעולם לא הייתי בטקסס.
=I've lived here for two years.|אני גר כאן שנתיים.
=Have you eaten yet?|כבר אכלת?
+yet|יֶט|עדיין, כבר (בשאלה)
+since|סִינס|מאז
+so far|סוֹאוּ פָאר|עד עכשיו
+ever|אֶבֶר|אי פעם
!בדיבור אמריקאי נפוץ גם Did you eat yet? במקום Have you eaten yet?
>Have you ever been to Detroit?
>No, I've never been there. Have you?
>Yeah, I went last year. I loved it.
>How long have you lived here?
c I've been here ___ 2023.|since|since לנקודת התחלה|for;from
c I ___ him yesterday.|saw|yesterday דורש Past Simple|have seen;seen
b היית אי פעם בטקסס?|Have you ever been to Texas?|ever לפני been
t אני גר כאן שנתיים|I've lived here for two years / I've been living here for two years|for למשך זמן
l I've never been there.|I've נשמע חלש
~כתוב 5 דברים שעשית בחיים ו-5 שעוד לא.
#3|Cleveland|לספר סיפור: Past Continuous|was/were + ing הוא הרקע, ו-Past Simple הוא האירוע שקטע אותו: I was driving when he called. מחברים עם so, then, suddenly.
=I was walking home when it started to rain.|הלכתי הביתה כשהתחיל לרדת גשם.
=While we were eating, the lights went out.|בזמן שאכלנו, האורות כבו.
=So anyway, I called him.|בקיצור, התקשרתי אליו.
+suddenly|סָאדֶנלִי|פתאום
+go out|גוֹאוּ אָאוּט|לכבות (אור), לצאת
+end up|אֶנד אַפּ|למצוא את עצמך בסוף
+so anyway|סוֹאוּ אֶנִיווֵיי|בקיצור
!בסיפור חי אומרים So I'm sitting there, and this guy walks in, הווה במקום עבר.
>You won't believe what happened last night.
>What?
>I was driving home when my car just stopped.
>No way! What did you do?
>I ended up walking for an hour.
c I ___ when you called.|was sleeping|רקע שנמשך|slept;am sleeping
c We ended up ___ home.|staying|end up + ing|stay;to stay
b הלכתי הביתה כשהוא התקשר|I was walking home when he called|רקע ואז אירוע
t מה עשית כשהתקשרתי?|What were you doing when I called|were לפני you
l You won't believe what happened last night.|פתיחה קלאסית לסיפור
~ספר בקול סיפור של דקה: רקע, הפתעה, סוף.
#3|Minneapolis|Modals: צריך, כדאי, אולי|should = כדאי. have to = חייב. don't have to = לא חייב. might = אולי. can't, must not = אסור. אחריהם פועל בסיס.
=You should call him.|כדאי לך להתקשר אליו.
=I gotta go.|אני חייב ללכת.
=It might rain.|אולי ירד גשם.
+gotta|גָאדָה|חייב, צריך
+might|מַייט|אולי, עשוי
+had better|הֶד בֶּטֶר|כדאי מאוד, אחרת
+probably|פְּרוֹבָּבּלִי|כנראה
!gotta רק בדיבור. You'd better נשמע כמו אזהרה, לכן לחבר עדיף You should.
>I gotta go. I have to work early tomorrow.
>You don't have to leave yet, do you?
>I should. I might miss the train.
>Okay, text me when you get home.
c You ___ pay. It's free.|don't have to|לא חייב|must not;shouldn't have
c You should ___ to him.|talk|פועל בסיס|to talk;talking
b אני חייב ללכת עכשיו|I have to go now|have to + פועל
t אולי אני אאחר|I might be late / I may be late|might + be
l I gotta go. Text me when you get home.|gotta = have got to
~תן 5 עצות לאדם שעובר לארצות הברית.
#3|Milwaukee|השוואות|קצר: cheaper than. ארוך: more expensive than. הכי: the best, the most. שווה: as good as. לא אומרים more better.
=This one is cheaper than that one.|זה זול יותר מההוא.
=It's not as cold as last year.|לא קר כמו בשנה שעברה.
=That's the best pizza in town.|זו הפיצה הכי טובה בעיר.
+way better|ווֵיי בֶּטֶר|הרבה יותר טוב
+worth it|ווֹרת' אִיט|שווה את זה
+worse|ווֹרס|גרוע יותר
+pretty much|פְּרִיטִי מַץ'|פחות או יותר
!way מחזק השוואה בדיבור: way cheaper. בכתיבה רשמית: much cheaper.
>Which phone should I get?
>This one is way better, but it's more expensive.
>Is it worth it?
>Honestly, the cheaper one is pretty much as good.
c This is ___ than mine.|better|better כבר השוואה|more better;gooder
c It's as big ___ mine.|as|as ... as|than;like
b זה לא קר כמו אתמול|It's not as cold as yesterday|as cold as
t זה זול יותר מהטלפון שלי|It's cheaper than my phone / This is cheaper than my phone|cheap + er
l It's way better, but it's more expensive.|way = הרבה
~השווה בין שתי ערים ב-6 משפטים.
#3|Kansas City|תנאים: if|אמיתי: If it rains, I'll stay home. דמיוני: If I had money, I'd travel. אחרי if לא שמים will או would.
=If you need help, call me.|אם אתה צריך עזרה, תתקשר.
=If I were you, I'd wait.|במקומך הייתי מחכה.
=What would you do?|מה היית עושה?
+unless|אַנלֶס|אלא אם כן
+in case|אִין קֵייס|למקרה ש-
+afford|אַפוֹרד|להרשות לעצמך
+quit|קְווִיט|להתפטר, להפסיק
!If I was you נשמע הרבה בדיבור. If I were you היא הצורה התקנית.
>If I had more money, I'd quit my job.
>What would you do?
>I'd start a company. What about you?
>I'd travel, unless you gave me a job!
c If it ___, we'll stay home.|rains|אין will אחרי if|will rain;would rain
c If I ___ you, I'd wait.|were|תנאי דמיוני|am;will be
b מה היית עושה במקומי?|What would you do if you were me?|would בשאלה, were אחרי if
t אם אתה צריך עזרה, תתקשר אליי|If you need help, call me / Call me if you need help|הווה אחרי if
l If I had more money, I'd quit my job.|I'd = I would
~השלם בקול 6 פעמים: If I lived in America, I'd...
#3|Omaha|רגשות, בעיות ומשפטים ארוכים|מחברים רעיונות: because, so, although, which. בעיה מסבירים בסדר: מה קרה, למה זה חשוב, מה צריך. bored = משועמם, boring = משעמם.
=I'm frustrated because it keeps breaking.|אני מתוסכל כי זה כל הזמן מתקלקל.
=Although I was tired, I went out.|למרות שהייתי עייף, יצאתי.
=I'm stressed out about the move.|אני לחוץ לגבי המעבר.
+frustrated|פְרַסטרֵייטֶד|מתוסכל
+keep|קִיפּ|להמשיך שוב ושוב (+ing)
+stressed out|סְטרֶסט אָאוּט|לחוץ
+overwhelmed|אוֹבֶרווֶלמד|מוצף, עמוס רגשית
!כדי לתמוך: That sucks הוא חברי ולא רשמי. עם בוס או אדם מבוגר: I'm sorry to hear that.
>You okay? You look stressed out.
>Yeah, I'm just overwhelmed. My laptop keeps crashing.
>That sucks. Do you want some help?
>That would be great, because I have no idea what to do.
c The movie was so ___.|boring|הסרט גורם לשעמום|bored;bore
c It keeps ___.|breaking|keep + ing|break;to break
b אני לחוץ לגבי המעבר|I'm stressed out about the move|about אחרי stressed
t למרות שהייתי עייף, הלכתי לעבודה|Although I was tired, I went to work / Even though I was tired, I went to work|although בלי but
l My laptop keeps crashing.|keep + ing
~הסבר בעיה אמיתית ב-5 משפטים מחוברים.
#4|Seattle|להיכנס לשיחה קבוצתית|לא מחכים לשקט: משתמשים במילות כניסה. Speaking of..., That reminds me..., Wait, what? לבקש חזרה בלי להתבייש: Sorry, I missed that.
=Speaking of food, are you hungry?|אם כבר מדברים על אוכל, אתה רעב?
=Sorry, I missed that.|סליחה, פספסתי את זה.
=That reminds me of something.|זה מזכיר לי משהו.
+speaking of|סְפִּיקִינג אוֹב|אם כבר מדברים על
+remind|רִימַיינד|להזכיר
+miss|מִיס|לפספס
+go ahead|גוֹאוּ אַהֶד|בבקשה, תמשיך
!אם שניכם התחלתם לדבר: Sorry, go ahead.
>So we got lost for three hours.
>That reminds me of our trip to Seattle!
>Oh, sorry, go ahead.
>No, no, you go. I wanna hear this.
c דיברתם יחד בטעות:|Sorry, go ahead|נותן לשני לדבר|Stop talking;Go away
c That reminds ___ of home.|me|remind + אדם + of|to me;I
b אם כבר מדברים על אוכל, אתה רעב?|Speaking of food are you hungry?|speaking of + נושא
t סליחה, פספסתי את זה|Sorry, I missed that / Sorry I missed it|miss = לפספס
l That reminds me of our trip.|מעבר טבעי לסיפור
~צפה בסצנה קבוצתית מסדרה ורשום 3 מילות כניסה.
#4|Portland|הומור וסרקזם|סרקזם אומר את ההפך בטון שטוח: Oh, great, כשמשהו נכשל. I'm just kidding מבהיר בדיחה. לא הבנת? I don't get it.
=I'm just messing with you.|אני סתם צוחק איתך.
=I don't get it.|אני לא מבין את הבדיחה.
=Well, that went well.|נו, זה הלך נהדר (בציניות).
+kidding|קִידִינג|מתלוצץ
+mess with|מֶס ווִית'|להתגרות, לעבוד על
+get it|גֶט אִיט|להבין
+hilarious|הִילֶרִיאַס|קורע מצחוק
!בטוח לצחוק על עצמך או על המצב. הומור על מוצא, דת או מראה לא מתאים, במיוחד בעבודה.
>I just dropped my coffee on my laptop.
>Wow. Your Monday is going great.
>Yeah, best day ever.
>I'm kidding! Do you need a towel?
c הגשם הרס את הפיקניק: "Perfect." הדובר:|is being sarcastic|מתכוון להפך|loves rain;is very happy
c לא הבנת בדיחה:|I don't get it|get = להבין|I don't take it;I don't have it
b אני סתם צוחק איתך|I'm just messing with you|mess with
t אני סתם מתלוצץ|I'm just kidding / I'm just joking / I'm only kidding|just = סתם
l Yeah, best day ever.|בציניות, בטון שטוח
~מצא קטע סטנדאפ קצר עם כתוביות והסבר בקול בדיחה אחת.
#4|Los Angeles|סלנג: מתי ועם מי|סלנג מתאים לחברים. my bad = טעות שלי, lowkey = קצת בשקט, I'm good = לא תודה. מול לקוח או רופא: Sorry about that, No, thank you.
=My bad, I forgot.|טעות שלי, שכחתי.
=I'm lowkey nervous.|אני קצת לחוץ, בינינו.
=That place is legit.|המקום הזה באמת טוב.
+my bad|מַיי בֶּד|טעות שלי
+legit|לֶגִ'יט|אמיתי, רציני
+lowkey|לוֹאוּקִי|קצת, בלי להכריז
+broke|בְּרוֹאוּק|בלי כסף
!סלנג מתחלף מהר. קודם להבין, ורק כששומעים אותו סביבך להשתמש.
>You want another slice?
>I'm good, thanks. I'm kinda broke this week, by the way.
>My bad, I should've picked a cheaper place.
>No, this place is legit!
c "Want more?" "I'm good." =|No, thanks|סירוב מנומס|Yes, please;I am a good person
c התנצלות בפני לקוח:|I'm sorry about that|my bad לא רשמי|My bad, dude;Oops lol
b טעות שלי, שכחתי להתקשר|My bad I forgot to call|my bad = טעות שלי
t אין לי כסף השבוע|I'm broke this week / I have no money this week / I don't have money this week / I don't have any money this week|broke = בלי כסף
l I'm kinda broke this week.|kinda = kind of
~קח 5 ביטויי סלנג וכתוב גרסה מנומסת לכל אחד.
#4|San Diego|ניבים שבאמת שומעים|לא מתרגמים מילה במילה. לומדים ניב כיחידה אחת, עם מצב. It's a piece of cake = קלי קלות.
=It's not rocket science.|זה לא מסובך.
=Let's call it a day.|בוא נסיים להיום.
=I'm on the fence.|אני מתלבט.
+piece of cake|פִּיס אוֹב קֵייק|קלי קלות
+on the fence|אוֹן דֶ'ה פֶנס|מתלבט
+call it a day|קוֹל אִיט אַ דֵיי|לסיים להיום
+hit me up|הִיט מִי אַפּ|תכתוב לי
!It's raining cats and dogs כמעט לא נשמע היום. פשוט: It's pouring.
>Are you coming to San Diego with us?
>I'm on the fence. Is it expensive?
>Not really. Hit me up when you decide.
>Will do. Okay, I'm tired. Let's call it a day.
c I'm on the fence =|I haven't decided|מתלבט|I'm outside;I'm angry
c The test was a piece of ___.|cake|קלי קלות|pie;bread
b בוא נסיים להיום|Let's call it a day|יחידה אחת
t אני מתלבט|I'm on the fence|הניב מהשיעור
l Hit me up when you decide.|hit me up = צור קשר
~כתוב מצב אמיתי מחייך לכל ניב.
#4|Phoenix|Phrasal verbs יומיומיים|פועל + מילה קטנה = משמעות חדשה. כינוי נכנס באמצע כשהפועל ניתן להפרדה: pick it up, לא pick up it. run into אינו ניתן להפרדה.
=Can you pick me up?|אתה יכול לאסוף אותי?
=I ran into Mike.|נתקלתי במייק.
=They called it off.|הם ביטלו את זה.
+pick up|פִּיק אַפּ|לאסוף, להרים
+run into|רַאן אִינטוּ|להיתקל ב-
+call off|קוֹל אוֹף|לבטל
+put off|פּוּט אוֹף|לדחות
!אמריקאים מעדיפים put off על postpone בשיחה. במייל רשמי postpone מצוין.
>Guess who I ran into today?
>Who?
>Mike! He said they called off the party.
>Oh no. Can you still pick me up at six?
c Pick ___.|it up|כינוי באמצע|up it;up of it
c Stop putting it ___!|off|put off = לדחות|on;in
b אתה יכול לאסוף אותי בשש?|Can you pick me up at six?|me באמצע
t נתקלתי במייק אתמול|I ran into Mike yesterday / I bumped into Mike yesterday|ran = עבר של run
l They called off the party.|called off מתחבר
~כתוב סיפור של 6 משפטים עם כל ארבעת הפעלים.
#4|Santa Fe|דיבור מהיר ומבטאים|מילים קטנות נחלשות: to נשמע tuh, and נשמע n. t בין תנועות נשמע כמו d: water, better. בדרום שומעים y'all במקום you לרבים. מקשיבים למילים המודגשות.
=I should've told you.|הייתי צריך לספר לך.
=Whatcha gonna do?|מה תעשה?
=Lemme know.|תודיע לי.
+lemme|לֶמִי|תן לי (let me)
+shoulda|שׁוּדָה|הייתי צריך (should have)
+y'all|יוֹל|אתם, בדרום
+dunno|דָנוֹאוּ|לא יודע
!אל תכתוב should of. הצורה הנכונה should've.
>What are y'all gonna do tonight?
>I dunno. We should've made plans.
>Lemme call Sam. He's better at this.
>Okay, lemme know what he says.
c shoulda =|should have|קיצור בדיבור|should had;should of
c water באמריקאית נשמעת בערך|wah-der|t רך בין תנועות|wah-ter;wah-zer
b תודיע לי מה הוא אומר|Let me know what he says|let me = lemme
t הייתי צריך להתקשר אליך|I should have called you / I should've called you|should have + צורה שלישית
l We should've made plans.|should've נשמע shoulda
~שמע 30 שניות פודקאסט 3 פעמים: רעיון, מילים, ואז חזרה יחד עם הדובר.
#4|Salt Lake City|להגיב מהר בלי לתרגם|זוכרים משפטים שלמים, לא מילים. קונים זמן: Let me think, That's a good question. חסרה מילה? מתארים: It's the thing you use to...
=That's a good question.|שאלה טובה.
=It's the thing you use to open bottles.|זה הדבר שפותחים איתו בקבוקים.
=What's the word for it?|מה המילה לזה?
+let me think|לֶט מִי ת'ִינק|תן לי לחשוב
+you know what I mean|יוּ נוֹאוּ ווָאט אַיי מִין|אתה מבין למה אני מתכוון
+sort of|סוֹרט אוֹב|בערך
+whatever|ווָאטֶבֶר|מה שזה לא יהיה, לא משנה
!Whatever לבד כתשובה נשמע מזלזל.
>What's your favorite movie?
>Hmm, that's a good question. Let me think.
>Take your time.
>It's the one with the, what's the word, the spinning thing at the end.
c שכחת את המילה "פותחן":|It's the thing you use to open bottles|מתארים וממשיכים|I stop talking;Petachan
c לקנות זמן:|Let me think|משפט טבעי|Wait silence;I translate
b מה המילה לזה?|What's the word for it?|word for
t תן לי לחשוב על זה|Let me think about it|think about
l You know what I mean?|נשמע מחובר
~דבר דקה על נושא אקראי בלי לעצור. חסרה מילה? תאר.
#5|San Jose|לדבר על קוד עם מפתחים|פעלים של צוות פיתוח: push, merge, deploy, fix, break. לתאר תקלה: מה ניסית, מה ציפית, מה קרה.
=I pushed the fix.|העליתי את התיקון.
=It works on my machine.|אצלי זה עובד.
=Can you review my code?|אתה יכול לעבור על הקוד שלי?
+deploy|דִיפְּלוֹי|להעלות לסביבה פעילה
+feature|פִיצֶ'ר|יכולת במוצר
+crash|קְרַאש|לקרוס
+workaround|ווֹרקַארָאוּנד|מעקף
!It works on my machine היא גם בדיחה קבועה בין מפתחים.
>The app crashes when I log in.
>Weird. It works on my machine.
>Classic. I expected to see the home page.
>Okay, I'll push a fix. Can you review it?
c לדווח תקלה טוב:|It crashes when I log in|פעולה ותוצאה|It's bad;Code no good
c We ___ the new version last night.|deployed|deploy = להעלות|employed;destroyed
b אתה יכול לעבור על הקוד שלי?|Can you review my code?|review
t האפליקציה קורסת כשאני מתחבר|The app crashes when I log in / The app crashes when I sign in|log in = להתחבר
l I'll push a fix.|push = להעלות קוד
~תאר תקלה שהייתה לך: ניסיתי, ציפיתי, קרה.
#5|Reno|שרתים, ענן ו-API|API מאפשר לתוכנות לדבר. מסבירים עם It lets you..., It's like..., Basically... טבעי לומר in the cloud ו-on the server.
=The API returns the data.|ה-API מחזיר את הנתונים.
=It lets you store files in the cloud.|זה מאפשר לך לשמור קבצים בענן.
=We need to scale up.|אנחנו צריכים להגדיל משאבים.
+request|רִיקְווֶסט|בקשה
+store|סְטוֹר|לאחסן
+scale up|סְקֵייל אַפּ|להגדיל קיבולת
+outage|אָאוּטֶג'|השבתה, הפסקת שירות
!down = לא זמין, slow = איטי, up and running = עובד.
>Why was the site down?
>There was an outage in the cloud.
>So the API couldn't handle requests?
>Basically, yeah. It's up and running now.
c It ___ you store files.|lets|let + אדם + פועל בסיס|allows;gives
c The server is up and ___.|running|ביטוי קבוע|working on;walking
b ה-API מחזיר את הנתונים|The API returns the data|return = להחזיר
t הייתה השבתה אתמול בלילה|There was an outage last night|there was = היה
l The site is up and running now.|n במקום and
~הסבר API לסבתא שלך באנגלית, עם It's like.
#5|Boise|סוכני AI ואוטומציה|סוכן AI מקבל מטרה, משתמש בכלים ומבצע צעדים. מדברים גם על מגבלות: It sometimes makes things up. so that = כדי ש-.
=The agent uses tools to finish the task.|הסוכן משתמש בכלים כדי לסיים את המשימה.
=I automated my emails.|הפכתי את המיילים לאוטומטיים.
=It sometimes makes things up.|לפעמים זה ממציא דברים.
+automate|אוֹטוֹמֵייט|להפוך לאוטומטי
+make up|מֵייק אַפּ|להמציא
+from scratch|פְרוֹם סְקרַאץ'|מאפס
+prompt|פְּרוֹמפְּט|הנחיה למודל
!We built it from scratch = בנינו מאפס. נשמע טבעי בכל שיחת הייטק.
>I built an AI agent from scratch.
>Cool. What does it do?
>It reads my emails and writes replies.
>Does it ever make things up?
>Sometimes, so I check everything before I send it.
c We built it from ___.|scratch|מאפס|zero point;start
c AI sometimes makes things ___.|up|make up = להמציא|on;off
b בניתי סוכן מאפס|I built an agent from scratch|built = עבר של build
t הסוכן קורא את המיילים שלי|The agent reads my emails / The agent reads my email|agent מקבל s בפועל
l I check everything before I send it.|before = לפני
~תאר משימה שהיית הופך לאוטומטית: בעיה, פתרון, סיכון.
#5|Boulder|סטארטאפים והצגת פרויקט|פיץ' קצר: We help [מי] do [מה] by [איך]. אחר כך מצב: We just launched. מספרים אומרים פשוט: We have 200 users.
=We help small teams save time.|אנחנו עוזרים לצוותים קטנים לחסוך זמן.
=We just launched last week.|השקנו בשבוע שעבר.
=What problem does it solve?|איזו בעיה זה פותר?
+launch|לוֹנץ'|להשיק
+raise money|רֵייז מָאנִי|לגייס כסף
+run out of|רַאן אָאוּט אוֹב|להיגמר
+user|יוּזֶר|משתמש
!אחרי הצגה טוב לשאול: What do you think? אמריקאים יפתחו במחמאה, אז הקשב למה שבא אחרי but.
>So what does your startup do?
>We help small teams save time by automating reports.
>Love it. Are you raising money?
>Not yet. We just launched, but we won't run out of cash soon.
c We help people ___ money.|save|help + פועל בסיס|saving;saves
c We ran out ___ money.|of|run out of|from;off
b איזו בעיה זה פותר?|What problem does it solve?|does + solve
t אנחנו עוזרים לצוותים לחסוך זמן|We help teams save time / We help teams to save time|help + פועל
l We just launched last week.|just = ממש עכשיו
~הקלט פיץ' של 30 שניות לרעיון שלך.
#5|Houston|אנגלית חשמל וטכנית|מונחי יסוד: breaker = מפסק, outlet = שקע, wire = חוט, voltage = מתח. בארצות הברית שקע ביתי רגיל הוא 120 וולט. הוראות נותנים בפועל בסיס: Turn off the power.
=Turn off the power first.|כבה קודם את החשמל.
=The breaker keeps tripping.|המפסק קופץ כל הזמן.
=The outlet is dead.|השקע לא עובד.
+breaker|בְּרֵייקֶר|מפסק
+outlet|אָאוּטלֶט|שקע
+ground|גְרָאוּנד|הארקה
+trip|טְרִיפּ|לקפוץ (מפסק), גם טיול
!אמריקאים אומרים ground, ובבריטית earth. עבודת חשמל דורשת רישיון לפי חוקי המקום.
>The outlet in the kitchen is dead.
>Did you check the breaker?
>Yeah, it keeps tripping.
>Turn off the power. There might be a loose wire.
c הארקה באמריקאית:|ground|earth היא בריטית|floor;land
c The breaker keeps ___.|tripping|קופץ שוב ושוב|jumping;travel
b כבה קודם את החשמל|Turn off the power first|הוראה בפועל בסיס
t בדקת את המפסק?|Did you check the breaker|did + check
l There might be a loose wire.|loose = רופף
~הסבר ב-6 משפטים איך מאתרים תקלה, עם first, then, after that.
#6|Dallas|לשכור דירה|מונחים: lease = חוזה, deposit = פיקדון, utilities = חשמל, מים וכדומה. שואלים מה כלול ומה תנאי היציאה לפני שחותמים.
=Are utilities included?|החשבונות כלולים?
=How much is the deposit?|כמה הפיקדון?
=The sink is leaking.|הכיור דולף.
+lease|לִיס|חוזה שכירות
+deposit|דִיפּוֹזִיט|פיקדון
+utilities|יוּטִילִיטִיז|חשבונות שוטפים
+landlord|לֶנדלוֹרד|בעל הבית
!studio = חדר אחד, one-bedroom = חדר שינה ועוד סלון. הספירה שונה מבישראל.
>Hi, I'm calling about the apartment. Is it still available?
>Yes, it is. It's fifteen hundred a month.
>Are utilities included?
>Just water. The deposit is one month's rent.
>Can I come see it tomorrow?
c חוזה שכירות:|lease|lease = חוזה|release;list
c ___ utilities included?|Are|utilities ברבים|Is;Do
b הדירה עדיין פנויה?|Is the apartment still available?|still לפני available
t כמה הפיקדון?|How much is the deposit|how much לכסף
l Are utilities included?|שאלה חשובה לפני חתימה
~כתוב הודעה לבעל דירה עם 5 שאלות.
#6|San Antonio|בנק, טלפון ושירות לקוחות|בקשה מנומסת: I'd like to..., Could you...? כשיש בעיה: There's a charge I don't recognize. לסיום: Can I get a confirmation number?
=I'd like to open an account.|הייתי רוצה לפתוח חשבון.
=There's a charge I don't recognize.|יש חיוב שאני לא מזהה.
=Can I speak to a manager?|אפשר לדבר עם מנהל?
+checking account|צֶ'קִינג אַקָאוּנט|חשבון עובר ושב
+charge|צַ'ארג'|חיוב
+refund|רִיפַאנד|החזר כספי
+fee|פִי|עמלה
!checking הוא חשבון יומיומי ו-savings חיסכון. לעולם אל תמסור קוד אימות למי שהתקשר אליך.
>Thanks for calling. How can I help you?
>There's a charge I don't recognize.
>I'm sorry about that. Can you verify your name?
>Sure. Can I get a refund?
>Yes, it'll take three to five days.
c בקשה מנומסת:|I'd like to open an account|I'd like במקום I want|I want account;Open me account
c החזר כספי:|refund|refund|return money back;receipt
b יש חיוב שאני לא מזהה|There's a charge I don't recognize|there's = יש
t אפשר לקבל החזר?|Can I get a refund / Could I get a refund|get a refund
l Can I speak to a manager?|משפט מנומס
~שחק שיחת שירות עם AI ובקש ביטול חיוב.
#6|Tampa|בריאות|תסמינים: I have a fever, My back hurts. בית מרקחת: pharmacy. בחירום מתקשרים 911; urgent care מתאים לדחוף שאינו מסכן חיים.
=I've had a headache for two days.|יש לי כאב ראש כבר יומיים.
=Do you take my insurance?|אתם מקבלים את הביטוח שלי?
=I'm allergic to penicillin.|אני אלרגי לפניצילין.
+fever|פִיבֶר|חום
+insurance|אִינשׁוּרֶנס|ביטוח
+appointment|אַפּוֹינטמֶנט|תור
+prescription|פְּרִיסקְרִיפּשֶׁן|מרשם
!copay הוא הסכום שמשלמים בביקור. שואלים מראש: Are you in-network?
>I'd like to make an appointment.
>What's going on?
>I've had a fever since Monday.
>Okay. Do you have insurance?
>Yes. Do you take this one?
c My back ___.|hurts|back ביחיד|hurt me;is hurt me
c מצב מסכן חיים:|Call 911|מספר החירום בארצות הברית|Make an appointment;Send an email
b אתם מקבלים את הביטוח שלי?|Do you take my insurance?|take = לקבל
t אני רוצה לקבוע תור|I'd like to make an appointment / I want to make an appointment / I would like to make an appointment|make an appointment
l I've had a fever since Monday.|since לנקודת התחלה
~תרגל בקול: שם, תסמין, ממתי, אלרגיות.
#6|Orlando|תחבורה וקניות|on לאוטובוס ורכבת, in למכונית. לשאול דרך: How do I get to...? בחנות: Do you have this in a medium? המחיר על המדף לרוב לפני מס.
=How do I get to the airport?|איך מגיעים לשדה התעופה?
=Do you have this in a medium?|יש לכם את זה במידה בינונית?
=I'd like to return this.|אני רוצה להחזיר את זה.
+get to|גֶט טוּ|להגיע אל
+on sale|אוֹן סֵייל|במבצע
+return|רִיטֶרן|להחזיר
+ride|רַייד|נסיעה, טרמפ
!for sale = למכירה, on sale = במבצע. Can you give me a ride? = תיתן לי טרמפ?
>Excuse me, how do I get to the mall?
>Take the bus and get off at Pine Street.
>Is it far?
>No, like ten minutes. Everything's on sale today, by the way.
c במבצע:|on sale|for sale = למכירה|for sale;in sale
c I'm ___ the bus.|on|on לתחבורה ציבורית|in;at the
b איך אני מגיע לשדה התעופה?|How do I get to the airport?|do I + get to
t אני רוצה להחזיר את זה|I'd like to return this / I want to return this / I would like to return this|return = להחזיר
l Can you give me a ride?|give me נשמע gimme
~הסבר באנגלית את הדרך מהבית שלך לחנות.
#6|Charlotte|עבודה: ישיבות וצוות|עדכון: I finished X, I'm working on Y, I'm stuck on Z. בקשה: Could you take a look? לדחות בעדינות: I can get to it tomorrow.
=I'm stuck on this one.|אני תקוע עם זה.
=Could you take a look?|תוכל להציץ?
=Let's touch base tomorrow.|בוא נדבר מחר ונתעדכן.
+deadline|דֶדלַיין|מועד אחרון
+touch base|טַץ' בֵּייס|להתעדכן בקצרה
+follow up|פוֹלוֹאוּ אַפּ|לחזור לנושא
+heads up|הֶדז אַפּ|התראה מראש
!Just a heads up = רק שתדע מראש. by Friday = עד יום שישי לכל המאוחר, until Friday = לאורך הזמן עד שישי.
>Quick update: I finished the design, but I'm stuck on the login.
>Want me to take a look?
>That'd be great. The deadline is Friday.
>Okay. Let's touch base tomorrow.
c Finish it ___ Friday.|by|מועד אחרון|until;since
c Just a heads ___.|up|התראה מראש|on;down
b אני תקוע עם הבאג הזה|I'm stuck on this bug|stuck on
t תוכל להציץ?|Could you take a look / Can you take a look|take a look
l Let's touch base tomorrow.|ביטוי נפוץ בעבודה
~תן עדכון יומי בקול: סיימתי, עובד על, תקוע.
#6|Raleigh|ראיון עבודה בקצרה|ספר בסדר: מצב, פעולה, תוצאה. חולשה: אמיתית ומה אתה עושה לגביה. בסוף תמיד שאל שאלה.
=I'm a quick learner.|אני לומד מהר.
=I led a small project.|הובלתי פרויקט קטן.
=What does a typical day look like?|איך נראה יום רגיל?
+strength|סְטרֶנגת'|חוזקה
+experience|אֶקספִּירִיאֶנס|ניסיון
+lead|לִיד|להוביל (עבר: led)
+salary range|סָלֶרִי רֵיינג'|טווח שכר
!Tell me about yourself אינו סיפור חיים. דקה: הווה, עבר רלוונטי, למה כאן.
>So, tell me about yourself.
>I work with computers, and I'm building AI tools.
>Tell me about a problem you solved.
>Our server kept crashing, so I found the bug and fixed it.
c I ___ a project last year.|led|עבר של lead|lead;leaded
c I have five years ___ experience.|of|years of experience|for;in
b איך נראה יום רגיל?|What does a typical day look like?|does + look like
t אני לומד מהר|I'm a quick learner / I learn quickly / I learn fast / I'm a fast learner|learner = לומד
l Tell me about a problem you solved.|solved = פתרת
~הקלט תשובה אחת לפי מצב, פעולה, תוצאה.
#7|Baltimore|דעות מורכבות ודיון|מבנה: טענה, סיבה, דוגמה, הסתייגות. That said = עם זאת. to some extent = במידה מסוימת. סותרים רעיון ולא אדם.
=That said, there are real risks.|עם זאת, יש סיכונים אמיתיים.
=I agree to some extent.|אני מסכים במידה מסוימת.
=It depends on how you look at it.|תלוי איך מסתכלים על זה.
+that said|דֶ'ט סֶד|עם זאת
+trade-off|טְרֵיידוֹף|פשרה בין יתרון לחיסרון
+to some extent|טוּ סַאם אֶקסטֶנט|במידה מסוימת
+compelling|קוֹמפֶּלִינג|משכנע
!Fair enough = מקובל עליי, גם אם לא השתכנעתי לגמרי.
>I think AI will create more jobs than it destroys.
>I agree to some extent. That said, some people will be left behind.
>Fair enough, but that's true of every technology.
>Sure, but the speed is what worries me.
c "עם זאת" בדיבור רהוט:|That said|מסייג טענה|That told;It says
c It depends ___ the situation.|on|depend on|in;of
b אני מסכים במידה מסוימת|I agree to some extent|extent
t זה תלוי במצב|It depends on the situation / That depends on the situation|depend on
l That said, there are real risks.|הסתייגות
~טען דקה בעד עבודה מהבית, ואז דקה נגד.
#7|Pittsburgh|ניואנסים: ריכוך והדגשה|C1 הוא דיוק בטון. מרכך: It seems like, I might be wrong, but. מדגיש: What I love is..., I do like it. do לפני פועל מדגיש.
=What bothers me is the price.|מה שמפריע לי הוא המחיר.
=I do like it, but it's not for me.|אני כן אוהב את זה, אבל זה לא בשבילי.
=I might be wrong, but it seems risky.|אולי אני טועה, אבל זה נראה מסוכן.
+bother|בָּאדֶ'ר|להפריע
+seem|סִים|להיראות, להצטייר
+subtle|סָאטֶל|עדין, דק
+blunt|בְּלַאנט|ישיר עד בוטה
!ישירות ישראלית יכולה להישמע blunt. Maybe we could... הוא לעתים קרובות ביקורת.
>What do you think of the plan?
>I do like it. What bothers me is the timing.
>Is that a no?
>I might be wrong, but it seems a little rushed.
c I ___ like it! (הדגשה)|do|do מדגיש|am;be
c The b in 'subtle' is ___.|silent|נשמע סאטל|loud
b מה שמפריע לי הוא המחיר|What bothers me is the price|מבנה הדגשה
t אולי אני טועה, אבל זה נראה מסוכן|I might be wrong, but it seems risky / I may be wrong, but it seems risky / I might be wrong, but it seems dangerous|ריכוך לפני ביקורת
l What bothers me is the timing.|ההדגשה על timing
~כתוב 5 ביקורות ישירות ורכך כל אחת.
#7|Buffalo|דיבור מקצועי וסיכום שיחה|לסכם: So what I'm hearing is... להבהיר: Just to clarify. לשנות עבר דמיוני: If we had tested it, we would have found the bug.
=Just to clarify, who owns this?|רק להבהיר, מי אחראי על זה?
=If we had tested it, we would have found the bug.|אם היינו בודקים, היינו מוצאים את הבאג.
=It boils down to cost.|זה מסתכם בעלות.
+clarify|קְלֶרִיפַיי|להבהיר
+boil down to|בּוֹיל דָאוּן טוּ|להסתכם ב-
+in hindsight|אִין הַיינדסַייט|בדיעבד
+pushback|פּוּשׁבֶּק|התנגדות
!בדיבור would have נשמע woulda. בכתיבה תמיד would have.
>In hindsight, we should have tested it more.
>If we had, we would have found the bug.
>Just to clarify, are we delaying the launch?
>Yes. It boils down to quality.
c If I had known, I ___ called.|would have|תנאי שלישי|will have;had
c It boils ___ to money.|down|ביטוי קבוע|up;off
b בדיעבד היינו צריכים לחכות|In hindsight we should have waited|should have + צורה שלישית
t אם הייתי יודע, הייתי מתקשר|If I had known, I would have called / If I'd known, I would have called / I would have called if I had known|had known ואז would have
l It boils down to quality.|ביטוי מקצועי
~סכם סרטון של 5 דקות בדקה, ואז ב-20 שניות.
#7|Honolulu|שטף: לדבר כמו עצמך|היעד אינו אפס מבטא אלא שיחה זורמת. שטף = יחידות מוכנות, תיקון עצמי קצר (I mean), וסיפור עם עמדה. מרחיבים כל תשובה: טענה, פרט, רגש, שאלה.
=I used to translate everything in my head.|פעם הייתי מתרגם הכול בראש.
=I'm getting used to it.|אני מתרגל לזה.
=I've come a long way.|עברתי דרך ארוכה.
+used to|יוּסט טוּ|פעם נהגתי
+get used to|גֶט יוּסט טוּ|להתרגל ל- (+ing)
+come a long way|קַאם אַ לוֹנג ווֵיי|לעבור דרך ארוכה
+on the same page|אוֹן דֶ'ה סֵיים פֵּייג'|מסכימים, מתואמים
!I used to live = פעם גרתי. I'm used to living = אני רגיל לגור. ההבדל קטן והמשמעות שונה לגמרי.
>How's life in the US?
>I'm still getting used to it, but I love it.
>Your English is great, by the way.
>Thanks! I used to translate everything in my head. I've come a long way.
c I'm used to ___ early.|getting up|be used to + ing|get up;got up
c I ___ live in Israel. (פעם)|used to|הרגל או מצב בעבר|am used to;use to
b אני עדיין מתרגל לזה|I'm still getting used to it|get used to
t פעם הייתי מתרגם הכול|I used to translate everything|used to + פועל בסיס
l I've come a long way.|ובצדק
~דבר 5 דקות ברצף על המסע שלך באנגלית. הקלט ושמור להשוואה.
`;

// Teaching order (by lesson position) with the city of each stop: a real route, from Boston to Honolulu.
const ROUTE = `6 Boston,0 New York,1 Philadelphia,2 Baltimore,3 Washington,7 Richmond,8 Charlotte,12 Atlanta,9 Orlando,10 Miami,4 New Orleans,11 Nashville,14 Chicago,13 Detroit,15 Milwaukee,16 Minneapolis,17 Omaha,18 Kansas City,19 Seattle,20 Portland,24 Los Angeles,21 San Diego,23 Phoenix,22 Santa Fe,25 Salt Lake City,5 San Francisco,26 San Jose,27 Las Vegas,28 Denver,29 Boulder,30 Houston,31 Dallas,32 San Antonio,33 Austin,34 Memphis,35 Louisville,36 Cincinnati,38 Pittsburgh,37 Cleveland,39 Buffalo,40 Honolulu`;

// Words that did not appear inside their own lesson: a sentence that ties each one to the topic.
const CONTEXT = `look for|I'm looking for my keys.|אני מחפש את המפתחות שלי.
receipt|Can I get a receipt, please?|אפשר קבלה בבקשה?
be into|I'm really into music.|אני ממש בעניין של מוזיקה.
since|I've been here since 2023.|אני כאן מאז 2023.
end up|We ended up staying home.|בסוף נשארנו בבית.
mess with|Relax, I'm just messing with you.|תירגע, אני סתם צוחק איתך.
put off|Stop putting it off and call him!|תפסיק לדחות את זה ותתקשר אליו!
shoulda|I shoulda called you.|הייתי צריך להתקשר אליך.
whatever|Order whatever you want.|תזמין מה שאתה רוצה.
deploy|We deployed the new version last night.|העלינו את הגרסה החדשה אתמול בלילה.
make up|AI sometimes makes things up.|בינה מלאכותית ממציאה דברים לפעמים.
ground|The green wire is the ground.|החוט הירוק הוא ההארקה.
lease|I signed a one-year lease.|חתמתי על חוזה לשנה.
heads up|Just a heads up, I'll be late tomorrow.|רק שתדע מראש, אני אאחר מחר.
experience|I have five years of experience.|יש לי חמש שנות ניסיון.
lead|I led a small project last year.|הובלתי פרויקט קטן בשנה שעברה.
subtle|It's a subtle difference.|זה הבדל עדין.
blunt|Sorry to be blunt, but the plan won't work.|סליחה על הישירות, אבל התוכנית לא תעבוד.
get used to|I'm getting used to the weather.|אני מתרגל למזג האוויר.
be on my way|I'm on my way. See you in ten minutes!|אני בדרך. נתראה בעוד עשר דקות!
have a blast|We had a blast at the party last night.|נהנינו בטירוף במסיבה אתמול.
figure out|I'm gonna figure it out tomorrow.|אני אבין את זה מחר.
bug|I found a bug in the app.|מצאתי באג באפליקציה.
move here|I moved here last month.|עברתי לכאן בחודש שעבר.
grow up|I grew up in a big family.|גדלתי במשפחה גדולה.
roommate|My roommate is like a brother to me.|השותף שלי לדירה הוא כמו אח בשבילי.
catch up|Let's grab a coffee and catch up.|בוא נשתה קפה ונתעדכן.
so far|I've visited three states so far.|ביקרתי בשלוש מדינות עד עכשיו.
suddenly|I was driving when suddenly the car stopped.|נהגתי כשפתאום המכונית נעצרה.
go out|We were eating when the lights went out.|אכלנו כשהאורות כבו.
had better|You'd better hurry, or you'll miss the train.|כדאי מאוד שתמהר, אחרת תפספס את הרכבת.
probably|I should probably go home.|כנראה כדאי שאלך הביתה.
worse|The traffic is worse than yesterday.|הפקקים גרועים יותר מאתמול.
in case|Take my number in case you need help.|קח את המספר שלי למקרה שתצטרך עזרה.
afford|I'd buy it if I could afford it.|הייתי קונה את זה אם הייתי יכול להרשות לעצמי.
hilarious|That joke was hilarious!|הבדיחה הזאת הייתה קורעת!
piece of cake|Don't worry, it's a piece of cake.|אל תדאג, זה קלי קלות.
pick up|Can you pick me up at the airport?|אתה יכול לאסוף אותי משדה התעופה?
run into|I ran into an old friend at the store.|נתקלתי בחבר ותיק בחנות.
call off|They called off the game because of the rain.|ביטלו את המשחק בגלל הגשם.
you know what I mean|It's fun but tiring, you know what I mean?|זה כיף אבל מעייף, אתה מבין למה אני מתכוון?
sort of|It's sort of like a phone, but bigger.|זה בערך כמו טלפון, רק גדול יותר.
feature|We're shipping a new feature today.|אנחנו משחררים היום יכולת חדשה.
workaround|I don't have a fix yet, but there's a workaround.|עוד אין לי תיקון, אבל יש מעקף.
prompt|A clear prompt gives you a better answer.|הנחיה ברורה נותנת תשובה טובה יותר.
raise money|They raised money for their startup.|הם גייסו כסף לסטארטאפ שלהם.
user|We have two hundred users so far.|יש לנו מאתיים משתמשים עד עכשיו.
landlord|My landlord fixed the sink the same day.|בעל הבית תיקן את הכיור באותו יום.
checking account|I'd like to open a checking account.|הייתי רוצה לפתוח חשבון עובר ושב.
fee|Is there a monthly fee?|יש עמלה חודשית?
prescription|The doctor gave me a prescription.|הרופא נתן לי מרשם.
follow up|I'll follow up with you on Monday.|אחזור אליך בנושא ביום שני.
strength|My biggest strength is solving problems.|החוזקה הכי גדולה שלי היא פתרון בעיות.
salary range|What's the salary range for this job?|מה טווח השכר למשרה הזאת?
trade-off|There's a trade-off between speed and quality.|יש פשרה בין מהירות לאיכות.
compelling|She made a compelling argument.|היא הציגה טיעון משכנע.
boil down to|It all boils down to money.|הכול מסתכם בכסף.
pushback|We got some pushback from the team.|קיבלנו קצת התנגדות מהצוות.
on the same page|I'm glad we're on the same page.|אני שמח שאנחנו מתואמים.`;

// Hebrew for every dialogue line: lesson position, then the lines in order.
const DIALOGUE_HE = `0|היי, אני מייק. במה אתה עובד?|אני עובד עם מחשבים. ומה איתך?|אני אח בבית חולים. אני גר בשכונה הזאת.
1|מה אתה עושה עכשיו?|אני בדרך. אתה מחכה?|כן, אני מחפש שולחן.
2|איך היה סוף השבוע שלך?|הלכתי למסיבה. נהניתי בטירוף!|יפה! הכרת מישהו?
3|רוצה לתפוס משהו לאכול הערב?|אני בעניין. באיזו שעה?|אכתוב לך בשש.
4|היי, מה אפשר להביא לך?|אפשר המבורגר בבקשה?|לשבת או לקחת?|לקחת, תודה.
5|על מה אתה עובד?|אני בונה אפליקציית AI.|מגניב! מה היא עושה?|היא עוזרת לאנשים ללמוד אנגלית.
6|יש בית קפה קרוב לכאן?|כן, יש כמה מקומות ברחוב הזה.|הם פתוחים עכשיו?|בעצם, היום יום ראשון. הם סגורים.
7|אתה מתאמן?|כן, יום כן יום לא. האמת שאני הולך עכשיו לחדר הכושר.|כמה זמן לוקח להגיע לשם?|איזה עשר דקות. רוצה לבוא?
8|היי, נראה לי שעוד לא נפגשנו. אני שרה.|היי, אני קינן. נעים להכיר.|מאיפה אתה?|אני במקור מישראל. בדיוק עברתי לכאן. ומה איתך?
9|יש לך אחים או אחיות?|כן, יש לי אח גדול. אנחנו ממש קרובים.|איך הוא?|הוא סופר מצחיק. אנחנו מסתדרים מצוין.
10|היי, אתה פנוי ביום שישי?|הייתי שמח, אבל אני לא יכול. נדחה לפעם אחרת?|בטח. מה עם יום ראשון?|יום ראשון נשמע טוב. נגיד בצהריים.
11|בכנות, אני מרגיש שהסרט הזה מוערך יתר על המידה.|באמת? אני אהבתי אותו!|אני מבין את הנקודה שלך, אבל הוא היה ארוך מדי.|אוקיי, עם זה אני מסכים.
12|מזג אוויר משוגע, אה?|נכון? אז איך אתה מכיר את מייק?|אנחנו עובדים יחד. ומה איתך?|למדנו יחד בבית הספר. בדיוק התעדכנו.
13|היית פעם בדטרויט?|לא, אף פעם לא הייתי שם. ואתה?|כן, נסעתי בשנה שעברה. אהבתי מאוד.|כמה זמן אתה כבר גר כאן?
14|לא תאמין מה קרה אתמול בלילה.|מה?|נהגתי הביתה כשהמכונית שלי פשוט נעצרה.|אין מצב! מה עשית?|בסוף הלכתי שעה ברגל.
15|אני חייב ללכת. אני צריך לעבוד מוקדם מחר.|אתה עוד לא חייב ללכת, נכון?|כדאי. אולי אפספס את הרכבת.|אוקיי, תכתוב לי כשתגיע הביתה.
16|איזה טלפון כדאי לי לקנות?|זה הרבה יותר טוב, אבל הוא יקר יותר.|זה שווה את זה?|בכנות, הזול יותר טוב פחות או יותר באותה מידה.
17|אם היה לי יותר כסף, הייתי מתפטר מהעבודה.|מה היית עושה?|הייתי פותח חברה. ומה איתך?|הייתי מטייל, אלא אם כן היית נותן לי עבודה!
18|אתה בסדר? אתה נראה לחוץ.|כן, אני פשוט מוצף. הלפטופ שלי קורס כל הזמן.|מבאס. אתה רוצה עזרה?|זה יהיה נהדר, כי אין לי מושג מה לעשות.
19|אז הלכנו לאיבוד לשלוש שעות.|זה מזכיר לי את הטיול שלנו לסיאטל!|אה, סליחה, תמשיך.|לא, לא, אתה תגיד. אני רוצה לשמוע את זה.
20|הרגע הפלתי את הקפה על הלפטופ.|וואו. יום שני שלך הולך נהדר.|כן, היום הכי טוב בעולם.|אני צוחק! אתה צריך מגבת?
21|רוצה עוד משולש?|אני בסדר, תודה. אני קצת בלי כסף השבוע, דרך אגב.|טעות שלי, הייתי צריך לבחור מקום זול יותר.|לא, המקום הזה אחלה!
22|אתה בא איתנו לסן דייגו?|אני מתלבט. זה יקר?|לא ממש. תכתוב לי כשתחליט.|אעשה את זה. טוב, אני עייף. בוא נסיים להיום.
23|נחש במי נתקלתי היום?|במי?|במייק! הוא אמר שביטלו את המסיבה.|אוי לא. אתה עדיין יכול לאסוף אותי בשש?
24|מה אתם הולכים לעשות הערב?|לא יודע. היינו צריכים לקבוע תוכניות.|תן לי להתקשר לסם. הוא טוב יותר בזה.|אוקיי, תודיע לי מה הוא אומר.
25|מה הסרט האהוב עליך?|הממ, שאלה טובה. תן לי לחשוב.|קח את הזמן.|זה ההוא עם ה... מה המילה... הדבר המסתובב בסוף.
26|האפליקציה קורסת כשאני מתחבר.|מוזר. אצלי זה עובד.|קלאסי. ציפיתי לראות את דף הבית.|אוקיי, אעלה תיקון. תוכל לעבור עליו?
27|למה האתר היה למטה?|הייתה השבתה בענן.|אז ה-API לא הצליח לטפל בבקשות?|בעיקרון, כן. עכשיו הכול עובד.
28|בניתי סוכן AI מאפס.|מגניב. מה הוא עושה?|הוא קורא את המיילים שלי וכותב תשובות.|הוא ממציא דברים לפעמים?|לפעמים, אז אני בודק הכול לפני שאני שולח.
29|אז מה הסטארטאפ שלך עושה?|אנחנו עוזרים לצוותים קטנים לחסוך זמן על ידי אוטומציה של דוחות.|מת על זה. אתם מגייסים כסף?|עוד לא. בדיוק השקנו, אבל הכסף לא ייגמר לנו בקרוב.
30|השקע במטבח לא עובד.|בדקת את המפסק?|כן, הוא קופץ כל הזמן.|כבה את החשמל. אולי יש חוט רופף.
31|היי, אני מתקשר לגבי הדירה. היא עדיין פנויה?|כן. היא אלף וחמש מאות לחודש.|החשבונות כלולים?|רק מים. הפיקדון הוא שכירות של חודש.|אפשר לבוא לראות אותה מחר?
32|תודה שהתקשרת. איך אפשר לעזור?|יש חיוב שאני לא מזהה.|אני מצטער על כך. תוכל לאמת את השם שלך?|בטח. אפשר לקבל החזר?|כן, זה ייקח שלושה עד חמישה ימים.
33|הייתי רוצה לקבוע תור.|מה קורה?|יש לי חום מיום שני.|אוקיי. יש לך ביטוח?|כן. אתם מקבלים את זה?
34|סליחה, איך מגיעים לקניון?|קח את האוטובוס ורד ברחוב פיין.|זה רחוק?|לא, איזה עשר דקות. דרך אגב, הכול במבצע היום.
35|עדכון קצר: סיימתי את העיצוב, אבל אני תקוע עם ההתחברות.|רוצה שאציץ?|זה יהיה נהדר. המועד האחרון הוא יום שישי.|אוקיי. נתעדכן מחר.
36|אז, ספר לי על עצמך.|אני עובד עם מחשבים, ואני בונה כלי AI.|ספר לי על בעיה שפתרת.|השרת שלנו קרס כל הזמן, אז מצאתי את הבאג ותיקנתי אותו.
37|אני חושב ש-AI ייצור יותר עבודות משיהרוס.|אני מסכים במידה מסוימת. עם זאת, יהיו אנשים שיישארו מאחור.|מקובל, אבל זה נכון לכל טכנולוגיה.|בטח, אבל המהירות היא מה שמדאיג אותי.
38|מה דעתך על התוכנית?|אני כן אוהב אותה. מה שמפריע לי הוא התזמון.|זה לא?|אולי אני טועה, אבל זה נראה קצת חפוז.
39|בדיעבד, היינו צריכים לבדוק את זה יותר.|אם היינו בודקים, היינו מוצאים את הבאג.|רק להבהיר, אנחנו דוחים את ההשקה?|כן. זה מסתכם באיכות.
40|איך החיים בארצות הברית?|אני עדיין מתרגל, אבל אני אוהב את זה.|דרך אגב, האנגלית שלך מצוינת.|תודה! פעם הייתי מתרגם הכול בראש. עברתי דרך ארוכה.`;
