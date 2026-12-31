(() => {
'use strict';
const A=window.ORBIT_ATLAS_DATA,E=window.ATLAS_EN;
const old=A.cards.flatMap(c=>c.leaves),find=c=>old.find(l=>l.code===c);
const audit=[],parts={};
const addText=(fa,en)=>{E[fa]=en;return fa};
function addNum(code,src,fa,en,p,f,m,ref){
 const l=find(code);if(!l||l.kind!=='quant')return;
 const d=l.sources[src]||(l.sources[src]={p,metrics:[],values:{female:[],male:[]}});
 if(JSON.stringify(d.p)!==JSON.stringify(p)||d.metrics.includes(fa)||d.metrics.some(x=>E[x]===en))return;
 d.metrics.push(addText(fa,en));d.values.female.push(f);d.values.male.push(m);audit.push({code,src,fa,en,ref});
}
const P=[1,5,25,50,75,95,99],S=[5,95],G=[5,50,95];
function ir(c,fa,en,f,m,row){addNum(c,'iran',fa,en,P,f,m,'Saremi & Kazemhaghighi 2019, Tables 3–4, row '+row)}
function ir15(c,fa,en,m,f,row){addNum(c,'iran2015',fa,en,S,f,m,'Sadeghi et al. 2015, Table 2, row '+row+' (P5/P95)')}
function de(c,fa,en,f,m,row){addNum(c,'baua',fa,en,G,f,m,'Bonin et al., weighted SHIP Table 8, '+row)}
// Factual additions only. No existing numerical cell is overwritten.
ir('01A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[314,337,370,393,415,448,471],[359,382,415,438,461,494,517],17);
ir('01A','پهنای شانه بین نقاط استخوانی','Biacromial Breadth',[170,211,271,312,353,412,454],[234,264,307,337,366,409,439],18);
ir('02A','ارتفاع بدن نشسته','Sitting Height',[706,742,794,830,865,917,953],[866,901,951,986,1020,1070,1105],8);
ir('02A','ارتفاع شانه از نشیمن','Seated Shoulder Height',[440,483,543,585,626,687,729],[533,556,588,611,633,665,688],12);
ir('05A','طول شانه تا مرکز گرفتن','Shoulder-to-Grip Length',[453,491,545,583,620,674,712],[476,520,582,625,668,730,774],25);
ir('05A','دامنهٔ دسترسی گرفتن در جلو','Forward Grip Reach',[489,538,608,656,704,774,823],[569,621,695,747,798,872,924],34);
ir('05B','ارتفاع چشم نشسته','Seated Eye Height',[589,630,690,731,772,831,873],[768,802,851,884,918,966,1000],9);
ir('05B','ارتفاع بدن نشسته','Sitting Height',[706,742,794,830,865,917,953],[866,901,951,986,1020,1070,1105],8);
ir('07A','دسترسی عمودی گرفتن در حالت ایستاده','Standing Vertical Grip Reach',[1474,1591,1758,1874,1989,2156,2273],[1859,1919,2004,2063,2122,2207,2267],32);
ir('07B','ارتفاع چشم نشسته','Seated Eye Height',[589,630,690,731,772,831,873],[768,802,851,884,918,966,1000],9);
ir('07B','ارتفاع بدن نشسته','Sitting Height',[706,742,794,830,865,917,953],[866,901,951,986,1020,1070,1105],8);
ir('08A','عمق شکم','Abdominal Depth',[100,142,203,245,287,347,390],[136,163,201,227,254,292,319],21);
ir('08A','طول اندام فوقانی','Upper Limb Length',[573,610,662,697,733,785,822],[650,694,757,801,844,907,951],24);
// Sadeghi 2015: the whole row is checked against the user's local PDF, printed p. 98.
// Mean is deliberately excluded; ambiguous female foot-length mean is not used.
ir15('01A','ارتفاع لگن از کف، ایستاده','Standing Hip Height',[800,970],[760,945],5);
ir15('01A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[400,518],[355,500],17);
ir15('01A','پهنای شانه بین نقاط استخوانی','Biacromial Breadth',[320,475],[275,410],18);
ir15('01A','گسترهٔ دو دست','Arm Span',[1590,1890],[1430,1720],32);
ir15('02A','ارتفاع شانه از نشیمن','Seated Shoulder Height',[544,690],[500,630],10);
ir15('02B','طول پا','Foot Length',[225,280],[210,254],30);
ir15('05A','طول شانه تا آرنج','Shoulder-to-Elbow Length',[308,405],[275,365],22);
ir15('05A','طول آرنج تا نوک انگشت','Elbow-to-Fingertip Length',[402,560],[390,461],23);
ir15('05A','طول شانه تا مرکز گرفتن','Shoulder-to-Grip Length',[590,746],[550,685],25);
ir15('05A','پهنای دست','Hand Breadth',[75,96],[68,85],29);
ir15('05A','طول پا','Foot Length',[225,280],[210,254],30);
ir15('06A','طول سر','Head Length',[165,203],[165,200],26);
ir15('06A','پهنای سر','Head Breadth',[130,160],[120,160],27);
ir15('06B','طول دست','Hand Length',[170,207],[159,190],28);
ir15('06B','پهنای دست','Hand Breadth',[75,96],[68,85],29);
ir15('06B','طول پا','Foot Length',[225,280],[210,254],30);
ir15('06B','پهنای پا','Foot Breadth',[84,111],[73,100],31);
ir15('07A','دسترسی عمودی گرفتن در حالت ایستاده','Standing Vertical Grip Reach',[1900,2270],[1770,2010],34);
ir15('07A','دامنهٔ دسترسی گرفتن در جلو','Forward Grip Reach',[670,965],[615,780],36);
ir15('07B','ارتفاع چشم نشسته','Seated Eye Height',[720,877],[655,800],9);
ir15('07B','ارتفاع بدن نشسته','Sitting Height',[820,990],[750,886],8);
ir15('08A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[400,518],[355,500],17);
ir15('08A','عمق قفسهٔ سینه','Chest Depth',[194,285],[205,305],20);
ir15('08A','عمق شکم','Abdominal Depth',[195,320],[220,355],21);
ir15('08A','گسترهٔ دو دست','Arm Span',[1590,1890],[1430,1720],32);
ir15('09A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[400,518],[355,500],17);
ir15('09A','عمق قفسهٔ سینه','Chest Depth',[194,285],[205,305],20);
// BAuA Table 8: weighted values, not the unweighted table 7 or ambiguous landmark offsets.
de('01A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[410,450,500],[450,500,550],'6.2.8');
de('01A','محیط کمر','Waist Circumference',[700,840,1090],[800,970,1200],'6.4.11');
de('02A','پهنای آرنج تا آرنج نشسته','Elbow-to-Elbow Breadth',[450,530,620],[500,590,680],'6.2.9');
de('02B','عمق شکم نشسته','Seated Abdominal Depth',[220,280,380],[240,300,390],'6.2.14');
de('02B','عمق باسن تا شکم نشسته','Buttock-Abdomen Depth',[240,300,400],[240,300,390],'6.2.16');
de('05A','ارتفاع محور مشت در ایستادن','Standing Fist Height',[690,750,820],[740,810,880],'6.4.5');
de('05B','ارتفاع چشم از نشیمن','Seated Eye Height',[700,750,810],[740,800,860],'6.2.2');
de('05B','ارتفاع بدن در نشستن صاف','Erect Sitting Height',[820,870,930],[860,930,990],'6.2.1');
de('06A','محیط گردن','Neck Circumference',[320,360,410],[370,410,470],'6.4.9');
de('06B','محیط مچ دست','Wrist Circumference',[150,170,190],[170,190,210],'6.4.12');
de('06B','محیط بازو در حالت خمیده','Flexed Arm Circumference',[250,290,350],[270,320,360],'6.3.19');
de('06B','محیط ساعد در حالت خمیده','Flexed Forearm Circumference',[230,260,300],[260,300,330],'6.3.20');
de('08A','عمق بدن در ایستادن','Standing Body Depth',[270,320,400],[280,330,410],'6.1.10');
de('08A','عمق قفسهٔ سینه','Chest Depth',[190,220,270],[220,260,300],'6.1.9');
de('08A','پهنای آرنج تا آرنج نشسته','Elbow-to-Elbow Breadth',[450,530,620],[500,590,680],'6.2.9');
de('09A','عمق بدن در ایستادن','Standing Body Depth',[270,320,400],[280,330,410],'6.1.10');
de('09A','پهنای شانه (بین بیرونی‌ترین بخش دلتوئیدها)','Bideltoid Breadth',[410,450,500],[450,500,550],'6.2.8');

addNum('06A','ansur','محیط گردن در تراز غضروف تیروئید','Neck Circumference',[5,25,50,75,95],[302,316,328,342,363],[360,379,395,414,443],'ANSUR II NATICK/TR-15/007, measure 62, p. 167 (cm converted to mm)');
addNum('06A','ansur','محیط قاعدهٔ گردن','Neck Circumference at Base',[5,25,50,75,95],[340,358,370,383,405],[395,417,433,451,479],'ANSUR II NATICK/TR-15/007, measure 63, p. 169 (cm converted to mm)');
ir15('08A','گسترهٔ آرنج‌ها','Elbow Span',[800,990],[748,905],33);
ir15('08A','طول اندام فوقانی','Upper Limb Length',[695,860],[650,780],24);
ir15('07B','دسترسی عمودی گرفتن نشسته','Sitting Vertical Grip Reach',[1130,1410],[1050,1230],35);
ir('07B','دسترسی عمودی گرفتن نشسته','Sitting Vertical Grip Reach',[999,1035,1088,1124,1159,1212,1248],[1237,1277,1334,1373,1412,1469,1509],33);
const notes={
 '01A':['اندازهٔ ساختاری با دامنهٔ عمل یکسان نیست؛ برای دسترسی از اندازه‌های کوچک‌تر و برای فضای آزاد از اندازه‌های بزرگ‌تر استفاده کنید؛ صدک ۵۰ فرد متوسط برای همهٔ ابعاد نیست.','Static size is not functional reach; use smaller users for reach and larger users for clearance. P50 is not an average person.','60–64, 70–83, 125–175'],
 '01B':['قد کودک برای انتخاب صندلی کافی نیست؛ ارتفاع پشت زانو، نشستن، عمق نشیمن و رشد در سن هدف اهمیت دارند. دادهٔ کودک را با بزرگسال جایگزین نکنید.','Child stature alone does not size seating: popliteal height, seated dimensions, depth and growth matter.','207–214, 306–307'],
 '02A':['ارتفاع نشیمن با پشت زانو، عمق با باسن تا پشت زانو، عرض با پهنای کاربر نشسته، پشتی با کمر و دسته با آرنج مرتبط است. کفش، فشردگی و تغییر وضعیت جدا هستند.','Seat height, depth, width, lumbar support and armrest relate to different body dimensions. Account for shoes, compression and movement separately.','101–120, 234–245'],
 '02B':['فضای زانو، ران و پنجه را از زیر پایین‌ترین مانع بررسی کنید. ابعاد میز غذاخوری یا میز کار به نوع استفاده مربوط‌اند، نه قد به‌تنهایی.','Check knee, thigh and toe clearance beneath the lowest obstruction; dining and work surfaces depend on tasks.','264–269, 284–285, 344–351'],
 '03A':['نشستن و برخاستن یک توالی حرکتی است؛ تکیه‌گاه، انتقال وزن، دامنهٔ مفصل و تغییرهای وابسته به سن را جدا بررسی کنید.','Sitting and rising are motion sequences: support, weight transfer, joint mobility and age-related variation matter.','84–96, 101–120'],
 '03B':['ویلچر بخشی از سیستم بدن و محصول است. نزدیک‌شدن، فضای پنجه و زانو، رسیدن به کنترل و گردش را با ویلچر واقعی بسنجید؛ ضوابط جاری جدا هستند.','Wheelchair and body form a system; test approach, knee/toe clearance, controls and turning with actual equipment.','91–96, 606–613'],
 '04A':['حرکت تنه، گام و وضعیت دست بر فضای عملیات اثر دارند. کتاب مرجع دامنه و فضا است، نه حد مجاز نیروی هل‌دادن یا وزن بار.','Trunk, stride and hand position affect activity space; this book is not a pushing-force or lifting limit.','70–83, 432–439'],
 '04B':['ناحیهٔ حرکت مفصل و مسیر دست را برای جداسازی نقاط خطر در نظر بگیرید. کتاب حد عددی معتبر خطر گیرکردن، برق یا حرارت ارائه نمی‌کند.','Consider joint and hand motion envelopes around hazards; the book is not a source for pinch, electrical or thermal limits.','70–83, 220–227'],
 '05A':['مرکز گرفتن، نوک شست، نوک انگشت و طول ساعد نقاط مرجع متفاوت‌اند. دامنهٔ مفاصل مچ و انگشت را در شیت حرکت ببینید.','Grip center, thumb tip, fingertip and forearm length are distinct reference points. See motion for wrist and finger ranges.','125–175, 195–198, 224–225'],
 '05B':['میدان دید با خط دید، حرکت چشم و چرخش گردن متفاوت است. نمایشگر برای کاربر نشسته و ایستاده و افراد کوتاه و بلند جدا بررسی می‌شود.','Visual field, line of sight and neck/eye motion differ; evaluate seated and standing users separately.','617–649'],
 '06A':['طول، پهنا و محیط سر و گردن برای تجهیزات پوشیدنی نقاط مرجع متفاوت دارند. حرکت گردن نیز فضای آزاد پیرامون سر را تغییر می‌دهد.','Head length, breadth and circumference have different landmarks; neck motion changes clearance.','215–227'],
 '06B':['طول/پهنای دست و پا برای اندازه، و خم‌شدن مچ، انگشت یا مچ پا برای عملکرد استفاده می‌شوند؛ این دو نباید یک عدد تلقی شوند.','Hand and foot size differ from wrist, finger and ankle mobility.','215–227'],
 '07A':['کار ظریف، کار معمول و اعمال نیرو ارتفاع سطح متفاوت می‌طلبند؛ ناحیهٔ فوری کار با دسترسی کاربر کوچک‌تر تعیین می‌شود.','Fine, ordinary and forceful work may need different heights; immediate work zone depends on smaller reach.','312–320, 553–563'],
 '07B':['آزادی ران و زانو، ارتفاع آرنج، رسیدن به وسایل و تغییر وضعیت حین کار با هم بررسی می‌شوند؛ فضای کار و عبور دو ناحیهٔ جدا هستند.','Consider thigh/knee clearance, elbow height, reach and posture changes; work and circulation zones differ.','344–351'],
 '08A':['مرز پوست پایان فضای شخصی نیست؛ فاصلهٔ اجتماعی به فعالیت و فرهنگ وابسته است و حرکت بدن محدودهٔ عملکردی را تغییر می‌دهد.','Personal space extends beyond the body and is culturally and task dependent.','65–78, 248–289'],
 '08B':['صف، محل فعالیت و مسیر عبور را جدا کنید. واکنش به مانع و طول گام هم بخشی از فضای حرکت است.','Separate queue, activity and circulation; stride and response distance also matter.','70–78, 567–575'],
 '09A':['عبور مستقیم، دو نفره و حمل وسیله به فضای متفاوت نیاز دارند. پا و گام در طراحی پله اهمیت دارند؛ اعداد کتاب جای ضوابط محلی نیستند.','Single, paired and loaded circulation differ; foot and stride matter for stairs. Historical examples are not local codes.','567–606'],
 '09B':['کتاب بیش از مقدار روشنایی، هندسهٔ دید و خط دید را بررسی می‌کند؛ برای لوکس، خیرگی و کنتراست، منابع روشنایی مستقل لازم است.','The book emphasizes vision geometry rather than lighting levels; use separate lighting standards.','617–649']
};
for(const [code,arr] of Object.entries(notes)){parts[code]={fa:arr[0],en:arr[1],page:arr[2]}}
function gs(fa,en,items){return {name:addText(fa,en),note:addText('نمونهٔ کاربرد طراحی؛ نه ضابطهٔ جاری.','Design reference example; not current code.'),kind:'guide',guides:items.map(i=>[addText(i[0],i[1]),addText(i[2],i[3])])}}
const newSheets={};
function sheet(code,fa,en,items,refs,poses,mode){newSheets[code]={code,...gs(fa,en,items),refs,poses,mode};return newSheets[code]}
const newCards=[
 {name:addText('حرکت مفصل و میدان دید','Joint motion & vision'),color:'#67cbc1',leaves:[
 sheet('10A','دامنهٔ حرکت مفاصل','Joint motion',[
 ['چرخش گردن','Neck rotation','مرجع حرکت: ۵۵° چپ و ۵۵° راست؛ حرکت راحت در بحث دید ۴۵° در هر جهت.','Historical rotation: 55° left and right; comfortable viewing motion 45° each way.'],
 ['خم‌کردن و بازکردن گردن','Neck flexion/extension','خم‌کردن ۴۰°، بازکردن ۵۰°؛ مبنای صفر سر قائم.','Flexion 40°, extension 50° from upright zero.'],
 ['خم‌شدن جانبی گردن','Neck lateral bending','۴۰° در هر جهت؛ این حد مرجع تاریخی است، نه دامنهٔ بالینی فرد.','40° each direction; historical reference, not an individual clinical range.'],
 ['خم‌شدن آرنج','Elbow flexion','خم‌شدن آرنج تا ۱۴۵°؛ صفر، وضعیت باز بودن ساعد.','Elbow flexion 145°; zero is extension.'],
 ['حرکت زانو','Knee flexion','خم‌شدن زانو ۱۳۵° در نمودار تاریخی؛ زاویه از وضعیت کشیده اندازه‌گیری شده است.','Historical knee flexion 135° from full extension.'],
 ['مچ دست','Wrist movement','خم‌شدن کف‌دستی ۷۰° و پشت‌دستی ۶۵°؛ انحراف شعاعی ۱۵° و اولناری ۳۰°.','Palmar flexion 70°, dorsiflexion 65°; radial 15°, ulnar 30°.'],
 ['مچ پا','Ankle movement','دورسی‌فلکشن ۲۰°، پلانتارفلکشن ۳۵°؛ صفر وضعیت خنثی.','Dorsiflexion 20°, plantar flexion 35°, from neutral.'],
 ['تنه و لگن','Trunk & hip','خم‌شدن تنه ۷۰°، بازشدن ۳۰°، خم جانبی ۴۰° و چرخش ۳۵° هر سمت؛ دورکردن ران ۴۵° و نزدیک‌کردن ۴۰°.','Trunk flexion 70°, extension 30°, lateral 40°, rotation 35° each way; hip abduction 45°, adduction 40°.'],['باز کردن بازو از شانه','Shoulder abduction','بازکردن بازو از کنار بدن تا ۹۰° در نمودار تاریخی؛ شانه بدون تغییر طول بازو حرکت می‌کند.','Historic shoulder abduction 90° from the side of the body.']
 ],'PDF 219–227, 619–620',[1,1,1,1,4,22,1,1,1],'joint'),
 sheet('10B','زاویهٔ دید و حرکت سر','Visual field & head movement',[
 ['میدان افقی دو چشم','Binocular horizontal field','میدان مشترک دو چشم حدود ۶۰° از هر طرف خط دید است. زاویهٔ چرخش گردن راحت حدود ۴۵° در هر جهت.','Binocular field ~60° either side of line of sight; comfortable head rotation ~45° each way.'],
 ['دید در وضعیت ایستاده','Standing sight line','خط دید عادی حدود ۱۰° پایین‌تر از افق است؛ حرکت عمودی راحت سر حدود ۳۰° به بالا یا پایین.','Normal standing line of sight ~10° below horizontal; comfortable head movement 30° up/down.'],
 ['دید در وضعیت نشسته','Seated sight line','خط دید عادی حدود ۱۵° زیر افق؛ در وضعیت بسیار رها حدود ۳۸°.','Normal seated line of sight ~15° below horizontal; relaxed ~38°.'],
 ['شناخت کلمه و نماد','Reading and symbols','شناخت واژه حدود ۱۰–۲۰° و نماد حدود ۵–۳۰° از خط دید؛ فوکوس تیز حدود ۱° هر سمت.','Word recognition about 10–20°, symbols 5–30° from sight line; sharp focus ~1° either side.']
 ],'PDF 617–624',[1,1,4,1],'vision')
 ]},
 {name:addText('حالت بدن و فضای خواب','Body posture & sleeping space'),color:'#486da8',leaves:[
 sheet('11A','نشستن و تغییر حالت پا','Seated posture & leg extension',[
 ['نشستن با کف پا روی زمین','Seated with supported feet','ارتفاع پشت زانو، عمق نشیمن و تماس کف پا را هم‌زمان ببینید. زاویهٔ ۹۰° تنها نمونهٔ هندسی است.','Check popliteal height, seat depth and supported feet. 90° is an illustrative condition only.'],
 ['پاهای کشیده','Legs extended','با بازشدن زانو، فضای اشغال‌شده جلو صندلی بیشتر می‌شود؛ طول ران و ساق ثابت می‌مانند. فاصلهٔ انتهای پا تابع زاویه است.','Knee extension increases forward occupation; thigh and shank lengths stay constant. Toe position varies with angle.'],
 ['نشستن و دسترسی','Seated reach','ارتفاع دست در بالا و فاصلهٔ رسیدن در جلو با حالت تنه و شانه تغییر می‌کند؛ دسترسی را با صدک پایین بررسی کنید.','Overhead and forward reach vary with torso and shoulder; use lower reach percentiles.']
 ],'PDF 70–83, 101–112, 203–206, 219–227',[4,4,21],'seat'),
 sheet('11B','تخت، کشو و فضای استفاده','Bed, drawers & activity clearance',[
 ['کشوی زیر تخت','Under-bed storage','برای کاربر زانوزده و کشوی نیمه‌باز، مثال تاریخی ۱۱۶۸–۱۵۷۵ میلی‌متر فضای کار؛ با عبور هم‌زمان ۷۶۲ میلی‌متر اضافه.','Historical kneeling and partly extended drawer zone 1168–1575 mm; add 762 mm for passing.'],
 ['تخت کم‌ارتفاع','Low bed making','برای مرتب‌کردن تخت پایین با زانو زدن، مثال ۹۴۰–۹۹۱ میلی‌متر فضای فعالیت.','Low-bed kneeling activity example 940–991 mm.'],
 ['تخت مرتفع','Higher bed making','در مثال تخت ۶۱۰ میلی‌متری، فضای کار ۶۶۰–۷۶۲ میلی‌متر؛ ارتفاع را با ورود و خروج از تخت بسنجید.','At example bed height 610 mm, activity space 660–762 mm; verify access.'],
 ['تخت دوطبقه / کمد','Bunk beds & storage','ارتفاع بدن نشسته برای فضای عمودی تخت پایین و قد برای عبور زیر تخت مرتفع مهم‌اند؛ دسترسی قفسه بر اساس کاربر کوچک‌تر.','Sitting height governs lower bunk clearance, stature under loft beds, and smaller reach governs shelving.']
 ],'PDF 290–311',[1,6,14,1],'layout')
 ]},
 {name:addText('مبلمان غذاخوری و فضای نشیمن','Dining furniture & living space'),color:'#f04223',leaves:[
 sheet('12A','سطح میز و تعداد استفاده‌کنندگان','Table surface & diners',[
 ['ناحیهٔ شخصی حداقل','Minimum personal place','برای هر نفر در مثال کتاب ۶۱۰ × ۴۰۶ میلی‌متر از روی میز، شامل ظرف و حرکت آرنج.','Historical minimum place zone 610 × 406 mm, including dinnerware and elbow motion.'],
 ['ناحیهٔ شخصی جادارتر','Generous personal place','نمونهٔ جادارتر برای هر نفر ۷۶۲ × ۴۵۷ میلی‌متر؛ با غذا و فرهنگ استفاده تغییر می‌کند.','Generous reference 762 × 457 mm; varies with meal and custom.'],
 ['ناحیهٔ مشترک وسط میز','Shared center zone','عمق ناحیهٔ ظروف مشترک در مثال ۲۵۴ تا ۴۵۷ میلی‌متر؛ آن را به ناحیهٔ شخصی اضافه کنید.','Historical shared zone depth 254–457 mm, in addition to personal zones.']
 ],'PDF 264–269',[5,5,5],'layout'),
 sheet('12B','نشیمن و فضای غذاخوری','Living & dining clearances',[
 ['صندلی و عبور پشت آن','Chair and passing','جای صندلی ثابت نیست؛ فاصلهٔ دیوار باید دورترین وضعیت صندلی و بدن عبوری را در نظر بگیرد.','Chair position changes; allow the furthest chair position and passing body.'],
 ['ارتفاع میز و فضای ران','Table height & thigh room','مثال میز ۷۳۷–۷۶۲ میلی‌متر، فضای ران از نشیمن تا زیر میز دست‌کم ۱۹۱ میلی‌متر در آن مثال.','Example table height 737–762 mm; seat-to-underside clearance at least 191 mm in that example.'],
 ['مبل و میز جلو مبلی','Sofa & coffee table','پهنای بدن، طول باسن تا پشت زانو، حرکت پا و دسترسی به سطح میز با هم در نظر گرفته می‌شوند.','Combine body breadth, buttock-popliteal length, foot motion and reach to table.']
 ],'PDF 248–289',[5,5,4],'layout')
 ]},
 {name:addText('سطوح کار خانگی و سرویس','Domestic work surfaces & hygiene'),color:'#67cbc1',leaves:[
 sheet('13A','ارتفاع و دسترسی سطح کار','Work surface height & reach',[
 ['سطح کار ایستاده','Standing counter','نمونهٔ کتاب ۸۸۹–۹۱۴ میلی‌متر برای پیشخوان متعارف؛ کار پرفشار به ارتفاع دیگر نیاز دارد.','Historical typical counter 889–914 mm; forceful tasks may need a different height.'],
 ['سطح کار نشسته','Seated counter','نمونهٔ سطح کار نشسته ۸۱۳ میلی‌متر؛ فضای زانو و ران باید بررسی شود.','Example seated worktop 813 mm; check knee and thigh clearance.'],
 ['ناحیهٔ کار فوری','Immediate work zone','ناحیهٔ فوری مثال کتاب ۴۵۷ × ۷۶۲ میلی‌متر بر اساس دسترسی کاربر کوچک‌تر.','Historical immediate work zone 457 × 762 mm based on smaller reach.'],
 ['قفسه و کابینت','Shelf & cabinet','دسترسی با کاربر کوچک‌تر و عمق سطح مقابل تعیین می‌شود؛ دسترسی عمودی با مانع افقی یکسان نیست.','Shelf access depends on smaller reach and counter depth; vertical access differs with obstacles.']
 ],'PDF 312–320, 351',[14,15,14,21],'layout'),
 sheet('13B','آشپزخانه و حمام؛ ناحیهٔ کار','Kitchen & bathroom activity zones',[
 ['فاصله بین کابینت‌ها','Between cabinets','بدون عبور کامل، مثال حداقل ۱۲۱۹ میلی‌متر؛ برای کار و عبور هم‌زمان ۱۵۲۴–۱۶۷۶ میلی‌متر.','Historical minimum example 1219 mm; work plus through circulation 1524–1676 mm.'],
 ['ماشین ظرف‌شویی','Dishwasher loading','در مثال، فضای بازکردن و بارگیری حداقل ۱۰۱۶ میلی‌متر؛ برای عبور ۷۶۲ میلی‌متر اضافه.','Example loading space at least 1016 mm; add 762 mm for passing.'],
 ['روشویی و قد آرنج','Basin and elbow height','در مثال کتاب سطح کار دست ۵۰–۷۶ میلی‌متر پایین‌تر از آرنج؛ ارتفاع را با کاربران هدف بررسی کنید.','Historical hand work surface 50–76 mm below elbow height; verify target users.'],
 ['فضای استفاده از توالت','Toilet activity space','مثال خصوصی: فضای جلوی توالت دست‌کم ۶۱۰ میلی‌متر؛ دسترس‌پذیری عمومی به ضوابط جاری نیاز دارد.','Historical private toilet forward space at least 610 mm; accessibility requires current codes.']
 ],'PDF 312–341',[14,6,14,4],'layout')
 ]},
 {name:addText('تجهیزات خدماتی و فضاهای عمومی','Service equipment & public space'),color:'#486da8',leaves:[
 sheet('14A','پیشخوان، قفسه و تجهیزات خدماتی','Counters, shelves & service equipment',[
 ['قفسه و دیده‌شدن کالا','Shelf visibility','ارتفاع چشم کاربر کوتاه و بلند، عمق سطح و مانع جلوی قفسه را با دسترسی بررسی کنید.','Check eye heights, counter depth and obstructions against reach.'],
 ['پیشخوان نشسته و ایستاده','Seated/standing service','پیشخوان باید وضعیت کارمند و مراجعه‌کننده، فضای زانو، پا و خط دید را جدا کند.','Counter design separates staff/customer posture, knee/toe space and lines of sight.'],
 ['چرخ خرید و بدن','Cart plus body','طول ترکیبی کاربر و چرخ خرید مبنای فضای توقف و حرکت است؛ تنها پهنای بدنهٔ چرخ کافی نیست.','Combined shopper and cart length governs activity space, not cart width alone.'],
 ['صندلی خدماتی / آرایش','Adjustable service seating','ارتفاع و موقعیت بدن متفاوت دو طرف کار به تنظیم‌پذیری صندلی و سطح کار نیاز دارد.','Different operator and client heights require seat and work surface adjustability.']
 ],'PDF 413–449',[14,5,8,4],'layout'),
 sheet('14B','فضای خدماتی، فروشگاه و درمان','Retail, hospitality & care spaces',[
 ['راهروی اصلی فروشگاه','Retail main aisle','مثال دو سوی پیشخوان و فضای فعالیت: حدود ۲۹۷۲–۳۰۴۸ میلی‌متر؛ نوع مراجعه و جریان را بررسی کنید.','Historical opposing-counter main aisle example 2972–3048 mm; check actual flow.'],
 ['فضای سرو و رستوران','Dining service','بین میزها، فضای سرویس، موقعیت دورترین صندلی و عبور ویلچر را مستقل از ناحیهٔ ظرف غذا بررسی کنید.','Separate serving aisle, furthest chair position and wheelchair access from place settings.'],
 ['اتاق معاینه و درمان','Medical examination','ارتفاع چشم، دسترسی به تجهیزات، وضعیت بیمار و حرکت درمانگر تعیین‌کننده‌اند؛ این داده‌ها الزامات درمانی امروزی نیستند.','Eye height, equipment reach, patient posture and clinician movement matter; not modern clinical standards.'],
 ['ایستگاه کار پرستاری','Nursing workstation','در مثال تاریخی، فاصلهٔ بین میز و پیشخوان پشتی حداقل ۹۱۴ میلی‌متر برای دسترسی نفر دوم.','Historical example 914 mm preferred minimum behind a nursing desk.'],
 ['ورزش و کارگاه','Exercise & craft','فضای حرکت دست و پا، حجم تجهیزات و مسیر ورود و خروج، جدا از اندازهٔ ثابت بدن.','Separate limb motion, equipment volume and access routes from static body size.']
 ],'PDF 410–563',[17,17,14,15,20],'layout')
 ]},
 {name:addText('دید در محصول و فضای جمعی','Displays and collective viewing'),color:'#f04223',leaves:[
 sheet('15A','نمایشگر در محیط کار','Workstation display geometry',[
 ['کاربر کوتاه و بلند','Short and tall viewers','ارتفاع چشم و مخروط دید در حالت نشسته و ایستاده تغییر می‌کند؛ نمایشگر را با هر دو حالت بسنجید.','Eye position and viewing cone change in sitting/standing; assess both sizes.'],
 ['ارتفاع دید در برابر دسترسی','Vision versus reach','نمایشگر پشت سطح عمیق ممکن است دیده شود اما قابل لمس نباشد؛ دید و توان دسترسی جداگانه ارزیابی شوند.','A display across a deep desk may be visible but unreachable; assess reach and vision separately.']
 ],'PDF 625–636',[15,16],'layout'),
 sheet('15B','دید جمعی و آرایش تماشاگر','Group viewing & seating alignment',[
 ['خط دید ردیف‌ها','Row sight lines','خط دید هر نفر باید از بالای سر یا بین افراد ردیف جلو بگذرد؛ ارتفاع چشم نشسته و فاصلهٔ صندلی تا نمایشگر مهم است.','Sight lines must pass above or between viewers ahead; seated eye height and viewing distance matter.'],
 ['راهرو و خروج از ردیف','Row aisle and circulation','فضای حرکت میان ردیف‌ها و دسترس‌پذیری را جداگانه از زاویهٔ دید طراحی کنید؛ ضوابط خروج جاری لازم است.','Design between-row movement and access separately from viewing angle; current egress rules apply.']
 ],'PDF 637–649',[4,5],'layout')
 ]}
];
A.cards.push(...newCards);
window.PANERO_SHEETS=newSheets;window.PANERO_NOTES=parts;window.PANERO_NUMERIC_AUDIT=audit;
})();
