const IMPOSTER=`Food|Kebab|کەباب
Food|Dolma|دۆڵمە
Food|Pizza|پیتزا
Food|Watermelon|شووتی
Food|Ice cream|ئایسکرێم
Food|Honey|هەنگوین
Food|Rice|برنج
Food|Egg|هێلکە
Food|Baklava|بەقلاوە
Food|Banana|مۆز
Food|Pomegranate|هەنار
Drinks|Tea|چا
Drinks|Coffee|قاوە
Drinks|Water|ئاو
Places|Hospital|نەخۆشخانە
Places|School|قوتابخانە
Places|Airport|فڕۆکەخانە
Places|Market|بازاڕ
Places|Beach|کەنار دەریا
Places|Barber shop|سەرتاشخانە
Places|Restaurant|چێشتخانە
Places|Cinema|سینەما
Places|Prison|زیندان
Places|Erbil Citadel|قەڵای هەولێر
Places|Kitchen|چێشتخانە
Events|Wedding|زەماوەند
Events|Newroz|نەورۆز
Events|Birthday|ڕۆژی لەدایکبوون
Events|Picnic|سەیران
Events|Exam|تاقیکردنەوە
Events|New Year|سەری ساڵ
People|Doctor|دکتۆر
People|Teacher|مامۆستا
People|Bride|بووک
People|Grandmother|داپیر
People|King|پاشا
People|Thief|دز
People|Neighbour|دراوسێ
People|Mother-in-law|خەسوو
People|Football player|یاریزانی تۆپی پێ
Animals|Cat|پشیلە
Animals|Camel|وشتر
Animals|Lion|شێر
Animals|Chicken|مریشک
Animals|Snake|مار
Animals|Elephant|فیل
Animals|Monkey|مەیموون
Animals|Donkey|کەر
Animals|Fish|ماسی
Things at home|Umbrella|چەتر
Things at home|Mirror|ئاوێنە
Things at home|Blanket|بەتانی
Things at home|Key|کلیل
Things at home|Television|تەلەفزیۆن
Things at home|Remote control|ڕیمۆت
Things at home|Candle|مۆم
Things at home|Bed|
Things at home|Refrigerator|
Things people love|Phone|مۆبایل
Things people love|Money|پارە
Things people love|Gold|ئاڵتوون
Things people love|Perfume|بۆن
Things people love|Car|ئۆتۆمبێل
Weather|Snow|بەفر
Weather|Rain|باران`.split('\n').map(s=>s.replace('Kitchen|چێشتخانە','Kitchen|'));
const DRAW=`cat|پشیلە|قطة/بزونة
dog|سەگ|كلب
sun|خۆر/هەتاو|شمس
moon|مانگ|قمر
house/home|خانوو/ماڵ|بيت/منزل
tree|دار/درەخت|شجرة
car|ئۆتۆمبێل/سەیارە|سيارة
fish|ماسی|سمكة/سمك
bird|باڵندە/چۆلەکە|طائر/عصفور/طير
flower/rose|گوڵ|وردة/زهرة
book|کتێب|كتاب
watermelon|شووتی|بطيخ/رقي
egg|هێلکە|بيضة/بيض
key|کلیل|مفتاح
umbrella|چەتر|مظلة/شمسية
snake|مار|أفعى/حية/ثعبان
banana|مۆز|موز/موزة
apple|سێو|تفاحة/تفاح
camel|وشتر|جمل
horse|ئەسپ|حصان
rain|باران|مطر
mountain|چیا/شاخ|جبل
star|ئەستێرە|نجمة/نجم
heart|دڵ|قلب
eye|چاو|عين
hand|دەست|يد
shoe|پێڵاو|حذاء
hat|کڵاو|قبعة
ice cream|ئایسکرێم/بەستەنی|آيس كريم/بوظة/موطا
pizza|پیتزا|بيتزا
cup of tea/tea/cup|چا/چای|شاي/چاي/كوب
kebab|کەباب|كباب
phone/mobile|مۆبایل/تەلەفۆن|هاتف/موبايل/تلفون
television/tv|تەلەفزیۆن|تلفزيون/تلفاز
aeroplane/airplane/plane|فڕۆکە/تەیارە|طائرة/طيارة
boat/ship|بەلەم/کەشتی|قارب/سفينة
bicycle/bike|پاسکیل/بایسکیل|دراجة/بايسكل
clock/watch|کاتژمێر/سەعات|ساعة
glasses|چاویلکە|نظارة/نظارات
candle|مۆم|شمعة
fire|ئاگر|نار
lion|شێر|أسد
elephant|فیل|فيل
giraffe|زەڕافە|زرافة
butterfly|پەپوولە|فراشة
spider|جاڵجاڵۆکە|عنكبوت
turtle/tortoise|کیسەڵ|سلحفاة
duck|مراوی|بطة
chicken|مریشک|دجاجة/دجاج
cow|مانگا|بقرة
sheep|مەڕ|خروف
rabbit|کەروێشک|أرنب
mouse|مشک|فأر
bee|هەنگ|نحلة
cake|کێک|كيك/كعكة/كيكة
balloon|میزەڵان/باڵۆن|بالون
gift/present|دیاری|هدية
crown|تاج|تاج
ghost|تارمایی|شبح
robot|ڕۆبۆت|روبوت
football/ball|تۆپ/تۆپی پێ|كرة/كرة قدم
guitar|گیتار|جيتار/كيتار/قيثارة
door|دەرگا|باب
window|پەنجەرە|شباك/نافذة
chair|کورسی|كرسي
bed||سرير
scissors|مەقەست|مقص
toothbrush|فڵچەی ددان|فرشاة أسنان/فرشاة
rainbow|پەلکەزێڕینە|قوس قزح
cloud|هەور|غيمة/سحابة
snowman||رجل الثلج
carrot|گێزەر|جزر/جزرة
cheese|پەنیر|جبن/جبنة
grapes|ترێ|عنب
lemon|لیمۆ|ليمون/ليمونة
bride|بووک|عروس/عروسة
moustache/mustache|سمێڵ|شارب/شوارب
ring|ئەنگوستیلە/مستیلە|خاتم/محبس
castle/citadel|قەڵا|قلعة
bridge|پرد|جسر
train|شەمەندەفەر|قطار
kite|کۆلارە|طائرة ورقية
ladder|پەیژە|سلم`.split('\n');
