/*
 * rzp-i18n.js — Razorpay-style language picker + translation layer for all RZP pages.
 *
 * Usage:
 *   <script src="/rzp-i18n.js"></script>
 *   <script>RZP_I18N.init({ bindButton: true });  // contact page only
 *   <script>RZP_I18N.init({ bindButton: false }); // all other pages
 *
 * The selected language is persisted in localStorage["rzp-lang"] and shared
 * across every RZP iframe (contact, methods, card, otp, otp-sbi, otp-axis, fail).
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'rzp-lang';
  var DEFAULT_LANG = 'en';

  /* ------------------------------------------------------------------ *
   * Languages (worldwide) — code, English name, native name, flag emoji
   * ------------------------------------------------------------------ */
  var LANGS = [
    { code: 'en', name: 'English',         native: 'English',        flag: '🇬🇧' },
    { code: 'hi', name: 'Hindi',           native: 'हिन्दी',           flag: '🇮🇳' },
    { code: 'bn', name: 'Bengali',         native: 'বাংলা',           flag: '🇧🇩' },
    { code: 'te', name: 'Telugu',          native: 'తెలుగు',         flag: '🇮🇳' },
    { code: 'mr', name: 'Marathi',         native: 'मराठी',           flag: '🇮🇳' },
    { code: 'ta', name: 'Tamil',           native: 'தமிழ்',           flag: '🇮🇳' },
    { code: 'gu', name: 'Gujarati',        native: 'ગુજરાતી',         flag: '🇮🇳' },
    { code: 'kn', name: 'Kannada',         native: 'ಕನ್ನಡ',          flag: '🇮🇳' },
    { code: 'ml', name: 'Malayalam',       native: 'മലയാളം',          flag: '🇮🇳' },
    { code: 'pa', name: 'Punjabi',         native: 'ਪੰਜਾਬੀ',          flag: '🇮🇳' },
    { code: 'ur', name: 'Urdu',            native: 'اُردُو',          flag: '🇵🇰' },
    { code: 'or', name: 'Odia',            native: 'ଓଡ଼ିଆ',          flag: '🇮🇳' },
    { code: 'as', name: 'Assamese',        native: 'অসমীয়া',         flag: '🇮🇳' },
    { code: 'es', name: 'Spanish',         native: 'Español',        flag: '🇪🇸' },
    { code: 'fr', name: 'French',          native: 'Français',       flag: '🇫🇷' },
    { code: 'de', name: 'German',          native: 'Deutsch',        flag: '🇩🇪' },
    { code: 'it', name: 'Italian',         native: 'Italiano',       flag: '🇮🇹' },
    { code: 'pt', name: 'Portuguese',      native: 'Português',      flag: '🇵🇹' },
    { code: 'ru', name: 'Russian',         native: 'Русский',        flag: '🇷🇺' },
    { code: 'uk', name: 'Ukrainian',       native: 'Українська',     flag: '🇺🇦' },
    { code: 'pl', name: 'Polish',          native: 'Polski',         flag: '🇵🇱' },
    { code: 'nl', name: 'Dutch',           native: 'Nederlands',     flag: '🇳🇱' },
    { code: 'sv', name: 'Swedish',         native: 'Svenska',        flag: '🇸🇪' },
    { code: 'da', name: 'Danish',          native: 'Dansk',          flag: '🇩🇰' },
    { code: 'fi', name: 'Finnish',         native: 'Suomi',          flag: '🇫🇮' },
    { code: 'no', name: 'Norwegian',       native: 'Norsk',          flag: '🇳🇴' },
    { code: 'cs', name: 'Czech',           native: 'Čeština',        flag: '🇨🇿' },
    { code: 'sk', name: 'Slovak',          native: 'Slovenčina',     flag: '🇸🇰' },
    { code: 'ro', name: 'Romanian',        native: 'Română',         flag: '🇷🇴' },
    { code: 'hu', name: 'Hungarian',       native: 'Magyar',         flag: '🇭🇺' },
    { code: 'el', name: 'Greek',           native: 'Ελληνικά',       flag: '🇬🇷' },
    { code: 'tr', name: 'Turkish',         native: 'Türkçe',          flag: '🇹🇷' },
    { code: 'ar', name: 'Arabic',          native: 'العربية',         flag: '🇸🇦' },
    { code: 'he', name: 'Hebrew',          native: 'עברית',          flag: '🇮🇱' },
    { code: 'fa', name: 'Persian',         native: 'فارسی',           flag: '🇮🇷' },
    { code: 'ja', name: 'Japanese',        native: '日本語',           flag: '🇯🇵' },
    { code: 'ko', name: 'Korean',          native: '한국어',           flag: '🇰🇷' },
    { code: 'zh', name: 'Chinese (Simplified)', native: '简体中文',  flag: '🇨🇳' },
    { code: 'zh-TW', name: 'Chinese (Traditional)', native: '繁體中文', flag: '🇹🇼' },
    { code: 'th', name: 'Thai',            native: 'ไทย',             flag: '🇹🇭' },
    { code: 'vi', name: 'Vietnamese',      native: 'Tiếng Việt',      flag: '🇻🇳' },
    { code: 'id', name: 'Indonesian',      native: 'Bahasa Indonesia', flag: '🇮🇩' },
    { code: 'ms', name: 'Malay',           native: 'Bahasa Melayu',   flag: '🇲🇾' },
    { code: 'tl', name: 'Filipino',        native: 'Filipino',        flag: '🇵🇭' },
    { code: 'my', name: 'Burmese',         native: 'မြန်မာ',          flag: '🇲🇲' },
    { code: 'km', name: 'Khmer',           native: 'ខ្មែរ',            flag: '🇰🇭' },
    { code: 'lo', name: 'Lao',             native: 'ລາວ',             flag: '🇱🇦' },
    { code: 'si', name: 'Sinhala',         native: 'සිංහල',          flag: '🇱🇰' },
    { code: 'ne', name: 'Nepali',          native: 'नेपाली',           flag: '🇳🇵' },
    { code: 'sw', name: 'Swahili',         native: 'Kiswahili',       flag: '🇰🇪' },
    { code: 'af', name: 'Afrikaans',       native: 'Afrikaans',       flag: '🇿🇦' }
  ];

  /* ------------------------------------------------------------------ *
   * Translation dictionaries
   *   Each key = exact English source string (after trim, decoded HTML entities)
   *   Value = { langCode: translatedString, ... }
   *
   *   Strings missing for a language fall back to English.
   * ------------------------------------------------------------------ */
  var STR = {
    // Brand / product / non-translatable strings are intentionally NOT here.

    // Stepper & header chrome
    'Contact':            { hi:'संपर्क',  bn:'যোগাযোগ', te:'సంప్రదింపు', mr:'संपर्क', ta:'தொடர்பு', gu:'સંપર્ક', kn:'ಸಂಪರ್ಕ', ml:'ബന്ധപ്പെടുക', pa:'ਸੰਪਰਕ', ur:'رابطہ', es:'Contacto', fr:'Contact', de:'Kontakt', it:'Contatto', pt:'Contato', ru:'Контакт', uk:'Контакт', pl:'Kontakt', nl:'Contact', sv:'Kontakt', da:'Kontakt', fi:'Yhteystieto', no:'Kontakt', cs:'Kontakt', sk:'Kontakt', ro:'Contact', hu:'Kapcsolat', el:'Επικοινωνία', tr:'İletişim', ar:'اتصال', he:'צור קשר', fa:'تماس', ja:'連絡先', ko:'연락처', zh:'联系方式', 'zh-TW':'聯絡方式', th:'ติดต่อ', vi:'Liên hệ', id:'Kontak', ms:'Hubungi', tl:'Kontakt', my:'ဆက်သွယ်ရန်', km:'ទំនាក់ទំនង', lo:'ຕິດຕໍ່', si:'සම්බන්ධතාව', ne:'सम्पर्क', sw:'Wasiliana', af:'Kontak' },
    'Payment':            { hi:'भुगतान', bn:'পেমেন্ট', te:'చెల్లింపు', mr:'पेमेंट', ta:'கட்டணம்', gu:'ચુકવણી', kn:'ಪಾವತಿ', ml:'പേയ്മെന്റ്', pa:'ਭੁਗਤਾਨ', ur:'ادائیگی', es:'Pago', fr:'Paiement', de:'Zahlung', it:'Pagamento', pt:'Pagamento', ru:'Платеж', uk:'Платіж', pl:'Płatność', nl:'Betaling', sv:'Betalning', da:'Betaling', fi:'Maksu', no:'Betaling', cs:'Platba', sk:'Platba', ro:'Plată', hu:'Fizetés', el:'Πληρωμή', tr:'Ödeme', ar:'دفع', he:'תשלום', fa:'پرداخت', ja:'支払い', ko:'결제', zh:'支付', 'zh-TW':'付款', th:'การชำระเงิน', vi:'Thanh toán', id:'Pembayaran', ms:'Pembayaran', tl:'Pagbabayad', my:'ငွေပေးချေမှု', km:'ការបង់ប្រាក់', lo:'ການຊຳລະ', si:'ගෙවීම', ne:'भुक्तानी', sw:'Malipo', af:'Betaling' },

    // Order summary block
    'Order summary':      { hi:'ऑर्डर सारांश', bn:'অর্ডার সারাংশ', te:'ఆర్డర్ సారాంశం', mr:'ऑर्डर सारांश', ta:'ஆர்டர் சுருக்கம்', gu:'ઓર્ડર સારાંશ', kn:'ಆರ್ಡರ್ ಸಾರಾಂಶ', ml:'ഓർഡർ സംഗ്രഹം', pa:'ਆਰਡਰ ਸਾਰ', ur:'آرڈر خلاصہ', es:'Resumen del pedido', fr:'Récapitulatif de la commande', de:'Bestellübersicht', it:'Riepilogo ordine', pt:'Resumo do pedido', ru:'Сводка заказа', uk:'Підсумок замовлення', pl:'Podsumowanie zamówienia', nl:'Besteloverzicht', sv:'Ordersammanfattning', da:'Ordreoversigt', fi:'Tilausyhteenveto', no:'Ordresammendrag', cs:'Shrnutí objednávky', sk:'Zhrnutie objednávky', ro:'Rezumat comandă', hu:'Rendelés összegzése', el:'Σύνοψη παραγγελίας', tr:'Sipariş özeti', ar:'ملخص الطلب', he:'סיכום הזמנה', fa:'خلاصه سفارش', ja:'注文の要約', ko:'주문 요약', zh:'订单摘要', 'zh-TW':'訂單摘要', th:'สรุปคำสั่งซื้อ', vi:'Tóm tắt đơn hàng', id:'Ringkasan pesanan', ms:'Ringkasan pesanan', tl:'Buod ng order', my:'အမှာစာအကျဉ်း', km:'សេចក្តីសង្ខេបការបញ្ជាទិញ', lo:'ສະຫຼຸບຄຳສັ່ງ', si:'ඇණවුම් සාරාංශය', ne:'अर्डर सारांश', sw:'Muhtasari wa oda', af:'Bestelopsomming' },
    'Qty. 1':             { hi:'मात्रा 1', bn:'পরিমাণ ১', te:'పరిమాణం 1', mr:'प्रमाण 1', ta:'அளவு 1', gu:'જથ્થો 1', kn:'ಪ್ರಮಾಣ 1', ml:'അളവ് 1', pa:'ਮਾਤਰਾ 1', ur:'مقدار 1', es:'Cant. 1', fr:'Qté. 1', de:'Menge 1', it:'Qtà. 1', pt:'Qtd. 1', ru:'Кол-во 1', uk:'Кількість 1', pl:'Ilość 1', nl:'Aantal 1', sv:'Antal 1', da:'Antal 1', fi:'Määrä 1', no:'Antall 1', cs:'Množství 1', sk:'Množstvo 1', ro:'Cant. 1', hu:'Mennyiség 1', el:'Ποσ. 1', tr:'Adet 1', ar:'الكمية 1', he:'כמות 1', fa:'تعداد 1', ja:'数量 1', ko:'수량 1', zh:'数量 1', 'zh-TW':'數量 1', th:'จำนวน 1', vi:'Số lượng 1', id:'Jml. 1', ms:'Kuantiti 1', tl:'Bilang 1', my:'အရေအတွက် 1', km:'បរិមាណ 1', lo:'ຈຳນວນ 1', si:'ප්‍රමාණය 1', ne:'परिमाण 1', sw:'Kiasi 1', af:'Hoev. 1' },
    'GST Number':         { hi:'GST नंबर', bn:'GST নম্বর', te:'GST నంబర్', mr:'GST नंबर', ta:'GST எண்', gu:'GST નંબર', kn:'GST ಸಂಖ್ಯೆ', ml:'GST നമ്പർ', pa:'GST ਨੰਬਰ', ur:'GST نمبر', es:'Número GST', fr:'Numéro GST', de:'GST-Nummer', it:'Numero GST', pt:'Número GST', ru:'Номер GST', uk:'Номер GST', pl:'Numer GST', nl:'GST-nummer', sv:'GST-nummer', da:'GST-nummer', fi:'GST-numero', no:'GST-nummer', cs:'Číslo GST', sk:'Číslo GST', ro:'Număr GST', hu:'GST-szám', el:'Αριθμός GST', tr:'GST Numarası', ar:'رقم GST', he:'מספר GST', fa:'شماره GST', ja:'GST番号', ko:'GST 번호', zh:'GST号', 'zh-TW':'GST號', th:'เลข GST', vi:'Số GST', id:'Nomor GST', ms:'Nombor GST', tl:'Numero ng GST', my:'GST နံပါတ်', km:'លេខ GST', lo:'ເລກ GST', si:'GST අංකය', ne:'GST नम्बर', sw:'Nambari ya GST', af:'GST-nommer' },
    'Order instructions': { hi:'ऑर्डर निर्देश', bn:'অর্ডার নির্দেশাবলী', te:'ఆర్డర్ సూచనలు', mr:'ऑर्डर सूचना', ta:'ஆர்டர் அறிவுறுத்தல்கள்', gu:'ઓર્ડર સૂચનાઓ', kn:'ಆರ್ಡರ್ ಸೂಚನೆಗಳು', ml:'ഓർഡർ നിർദ്ദേശങ്ങൾ', pa:'ਆਰਡਰ ਹਦਾਇਤਾਂ', ur:'آرڈر ہدایات', es:'Instrucciones del pedido', fr:'Instructions de commande', de:'Bestellanweisungen', it:'Istruzioni ordine', pt:'Instruções do pedido', ru:'Инструкции к заказу', uk:'Інструкції до замовлення', pl:'Instrukcje zamówienia', nl:'Bestelinstructies', sv:'Orderinstruktioner', da:'Ordreinstruktioner', fi:'Tilausohjeet', no:'Ordreinstruksjoner', cs:'Pokyny k objednávce', sk:'Pokyny k objednávke', ro:'Instrucțiuni comandă', hu:'Rendelési utasítások', el:'Οδηγίες παραγγελίας', tr:'Sipariş talimatları', ar:'تعليمات الطلب', he:'הוראות הזמנה', fa:'دستورالعمل سفارش', ja:'注文の指示', ko:'주문 지시사항', zh:'订单说明', 'zh-TW':'訂單說明', th:'คำแนะนำคำสั่งซื้อ', vi:'Hướng dẫn đặt hàng', id:'Instruksi pesanan', ms:'Arahan pesanan', tl:'Mga tagubilin sa order', my:'အမှာစာ ညွှန်ကြားချက်များ', km:'ការណែនាំបញ្ជាទិញ', lo:'ຄຳແນະນຳຄຳສັ່ງ', si:'ඇණවුම් උපදෙස්', ne:'अर्डर निर्देशन', sw:'Maelekezo ya oda', af:'Bestelinstruksies' },
    'Add':                { hi:'जोड़ें', bn:'যোগ করুন', te:'చేర్చండి', mr:'जोडा', ta:'சேர்க்க', gu:'ઉમેરો', kn:'ಸೇರಿಸಿ', ml:'ചേർക്കുക', pa:'ਜੋਡੋ', ur:'شامل کریں', es:'Añadir', fr:'Ajouter', de:'Hinzufügen', it:'Aggiungi', pt:'Adicionar', ru:'Добавить', uk:'Додати', pl:'Dodaj', nl:'Toevoegen', sv:'Lägg till', da:'Tilføj', fi:'Lisää', no:'Legg til', cs:'Přidat', sk:'Pridať', ro:'Adaugă', hu:'Hozzáadás', el:'Προσθήκη', tr:'Ekle', ar:'إضافة', he:'הוסף', fa:'افزودن', ja:'追加', ko:'추가', zh:'添加', 'zh-TW':'新增', th:'เพิ่ม', vi:'Thêm', id:'Tambah', ms:'Tambah', tl:'Idagdag', my:'ထည့်ရန်', km:'បន្ថែម', lo:'ເພີ່ມ', si:'එක් කරන්න', ne:'थप्नुहोस्', sw:'Ongeza', af:'Voeg by' },
    'Coupons and offers': { hi:'कूपन और ऑफर', bn:'কুপন এবং অফার', te:'కూపన్‌లు మరియు ఆఫర్‌లు', mr:'कूपन आणि ऑफर', ta:'கூப்பன்கள் மற்றும் ஆஃபர்கள்', gu:'કૂપન અને ઓફર', kn:'ಕೂಪನ್‌ಗಳು ಮತ್ತು ಆಫರ್‌ಗಳು', ml:'കൂപ്പണുകളും ഓഫറുകളും', pa:'ਕੂਪਨ ਅਤੇ ਆਫਰ', ur:'کوپن اور آفر', es:'Cupones y ofertas', fr:'Coupons et offres', de:'Gutscheine und Angebote', it:'Coupon e offerte', pt:'Cupons e ofertas', ru:'Купоны и предложения', uk:'Купони та пропозиції', pl:'Kupony i oferty', nl:'Coupons en aanbiedingen', sv:'Kuponger och erbjudanden', da:'Kuponer og tilbud', fi:'Kuponit ja tarjoukset', no:'Kuponger og tilbud', cs:'Kupony a nabídky', sk:'Kupóny a ponuky', ro:'Cupoane și oferte', hu:'Kuponok és ajánlatok', el:'Κουπόνια και προσφορές', tr:'Kuponlar ve teklifler', ar:'كوبونات وعروض', he:'קופונים והצעות', fa:'کوپن‌ها و پیشنهادات', ja:'クーポンとオファー', ko:'쿠폰 및 제안', zh:'优惠券和优惠', 'zh-TW':'優惠券和優惠', th:'คูปองและข้อเสนอ', vi:'Mã giảm giá và ưu đãi', id:'Kupon dan penawaran', ms:'Kupon dan tawaran', tl:'Mga kupon at alok', my:'ကူပွန်များနှင့် ပေးဆွဲမှုများ', km:'កូប៉ុននិងការផ្តល់ជូន', lo:'ຄູປອນແລະຂໍ້ສະເໜີ', si:'කූපන් සහ දීමනා', ne:'कुपन र अफर', sw:'Kuponu na ofa', af:'Kupons en aanbiedinge' },
    '7 offers available': { hi:'7 ऑफर उपलब्ध', bn:'7টি অফার উপলব্ধ', te:'7 ఆఫర్‌లు అందుబాటులో ఉన్నాయి', mr:'7 ऑफर उपलब्ध', ta:'7 ஆஃபர்கள் உள்ளன', gu:'7 ઓફર ઉપલબ્ધ છે', kn:'7 ಆಫರ್‌ಗಳು ಲಭ್ಯವಿದೆ', ml:'7 ഓഫറുകൾ ലഭ്യമാണ്', pa:'7 ਆਫਰ ਉਪਲਬਧ', ur:'7 آفر دستیاب', es:'7 ofertas disponibles', fr:'7 offres disponibles', de:'7 Angebote verfügbar', it:'7 offerte disponibili', pt:'7 ofertas disponíveis', ru:'7 предложений доступно', uk:'7 пропозицій доступно', pl:'7 ofert dostępnych', nl:'7 aanbiedingen beschikbaar', sv:'7 erbjudanden tillgängliga', da:'7 tilbud tilgængelige', fi:'7 tarjousta saatavilla', no:'7 tilbud tilgjengelig', cs:'7 nabídek k dispozici', sk:'7 ponúk k dispozícii', ro:'7 oferte disponibile', hu:'7 ajánlat elérhető', el:'7 διαθέσιμες προσφορές', tr:'7 teklif mevcut', ar:'7 عروض متاحة', he:'7 הצעות זמינות', fa:'7 پیشنهاد موجود', ja:'7件のオファーが利用可能', ko:'7개 제안 사용 가능', zh:'7个可用优惠', 'zh-TW':'7個可用優惠', th:'มี 7 ข้อเสนอ', vi:'7 ưu đãi có sẵn', id:'7 penawaran tersedia', ms:'7 tawaran tersedia', tl:'7 alok ang magagamit', my:'7 ခု ပေးဆွဲမှု ရနိုင်', km:'មានការផ្តល់ជូន 7', lo:'ມີຂໍ້ສະເໜີ 7', si:'දීමනා 7ක් ඇත', ne:'7 अफर उपलब्ध', sw:'Ofa 7 zinapatikana', af:'7 aanbiedinge beskikbaar' },
    'Standard':           { hi:'मानक', bn:'স্ট্যান্ডার্ড', te:'ప్రామాణిక', mr:'मानक', ta:'நிலையான', gu:'પ્રમાણભૂત', kn:'ಪ್ರಮಾಣಿತ', ml:'സ്റ്റാൻഡേർഡ്', pa:'ਮਿਆਰੀ', ur:'معیاری', es:'Estándar', fr:'Standard', de:'Standard', it:'Standard', pt:'Padrão', ru:'Стандарт', uk:'Стандарт', pl:'Standard', nl:'Standaard', sv:'Standard', da:'Standard', fi:'Vakio', no:'Standard', cs:'Standard', sk:'Štandard', ro:'Standard', hu:'Standard', el:'Τυπικό', tr:'Standart', ar:'قياسي', he:'סטנדרטי', fa:'استاندارد', ja:'スタンダード', ko:'스탠다드', zh:'标准', 'zh-TW':'標準', th:'มาตรฐาน', vi:'Tiêu chuẩn', id:'Standar', ms:'Standard', tl:'Pamantayan', my:'စံနှုန်း', km:'ស្តង់ដារ', lo:'ມາດຕະຖាន', si:'සම්මත', ne:'स्ट्यान्डर्ड', sw:'Kiwango', af:'Standaard' },
    'View Details':       { hi:'विवरण देखें', bn:'বিস্তারিত দেখুন', te:'వివరాలు చూడండి', mr:'तपशील पहा', ta:'விவரங்களை காண்க', gu:'વિગતો જુઓ', kn:'ವಿವರಗಳನ್ನು ನೋಡಿ', ml:'വിശദാംശങ്ങൾ കാണുക', pa:'ਵੇਰਵੇ ਵੇਖੋ', ur:'تفصیلات دیکھیں', es:'Ver detalles', fr:'Voir détails', de:'Details ansehen', it:'Vedi dettagli', pt:'Ver detalhes', ru:'Подробнее', uk:'Деталі', pl:'Zobacz szczegóły', nl:'Details bekijken', sv:'Visa detaljer', da:'Se detaljer', fi:'Näytä tiedot', no:'Se detaljer', cs:'Zobrazit detaily', sk:'Zobraziť detaily', ro:'Vezi detalii', hu:'Részletek', el:'Λεπτομέρειες', tr:'Detayları gör', ar:'عرض التفاصيل', he:'הצג פרטים', fa:'مشاهده جزئیات', ja:'詳細を見る', ko:'세부정보 보기', zh:'查看详情', 'zh-TW':'查看詳情', th:'ดูรายละเอียด', vi:'Xem chi tiết', id:'Lihat detail', ms:'Lihat butiran', tl:'Tingnan ang detalye', my:'အသေးစိတ် ကြည့်ရန်', km:'មើលព័ត៌មានលម្អិត', lo:'ເບິ່ງລາຍລະອຽດ', si:'විස්තර බලන්න', ne:'विवरण हेर्नुहोस्', sw:'Tazama maelezo', af:'Sien besonderhede' },

    // Contact page
    'Contact details':    { hi:'संपर्क विवरण', bn:'যোগাযোগের বিবরণ', te:'సంప్రదింపు వివరాలు', mr:'संपर्क तपशील', ta:'தொடர்பு விவரங்கள்', gu:'સંપર્ક વિગતો', kn:'ಸಂಪರ್ಕ ವಿವರಗಳು', ml:'ബന്ധപ്പെടുക വിവരങ്ങൾ', pa:'ਸੰਪਰਕ ਵੇਰਵੇ', ur:'رابطہ تفصیلات', es:'Datos de contacto', fr:'Coordonnées', de:'Kontaktdaten', it:'Dati di contatto', pt:'Dados de contato', ru:'Контактные данные', uk:'Контактні дані', pl:'Dane kontaktowe', nl:'Contactgegevens', sv:'Kontaktuppgifter', da:'Kontaktoplysninger', fi:'Yhteystiedot', no:'Kontaktinformasjon', cs:'Kontaktní údaje', sk:'Kontaktné údaje', ro:'Date de contact', hu:'Kapcsolattartási adatok', el:'Στοιχεία επικοινωνίας', tr:'İletişim bilgileri', ar:'بيانات الاتصال', he:'פרטי קשר', fa:'اطلاعات تماس', ja:'連絡先情報', ko:'연락처 정보', zh:'联系信息', 'zh-TW':'聯絡資訊', th:'ข้อมูลการติดต่อ', vi:'Thông tin liên hệ', id:'Detail kontak', ms:'Butiran hubungan', tl:'Mga detalye ng contact', my:'ဆက်သွယ်ရေး အချက်အလက်များ', km:'ព័ត៌មានទំនាក់ទំនង', lo:'ຂໍ້ມູນການຕິດຕໍ່', si:'සම්බන්ධතා විස්තර', ne:'सम्पर्क विवरण', sw:'Maelezo ya mawasiliano', af:'Kontakbesonderhede' },
    'Enter mobile number to continue': { hi:'जारी रखने के लिए मोबाइल नंबर दर्ज करें', bn:'চালিয়ে যেতে মোবাইল নম্বর লিখুন', te:'కొనసాగించడానికి మొబైల్ నంబర్ నమోదు చేయండి', mr:'सुरू ठेवण्यासाठी मोबाइल नंबर टाका', ta:'தொடர செல் எண்ணை உள்ளிடவும்', gu:'ચાલુ રાખવા માટે મોબાઇલ નંબર દાખલ કરો', kn:'ಮುಂದುವರಿಯಲು ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ', ml:'തുടരാൻ മൊബൈൽ നമ്പർ നൽകുക', pa:'ਜਾਰੀ ਰੱਖਣ ਲਈ ਮੋਬਾਈਲ ਨੰਬਰ ਦਾਖਲ ਕਰੋ', ur:'جاری رکھنے کے لیے موبائل نمبر درج کریں', es:'Introduce tu número de móvil para continuar', fr:'Saisis ton numéro de mobile pour continuer', de:'Mobilnummer eingeben, um fortzufahren', it:'Inserisci il numero di cellulare per continuare', pt:'Digite o número de celular para continuar', ru:'Введите мобильный номер, чтобы продолжить', uk:'Введіть мобільний номер, щоб продовжити', pl:'Wpisz numer telefonu, aby kontynuować', nl:'Voer mobielnummer in om door te gaan', sv:'Ange mobilnummer för att fortsätta', da:'Indtast mobilnummer for at fortsætte', fi:'Syötä matkapuhelinnumero jatkaaksesi', no:'Skriv inn mobilnummer for å fortsette', cs:'Zadejte mobilní číslo pro pokračování', sk:'Zadajte mobilné číslo pre pokračovanie', ro:'Introduceți numărul de mobil pentru a continua', hu:'A folytatáshoz adja meg a mobilszámot', el:'Εισαγάγετε τον αριθμό κινητού για να συνεχίσετε', tr:'Devam etmek için cep numarasını girin', ar:'أدخل رقم الجوال للمتابعة', he:'הזן מספר נייד כדי להמשיך', fa:'برای ادامه شماره موبایل را وارد کنید', ja:'続行するには携帯電話番号を入力してください', ko:'계속하려면 휴대폰 번호를 입력하세요', zh:'输入手机号以继续', 'zh-TW':'輸入手機號以繼續', th:'ป้อนหมายเลขมือถือเพื่อดำเนินการต่อ', vi:'Nhập số điện thoại di động để tiếp tục', id:'Masukkan nomor ponsel untuk lanjut', ms:'Masukkan nombor mudah alih untuk teruskan', tl:'Ilagay ang numero ng mobile phone upang magpatuloy', my:'ဆက်လုပ်ရန် မိုဘိုင်လ်နံပါတ် ထည့်ပါ', km:'បញ្ចូលលេខទូរស័ព្ទដើម្បីបន្ត', lo:'ປ້ອນເບີໂທລະສັບມືຖືເພື່ອສືບຕໍ່', si:'ඉදිරියට යාමට ජංගම අංකය ඇතුළත් කරන්න', ne:'जारी राख्न मोबाइल नम्बर टाइप गर्नुहोस्', sw:'Weka namba ya simu ya mkononi kuendelea', af:'Voer selfoonnommer in om voort te gaan' },
    'Mobile number':      { hi:'मोबाइल नंबर', bn:'মোবাইল নম্বর', te:'మొబైల్ నంబర్', mr:'मोबाइल नंबर', ta:'செல் எண்', gu:'મોબાઇલ નંબર', kn:'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ', ml:'മൊബൈൽ നമ്പർ', pa:'ਮੋਬਾਈਲ ਨੰਬਰ', ur:'موبائل نمبر', es:'Número de móvil', fr:'Numéro de mobile', de:'Mobilnummer', it:'Numero di cellulare', pt:'Número de celular', ru:'Мобильный номер', uk:'Мобільний номер', pl:'Numer telefonu', nl:'Mobielnummer', sv:'Mobilnummer', da:'Mobilnummer', fi:'Matkapuhelinnumero', no:'Mobilnummer', cs:'Mobilní číslo', sk:'Mobilné číslo', ro:'Număr mobil', hu:'Mobilszám', el:'Αριθμός κινητού', tr:'Cep numarası', ar:'رقم الجوال', he:'מספר נייד', fa:'شماره موبایل', ja:'携帯電話番号', ko:'휴대폰 번호', zh:'手机号', 'zh-TW':'手機號', th:'หมายเลขมือถือ', vi:'Số điện thoại di động', id:'Nomor ponsel', ms:'Nombor mudah alih', tl:'Numero ng mobile phone', my:'မိုဘိုင်လ်နံပါတ်', km:'លេខទូរស័ព្ទ', lo:'ເບີໂທລະສັບມືຖື', si:'ජංගම අංකය', ne:'मोबाइल नम्बर', sw:'Namba ya simu ya mkononi', af:'Selfoonnommer' },
    'Send me offers and order updates': { hi:'मुझे ऑफर और ऑर्डर अपडेट भेजें', bn:'আমাকে অফার এবং অর্ডার আপডেট পাঠান', te:'నాకు ఆఫర్‌లు మరియు ఆర్డర్ అప్‌డేట్‌లు పంపండి', mr:'मला ऑफर आणि ऑर्डर अपडेट पाठवा', ta:'எனக்கு ஆஃபர்கள் மற்றும் ஆர்டர் புதுப்பிப்புகளை அனுப்பு', gu:'મને ઓફર અને ઓર્ડર અપડેટ મોકલો', kn:'ನನಗೆ ಆಫರ್‌ಗಳು ಮತ್ತು ಆರ್ಡರ್ ಅಪ್‌ಡೇಟ್‌ಗಳನ್ನು ಕಳುಹಿಸಿ', ml:'എനിക്ക് ഓഫറുകളും ഓർഡർ അപ്ഡേറ്റുകളും അയയ്ക്കുക', pa:'ਮੈਨੂੰ ਆਫਰ ਅਤੇ ਆਰਡਰ ਅੱਪਡੇਟ ਭੇਜੋ', ur:'مجھے آفر اور آرڈر اپڈیٹس بھیجیں', es:'Enviarme ofertas y actualizaciones del pedido', fr:'M\'envoyer des offres et des mises à jour de commande', de:'Angebote und Bestellupdates an mich senden', it:'Inviami offerte e aggiornamenti sull\'ordine', pt:'Enviar-me ofertas e atualizações do pedido', ru:'Присылать мне предложения и обновления заказа', uk:'Надсилати мені пропозиції та оновлення замовлень', pl:'Wysyłaj mi oferty i aktualizacje zamówień', nl:'Stuur mij aanbiedingen en bestelupdates', sv:'Skicka mig erbjudanden och orderuppdateringar', da:'Send mig tilbud og ordreopdateringer', fi:'Lähetä minulle tarjouksia ja tilauspäivityksiä', no:'Send meg tilbud og ordreoppdateringer', cs:'Posílat mi nabídky a aktualizace objednávek', sk:'Posielať mi ponuky a aktualizácie objednávok', ro:'Trimite-mi oferte și actualizări ale comenzii', hu:'Küldjön nekem ajánlatokat és rendelésfrissítéseket', el:'Στείλτε μου προσφορές και ενημερώσεις παραγγελίας', tr:'Bana teklifler ve sipariş güncellemeleri gönder', ar:'أرسل لي العروض وتحديثات الطلب', he:'שלח לי הצעות ועדכוני הזמנה', fa:'پیشنهادها و به‌روزرسانی‌های سفارش را برایم بفرست', ja:'オファーと注文の更新を受け取る', ko:'제안 및 주문 업데이트 받기', zh:'向我发送优惠和订单更新', 'zh-TW':'向我發送優惠和訂單更新', th:'ส่งข้อเสนอและอัปเดตคำสั่งซื้อถึงฉัน', vi:'Gửi cho tôi ưu đãi và cập nhật đơn hàng', id:'Kirimkan saya penawaran dan pembaruan pesanan', ms:'Hantar saya tawaran dan kemas kini pesanan', tl:'Ipadala sa akin ang mga alok at update ng order', my:'ငွေသွင်းပေးဆွဲမှုများနှင့် အမှာစာ အပ်ဒိတ်များ ပို့ပါ', km:'ផ្ញើការផ្តល់ជូននិងការធ្វើបច្ចុប្បន្នភាពការបញ្ជាទិញមកខ្ញុំ', lo:'ສົ່ງຂໍ້ສະເໜີແລະການອັບເດດຄຳສັ່ງໃຫ້ຂ້ອຍ', si:'මට දීමනා සහ ඇණවුම් යාවත්කාලීන යොමු කරන්න', ne:'मलाई अफर र अर्डर अपडेट पठाउनुहोस्', sw:'Nikitumia ofa na masasisho ya oda', af:'Stuur my aanbiedinge en bestelopdaterings' },
    'Continue':           { hi:'जारी रखें', bn:'চালিয়ে যান', te:'కొనసాగించు', mr:'सुरू ठेवा', ta:'தொடரவும்', gu:'ચાલુ રાખો', kn:'ಮುಂದುವರಿಸಿ', ml:'തുടരുക', pa:'ਜਾਰੀ ਰੱਖੋ', ur:'جاری رکھیں', es:'Continuar', fr:'Continuer', de:'Weiter', it:'Continua', pt:'Continuar', ru:'Продолжить', uk:'Продовжити', pl:'Kontynuuj', nl:'Doorgaan', sv:'Fortsätt', da:'Fortsæt', fi:'Jatka', no:'Fortsett', cs:'Pokračovat', sk:'Pokračovať', ro:'Continuă', hu:'Folytatás', el:'Συνέχεια', tr:'Devam', ar:'متابعة', he:'המשך', fa:'ادامه', ja:'続行', ko:'계속', zh:'继续', 'zh-TW':'繼續', th:'ดำเนินการต่อ', vi:'Tiếp tục', id:'Lanjutkan', ms:'Teruskan', tl:'Magpatuloy', my:'ဆက်လုပ်ရန်', km:'បន្ត', lo:'ສືບຕໍ່', si:'ඉදිරියට', ne:'जारी राख्नुहोस्', sw:'Endelea', af:'Gaan voort' },

    // Methods page
    'Payment Options':    { hi:'भुगतान विकल्प', bn:'পেমেন্ট বিকল্প', te:'చెల్లింపు ఎంపికలు', mr:'पेमेंट पर्याय', ta:'கட்டண விருப்பங்கள்', gu:'ચુકવણી વિકલ્પો', kn:'ಪಾವತಿ ಆಯ್ಕೆಗಳು', ml:'പേയ്മെന്റ് ഓപ്ഷനുകൾ', pa:'ਭੁਗਤਾਨ ਵਿਕਲਪ', ur:'ادائیگی کے اختیارات', es:'Opciones de pago', fr:'Options de paiement', de:'Zahlungsoptionen', it:'Opzioni di pagamento', pt:'Opções de pagamento', ru:'Варианты оплаты', uk:'Варіанти оплати', pl:'Opcje płatności', nl:'Betaalopties', sv:'Betalningsalternativ', da:'Betalingsmuligheder', fi:'Maksuvaihtoehdot', no:'Betalingsalternativer', cs:'Možnosti platby', sk:'Možnosti platby', ro:'Opțiuni de plată', hu:'Fizetési lehetőségek', el:'Επιλογές πληρωμής', tr:'Ödeme seçenekleri', ar:'خيارات الدفع', he:'אפשרויות תשלום', fa:'گزینه‌های پرداخت', ja:'支払いオプション', ko:'결제 옵션', zh:'支付选项', 'zh-TW':'付款選項', th:'ตัวเลือกการชำระเงิน', vi:'Tùy chọn thanh toán', id:'Opsi pembayaran', ms:'Pilihan pembayaran', tl:'Mga opsyon sa pagbabayad', my:'ငွေပေးချေရန် ရွေးချယ်စရာများ', km:'ជម្រើសបង់ប្រាក់', lo:'ຕົວເລືອກການຊຳລະ', si:'ගෙවීම් විකල්ප', ne:'भुक्तानी विकल्पहरू', sw:'Chaguo za malipo', af:'Betaalopsies' },
    'All Payment Options':{ hi:'सभी भुगतान विकल्प', bn:'সমস্ত পেমেন্ট বিকল্প', te:'అన్ని చెల్లింపు ఎంపికలు', mr:'सर्व पेमेंट पर्याय', ta:'அனைத்து கட்டண விருப்பங்கள்', gu:'બધા જ ચુકવણી વિકલ્પો', kn:'ಎಲ್ಲಾ ಪಾವತಿ ಆಯ್ಕೆಗಳು', ml:'എല്ലാ പേയ്മെന്റ് ഓപ്ഷനുകളും', pa:'ਸਾਰੇ ਭੁਗਤਾਨ ਵਿਕਲਪ', ur:'تمام ادائیگی کے اختیارات', es:'Todas las opciones de pago', fr:'Toutes les options de paiement', de:'Alle Zahlungsoptionen', it:'Tutte le opzioni di pagamento', pt:'Todas as opções de pagamento', ru:'Все варианты оплаты', uk:'Усі варіанти оплати', pl:'Wszystkie opcje płatności', nl:'Alle betaalopties', sv:'Alla betalningsalternativ', da:'Alle betalingsmuligheder', fi:'Kaikki maksuvaihtoehdot', no:'Alle betalingsalternativer', cs:'Všechny možnosti platby', sk:'Všetky možnosti platby', ro:'Toate opțiunile de plată', hu:'Minden fizetési lehetőség', el:'Όλες οι επιλογές πληρωμής', tr:'Tüm ödeme seçenekleri', ar:'جميع خيارات الدفع', he:'כל אפשרויות התשלום', fa:'همه گزینه‌های پرداخت', ja:'すべての支払いオプション', ko:'모든 결제 옵션', zh:'所有支付选项', 'zh-TW':'所有付款選項', th:'ตัวเลือกการชำระเงินทั้งหมด', vi:'Tất cả tùy chọn thanh toán', id:'Semua opsi pembayaran', ms:'Semua pilihan pembayaran', tl:'Lahat ng opsyon sa pagbabayad', my:'ငွေပေးချေရန် ရွေးချယ်စရာ အားလုံး', km:'ជម្រើសបង់ប្រាក់ទាំងអស់', lo:'ຕົວເລືອກການຊຳລະທັງໝົດ', si:'සියලු ගෙවීම් විකල්ප', ne:'सबै भुक्तानी विकल्पहरू', sw:'Chaguo zote za malipo', af:'Alle betaalopsies' },
    'Using as':           { hi:'इस रूप में उपयोग कर रहे हैं', bn:'হিসেবে ব্যবহার করছেন', te:'గా ఉపయోగిస్తున్నారు', mr:'म्हणून वापरत आहे', ta:'எனப் பயன்படுத்துகிறது', gu:'તરીકે વપરાશ કરી રહ્યા છે', kn:'ಆಗಿ ಬಳಸುತ್ತಿರುವುದು', ml:'ആയി ഉപയോഗിക്കുന്നു', pa:'ਵਜੋਂ ਵਰਤ ਰਹੇ', ur:'کے طور پر استعمال کر رہے ہیں', es:'Usando como', fr:'Utilisant comme', de:'Verwendet als', it:'Usando come', pt:'Usando como', ru:'Используется как', uk:'Використовується як', pl:'Używa jako', nl:'Gebruikt als', sv:'Använder som', da:'Bruger som', fi:'Käyttää nimellä', no:'Bruker som', cs:'Používá jako', sk:'Používa ako', ro:'Folosește ca', hu:'Használva mint', el:'Χρήση ως', tr:'Olarak kullanılıyor', ar:'يستخدم كـ', he:'משתמש כ-', fa:'استفاده به عنوان', ja:'次として使用中', ko:'다음으로 사용 중', zh:'使用身份', 'zh-TW':'使用身份', th:'กำลังใช้เป็น', vi:'Đang sử dụng sebagai', id:'Menggunakan sebagai', ms:'Menggunakan sebagai', tl:'Ginagamit bilang', my:'အဖြစ် အသုံးပြုနေသည်', km:'កំពុងប្រើប្រាស់ជា', lo:'ກຳລັງໃຊ້ເປັນ', si:'ලෙස භාවිතා කරමින්', ne:'रूपमा प्रयोग गर्दै', sw:'Inatumia kama', af:'Gebruik as' },
    'Cards':              { hi:'कार्ड', bn:'কার্ড', te:'కార్డులు', mr:'कार्ड्स', ta:'அட்டைகள்', gu:'કાર્ડ્સ', kn:'ಕಾರ್ಡ್‌ಗಳು', ml:'കാർഡുകൾ', pa:'ਕਾਰਡ', ur:'کارڈز', es:'Tarjetas', fr:'Cartes', de:'Karten', it:'Carte', pt:'Cartões', ru:'Карты', uk:'Картки', pl:'Karty', nl:'Kaarten', sv:'Kort', da:'Kort', fi:'Kortit', no:'Kort', cs:'Karty', sk:'Karty', ro:'Carduri', hu:'Kártyák', el:'Κάρτες', tr:'Kartlar', ar:'بطاقات', he:'כרטיסים', fa:'کارت‌ها', ja:'カード', ko:'카드', zh:'卡', 'zh-TW':'卡', th:'บัตร', vi:'Thẻ', id:'Kartu', ms:'Kad', tl:'Mga kard', my:'ကတ်များ', km:'កាត', lo:'ບັດ', si:'කාඩ්', ne:'कार्डहरू', sw:'Kadi', af:'Kaarte' },
    'Netbanking':         { hi:'नेटबैंकिंग', bn:'নেটব্যাঙ্কিং', te:'నెట్‌బ్యాంకింగ్', mr:'नेटबँकिंग', ta:'நெட்பேங்கிங்', gu:'નેટબેંકિંગ', kn:'ನೆಟ್‌ಬ್ಯಾಂಕಿಂಗ್', ml:'നെറ്റ്‌ബാങ്കിംഗ്', pa:'ਨੈੱਟਬੈਂਕਿੰਗ', ur:'نیٹ بینکنگ', es:'Banca en línea', fr:'Banque en ligne', de:'Online-Banking', it:'Online banking', pt:'Internet banking', ru:'Интернет-банк', uk:'Інтернет-банк', pl:'Bankowość internetowa', nl:'Internetbankieren', sv:'Internetbank', da:'Netbank', fi:'Verkkopankki', no:'Nettbank', cs:'Internetové bankovnictví', sk:'Internetové bankovníctvo', ro:'Banking online', hu:'Internetbanking', el:'Τραπεζική ίντερνετ', tr:'İnternet bankacılığı', ar:'الخدمات المصرفية عبر الإنترنت', he:'בנקאות מקוונת', fa:'بانکداری اینترنتی', ja:'ネットバンキング', ko:'인터넷뱅킹', zh:'网银', 'zh-TW':'網銀', th:'เน็ตแบงก์กิ้ง', vi:'Ngân hàng trực tuyến', id:'Netbanking', ms:'Perbankan internet', tl:'Netbanking', my:'နက်ဘက်ကင်း', km:'ធនាគារអ៊ីនធឺណិត', lo:'ເນັດແບງກິງ', si:'නෙට් බැංකින්', ne:'नेटबैंकिङ', sw:'Benki ya mtandaoni', af:'Internetbankdienste' },
    'Wallet':             { hi:'वॉलेट', bn:'ওয়ালেট', te:'వాలెట్', mr:'वॉलेट', ta:'வாலட்', gu:'વોલેટ', kn:'ವಾಲೆಟ್', ml:'വാലറ്റ്', pa:'ਵਾਲਿਟ', ur:'والٹ', es:'Billetera', fr:'Portefeuille', de:'Brieftasche', it:'Portafoglio', pt:'Carteira', ru:'Кошелек', uk:'Гаманець', pl:'Portfel', nl:'Portemonnee', sv:'Plånbok', da:'Tegnebog', fi:'Lompakko', no:'Lommebok', cs:'Peněženka', sk:'Peňaženka', ro:'Portofel', hu:'Tárca', el:'Πορτοφόλι', tr:'Cüzdan', ar:'محفظة', he:'ארנק', fa:'کیف پول', ja:'ウォレット', ko:'지갑', zh:'钱包', 'zh-TW':'錢包', th:'กระเป๋าเงิน', vi:'Ví', id:'Dompet', ms:'Dompet', tl:'Pitaka', my:'ပိုက်ဆံအိတ်', km:'កាបូបប្រាក់', lo:'ກະເປົ໋າເງິນ', si:'පසුම් මුදල් පසුම', ne:'वालेट', sw:'Pochi', af:'Beursie' },
    'Pay Later':          { hi:'पेल लेटर', bn:'পে লেটার', te:'పే లేటర్', mr:'पेल लेटर', ta:'பே லேட்டர்', gu:'પે લેટર', kn:'ಪೇ ಲೇಟರ್', ml:'പേ ലേറ്റർ', pa:'ਪੇਅ ਲੇਟਰ', ur:'بعد میں ادائیگی', es:'Pagar después', fr:'Payer plus tard', de:'Später zahlen', it:'Paga dopo', pt:'Pagar depois', ru:'Оплатить позже', uk:'Сплатити пізніше', pl:'Zapłać później', nl:'Later betalen', sv:'Betala senare', da:'Betal senere', fi:'Maksa myöhemmin', no:'Betal senere', cs:'Zaplatit později', sk:'Zaplatiť neskôr', ro:'Plătește mai târziu', hu:'Fizess később', el:'Πλήρωσε αργότερα', tr:'Sonra öde', ar:'ادفع لاحقاً', he:'שלם מאוחר יותר', fa:'بعداً پرداخت کن', ja:'後で支払う', ko:'나중에 결제', zh:'稍后支付', 'zh-TW':'稍後付款', th:'จ่ายภายหลัง', vi:'Trả sau', id:'Bayar nanti', ms:'Bayar kemudian', tl:'Bayaran mamaya', my:'နောက်မှ ပေးဆွဲရန်', km:'បង់ប្រាក់ពេលក្រោយ', lo:'ຈ່າຍພາຍหลัง', si:'පසුව ගෙවන්න', ne:'पछि भुक्तानी', sw:'Lipa baadaye', af:'Betaal later' },
    'Cash on Delivery':   { hi:'कैश ऑन डिलीवरी', bn:'ক্যাশ অন ডেলিভারি', te:'క్యాష్ ఆన్ డెలివరీ', mr:'कॅश ऑन डिलिव्हरी', ta:'கேஷ் ஆன் டெலிவரி', gu:'કૅશ ઑન ડિલિવરી', kn:'ಕ್ಯಾಶ್ ಆನ್ ಡೆಲಿವರಿ', ml:'കാഷ് ഓൺ ഡെലിവറി', pa:'ਕੈਸ਼ ਆਨ �ਡਿਲੀਵਰੀ', ur:'ادائیگی بروقت ترسیل', es:'Pago contra entrega', fr:'Paiement à la livraison', de:'Nachnahme', it:'Pagamento alla consegna', pt:'Pagamento na entrega', ru:'Оплата при получении', uk:'Оплата при отриманні', pl:'Płatność przy odbiorze', nl:'Onder rembours', sv:'Postförskott', da:'Efterkrav', fi:'Postiennakko', no:'Postoppkrav', cs:'Dobírka', sk:'Dobierka', ro:'Plată la livrare', hu:'Utánvét', el:'Αντικαταβολή', tr:'Kapıda ödeme', ar:'الدفع عند الاستلام', he:'תשלום בעת המסירה', fa:'پرداخت در محل تحویل', ja:'代金引換', ko:'착불 결제', zh:'货到付款', 'zh-TW':'貨到付款', th:'เก็บเงินปลายทาง', vi:'Thanh toán khi nhận hàng', id:'Bayar di tempat', ms:'Bayar waktu penghantaran', tl:'Cash on Delivery', my:'ပစ္စည်းရောက်မှ ငွေပေးချေ', km:'បង់ប្រាក់ពេលប្រគល់', lo:'ຈ່າຍເງິນປາຍທາງ', si:'භාරදීමේදී ගෙවීම', ne:'डेलिभरीमा नगद भुक्तानी', sw:'Lipa ukiwasilishwa', af:'Betaal op aflewer' },
    'Pay ₹8,699 now, rest on delivery': { hi:'अभी ₹8,699 दें, बाकी डिलीवरी पर', bn:'এখন ₹8,699 দিন, বাকিটা ডেলিভারিতে', te:'ఇప్పుడు ₹8,699 చెల్లించండి, మిగిలినది డెలివరీ వద్ద', mr:'आता ₹8,699 द्या, उर्वरित डिलिव्हरीवर', ta:'இப்போது ₹8,699 செலுத்துங்கள், மீதம் டெலிவரியின்போது', gu:'હમણાં ₹8,699 ચૂકવો, બાકીનું ડિલિવરી પર', kn:'ಈಗ ₹8,699 ಪಾವತಿಸಿ, ಉಳಿದನ್ನು ವಿತರಣೆಯಲ್ಲಿ', ml:'ഇപ്പോൾ ₹8,699 നൽകുക, ബാക്കി ഡെലിവറിയിൽ', pa:'ਹੁਣ ₹8,699 ਦਿਓ, ਬਾਕੀ ਡਿਲੀਵਰੀ ਤੇ', ur:'ابھی ₹8,699 ادا کریں، باقی ترسیل پر', es:'Paga ₹8,699 ahora, el resto a la entrega', fr:'Payez ₹8,699 maintenant, le reste à la livraison', de:'Jetzt ₹8,699 zahlen, Rest bei Lieferung', it:'Paga ₹8,699 ora, il resto alla consegna', pt:'Pague ₹8,699 agora, o resto na entrega', ru:'Заплатите ₹8,699 сейчас, остальное при доставке', uk:'Заплатіть ₹8,699 зараз, решту при доставці', pl:'Zapłać ₹8,699 teraz, resztę przy dostawie', nl:'Betaal nu ₹8,699, rest bij aflevering', sv:'Betala ₹8,699 nu, resten vid leverans', da:'Betal ₹8,699 nu, resten ved levering', fi:'Maksa ₹8,699 nyt, loppu toimituksen yhteydessä', no:'Betal ₹8,699 nå, resten ved levering', cs:'Zaplaťte ₹8,699 nyní, zbytek při doručení', sk:'Zaplaťte ₹8,699 teraz, zvyšok pri doručení', ro:'Plătește ₹8,699 acum, rest la livrare', hu:'Fizess ₹8,699 most, a többit szállításkor', el:'Πλήρωσε ₹8,699 τώρα, το υπόλοιπο κατά την παράδοση', tr:'Şimdi ₹8,699 öde, teslimatta geri kalanı', ar:'ادفع ₹8,699 الآن، والباقي عند التسليم', he:'שלם ₹8,699 עכשיו, השאר בעת המסירה', fa:'الان ₹8,699 بپرداز، بقی در تحویل', ja:'今₹8,699支払い、残りは配達時', ko:'지금 ₹8,699 결제, 나머지는 배송 시', zh:'现在支付₹8,699，余额货到付款', 'zh-TW':'現在支付₹8,699，餘額貨到付款', th:'จ่าย ₹8,699 ตอนนี้ ที่เหลือตอนจัดส่ง', vi:'Trả ₹8,699 ngay, phần còn lại khi giao hàng', id:'Bayar ₹8,699 sekarang, sisanya saat pengiriman', ms:'Bayar ₹8,699 sekarang, baki semasa penghantaran', tl:'Magbayad ng ₹8,699 ngayon, ang sobra sa paghahatid', my:'ယခု ₹8,699 ပေးပါ၊ ကျန်ကို ပို့ဆောင်ရာတွင်', km:'បង់ ₹8,699 ឥឡូវនេះ នៅសល់ពេលប្រគល់', lo:'ຈ່າຍ ₹8,699 ດຽວນີ້, ທີ່ເຫຼືອພາຍຫຼັງສົ່ງ', si:'දැන් ₹8,699 ගෙවන්න, ඉතිරිය භාරදීමේදී', ne:'अहिले ₹8,699 तिर्नुहोस्, बाँकी डेलिभरीमा', sw:'Lipa ₹8,699 sasa, salio wakati wa utoaji', af:'Betaal ₹8,699 nou, res by aflewering' },
    'Scan the QR using any UPI App': { hi:'किसी भी UPI ऐप से QR स्कैन करें', bn:'যেকোনো UPI অ্যাপ দিয়ে QR স্ক্যান করুন', te:'ఏ UPI యాప్‌తో QR స్కాన్ చేయండి', mr:'कोणत्याही UPI अॅपने QR स्कॅन करा', ta:'ஏதேனும் UPI ஆப் மூலம் QR ஸ்கேன் செய்யவும்', gu:'કોઈપણ UPI એપ્પથી QR સ્કેન કરો', kn:'ಯಾವುದೇ UPI ಆ್ಯಪ್‌ನಿಂದ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ', ml:'ഏത് UPI ആപ്പ് ഉപയോഗിച്ചും QR സ്കാൻ ചെയ്യുക', pa:'ਕਿਸੇ ਵੀ UPI ਐਪ ਨਾਲ QR ਸਕੈਨ ਕਰੋ', ur:'کسی بھی UPI ایپ سے QR اسکین کریں', es:'Escanea el QR con cualquier app UPI', fr:'Scannez le QR avec n\'importe quelle application UPI', de:'QR mit jeder UPI-App scannen', it:'Scansiona il QR con qualsiasi app UPI', pt:'Leia o QR com qualquer app UPI', ru:'Сканируйте QR через любое приложение UPI', uk:'Скануйте QR через будь-який додаток UPI', pl:'Skanuj QR za pomocą dowolnej aplikacji UPI', nl:'Scan de QR met elke UPI-app', sv:'Skanna QR med valfri UPI-app', da:'Scan QR med enhver UPI-app', fi:'Skannaa QR millä tahansa UPI-sovelluksella', no:'Skann QR med en hvilken som helst UPI-app', cs:'Naskenujte QR jakoukoliv aplikací UPI', sk:'Naskenujte QR ľubovoľnou aplikáciou UPI', ro:'Scanați QR cu orice aplicație UPI', hu:'QR beolvasása bármilyen UPI alkalmazással', el:'Σαρώστε το QR με οποιαδήποτε εφαρμογή UPI', tr:'Herhangi bir UPI uygulamasıyla QR tara', ar:'امسح رمز QR باستخدام أي تطبيق UPI', he:'סרוק את ה-QR עם כל אפליקציית UPI', fa:'QR را با هر برنامه UPI اسکن کنید', ja:'任意のUPIアプリでQRをスキャン', ko:'아무 UPI 앱으로 QR 스캔', zh:'使用任何UPI应用扫描二维码', 'zh-TW':'使用任何UPI應用掃描二維碼', th:'สแกน QR ด้วยแอป UPI ใดก็ได้', vi:'Quét QR bằng bất kỳ ứng dụng UPI nào', id:'Pindai QR dengan aplikasi UPI apa pun', ms:'Imbas QR menggunakan mana-mana aplikasi UPI', tl:'I-scan ang QR gamit ang anumang UPI app', my:'UPI အက်ပ်ဖြင့် QR ကို စကင်န်ပါ', km:'ស្កេន QR ដោយប្រើកម្មវិធី UPI ណាមួយ', lo:'ສະແກນ QR ໂດຍໃຊ້ແອັບ UPI ໃດໜຶ່ງ', si:'ඕනෑම UPI යෙදුමකින් QR ස්කෑන් කරන්න', ne:'कुनै पनि UPI एपद्वारा QR स्क्यान गर्नुहोस्', sw:'Skan QR ukitumia programu yoyote ya UPI', af:'Skandeer die QR met enige UPI-toepassing' },
    'Available Offers':    { hi:'उपलब्ध ऑफर', bn:'উপলব্ধ অফার', te:'అందుబాటులో ఉన్న ఆఫర్‌లు', mr:'उपलब्ध ऑफर', ta:'கிடைக்கும் ஆஃபர்கள்', gu:'ઉપલબ્ધ ઓફર', kn:'ಲಭ್ಯವಿರುವ ಆಫರ್‌ಗಳು', ml:'ലഭ്യമായ ഓഫറുകൾ', pa:'ਉਪਲਬਧ ਆਫਰ', ur:'دستیاب آفرز', es:'Ofertas disponibles', fr:'Offres disponibles', de:'Verfügbare Angebote', it:'Offerte disponibili', pt:'Ofertas disponíveis', ru:'Доступные предложения', uk:'Доступні пропозиції', pl:'Dostępne oferty', nl:'Beschikbare aanbiedingen', sv:'Tillgängliga erbjudanden', da:'Tilgængelige tilbud', fi:'Saatavilla olevat tarjoukset', no:'Tilgjengelige tilbud', cs:'Dostupné nabídky', sk:'Dostupné ponuky', ro:'Oferte disponibile', hu:'Elérhető ajánlatok', el:'Διαθέσιμες προσφορές', tr:'Mevcut teklifler', ar:'العروض المتاحة', he:'הצעות זמינות', fa:'پیشنهادهای موجود', ja:'利用可能なオファー', ko:'사용 가능한 제안', zh:'可用优惠', 'zh-TW':'可用優惠', th:'ข้อเสนอที่มี', vi:'Ưu đãi có sẵn', id:'Penawaran tersedia', ms:'Tawaran tersedia', tl:'Mga magagamit na alok', my:'ရနိုင်သော ပေးဆွဲမှုများ', km:'ការផ្តល់ជូនដែលមាន', lo:'ຂໍ້ສະເໜີທີ່ມີ', si:'ලබාගත හැකි දීමනා', ne:'उपलब्ध अफरहरू', sw:'Ofa zinazopatikana', af:'Beskikbare aanbiedinge' },
    'View all':            { hi:'सभी देखें', bn:'সব দেখুন', te:'అన్నీ చూడండి', mr:'सर्व पहा', ta:'அனைத்தையும் காண்க', gu:'બધા જુઓ', kn:'ಎಲ್ಲಾ ನೋಡಿ', ml:'എല്ലാം കാണുക', pa:'ਸਭ ਵੇਖੋ', ur:'سب دیکھیں', es:'Ver todo', fr:'Tout voir', de:'Alle ansehen', it:'Vedi tutto', pt:'Ver tudo', ru:'Смотреть все', uk:'Дивитись усі', pl:'Zobacz wszystkie', nl:'Bekijk alle', sv:'Visa alla', da:'Se alle', fi:'Näytä kaikki', no:'Se alle', cs:'Zobrazit vše', sk:'Zobraziť všetko', ro:'Vezi tot', hu:'Összes', el:'Όλα', tr:'Tümünü gör', ar:'عرض الكل', he:'הצג הכל', fa:'مشاهده همه', ja:'すべて表示', ko:'모두 보기', zh:'查看全部', 'zh-TW':'查看全部', th:'ดูทั้งหมด', vi:'Xem tất cả', id:'Lihat semua', ms:'Lihat semua', tl:'Tingnan lahat', my:'အားလုံး ကြည့်ရန်', km:'មើលទាំងអស់', lo:'ເບິ່ງທັງໝົດ', si:'සියල්ල බලන්න', ne:'सबै हेर्नुहोस्', sw:'Tazama zote', af:'Sien alle' },

    // Card page
    'Card':                { hi:'कार्ड', bn:'কার্ড', te:'కార్డ్', mr:'कार्ड', ta:'அட்டை', gu:'કાર્ડ', kn:'ಕಾರ್ಡ್', ml:'കാർഡ്', pa:'ਕਾਰਡ', ur:'کارڈ', es:'Tarjeta', fr:'Carte', de:'Karte', it:'Carta', pt:'Cartão', ru:'Карта', uk:'Картка', pl:'Karta', nl:'Kaart', sv:'Kort', da:'Kort', fi:'Kortti', no:'Kort', cs:'Karta', sk:'Karta', ro:'Card', hu:'Kártya', el:'Κάρτα', tr:'Kart', ar:'بطاقة', he:'כרטיס', fa:'کارت', ja:'カード', ko:'카드', zh:'卡', 'zh-TW':'卡', th:'บัตร', vi:'Thẻ', id:'Kartu', ms:'Kad', tl:'Kard', my:'ကတ်', km:'កាត', lo:'ບັດ', si:'කාඩ්පත', ne:'कार्ड', sw:'Kadi', af:'Kaart' },
    'Add a new card':      { hi:'नया कार्ड जोड़ें', bn:'নতুন কার্ড যোগ করুন', te:'కొత్త కార్డ్ జోడించండి', mr:'नवीन कार्ड जोडा', ta:'புதிய அட்டையைச் சேர்க்கவும்', gu:'નવું કાર્ડ ઉમેરો', kn:'ಹೊಸ ಕಾರ್ಡ್ ಸೇರಿಸಿ', ml:'പുതിയ കാർഡ് ചേർക്കുക', pa:'ਨਵਾਂ ਕਾਰਡ ਜੋਡੋ', ur:'نیا کارڈ شامل کریں', es:'Añadir una nueva tarjeta', fr:'Ajouter une nouvelle carte', de:'Neue Karte hinzufügen', it:'Aggiungi una nuova carta', pt:'Adicionar um novo cartão', ru:'Добавить новую карту', uk:'Додати нову картку', pl:'Dodaj nową kartę', nl:'Nieuwe kaart toevoegen', sv:'Lägg till nytt kort', da:'Tilføj nyt kort', fi:'Lisää uusi kortti', no:'Legg til nytt kort', cs:'Přidat novou kartu', sk:'Pridať novú kartu', ro:'Adaugă un card nou', hu:'Új kártya hozzáadása', el:'Προσθήκη νέας κάρτας', tr:'Yeni kart ekle', ar:'إضافة بطاقة جديدة', he:'הוסף כרטיס חדש', fa:'افزودن کارت جدید', ja:'新しいカードを追加', ko:'새 카드 추가', zh:'添加新卡', 'zh-TW':'新增新卡', th:'เพิ่มบัตรใหม่', vi:'Thêm thẻ mới', id:'Tambahkan kartu baru', ms:'Tambah kad baharu', tl:'Magdagdag ng bagong kard', my:'ကတ်အသစ် ထည့်ပါ', km:'បន្ថែមកាតថ្មី', lo:'ເພີ່ມບັດໃໝ່', si:'නව කාඩ්පතක් එක් කරන්න', ne:'नयाँ कार्ड थप्नुहोस्', sw:'Ongeza kadi mpya', af:'Voeg nuwe kaart by' },
    'Card Number':         { hi:'कार्ड नंबर', bn:'কার্ড নম্বর', te:'కార్డ్ నంబర్', mr:'कार्ड नंबर', ta:'அட்டை எண்', gu:'કાર્ડ નંબર', kn:'ಕಾರ್ಡ್ ಸಂಖ್ಯೆ', ml:'കാർഡ് നമ്പർ', pa:'ਕਾਰਡ ਨੰਬਰ', ur:'کارڈ نمبر', es:'Número de tarjeta', fr:'Numéro de carte', de:'Kartennummer', it:'Numero carta', pt:'Número do cartão', ru:'Номер карты', uk:'Номер картки', pl:'Numer karty', nl:'Kaartnummer', sv:'Kortnummer', da:'Kortnummer', fi:'Kortin numero', no:'Kortnummer', cs:'Číslo karty', sk:'Číslo karty', ro:'Număr card', hu:'Kártyaszám', el:'Αριθμός κάρτας', tr:'Kart numarası', ar:'رقم البطاقة', he:'מספר כרטיס', fa:'شماره کارت', ja:'カード番号', ko:'카드 번호', zh:'卡号', 'zh-TW':'卡號', th:'หมายเลขบัตร', vi:'Số thẻ', id:'Nomor kartu', ms:'Nombor kad', tl:'Numero ng kard', my:'ကတ်နံပါတ်', km:'លេខកាត', lo:'ເລກບັດ', si:'කාඩ්පත් අංකය', ne:'कार्ड नम्बर', sw:'Nambari ya kadi', af:'Kaartnommer' },
    'MM / YY':             { hi:'माह / वर्ष', bn:'মাস / বছর', te:'నెల / సంవత్సరం', mr:'महिना / वर्ष', ta:'மாதம் / வருடம்', gu:'મહિનો / વર્ષ', kn:'ತಿಂಗಳು / ವರ್ಷ', ml:'മാസം / വർഷം', pa:'ਮਹੀਨਾ / ਸਾਲ', ur:'مہینہ / سال', es:'MM / AA', fr:'MM / AA', de:'MM / JJ', it:'MM / AA', pt:'MM / AA', ru:'ММ / ГГ', uk:'ММ / РР', pl:'MM / RR', nl:'MM / JJ', sv:'MM / ÅÅ', da:'MM / ÅÅ', fi:'KK / VV', no:'MM / ÅÅ', cs:'MM / RR', sk:'MM / RR', ro:'LL / AA', hu:'HH / ÉÉ', el:'ΜΜ / ΕΕ', tr:'AA / YY', ar:'شهر / سنة', he:'חודש / שנה', fa:'ماه / سال', ja:'月 / 年', ko:'월 / 년', zh:'月/年', 'zh-TW':'月/年', th:'ดด. / ปป.', vi:'TT / NN', id:'BB / TT', ms:'BB / TT', tl:'BU / TA', my:'လ / နှစ်', km:'ខែ / ឆ្នាំ', lo:'ເດືອນ / ປີ', si:'මාස / වර්ෂ', ne:'महिना / वर्ष', sw:'MM / YY', af:'MM / JJ' },
    'CVV':                 { hi:'CVV', bn:'CVV', te:'CVV', mr:'CVV', ta:'CVV', gu:'CVV', kn:'CVV', ml:'CVV', pa:'CVV', ur:'CVV', es:'CVV', fr:'CVV', de:'CVV', it:'CVV', pt:'CVV', ru:'CVV', uk:'CVV', pl:'CVV', nl:'CVV', sv:'CVV', da:'CVV', fi:'CVV', no:'CVV', cs:'CVV', sk:'CVV', ro:'CVV', hu:'CVV', el:'CVV', tr:'CVV', ar:'CVV', he:'CVV', fa:'CVV', ja:'CVV', ko:'CVV', zh:'CVV', 'zh-TW':'CVV', th:'CVV', vi:'CVV', id:'CVV', ms:'CVV', tl:'CVV', my:'CVV', km:'CVV', lo:'CVV', si:'CVV', ne:'CVV', sw:'CVV', af:'CVV' },
    'Enter name on card':  { hi:'कार्ड पर नाम दर्ज करें', bn:'কার্ডে নাম লিখুন', te:'కార్డ్‌పై పేరు నమోదు చేయండి', mr:'कार्डवर नाव टाका', ta:'அட்டையில் பெயரை உள்ளிடவும்', gu:'કાર્ડ પર નામ દાખલ કરો', kn:'ಕಾರ್ಡ್‌ನಲ್ಲಿ ಹೆಸರು ನಮೂದಿಸಿ', ml:'കാർഡിൽ പേര് നൽകുക', pa:'ਕਾਰਡ \'ਤੇ ਨਾਮ ਦਰਜ ਕਰੋ', ur:'کارڈ پر نام درج کریں', es:'Nombre en la tarjeta', fr:'Nom sur la carte', de:'Name auf Karte', it:'Nome sulla carta', pt:'Nome no cartão', ru:'Имя на карте', uk:'Ім\'я на картці', pl:'Nazwisko na karcie', nl:'Naam op kaart', sv:'Namn på kort', da:'Navn på kort', fi:'Nimi kortilla', no:'Navn på kort', cs:'Jméno na kartě', sk:'Meno na karte', ro:'Nume pe card', hu:'Név a kártyán', el:'Όνομα στην κάρτα', tr:'Karttaki isim', ar:'الاسم على البطاقة', he:'שם על הכרטיס', fa:'نام روی کارت', ja:'カードの名義', ko:'카드 소지자 이름', zh:'卡上姓名', 'zh-TW':'卡上姓名', th:'ชื่อบนบัตร', vi:'Tên trên thẻ', id:'Nama pada kartu', ms:'Nama pada kad', tl:'Pangalan sa kard', my:'ကတ်ပေါ်ရှိ အမည်', km:'ឈ្មោះលើកាត', lo:'ຊື່ໃນບັດ', si:'කාඩ්පතේ නම', ne:'कार्डमा नाम', sw:'Jina kwenye kadi', af:'Naam op kaart' },
    'Save this card as per RBI guidelines': { hi:'RBI दिशानिर्देशों के अनुसार इस कार्ड को सहेजें', bn:'RBI নির্দেশিকা অনুসারে এই কার্ডটি সংরক্ষণ করুন', te:'RBI మార్గదర్శకాల ప్రకారం ఈ కార్డ్‌ను సేవ్ చేయండి', mr:'RBI मार्गदर्शक सूचनेनुसार हे कार्ड जतन करा', ta:'RBI வழிகாட்டுதல்களின்படி இந்த அட்டையைச் சேமிக்கவும்', gu:'RBI માર્ગદર્શક મુજબ આ કાર્ડને સાચવો', kn:'RBI ಮಾರ್ಗಸೂಚಿಗಳ ಪ್ರಕಾರ ಈ ಕಾರ್ಡ್ ಅನ್ನು ಉಳಿಸಿ', ml:'RBI മാർഗ്ഗനിർദ്ദേശങ്ങൾ പ്രകാരം ഈ കാർഡ് സംരക്ഷിക്കുക', pa:'RBI ਦਿਸ਼ਾ-ਨਿਰਦੇਸ਼ਾਂ ਅਨੁਸਾਰ ਇਹ ਕਾਰਡ ਸੰਭਾਲੋ', ur:'RBI رہنما اصولوں کے مطابق اس کارڈ کو محفوظ کریں', es:'Guardar esta tarjeta según las directrices del RBI', fr:'Enregistrer cette carte conformément aux directives de la RBI', de:'Diese Karte gemäß RBI-Richtlinien speichern', it:'Salva questa carta secondo le linee guida RBI', pt:'Salvar este cartão conforme as diretrizes do RBI', ru:'Сохранить эту карту в соответствии с правилами RBI', uk:'Зберегти цю картку відповідно до вказівок RBI', pl:'Zapisz tę kartę zgodnie z wytycznymi RBI', nl:'Deze kaart opslaan volgens RBI-richtlijnen', sv:'Spara detta kort enligt RBI:s riktlinjer', da:'Gem dette kort i overensstemmelse med RBI-retningslinjerne', fi:'Tallenna tämä kortti RBI-ohjeiden mukaisesti', no:'Lagre dette kortet i henhold til RBI-retningslinjene', cs:'Uložit tuto kartu podle pokynů RBI', sk:'Uložiť túto kartu podľa pokynov RBI', ro:'Salvați acest card conform liniilor directoare RBI', hu:'Kártya mentése az RBI irányelvek szerint', el:'Αποθήκευση αυτής της κάρτας σύμφωνα με τις κατευθυντήριες γραμμές της RBI', tr:'Bu kartı RBI yönergelerine göre kaydet', ar:'حفظ هذه البطاقة وفقاً لإرشادات RBI', he:'שמור כרטיס זה בהתאם להנחיות ה-RBI', fa:'این کارت را طبق دستورالعمل‌های RBI ذخیره کنید', ja:'RBIガイドラインに従ってこのカードを保存', ko:'RBI 지침에 따라 이 카드 저장', zh:'根据印度储备银行指南保存此卡', 'zh-TW':'根據印度儲備銀行指南保存此卡', th:'บันทึกบัตรนี้ตามแนวทางของ RBI', vi:'Lưu thẻ này theo hướng dẫn của RBI', id:'Simpan kartu ini sesuai pedoman RBI', ms:'Simpan kad ini mengikut garis panduan RBI', tl:'I-save ang kard na ito alinsunod sa mga alituntunin ng RBI', my:'RBI လမ်းညွှန်ချက်များအရ ဤကတ်ကို သိမ်းဆည်းပါ', km:'រក្សាទុកកាតនេះតាមគោលការណ៍ណែនាំរបស់ RBI', lo:'ບັນທຶກບັດນີ້ຕາມຄຳແນະນຳຂອງ RBI', si:'RBI මාර්ගෝපදේශ අනුව මෙම කාඩ්පත සුරකින්න', ne:'RBI निर्देशनअनुसार यो कार्ड सेभ गर्नुहोस्', sw:'Hifadhi kadi hii kulingana na miongozo ya RBI', af:'Stoor hierdie kaart volgens RBI-riglyne' },
    'Secure and faster payments': { hi:'सुरक्षित और तेज़ भुगतान', bn:'নিরাপদ এবং দ্রুত পেমেন্ট', te:'సురక్షిత మరియు వేగవంతమైన చెల్లింపులు', mr:'सुरक्षित आणि जलद पेमेंट', ta:'பாதுகாப்பான மற்றும் வேகமான கட்டணங்கள்', gu:'સુરક્ષિત અને ઝડપી ચુકવણી', kn:'ಸುರಕ್ಷಿತ ಮತ್ತು ವೇಗದ ಪಾವತಿಗಳು', ml:'സുരക്ഷിതവും വേഗതയേറിയതുമായ പേയ്മെന്റുകൾ', pa:'ਸੁਰੱਖਿਅਤ ਅਤੇ ਤੇਜ਼ ਭੁਗਤਾਨ', ur:'محفوظ اور تیز ادائیگیاں', es:'Pagos seguros y rápidos', fr:'Paiements sécurisés et plus rapides', de:'Sichere und schnellere Zahlungen', it:'Pagamenti sicuri e più veloci', pt:'Pagamentos seguros e mais rápidos', ru:'Безопасные и быстрые платежи', uk:'Безпечні та швидкі платежі', pl:'Bezpieczne i szybsze płatności', nl:'Veilige en snellere betalingen', sv:'Säkra och snabbare betalningar', da:'Sikre og hurtigere betalinger', fi:'Turvalliset ja nopeammat maksut', no:'Sikre og raskere betalinger', cs:'Bezpečné a rychlejší platby', sk:'Bezpečné a rýchlejšie platby', ro:'Plăți sigure și mai rapide', hu:'Biztonságosabb és gyorsabb fizetések', el:'Ασφαλείς και ταχύτερες πληρωμές', tr:'Güvenli ve daha hızlı ödemeler', ar:'مدفوعات آمنة وأسرع', he:'תשלומים מאובטחים ומהירים יותר', fa:'پرداخت‌های امن و سریع‌تر', ja:'安全でより速い支払い', ko:'안전하고 더 빠른 결제', zh:'安全且更快的支付', 'zh-TW':'安全且更快的付款', th:'การชำระเงินที่ปลอดภัยและรวดเร็วยิ่งขึ้น', vi:'Thanh toán an toàn và nhanh hơn', id:'Pembayaran yang aman dan lebih cepat', ms:'Pembayaran selamat dan lebih pantas', tl:'Ligtas at mas mabilis na pagbabayad', my:'လုံခြုံပြီး ပိုမြန်သော ငွေပေးချေမှုများ', km:'ការបង់ប្រាក់ប្រកបដោយសុវត្ថិភាព និងលឿនជាងមុន', lo:'ການຊຳລະທີ່ປອດໄພ ແລະ �ໄວຂຶ້ນ', si:'ආරක්ෂිත සහ වේගවත් ගෙවීම්', ne:'सुरक्षित र छिटो भुक्तानी', sw:'Malipo salama na ya haraka zaidi', af:'Veilige en vinniger betalings' },
    'No need to enter details every time you make a payment': { hi:'हर बार भुगतान करते समय विवरण दर्ज करने की ज़रूरत नहीं', bn:'প্রতিবার পেমেন্ট করার সময় বিবরণ লিখতে হবে না', te:'ప్రతిసారి చెల్లింపు చేసేటప్పుడు వివరాలు నమోదు చేయాల్సిన అవసరం లేదు', mr:'प्रत्येक वेळी पेमेंट करताना तपशील टाकण्याची गरज नाही', ta:'ஒவ்வொரு முறை கட்டணம் செலுத்தும்போதும் விவரங்களை உள்ளிட வேண்டிய அவசியமில்லை', gu:'દર વખતે ચુકવણી કરતી વખતે વિગતો દાખલ કરવાની જરૂર નથી', kn:'ಪ್ರತಿ ಬಾರಿ ಪಾವತಿಸುವಾಗ ವಿವರಗಳನ್ನು ನಮೂದಿಸುವ ಅಗತ್ಯವಿಲ್ಲ', ml:'ഓരോ തവണ പേയ്മെന്റ് നടത്തുമ്പോഴും വിശദാംശങ്ങൾ നൽകേണ്ടതില്ല', pa:'ਹਰ ਵਾਰ ਭੁਗਤਾਨ ਕਰਨ ਸਮੇਂ ਵੇਰਵੇ ਦਰਜ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ', ur:'ہر بار ادائیگی کرتے وقت تفصیلات درج کرنے کی ضرورت نہیں', es:'No es necesario ingresar los datos cada vez que haces un pago', fr:'Pas besoin de saisir les détails à chaque paiement', de:'Details müssen nicht bei jeder Zahlung eingegeben werden', it:'Non è necessario inserire i dettagli ogni volta che effettui un pagamento', pt:'Não é necessário inserir os dados sempre que faz um pagamento', ru:'Не нужно вводить данные при каждом платеже', uk:'Не потрібно вводити дані при кожному платежі', pl:'Nie trzeba wpisywać danych przy każdej płatności', nl:'Geen gegevens invoeren bij elke betaling', sv:'Behöver inte ange uppgifter varje gång du betalar', da:'Ingen grund til at indtaste oplysninger hver gang du betaler', fi:'Ei tarvitse syöttää tietoja joka kerta kun maksat', no:'Trenger ikke å oppgi detaljer hver gang du betaler', cs:'Není třeba zadávat údaje při každé platbě', sk:'Nie je potrebné zadávať údaje pri každej platbe', ro:'Nu trebuie să introduci datele la fiecare plată', hu:'Nem kell megadni az adatokat minden fizetéskor', el:'Δεν χρειάζεται να εισαγάγετε τα στοιχεία κάθε φορά που κάνετε πληρωμή', tr:'Her ödeme yaparken bilgileri girmenize gerek yok', ar:'لا حاجة لإدخال البيانات في كل مرة تدفع فيها', he:'אין צורך להזין פרטים בכל פעם שאתה משלם', fa:'نیازی به وارد کردن جزئیات در هر بار پرداخت نیست', ja:'支払いのたびに詳細を入力する必要はありません', ko:'결제할 때마다 세부정보를 입력할 필요 없음', zh:'无需在每次付款时输入详细信息', 'zh-TW':'無需在每次付款時輸入詳細信息', th:'ไม่ต้องกรอกรายละเอียดทุกครั้งที่ชำระเงิน', vi:'Không cần nhập chi tiết mỗi lần thanh toán', id:'Tidak perlu memasukkan detail setiap kali melakukan pembayaran', ms:'Tidak perlu memasukkan butiran setiap kali membuat pembayaran', tl:'Hindi kailangang ilagay ang mga detalye sa bawat pagbabayad', my:'ငွေပေးချေတိုင်း အသေးစိတ် ထည့်ရန် မလိုပါ', km:'មិនចាំបាច់បញ្ចូលព័ត៌មានលម្អិតរាល់ពេលបង់ប្រាក់ទេ', lo:'ບໍ່ຈຳເປັນຕ້ອງປ້ອນລາຍລະອຽດທຸກໆເທື່ອທີ່ຊຳລະ', si:'ගෙවීමක් කරන සෑම වරකම විස්තර ඇතුළත් කිරීමට අවශ්‍ය නැත', ne:'हरेक पटक भुक्तानी गर्दा विवरण टाइप गर्नुपर्ने छैन', sw:'Huhitaji kuweka maelezo kila wakati unapolipa', af:'Geen nodig om besonderhede in te voer elke keer as jy betaal nie' },

    // OTP pages
    'Enter OTP to complete payment': { hi:'भुगतान पूरा करने के लिए OTP दर्ज करें', bn:'পেমেন্ট সম্পন্ন করতে OTP লিখুন', te:'చెల్లింపు పూర్తి చేయడానికి OTP నమోదు చేయండి', mr:'पेमेंट पूर्ण करण्यासाठी OTP टाका', ta:'கட்டணத்தை முடிக்க OTP ஐ உள்ளிடவும்', gu:'ચુકવણી પૂર્ણ કરવા માટે OTP દાખલ કરો', kn:'ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಲು OTP ನಮೂದಿಸಿ', ml:'പേയ്മെന്റ് പൂർത്തിയാക്കാൻ OTP നൽകുക', pa:'ਭੁਗਤਾਨ ਪੂਰਾ ਕਰਨ ਲਈ OTP ਦਰਜ ਕਰੋ', ur:'ادائیگی مکمل کرنے کے لیے OTP درج کریں', es:'Introduce el OTP para completar el pago', fr:'Saisis l\'OTP pour finaliser le paiement', de:'OTP eingeben, um Zahlung abzuschließen', it:'Inserisci l\'OTP per completare il pagamento', pt:'Digite o OTP para concluir o pagamento', ru:'Введите OTP для завершения платежа', uk:'Введіть OTP для завершення платежу', pl:'Wpisz OTP, aby zakończyć płatność', nl:'Voer OTP in om betaling te voltooien', sv:'Ange OTP för att slutföra betalningen', da:'Indtast OTP for at fuldføre betalingen', fi:'Syötä OTP suorittaaksesi maksun', no:'Skriv inn OTP for å fullføre betalingen', cs:'Zadejte OTP pro dokončení platby', sk:'Zadajte OTP pre dokončenie platby', ro:'Introduceți OTP pentru a finaliza plata', hu:'A fizetés befejezéséhez adja meg az OTP-t', el:'Εισαγάγετε το OTP για να ολοκληρώσετε την πληρωμή', tr:'Ödemeyi tamamlamak için OTP girin', ar:'أدخل OTP لإتمام الدفع', he:'הזן OTP להשלמת התשלום', fa:'برای تکمیل پرداخت OTP را وارد کنید', ja:'支払いを完了するためにOTPを入力', ko:'결제를 완료하려면 OTP 입력', zh:'输入OTP以完成支付', 'zh-TW':'輸入OTP以完成付款', th:'ป้อน OTP เพื่อทำธุรกรรมให้เสร็จสมบูรณ์', vi:'Nhập OTP để hoàn tất thanh toán', id:'Masukkan OTP untuk menyelesaikan pembayaran', ms:'Masukkan OTP untuk melengkapkan pembayaran', tl:'Ilagay ang OTP upang makumpleto ang pagbabayad', my:'ငွေပေးချေမှု ပြီးမြောက်ရန် OTP ထည့်ပါ', km:'បញ្ចូល OTP ដើម្បីបញ្ចប់ការបង់ប្រាក់', lo:'ປ້ອນ OTP ເພື່ອສຳເລັດການຊຳລະ', si:'ගෙවීම සම්පූර්ණ කිරීමට OTP ඇතුළත් කරන්න', ne:'भुक्तानी पूरा गर्न OTP टाइप गर्नुहोस्', sw:'Weka OTP kukamilisha malipo', af:'Voer OTP in om betaling te voltooi' },
    'Sending OTP':         { hi:'OTP भेजा जा रहा है', bn:'OTP পাঠানো হচ্ছে', te:'OTP పంపబడుతోంది', mr:'OTP पाठवत आहे', ta:'OTP அனுப்பப்படுகிறது', gu:'OTP મોકલવામાં આવી રહ્યું છે', kn:'OTP ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ', ml:'OTP അയയ്ക്കുന്നു', pa:'OTP ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ', ur:'OTP بھیجا جا رہا ہے', es:'Enviando OTP', fr:'Envoi de l\'OTP', de:'OTP wird gesendet', it:'Invio OTP', pt:'Enviando OTP', ru:'Отправка OTP', uk:'Відправка OTP', pl:'Wysyłanie OTP', nl:'OTP wordt verzonden', sv:'Skickar OTP', da:'Sender OTP', fi:'Lähetetään OTP', no:'Sender OTP', cs:'Odesílání OTP', sk:'Odosiela sa OTP', ro:'Se trimite OTP', hu:'OTP küldése', el:'Αποστολή OTP', tr:'OTP gönderiliyor', ar:'إرسال OTP', he:'שולח OTP', fa:'ارسال OTP', ja:'OTP送信中', ko:'OTP 전송 중', zh:'正在发送OTP', 'zh-TW':'正在發送OTP', th:'กำลังส่ง OTP', vi:'Đang gửi OTP', id:'Mengirim OTP', ms:'Menghantar OTP', tl:'Nagpapadala ng OTP', my:'OTP ပို့နေသည်', km:'កំពុងផ្ញើ OTP', lo:'ກຳລັງສົ່ງ OTP', si:'OTP යැවෙමින් පවතී', ne:'OTP पठाइँदै', sw:'Inatuma OTP', af:'Stuur OTP' },
    'Resend OTP':          { hi:'OTP पुनः भेजें', bn:'OTP পুনঃপ্রেরণ', te:'OTP మళ్లీ పంపండి', mr:'OTP पुन्हा पाठवा', ta:'OTP மீண்டும் அனுப்பு', gu:'OTP ફરી મોકલો', kn:'OTP ಮರು-ಕಳುಹಿಸಿ', ml:'OTP വീണ്ടും അയയ്ക്കുക', pa:'OTP ਮੁੜ ਭੇਜੋ', ur:'OTP دوبارہ بھیجیں', es:'Reenviar OTP', fr:'Renvoyer l\'OTP', de:'OTP erneut senden', it:'Invia di nuovo OTP', pt:'Reenviar OTP', ru:'Отправить OTP повторно', uk:'Надіслати OTP знову', pl:'Wyślij ponownie OTP', nl:'OTP opnieuw verzenden', sv:'Skicka OTP igen', da:'Send OTP igen', fi:'Lähetä OTP uudelleen', no:'Send OTP på nytt', cs:'Znovu odeslat OTP', sk:'Znova odoslať OTP', ro:'Retrimite OTP', hu:'OTP újraküldése', el:'Επαναποστολή OTP', tr:'OTP\'yi yeniden gönder', ar:'إعادة إرسال OTP', he:'שלח OTP מחדש', fa:'ارسال مجدد OTP', ja:'OTP再送', ko:'OTP 재전송', zh:'重新发送OTP', 'zh-TW':'重新發送OTP', th:'ส่ง OTP อีกครั้ง', vi:'Gửi lại OTP', id:'Kirim ulang OTP', ms:'Hantar semula OTP', tl:'Muling ipadala ang OTP', my:'OTP ပြန်ပို့ရန်', km:'ផ្ញើ OTP ម្តងទៀត', lo:'ສົ່ງ OTP ຄືນໃໝ່', si:'OTP නැවත යවන්න', ne:'OTP फेरि पठाउनुहोस्', sw:'Tuma OTP tena', af:'Stuur OTP weer' },
    'Resend OTP in 1s':    { hi:'1 सेकंड में OTP पुनः भेजें', bn:'1 সেকেন্ডে OTP পুনঃপ্রেরণ', te:'1 సెకన్‌లో OTP మళ్లీ పంపండి', mr:'1 सेकंदात OTP पुन्हा पाठवा', ta:'1 விநாடியில் OTP மீண்டும் அனுப்பு', gu:'1 સેકન્ડમાં OTP ફરી મોકલો', kn:'1 ಸೆಕೆಂಡ್‌ನಲ್ಲಿ OTP ಮರು-ಕಳುಹಿಸಿ', ml:'1 സെക്കൻഡിൽ OTP വീണ്ടും അയയ്ക്കുക', pa:'1 ਸਕਿੰਟ ਵਿੱਚ OTP ਮੁੜ ਭੇਜੋ', ur:'1 سیکنڈ میں OTP دوبارہ بھیجیں', es:'Reenviar OTP en 1s', fr:'Renvoyer l\'OTP dans 1s', de:'OTP in 1s erneut senden', it:'Invia di nuovo OTP tra 1s', pt:'Reenviar OTP em 1s', ru:'Отправить OTP повторно через 1с', uk:'Надіслати OTP знову через 1с', pl:'Wyślij ponownie OTP za 1s', nl:'OTP opnieuw verzenden in 1s', sv:'Skicka OTP igen om 1s', da:'Send OTP igen om 1s', fi:'Lähetä OTP uudelleen 1s kuluttua', no:'Send OTP på nytt om 1s', cs:'Znovu odeslat OTP za 1s', sk:'Znova odoslať OTP o 1s', ro:'Retrimite OTP în 1s', hu:'OTP újraküldése 1 mp múlva', el:'Επαναποστολή OTP σε 1δ', tr:'1 sn içinde OTP\'yi yeniden gönder', ar:'إعادة إرسال OTP خلال 1 ث', he:'שלח OTP מחדש בעוד 1 ש', fa:'ارسال مجدد OTP در 1 ثانیه', ja:'1秒でOTP再送', ko:'1초 후 OTP 재전송', zh:'1秒后重新发送OTP', 'zh-TW':'1秒後重新發送OTP', th:'ส่ง OTP อีกครั้งใน 1 วิ', vi:'Gửi lại OTP trong 1 giây', id:'Kirim ulang OTP dalam 1 dtk', ms:'Hantar semula OTP dalam 1s', tl:'Muling ipadala ang OTP sa 1s', my:'1 စက္ကန့်တွင် OTP ပြန်ပို့ရန်', km:'ផ្ញើ OTP ម្តងទៀតក្នុង 1វិនាទី', lo:'ສົ່ງ OTP ຄືນໃໝ່ໃນ 1ວິ', si:'තත්පර 1කින් OTP නැවත යවන්න', ne:'1 सेकेन्डमा OTP फेरि पठाउनुहोस्', sw:'Tuma OTP tena kwa 1s', af:'Stuur OTP weer in 1s' },
    'Timeout in 2:30 mins': { hi:'2:30 मिनट में समय समाप्त', bn:'2:30 মিনিটে টাইমআউট', te:'2:30 నిమిషాల్లో సమయం ముగుస్తుంది', mr:'2:30 मिनिटांत वेळ संपेल', ta:'2:30 நிமிடங்களில் நேரம் முடியும்', gu:'2:30 મિનિટમાં સમય સમાપ્ત થશે', kn:'2:30 ನಿಮಿಷಗಳಲ್ಲಿ ಸಮಯ ಮುಗಿಯುತ್ತದೆ', ml:'2:30 മിനിറ്റിൽ സമയം തീരും', pa:'2:30 ਮਿੰਟਾਂ ਵਿੱਚ ਸਮਾਂ ਸਮਾਪਤ', ur:'2:30 منٹ میں ٹائم آؤٹ', es:'Tiempo agotado en 2:30 min', fr:'Expiration dans 2:30 min', de:'Zeitüberschreitung in 2:30 Min', it:'Timeout in 2:30 min', pt:'Tempo esgotado em 2:30 min', ru:'Тайм-аут через 2:30 мин', uk:'Тайм-аут через 2:30 хв', pl:'Limit czasu za 2:30 min', nl:'Time-out in 2:30 min', sv:'Tidsgräns om 2:30 min', da:'Timeout om 2:30 min', fi:'Aikakatkaisu 2:30 min', no:'Tidsavbrudd om 2:30 min', cs:'Časový limit za 2:30 min', sk:'Časový limit o 2:30 min', ro:'Timeout în 2:30 min', hu:'Időtúllépés 2:30 perc', el:'Λήξη σε 2:30 λεπτά', tr:'2:30 dk içinde zaman aşımı', ar:'انتهاء المهلة في 2:30 دقيقة', he:'פג זמן בעוד 2:30 דק', fa:'پایان زمان در 2:30 دقیقه', ja:'2:30分でタイムアウト', ko:'2:30분 후 시간 초과', zh:'2:30分钟后超时', 'zh-TW':'2:30分鐘後逾時', th:'หมดเวลาใน 2:30 นาที', vi:'Hết giờ sau 2:30 phút', id:'Waktu habis dalam 2:30 mnt', ms:'Tamat masa dalam 2:30 min', tl:'Mag-time out sa 2:30 min', my:'2:30 မိနစ်အတွင်း အချိန်ကုန်', km:'ផុតកំណត់ក្នុង 2:30 នាទី', lo:'ໝົດເວລາໃນ 2:30 ນາທີ', si:'තත්පර 2:30කින් කාලය ඉක්මවේ', ne:'2:30 मिनेटमा समय सकिन्छ', sw:'Muda unakwisha ndani ya 2:30 dak', af:'Tyd verstreke oor 2:30 min' },
    'Cancel Payment': { en:'Cancel Payment',hi:'भुगतान रद्द करें',bn:'পেমেন্ট বাতিল করুন',te:'చెల్లింప రద్దు చేయండి',mr:'पेमेंट रद्द करा',ta:'கட்டணத்தை ரத்து செய்',gu:'ચુકવણી રદ કરો',kn:'ಪಾವತಿ ರದ್ದುಗೊಳಿಸಿ',ml:'പേയ്മെന്റ് റദ്ദാക്കുക',pa:'ਭੁਗਤਾਨ ਰੱਦ ਕਰੋ',ur:'ادائیگی منسوخ کریں',or:'ଦେୟ ବାତିଲ କରନ୍ତୁ',as:'পেমেণ্ট বাতিল কৰক',es:'Cancelar pago',fr:'Annuler le paiement',de:'Zahlung abbrechen',it:'Annulla pagamento',pt:'Cancelar pagamento',ru:'Отменить платеж',uk:'Скасувати платіж',pl:'Anuluj płatność',nl:'Betaling annuleren',sv:'Avbryt betalning',da:'Annullér betaling',fi:'Peruuta maksu',no:'Avbryt betaling',cs:'Zrušit platbu',sk:'Zrušiť platbu',ro:'Anulează plata',hu:'Fizetés megszakítása',el:'Ακύρωση πληρωμής',tr:'Ödemeyi iptal et',ar:'إلغاء الدفع',he:'בטל תשלום',fa:'لغو پرداخت',ja:'支払いをキャンセル',ko:'결제 취소',zh:'取消支付','zh-TW':'取消付款',th:'ยกเลิกการชำระเงิน',vi:'Hủy thanh toán',id:'Batalkan pembayaran',ms:'Batalkan pembayaran',tl:'Kanselahin ang pagbabayad',my:'ငွေပေးချေမှု ပယ်ဖျက်ပါ',km:'បោះបង់ការបង់ប្រាក់',lo:'ຍົກເລີກການຊຳລະ',si:'ගෙවීම අවලංගු කරන්න',ne:'भुक्तानी रद्द गर्नुहोस्',sw:'Futa malipo',af:'Kanselleer betaling' },
    'Your payment is ongoing. Are you sure you want to cancel the payment?': { en:'Your payment is ongoing. Are you sure you want to cancel the payment?',hi:'आपका भुगतान जारी है। क्या आप वाकई भुगतान रद्द करना चाहते हैं?',bn:'আপনার পেমেন্ট চলছে। আপনি কি নিশ্চিত যে পেমেন্ট বাতিল করতে চান?',te:'మీ చెల్లింప జరుగుతోంది. మీరు ఖచితంగా చెల్లింప రద్దు చేయాలనుకుంటున్నారా?',mr:'तुमची पेमेंट सुरू आहे. तुम्हाला नक्की पेमेंट रद्द करायचे आहे का?',ta:'உங்கள் கட்டணம் நடைபெறுகிறது. கட்டணத்தை நிச்சயமாக ரத்து செய்ய விரும்புகிறீர்களா?',gu:'તમારી ચુકવણી ચાલુ છે. શું તમે ખરેખર ચુકવણી રદ કરવા માંગો છો?',kn:'ನಿಮ್ಮ ಪಾವತಿ ಪ್ರಗತಿಯಲ್ಲಿದೆ. ನೀವು ಖಂಡಿತ ಪಾವತಿ ರದ್ದುಗೊಳಿಸಲು ಬಯಸುವಿರಾ?',ml:'നിങ്ങളുടെ പേയ്മെന്റ് പുരോഗമിക്കുകയാണ്. നിങ്ങൾക്ക് തീർച്ചയായും പേയ്മെന്റ് റദ്ദാക്കണമെന്ന് ഉറപ്പാണോ?',pa:'ਤੁਹਾਡਾ ਭੁਗਤਾਨ ਜਾਰੀ ਹੈ। ਕੀ ਤੁਸੀਂ ਯਕੀਨਨ ਭੁਗਤਾਨ ਰੱਦ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?',ur:'آپ کی ادائیگی جاری ہے۔ کیا آپ واقعی ادائیگی منسوخ کرنا چاہتے ہیں؟',or:'ଆପଣଙ୍କର ଦେୟ ଚାଲୁଅଛି। ଆପଣ ନିଶ୍ଚିତ ଦେୟ ବାତିଲ କରିବାକୁ ଚାହୁଁଛନ୍ତି କି?',as:'আপোনাৰ পেমেণ্ট চলি আছে। আপুনি নিশ্চিতভাৱে পেমেণ্ট বাতিল কৰিব বিচাৰে নেকি?',es:'Su pago está en proceso. ¿Está seguro de que desea cancelar el pago?',fr:'Votre paiement est en cours. Êtes-vous sûr de vouloir annuler le paiement ?',de:'Ihre Zahlung wird gerade verarbeitet. Sind Sie sicher, dass Sie die Zahlung abbrechen möchten?',it:'Il tuo pagamento è in corso. Sei sicuro di voler annullare il pagamento?',pt:'Seu pagamento está em andamento. Tem certeza de que deseja cancelar o pagamento?',ru:'Ваш платеж обрабатывается. Вы уверены, что хотите отменить платеж?',uk:'Ваш платіж обробляється. Ви впевнені, що хочете скасувати платіж?',pl:'Twoja płatność jest w toku. Czy na pewno chcesz anulować płatność?',nl:'Uw betaling wordt verwerkt. Weet u zeker dat u de betaling wilt annuleren?',sv:'Din betalning pågår. Är du säker på att du vill avbryta betalningen?',da:'Din betaling er i gang. Er du sikker på, at du vil annullere betalingen?',fi:'Maksusi on käynnissä. Oletko varma, että haluat peruuttaa maksun?',no:'Betalingen din pågår. Er du sikker på at du vil avbryte betalingen?',cs:'Vaše platba se zpracovává. Opravdu chcete zrušit platbu?',sk:'Vaša platba sa spracováva. Naozaj chcete zrušiť platbu?',ro:'Plata dumneavoastră este în curs. Sunteți sigur că doriți să anulați plata?',hu:'A fizetés feldolgozás alatt áll. Biztosan meg akarja szakítani a fizetést?',el:'Η πληρωμή σας βρίσκεται σε εξέλιξη. Είστε σίγουροι ότι θέλετε να ακυρώσετε την πληρωμή;',tr:'Ödemeniz devam ediyor. Ödemeyi iptal etmek istediğinizden emin misiniz?',ar:'الدفع الخاص بك قيد المعالجة. هل أنت متأكد من أنك تريد إلغاء الدفع؟',he:'התשלום שלך בתהליך. האם אתה בטוח שברצונך לבטל את התשלום?',fa:'پرداخت شما در حال پردازش است. آیا مطمئن هستید که می‌خواهید پرداخت را لغو کنید؟',ja:'お支払いは処理中です。支払いをキャンセルしてもよろしいですか？',ko:'결제가 진행 중입니다. 결제를 취소하시겠습니까?',zh:'您的付款正在处理中。您确定要取消付款吗？','zh-TW':'您的付款正在處理中。您確定要取消付款嗎？',th:'การชำระเงินของคุณกำลังดำเนินการอยู่ คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการชำระเงิน?',vi:'Thanh toán của bạn đang được xử lý. Bạn có chắc chắn muốn hủy thanh toán không?',id:'Pembayaran Anda sedang diproses. Apakah Anda yakin ingin membatalkan pembayaran?',ms:'Pembayaran anda sedang diproses. Adakah anda pasti mahu membatalkan pembayaran?',tl:'Ang iyong pagbabayad ay isinasagawa. Sigurado ka bang gusto mong kanselahin ang pagbabayad?',my:'သင့်ငွေပေးချေမှု လုပ်ဆောင်နေသည်။ ငွေပေးချေမှုကို ဆက်လက် ပယ်ဖျက်လိုသည်မှာ သေချာပါသလား?',km:'ការបង់ប្រាក់របស់អ្នកកំពុងដំណើរការ។ តើអ្នកប្រាកដទេថាចង់បោះបង់ការបង់ប្រាក់?',lo:'ການຊຳລະເງິນຂອງທ່ານກຳລັງດຳເນີນຢູ່. ແມ່ນແທ້ບໍ່ທີ່ທ່ານຕ້ອງການຍົກເລີກການຊຳລະ?',si:'ඔබේ ගෙවීම සිදුවෙමින් පවතී. ඔබට විශ්වාසද ගෙවීම අවලංගු කිරීමට අවශ්‍ය බව?',ne:'तपाईंको भुक्तानी प्रक्रिया भइरहेको छ। के तपाईं निश्चित रूपमा भुक्तानी रद्द गर्न चाहनुहुन्छ?',sw:'Malipo yako yanaendelea. Je, una uhakika unataka kufuta malipo?',af:'Jou betaling word verwerk. Is jy seker jy wil die betaling kanselleer?' },
    'No, wait': { en:'No, wait',hi:'नहीं, रुकिए',bn:'না, অপেক্ষা করুন',te:'లేదు, ఆగండి',mr:'नाही, थांबा',ta:'இல்லை, காத்திருங்கள்',gu:'ના, રોકાઓ',kn:'ಇಲ್ಲ, ನಿಲ್ಲಿ',ml:'ഇല്ല, കാത്തിരിക്കൂ',pa:'ਨਹੀਂ, ਉਡੀਕ ਕਰੋ',ur:'نہیں، انتظار کریں',or:'ନାଁ, ଅପେକ୍ଷା କରନ୍ତୁ',as:'নাহয়, অপেক্ষা কৰক',es:'No, esperar',fr:'Non, attendre',de:'Nein, warten',it:'No, aspetta',pt:'Não, esperar',ru:'Нет, подождать',uk:'Ні, зачекати',pl:'Nie, czekać',nl:'Nee, wachten',sv:'Nej, vänta',da:'Nej, vent',fi:'Ei, odota',no:'Nei, vent',cs:'Ne, počkat',sk:'Nie, počkať',ro:'Nu, așteaptă',hu:'Nem, várjon',el:'Όχι, περίμενε',tr:'Hayır, bekle',ar:'لا، انتظر',he:'לא, חכה',fa:'خیر، صبر کنید',ja:'いいえ、待って',ko:'아니오, 기다리세요',zh:'不，等等','zh-TW':'不，等等',th:'ไม่ รอสักครู่',vi:'Không, đợi đã',id:'Tidak, tunggu',ms:'Tidak, tunggu',tl:'Hindi, maghintay',my:'မဟုတ်ပါ၊ စောင့်ပါ',km:'ទេ រង់ចាំ',lo:'ບໍ່ ລໍຖ້າ',si:'නැහැ රැඳී සිටින්න',ne:'होइन पर्खनुहोस्',sw:'Hapana, subiri',af:'Nee, wag' },
    'Yes, Cancel': { en:'Yes, Cancel',hi:'हां, रद्द करें',bn:'হ্যাঁ, বাতিল করুন',te:'అవును, రద్దు చేయండి',mr:'होय, रद्द करा',ta:'ஆமாம், ரத்து செய்',gu:'હા, રદ કરો',kn:'ಹಾಗು, ರದ್ದುಗೊಳಿಸಿ',ml:'അതെ, റദ്ദാക്കുക',pa:'ਹਾਂ, ਰੱਦ ਕਰੋ',ur:'ہاں، منسوخ کریں',or:'ହଁ ବାତିଲ କରନ୍ତୁ',as:'হয় বাতিল কৰক',es:'Sí, cancelar',fr:'Oui, annuler',de:'Ja, abbrechen',it:'Sì, annulla',pt:'Sim, cancelar',ru:'Да, отменить',uk:'Так, скасувати',pl:'Tak, anuluj',nl:'Ja, annuleren',sv:'Ja, avbryt',da:'Ja, annullér',fi:'Kyllä, peruuta',no:'Ja, avbryt',cs:'Ano, zrušit',sk:'Áno, zrušiť',ro:'Da, anulează',hu:'Igen, megszakít',el:'Ναι, ακύρωση',tr:'Evet, iptal et',ar:'نعم، إلغاء',he:'כן, בטל',fa:'بله، لغو',ja:'はい、キャンセル',ko:'예, 취소',zh:'是，取消','zh-TW':'是，取消',th:'ใช่ ยกเลิก',vi:'Có, hủy',id:'Ya, batalkan',ms:'Ya, batalkan',tl:'Oo, kanselahin',my:'ဟုတ်ကဲ့ ပယ်ဖျက်ပါ',km:'បាទ/ចាស បោះបង់',lo:'ແມ່ນ ຍົກເລີກ',si:'ඔව් අවලංගු කරන්න',ne:'हो रद्द गर्नुहोस्',sw:'Ndiyo, futa',af:'Ja, kanselleer' },
    "Pay on bank's page":  { hi:'बैंक के पेज पर भुगतान करें', bn:'ব্যাঙ্কের পেজে পেমেন্ট করুন', te:'బ్యాంక్ పేజీలో చెల్లించండి', mr:'बँकेच्या पृष्ठावर पेमेंट करा', ta:'வங்கியின் பக்கத்தில் கட்டணம் செலுத்து', gu:'બેંકના પૃષ્ઠ પર ચુકવણી કરો', kn:'ಬ್ಯಾಂಕ್‌ನ ಪುಟದಲ್ಲಿ ಪಾವತಿಸಿ', ml:'ബാങ്കിന്റെ പേജിൽ പേയ്മെന്റ് നടത്തുക', pa:'ਬੈਂਕ ਦੇ ਪੰਨੇ ਤੇ ਭੁਗਤਾਨ ਕਰੋ', ur:'بینک کے پیج پر ادائیگی کریں', es:'Pagar en la página del banco', fr:'Payer sur la page de la banque', de:'Auf der Bankseite zahlen', it:'Paga sulla pagina della banca', pt:'Pagar na página do banco', ru:'Оплатить на странице банка', uk:'Сплатити на сторінці банку', pl:'Zapłać na stronie banku', nl:'Betalen op bankpagina', sv:'Betala på bankens sida', da:'Betal på bankens side', fi:'Maksa pankin sivulla', no:'Betal på bankens side', cs:'Zaplatit na stránce banky', sk:'Zaplatiť na stránke banky', ro:'Plătește pe pagina băncii', hu:'Fizessen a bank oldalán', el:'Πληρωμή στην σελίδα της τράπεζας', tr:'Banka sayfasında öde', ar:'الدفع على صفحة البنك', he:'תשלום בדף הבנק', fa:'پرداخت در صفحه بانک', ja:'銀行のページで支払う', ko:'은행 페이지에서 결제', zh:'在银行页面支付', 'zh-TW':'在銀行頁面付款', th:'ชำระเงินบนหน้าธนาคาร', vi:'Thanh toán trên trang ngân hàng', id:'Bayar di halaman bank', ms:'Bayar di halaman bank', tl:'Magbayad sa pahina ng bangko', my:'ဘဏ်စာမျက်နှာတွင် ငွေပေးဆွဲရန်', km:'បង់ប្រាក់នៅលើទំព័រនាគារ', lo:'ຊຳລະໃນໜ້າຂອງທະນາຄານ', si:'බැංකු පිටුවේ ගෙවන්න', ne:'बैंकको पृष्ठमा भुक्तानी गर्नुहोस्', sw:'Lipa kwenye ukurasa wa benki', af:'Betaal op bank se bladsy' },
    'EMI available on this card': { hi:'इस कार्ड पर EMI उपलब्ध है', bn:'এই কার্ডে EMI উপলব্ধ', te:'ఈ కార్డ్‌పై EMI అందుబాటులో ఉంది', mr:'या कार्डवर EMI उपलब्ध आहे', ta:'இந்த அட்டையில் EMI கிடைக்கிறது', gu:'આ કાર્ડ પર EMI ઉપલબ્ધ છે', kn:'ಈ ಕಾರ್ಡ್‌ನಲ್ಲಿ EMI ಲಭ್ಯವಿದೆ', ml:'ഈ കാർഡിൽ EMI ലഭ്യമാണ്', pa:'ਇਸ ਕਾਰਡ \'ਤੇ EMI ਉਪਲਬਧ ਹੈ', ur:'اس کارڈ پر EMI دستیاب ہے', es:'EMI disponible en esta tarjeta', fr:'EMI disponible sur cette carte', de:'EMI auf dieser Karte verfügbar', it:'EMI disponibile su questa carta', pt:'EMI disponível neste cartão', ru:'На этой карте доступен EMI', uk:'На цій карті доступний EMI', pl:'EMI dostępne na tej karcie', nl:'EMI beschikbaar op deze kaart', sv:'EMI tillgängligt på detta kort', da:'EMI tilgængeligt på dette kort', fi:'EMI saatavilla tällä kortilla', no:'EMI tilgjengelig på dette kortet', cs:'EMI je dostupné na této kartě', sk:'EMI je dostupné na tejto karte', ro:'EMI disponibil pe acest card', hu:'Részletfizetés elérhető ezen a kártyán', el:'Διαθέσιμη δόση σε αυτή την κάρτα', tr:'Bu kartta taksit mevcut', ar:'القسط السهلة متاحة على هذه البطاقة', he:'EMI זמין בכרטיס זה', fa:'اقساط روی این کارت در دسترس است', ja:'このカードではEMIが利用可能', ko:'이 카드에서 EMI 이용 가능', zh:'此卡可分期', 'zh-TW':'此卡可分期', th:'บัตรนี้รองรับการผ่อนชำระ', vi:'Thẻ này hỗ trợ trả góp', id:'EMI tersedia pada kartu ini', ms:'EMI tersedia pada kad ini', tl:'EMI available sa kard na ito', my:'ဤကတ်တွင် ချေးငွေအပ်နှံမှု ရနိုင်', km:'EMI អាចរកបាននៅលើកាតនេះ', lo:'EMI ມີໃຫ້ຢູ່ໃນບັດນີ້', si:'මෙම කාඩ්පතෙහි EMI ලබාගත හැක', ne:'यो कार्डमा EMI उपलब्ध छ', sw:'EMI inapatikana kwenye kadi hii', af:'EMI beskikbaar op hierdie kaart' },
    'EMI Options':         { hi:'EMI विकल्प', bn:'EMI বিকল্প', te:'EMI ఎంపికలు', mr:'EMI पर्याय', ta:'EMI விருப்பங்கள்', gu:'EMI વિકલ્પો', kn:'EMI ಆಯ್ಕೆಗಳು', ml:'EMI ഓപ്ഷനുകൾ', pa:'EMI ਵਿਕਲਪ', ur:'EMI اختیارات', es:'Opciones de EMI', fr:'Options EMI', de:'EMI-Optionen', it:'Opzioni EMI', pt:'Opções de EMI', ru:'Варианты EMI', uk:'Варіанти EMI', pl:'Opcje EMI', nl:'EMI-opties', sv:'EMI-alternativ', da:'EMI-muligheder', fi:'EMI-vaihtoehdot', no:'EMI-alternativer', cs:'Možnosti EMI', sk:'Možnosti EMI', ro:'Opțiuni EMI', hu:'Részletfizetési lehetőségek', el:'Επιλογές EMI', tr:'Taksit seçenekleri', ar:'خيارات الأقساط', he:'אפשרויות EMI', fa:'گزینه‌های اقساط', ja:'EMIオプション', ko:'EMI 옵션', zh:'分期选项', 'zh-TW':'分期選項', th:'ตัวเลือกการผ่อนชำระ', vi:'Tùy chọn trả góp', id:'Opsi EMI', ms:'Pilihan EMI', tl:'Mga opsyon ng EMI', my:'ချေးငွေ ရွေးချယ်စရာများ', km:'ជម្រើស EMI', lo:'ຕົວເລືອກ EMI', si:'EMI විකල්ප', ne:'EMI विकल्पहरू', sw:'Chaguo za EMI', af:'EMI-opsies' },
    'See all plans':       { hi:'सभी योजनाएं देखें', bn:'সব প্ল্যান দেখুন', te:'అన్ని ప్లాన్‌లు చూడండి', mr:'सर्व योजना पहा', ta:'அனைத்து திட்டங்களையும் காண்க', gu:'બધી જ પ્લાન જુઓ', kn:'ಎಲ್ಲಾ ಯೋಜನೆಗಳನ್ನು ನೋಡಿ', ml:'എല്ലാ പ്ലാനുകളും കാണുക', pa:'ਸਾਰੀਆਂ ਯੋਜਨਾਵਾਂ ਵੇਖੋ', ur:'ساری پلانیں دیکھیں', es:'Ver todos los planes', fr:'Voir tous les plans', de:'Alle Pläne ansehen', it:'Vedi tutti i piani', pt:'Ver todos os planos', ru:'Все планы', uk:'Усі плани', pl:'Zobacz wszystkie plany', nl:'Alle plannen bekijken', sv:'Se alla planer', da:'Se alle planer', fi:'Näytä kaikki suunnitelmat', no:'Se alle planer', cs:'Zobrazit všechny plány', sk:'Zobraziť všetky plány', ro:'Vezi toate planurile', hu:'Összes terv', el:'Όλα τα σχέδια', tr:'Tüm planları gör', ar:'عرض جميع الخطط', he:'הצג את כל התוכניות', fa:'مشاهده همه طرح‌ها', ja:'すべてのプランを見る', ko:'모든 요금제 보기', zh:'查看所有计划', 'zh-TW':'查看所有方案', th:'ดูแผนทั้งหมด', vi:'Xem tất cả gói', id:'Lihat semua paket', ms:'Lihat semua pelan', tl:'Tingnan ang lahat ng plano', my:'အစီအစဉ်အားလုံး ကြည့်ရန်', km:'មើលគ្រប់គ្រប់ផែនការទាំងអស់', lo:'ເບິ່ງແຜນການທັງໝົດ', si:'සියලු සැලැස්ම බලන්න', ne:'सबै योजना हेर्नुहोस्', sw:'Ona mipango yote', af:'Sien alle planne' },

    // SBI OTP page
    'Enter One Time Password (OTP)': { hi:'वन टाइम पासवर्ड (OTP) दर्ज करें', bn:'ওয়ান টাইম পাসওয়ার্ড (OTP) লিখুন', te:'వన్ టైమ్ పాస్‌వర్డ్ (OTP) నమోదు చేయండి', mr:'वन टाईम पासवर्ड (OTP) टाका', ta:'ஒரு முறை கடவுச்சொல்லை (OTP) உள்ளிடவும்', gu:'વન ટાઇમ પાસવર્ડ (OTP) દાખલ કરો', kn:'ಒನ್ ಟೈಮ್ ಪಾಸ್‌ವರ್ಡ್ (OTP) ನಮೂದಿಸಿ', ml:'വൺ ടൈം പാസ്‌വേഡ് (OTP) നൽകുക', pa:'ਵਨ ਟਾਈਮ ਪਾਸਵਰਡ (OTP) ਦਰਜ ਕਰੋ', ur:'ون ٹائم پاس ورڈ (OTP) درج کریں', es:'Introduce la contraseña de un solo uso (OTP)', fr:'Saisir le mot de passe à usage unique (OTP)', de:'Einmalpasswort (OTP) eingeben', it:'Inserisci la password monouso (OTP)', pt:'Digite a senha de uso único (OTP)', ru:'Введите одноразовый пароль (OTP)', uk:'Введіть одноразовий пароль (OTP)', pl:'Wpisz hasło jednorazowe (OTP)', nl:'Eenmalig wachtwoord (OTP) invoeren', sv:'Ange engångslösenord (OTP)', da:'Indtast engangskodeord (OTP)', fi:'Syötä kertakäyttösalasana (OTP)', no:'Skriv inn engangspassord (OTP)', cs:'Zadejte jednorázové heslo (OTP)', sk:'Zadajte jednorazové heslo (OTP)', ro:'Introduceți parola unică (OTP)', hu:'Egyszer használatos jelszó (OTP) megadása', el:'Εισαγάγετε κωδικό μίας χρήσης (OTP)', tr:'Tek kullanımlık şifre (OTP) girin', ar:'أدخل كلمة المرور لمرة واحدة (OTP)', he:'הזן סיסמה חד-פעמית (OTP)', fa:'رمز یکبار مصرف (OTP) را وارد کنید', ja:'ワンタイムパスワード（OTP）を入力', ko:'일회용 비밀번호(OTP) 입력', zh:'输入一次性密码(OTP)', 'zh-TW':'輸入一次性密碼(OTP)', th:'ป้อนรหัสผ่านครั้งเดียว (OTP)', vi:'Nhập mật khẩu dùng một lần (OTP)', id:'Masukkan Kata Sandi Sekali Pakai (OTP)', ms:'Masukkan Kata Laluan Sekali Guna (OTP)', tl:'Ilagay ang One Time Password (OTP)', my:'တစ်ကြိမ်သုံး စကားဝှက် (OTP) ထည့်ပါ', km:'បញ្ចូលពាក្យសម្ងាត់មួយដង (OTP)', lo:'ປ້ອນລະຫັດຜ່ານຄັ້ງດຽວ (OTP)', si:'ඒකවාරික මුරපදය (OTP) ඇතුළත් කරන්න', ne:'वन टाइम पासवर्ड (OTP) टाइप गर्नुहोस्', sw:'Weka Nenosiri la Mara Moja (OTP)', af:'Voer eenmalige wagwoord (OTP) in' },
    'Complete Payment of INR': { hi:'INR का भुगतान पूरा करें', bn:'INR পেমেন্ট সম্পন্ন করুন', te:'INR చెల్లింపు పూర్తి చేయండి', mr:'INR पेमेंट पूर्ण करा', ta:'INR கட்டணத்தை முடிக்கவும்', gu:'INR ની ચુકવણી પૂર્ણ કરો', kn:'INR ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ', ml:'INR പേയ്മെന്റ് പൂർത്തിയാക്കുക', pa:'INR ਦਾ ਭੁਗਤਾਨ ਪੂਰਾ ਕਰੋ', ur:'INR کی ادائیگی مکمل کریں', es:'Completar pago de INR', fr:'Finaliser le paiement de INR', de:'Zahlung von INR abschließen', it:'Completa pagamento di INR', pt:'Concluir pagamento de INR', ru:'Завершить платеж в INR', uk:'Завершити платіж у INR', pl:'Ukończ płatność w INR', nl:'Betaling van INR voltooien', sv:'Slutför betalning av INR', da:'Fuldfør betaling af INR', fi:'Viimeistele INR-maksu', no:'Fullfør betaling av INR', cs:'Dokončit platbu v INR', sk:'Dokončiť platbu v INR', ro:'Finalizați plata în INR', hu:'INR fizetés befejezése', el:'Ολοκλήρωση πληρωμής σε INR', tr:'INR ödemesini tamamla', ar:'إكمال الدفع بـ INR', he:'השלם תשלום ב- INR', fa:'تکمیل پرداخت به INR', ja:'INRの支払いを完了', ko:'INR 결제 완료', zh:'完成INR支付', 'zh-TW':'完成INR付款', th:'ทำธุรกรรม INR ให้เสร็จสมบูรณ์', vi:'Hoàn tất thanh toán INR', id:'Selesaikan Pembayaran INR', ms:'Selesaikan Pembayaran INR', tl:'Kumpletuhin ang Pagbabayad ng INR', my:'INR ငွေပေးချေမှု ပြီးမြောက်ရန်', km:'បញ្ចប់ការបង់ប្រាក់គិតជា INR', lo:'ສຳເລັດການຊຳລະເປັນ INR', si:'INR ගෙවීම සම්පූර්ණ කරන්න', ne:'INR भुक्तानी पूरा गर्नुहोस्', sw:'Kamilisha Malipo ya INR', af:'Voltooi betaling van INR' },
    'Merchant Details':    { hi:'व्यापारी विवरण', bn:'মার্চেন্ট বিবরণ', te:'వ్యాపారి వివరాలు', mr:'व्यापारी तपशील', ta:'வணிகர் விவரங்கள்', gu:'વ્યાપારી વિગતો', kn:'ವ್ಯಾಪಾರಿ ವಿವರಗಳು', ml:'വ്യാപാരി വിശദാംശങ്ങൾ', pa:'ਵਪਾਰੀ ਵੇਰਵੇ', ur:'تاجر تفصیلات', es:'Datos del comerciante', fr:'Coordonnées du marchand', de:'Händlerdaten', it:'Dati esercente', pt:'Dados do comerciante', ru:'Данные продавца', uk:'Дані продавця', pl:'Dane sprzedawcy', nl:'Gegevens verkoper', sv:'Säljaruppgifter', da:'Sælgeroplysninger', fi:'Myyjän tiedot', no:'Selgeropplysninger', cs:'Údaje obchodníka', sk:'Údaje obchodníka', ro:'Datele comerciantului', hu:'Kereskedő adatai', el:'Στοιχεία εμπόρου', tr:'Satıcı bilgileri', ar:'بيانات التاجر', he:'פרטי הסוחר', fa:'اطلاعات فروشنده', ja:'販売者情報', ko:'판매자 정보', zh:'商家信息', 'zh-TW':'商家資訊', th:'รายละเอียดผู้ค้า', vi:'Thông tin người bán', id:'Detail pedagang', ms:'Butiran peniaga', tl:'Mga detalye ng negosyante', my:'ကုန်သည် အချက်အလက်များ', km:'ព័ត៌មានអ្នកលក់', lo:'ລາຍລະອຽດຜູ້ຂາຍ', si:'වෙළඳසැල් විස්තර', ne:'व्यापारी विवरण', sw:'Maelezo ya muuzaji', af:'Handelaarbesonderhede' },
    'Merchant Name:':      { hi:'व्यापारी का नाम:', bn:'মার্চেন্টের নাম:', te:'వ్యాపారి పేరు:', mr:'व्यापारी नाव:', ta:'வணிகர் பெயர்:', gu:'વ્યાપારી નામ:', kn:'ವ್ಯಾಪಾರಿ ಹೆಸರು:', ml:'വ്യാപാരിയുടെ പേര്:', pa:'ਵਪਾਰੀ ਨਾਮ:', ur:'تاجر کا نام:', es:'Nombre del comerciante:', fr:'Nom du marchand :', de:'Händlername:', it:'Nome esercente:', pt:'Nome do comerciante:', ru:'Имя продавца:', uk:'Ім\'я продавця:', pl:'Nazwa sprzedawcy:', nl:'Naam verkoper:', sv:'Säljarnamn:', da:'Sælgernavn:', fi:'Myyjän nimi:', no:'Selgernavn:', cs:'Jméno obchodníka:', sk:'Meno obchodníka:', ro:'Nume comerciant:', hu:'Kereskedő neve:', el:'Όνομα εμπόρου:', tr:'Satıcı adı:', ar:'اسم التاجر:', he:'שם הסוחר:', fa:'نام فروشنده:', ja:'販売者名:', ko:'판매자명:', zh:'商家名称:', 'zh-TW':'商家名稱:', th:'ชื่อผู้ค้า:', vi:'Tên người bán:', id:'Nama pedagang:', ms:'Nama peniaga:', tl:'Pangalan ng negosyante:', my:'ကုန်သည် အမည်:', km:'ឈ្មោះអ្នកលក់:', lo:'ຊື່ຜູ້ຂາຍ:', si:'වෙළඳසැල් නාමය:', ne:'व्यापारीको नाम:', sw:'Jina la muuzaji:', af:'Handelaarnaam:' },
    'Card Number:':        { hi:'कार्ड नंबर:', bn:'কার্ড নম্বর:', te:'కార్డ్ నంబర్:', mr:'कार्ड नंबर:', ta:'அட்டை எண்:', gu:'કાર્ડ નંબર:', kn:'ಕಾರ್ಡ್ ಸಂಖ್ಯೆ:', ml:'കാർഡ് നമ്പർ:', pa:'ਕਾਰਡ ਨੰਬਰ:', ur:'کارڈ نمبر:', es:'Número de tarjeta:', fr:'Numéro de carte :', de:'Kartennummer:', it:'Numero carta:', pt:'Número do cartão:', ru:'Номер карты:', uk:'Номер картки:', pl:'Numer karty:', nl:'Kaartnummer:', sv:'Kortnummer:', da:'Kortnummer:', fi:'Kortin numero:', no:'Kortnummer:', cs:'Číslo karty:', sk:'Číslo karty:', ro:'Număr card:', hu:'Kártyaszám:', el:'Αριθμός κάρτας:', tr:'Kart numarası:', ar:'رقم البطاقة:', he:'מספר כרטיס:', fa:'شماره کارت:', ja:'カード番号:', ko:'카드 번호:', zh:'卡号:', 'zh-TW':'卡號:', th:'หมายเลขบัตร:', vi:'Số thẻ:', id:'Nomor kartu:', ms:'Nombor kad:', tl:'Numero ng kard:', my:'ကတ်နံပါတ်:', km:'លេខកាត:', lo:'ເລກບັດ:', si:'කාඩ්පත් අංකය:', ne:'कार्ड नम्बर:', sw:'Nambari ya kadi:', af:'Kaartnommer:' },
    'Amount:':             { hi:'राशि:', bn:'পরিমাণ:', te:'మొత్తం:', mr:'रक्कम:', ta:'தொகை:', gu:'રકમ:', kn:'ಮೊತ್ತ:', ml:'തുക:', pa:'ਰਕਮ:', ur:'رقم:', es:'Importe:', fr:'Montant :', de:'Betrag:', it:'Importo:', pt:'Valor:', ru:'Сумма:', uk:'Сума:', pl:'Kwota:', nl:'Bedrag:', sv:'Belopp:', da:'Beløb:', fi:'Summa:', no:'Beløp:', cs:'Částka:', sk:'Suma:', ro:'Sumă:', hu:'Összeg:', el:'Ποσό:', tr:'Tutar:', ar:'المبلغ:', he:'סכום:', fa:'مبلغ:', ja:'金額:', ko:'금액:', zh:'金额:', 'zh-TW':'金額:', th:'จำนวนเงิน:', vi:'Số tiền:', id:'Jumlah:', ms:'Jumlah:', tl:'Halaga:', my:'ပမာဏ:', km:'ចំនួនទឹកប្រាក់:', lo:'ມູນຄ່າ:', si:'මුදල:', ne:'रकम:', sw:'Kiasi:', af:'Bedrag:' },
    'Date:':               { hi:'तारीख:', bn:'তারিখ:', te:'తేదీ:', mr:'दिनांक:', ta:'தேதி:', gu:'તારીખ:', kn:'ದಿನಾಂಕ:', ml:'തീയതി:', pa:'ਮਿਤੀ:', ur:'تاریخ:', es:'Fecha:', fr:'Date :', de:'Datum:', it:'Data:', pt:'Data:', ru:'Дата:', uk:'Дата:', pl:'Data:', nl:'Datum:', sv:'Datum:', da:'Dato:', fi:'Päivämäärä:', no:'Dato:', cs:'Datum:', sk:'Dátum:', ro:'Dată:', hu:'Dátum:', el:'Ημερομηνία:', tr:'Tarih:', ar:'التاريخ:', he:'תאריך:', fa:'تاریخ:', ja:'日付:', ko:'날짜:', zh:'日期:', 'zh-TW':'日期:', th:'วันที่:', vi:'Ngày:', id:'Tanggal:', ms:'Tarikh:', tl:'Petsa:', my:'နေ့ရက်:', km:'កាលបរិច្ឆេទ:', lo:'ວັນທີ:', si:'දිනය:', ne:'मिति:', sw:'Tarehe:', af:'Datum:' },
    'Submit':              { hi:'सबमिट करें', bn:'জমা দিন', te:'సమర్పించండి', mr:'सबमिट करा', ta:'சமர்ப்பிக்கவும்', gu:'સબમિટ કરો', kn:'ಸಲ್ಲಿಸಿ', ml:'സമർപ്പിക്കുക', pa:'ਜਮ੍ਹਾ ਕਰੋ', ur:'جمع کریں', es:'Enviar', fr:'Soumettre', de:'Absenden', it:'Invia', pt:'Enviar', ru:'Отправить', uk:'Надіслати', pl:'Wyślij', nl:'Verzenden', sv:'Skicka', da:'Indsend', fi:'Lähetä', no:'Send', cs:'Odeslat', sk:'Odoslať', ro:'Trimite', hu:'Beküld', el:'Υποβολή', tr:'Gönder', ar:'إرسال', he:'שלח', fa:'ارسال', ja:'送信', ko:'제출', zh:'提交', 'zh-TW':'提交', th:'ส่ง', vi:'Gửi', id:'Kirim', ms:'Hantar', tl:'Ipasa', my:'တင်သွင်းရန်', km:'ដាក់ស្នើ', lo:'ສົ່ງ', si:'ඉදිරිපත් කරන්න', ne:'पेश गर्नुहोस्', sw:'Wasilisha', af:'Dien in' },
    'Secure Payment':      { hi:'सुरक्षित भुगतान', bn:'নিরাপদ পেমেন্ট', te:'సురక్షిత చెల్లింపు', mr:'सुरक्षित पेमेंट', ta:'பாதுகாப்பான கட்டணம்', gu:'સુરક્ષિત ચુકવણી', kn:'ಸುರಕ್ಷಿತ ಪಾವತಿ', ml:'സുരക്ഷിത പേയ്മെന്റ്', pa:'ਸੁਰੱਖਿਅਤ ਭੁਗਤਾਨ', ur:'محفوظ ادائیگی', es:'Pago seguro', fr:'Paiement sécurisé', de:'Sichere Zahlung', it:'Pagamento sicuro', pt:'Pagamento seguro', ru:'Безопасный платеж', uk:'Безпечний платіж', pl:'Bezpieczna płatność', nl:'Veilige betaling', sv:'Säker betalning', da:'Sikker betaling', fi:'Turvallinen maksu', no:'Sikker betaling', cs:'Bezpečná platba', sk:'Bezpečná platba', ro:'Plată sigură', hu:'Biztonságos fizetés', el:'Ασφαλής πληρωμή', tr:'Güvenli ödeme', ar:'دفع آمن', he:'תשלום מאובטח', fa:'پرداخت امن', ja:'安全な支払い', ko:'안전한 결제', zh:'安全支付', 'zh-TW':'安全付款', th:'การชำระเงินที่ปลอดภัย', vi:'Thanh toán an toàn', id:'Pembayaran aman', ms:'Pembayaran selamat', tl:'Ligtas na pagbabayad', my:'လုံခြုံသော ငွေပေးချေမှု', km:'ការបង់ប្រាក់សុវត្ថិភាព', lo:'ການຊຳລະທີ່ປອດໄພ', si:'ආරක්ෂිත ගෙවීම', ne:'सुरक्षित भुक्तानी', sw:'Malipo salama', af:'Veilige betaling' },
    'This screen will automatically time out after': { hi:'यह स्क्रीन स्वचालित रूप से समय समाप्त होगी', bn:'এই স্ক্রিন স্বয়ংক্রিয়ভাবে টাইমআউট হবে', te:'ఈ స్క్రీన్ ఆటోమేటిక్‌గా సమయం ముగుస్తుంది', mr:'हा स्क्रीन आपोआप बंद होईल', ta:'இந்த திரை தானாகவே மூடும்', gu:'આ સ્ક્રીન આપમેળે બંધ થઈ જશે', kn:'ಈ ಪರದೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮುಚ್ಚಿಹೋಗುತ್ತದೆ', ml:'ഈ സ്ക്രീൻ സ്വയമേവ അടയ്ക്കും', pa:'ਇਹ ਸਕ੍ਰੀਨ ਆਪਣੇ-ਆਪ ਬੰਦ ਹੋ ਜਾਵੇਗੀ', ur:'یہ اسکرین خودکار طور پر بند ہو جائے گی', es:'Esta pantalla se cerrará automáticamente después de', fr:'Cet écran expirera automatiquement après', de:'Dieser Bildschirm wird automatisch timeout nach', it:'Questo schermo scadrà automaticamente dopo', pt:'Esta tela expirará automaticamente após', ru:'Этот экран автоматически закроется через', uk:'Цей екран автоматично закриється через', pl:'Ten ekran automatycznie wygaśnie po', nl:'Dit scherm sluit automatisch na', sv:'Denna skärm stängs automatiskt efter', da:'Dette skærmbillede lukker automatisk efter', fi:'Tämä näyttö aikakatkaistuu automaattisesti jälkeen', no:'Dette skjermbildet lukkes automatisk etter', cs:'Tato obrazovka bude automaticky ukončena po', sk:'Táto obrazovka bude automaticky ukončená po', ro:'Acest ecran va expira automat după', hu:'Ez a képernyő automatikusan időtúllépés után', el:'Αυτή η οθόνη θα κλείσει αυτόματα μετά από', tr:'Bu ekran otomatik olarak zaman aşımına uğrayacak', ar:'ستنتهي هذه الشاشة تلقائياً بعد', he:'מסך זה יפוג אוטומטית לאחר', fa:'این صفحه به طور خودکار پس از', ja:'この画面は自動的にタイムアウトになります', ko:'이 화면은 자동으로 종료됩니다', zh:'此屏幕将在以下时间后自动超时', 'zh-TW':'此螢幕將在以下時間後自動逾時', th:'หน้าจอนี้จะหมดเวลาโดยอัตโนมัติหลังจาก', vi:'Màn hình này sẽ tự động hết giờ sau', id:'Layar ini akan otomatis berakhir setelah', ms:'Skrin ini akan tamat masa secara automatik selepas', tl:'Awtomatikong mag-time out ang screen na ito pagkatapos ng', my:'ဤဖန်သားပြင်သည် အလိုအလျောက် အချိန်ကုန်မည်', km:'អេក្រង់នេះនឹងផុតកំណត់ដោយស្វ័យប្រវត្តិបន្ទាប់ពី', lo:'ໜ້າຈໍນີ້ຈະໝົດເວລາອັດຕະໂນມັດຫຼັງຈາກ', si:'මෙම තිරය ස්වයංක්‍රීයව කල් ඉකුත් වේ', ne:'यो स्क्रिन स्वचालित रूपमा बन्द हुनेछ', sw:'Skrini hii itazima otomatiki baada ya', af:'Hierdie skerm sal outomaties uit skakel na' },
    'XXXX XXXX XXXX XXXX': { hi:'XXXX XXXX XXXX XXXX', bn:'XXXX XXXX XXXX XXXX', te:'XXXX XXXX XXXX XXXX', mr:'XXXX XXXX XXXX XXXX', ta:'XXXX XXXX XXXX XXXX', gu:'XXXX XXXX XXXX XXXX', kn:'XXXX XXXX XXXX XXXX', ml:'XXXX XXXX XXXX XXXX', pa:'XXXX XXXX XXXX XXXX', ur:'XXXX XXXX XXXX XXXX', es:'XXXX XXXX XXXX XXXX', fr:'XXXX XXXX XXXX XXXX', de:'XXXX XXXX XXXX XXXX', it:'XXXX XXXX XXXX XXXX', pt:'XXXX XXXX XXXX XXXX', ru:'XXXX XXXX XXXX XXXX', uk:'XXXX XXXX XXXX XXXX', pl:'XXXX XXXX XXXX XXXX', nl:'XXXX XXXX XXXX XXXX', sv:'XXXX XXXX XXXX XXXX', da:'XXXX XXXX XXXX XXXX', fi:'XXXX XXXX XXXX XXXX', no:'XXXX XXXX XXXX XXXX', cs:'XXXX XXXX XXXX XXXX', sk:'XXXX XXXX XXXX XXXX', ro:'XXXX XXXX XXXX XXXX', hu:'XXXX XXXX XXXX XXXX', el:'XXXX XXXX XXXX XXXX', tr:'XXXX XXXX XXXX XXXX', ar:'XXXX XXXX XXXX XXXX', he:'XXXX XXXX XXXX XXXX', fa:'XXXX XXXX XXXX XXXX', ja:'XXXX XXXX XXXX XXXX', ko:'XXXX XXXX XXXX XXXX', zh:'XXXX XXXX XXXX XXXX', 'zh-TW':'XXXX XXXX XXXX XXXX', th:'XXXX XXXX XXXX XXXX', vi:'XXXX XXXX XXXX XXXX', id:'XXXX XXXX XXXX XXXX', ms:'XXXX XXXX XXXX XXXX', tl:'XXXX XXXX XXXX XXXX', my:'XXXX XXXX XXXX XXXX', km:'XXXX XXXX XXXX XXXX', lo:'XXXX XXXX XXXX XXXX', si:'XXXX XXXX XXXX XXXX', ne:'XXXX XXXX XXXX XXXX', sw:'XXXX XXXX XXXX XXXX', af:'XXXX XXXX XXXX XXXX' },

    // Axis OTP page
    'Please enter the OTP.': { hi:'कृपया OTP दर्ज करें।', bn:'অনুগ্রহ করে OTP লিখুন।', te:'దయచేసి OTP నమోదు చేయండి.', mr:'कृपया OTP टाका.', ta:'தயவுசெய்து OTP ஐ உள்ளிடவும்.', gu:'કૃપયા OTP દાખલ કરો.', kn:'ದಯವಿಟ್ಟು OTP ನಮೂದಿಸಿ.', ml:'ദയവായി OTP നൽകുക.', pa:'ਕਿਰਪਾ ਕਰਕੇ OTP ਦਰਜ ਕਰੋ।', ur:'براہ کرم OTP درج کریں۔', es:'Por favor, introduce el OTP.', fr:'Veuillez saisir l\'OTP.', de:'Bitte geben Sie das OTP ein.', it:'Inserisci l\'OTP.', pt:'Por favor, digite o OTP.', ru:'Пожалуйста, введите OTP.', uk:'Будь ласка, введіть OTP.', pl:'Wprowadź OTP.', nl:'Voer het OTP in.', sv:'Vänligen ange OTP.', da:'Indtast venligst OTP.', fi:'Syötä OTP.', no:'Vennligst skriv inn OTP.', cs:'Zadejte prosím OTP.', sk:'Zadajte prosím OTP.', ro:'Introduceți OTP.', hu:'Kérjük, adja meg az OTP-t.', el:'Παρακαλώ εισαγάγετε το OTP.', tr:'Lütfen OTP girin.', ar:'الرجاء إدخال OTP.', he:'נא להזין OTP.', fa:'لطفاً OTP را وارد کنید.', ja:'OTPを入力してください。', ko:'OTP를 입력해 주세요.', zh:'请输入OTP。', 'zh-TW':'請輸入OTP。', th:'กรุณาป้อน OTP', vi:'Vui lòng nhập OTP.', id:'Silakan masukkan OTP.', ms:'Sila masukkan OTP.', tl:'Pakilagay ang OTP.', my:'ကျေးဇူးပြု၍ OTP ထည့်ပါ။', km:'សូមបញ្ចូល OTP។', lo:'ກະລຸນາປ້ອນ OTP.', si:'කරුණාකර OTP ඇතුළත් කරන්න.', ne:'कृपया OTP टाइप गर्नुहोस्।', sw:'Tafadhali weka OTP.', af:'Voer asseblief die OTP in.' },
    'Enter your code below:': { hi:'नीचे अपना कोड दर्ज करें:', bn:'নিচে আপনার কোড লিখুন:', te:'క్రింద మీ కోడ్ నమోదు చేయండి:', mr:'खाली तुमचा कोड टाका:', ta:'கீழே உங்கள் குறியீட்டை உள்ளிடவும்:', gu:'નીચે તમારો કોડ દાખલ કરો:', kn:'ಕೆಳಗೆ ನಿಮ್ಮ ಕೋಡ್ ನಮೂದಿಸಿ:', ml:'താഴെ നിങ്ങളുടെ കോഡ് നൽകുക:', pa:'ਹੇਠਾਂ ਆਪਣਾ ਕੋਡ ਦਰਜ ਕਰੋ:', ur:'نیچے اپنا کوڈ درج کریں:', es:'Introduce tu código abajo:', fr:'Saisis ton code ci-dessous :', de:'Gib unten deinen Code ein:', it:'Inserisci il codice qui sotto:', pt:'Digite seu código abaixo:', ru:'Введите код ниже:', uk:'Введіть код нижче:', pl:'Wpisz kod poniżej:', nl:'Voer hieronder je code in:', sv:'Ange din kod nedan:', da:'Indtast din kode nedenfor:', fi:'Syötä koodisi alle:', no:'Skriv inn koden din under:', cs:'Zadejte svůj kód níže:', sk:'Zadajte svoj kód nižšie:', ro:'Introduceți codul mai jos:', hu:'Adja meg a kódot lent:', el:'Εισαγάγετε τον κωδικό σας παρακάτω:', tr:'Kodunuzu aşağıya girin:', ar:'أدخل الرمز أدناه:', he:'הזן את הקוד למטה:', fa:'کد خود را در زیر وارد کنید:', ja:'下にコードを入力してください:', ko:'아래에 코드를 입력하세요:', zh:'在下方输入您的代码:', 'zh-TW':'在下方輸入您的代碼:', th:'ป้อนรหัสของคุณด้านล่าง:', vi:'Nhập mã của bạn bên dưới:', id:'Masukkan kode Anda di bawah:', ms:'Masukkan kod anda di bawah:', tl:'Ilagay ang iyong code sa ibaba:', my:'သင့်ကုဒ်ကို အောက်တွင် ထည့်ပါ:', km:'បញ្ចូលកូដរបស់អ្នកខាងក្រោម:', lo:'ປ້ອນລະຫັດຂອງເຈົ້າລຸ່ມນີ້:', si:'ඔබේ කේතය පහතින් ඇතුළත් කරන්න:', ne:'तल आफ्नो कोड टाइप गर्नुहोस्:', sw:'Weka code yako hapa chini:', af:'Voer jou kode hieronder in:' },
    'Need some help?':     { hi:'किसी सहायता की आवश्यकता है?', bn:'কিছু সাহায্য দরকার?', te:'కొంచెం సహాయం కావాలా?', mr:'काही मदत हवी आहे का?', ta:'சிறிது உதவி வேண்டுமா?', gu:'થોડી મદદ જોઈએ છે?', kn:'ಸ್ವಲ್ಪ ಸಹಾಯ ಬೇಕೇ?', ml:'കുറച്ച് സഹായം വേണമോ?', pa:'ਕੁਝ ਮਦਦ ਚਾਹੀਦੀ ਹੈ?', ur:'کچھ مدد چاہیے؟', es:'¿Necesitas ayuda?', fr:'Besoin d\'aide ?', de:'Brauchen Sie Hilfe?', it:'Hai bisogno di aiuto?', pt:'Precisa de ajuda?', ru:'Нужна помощь?', uk:'Потрібна допомога?', pl:'Potrzebujesz pomocy?', nl:'Hulp nodig?', sv:'Behöver du hjälp?', da:'Brug for hjælp?', fi:'Tarvitsetko apua?', no:'Trenger du hjelp?', cs:'Potřebujete pomoc?', sk:'Potrebujete pomoc?', ro:'Aveți nevoie de ajutor?', hu:'Segítség kell?', el:'Χρειάζεστε βοήθεια;', tr:'Yardıma mı ihtiyacınız var?', ar:'بحاجة إلى مساعدة؟', he:'צריך עזרה?', fa:'کمک لازم دارید؟', ja:'助けが必要ですか？', ko:'도움이 필요하신가요?', zh:'需要帮助吗？', 'zh-TW':'需要幫助嗎？', th:'ต้องการความช่วยเหลือหรือไม่?', vi:'Cần giúp đỡ?', id:'Butuh bantuan?', ms:'Perlukan bantuan?', tl:'Kailangan ng tulong?', my:'အကူအညီ လိုအပ်ပါသလား?', km:'ត្រូវការជំនួយទេ?', lo:'ຕ້ອງການຄວາມຊ່ວຍເຫຼືອບໍ?', si:'උදව් අවශ්‍යද?', ne:'केही मद्दत चाहिन्छ?', sw:'Unahitaji msaada?', af:'Hulp nodig?' },
    'Contact the Bank for more information.': { hi:'अधिक जानकारी के लिए बैंक से संपर्क करें।', bn:'আরও তথ্যের জন্য ব্যাঙ্কের সাথে যোগাযোগ করুন।', te:'మరింత సమాచారం కోసం బ్యాంక్‌ను సంప్రదించండి.', mr:'अधिक माहितीसाठी बँकेशी संपर्क साधा.', ta:'மேலும் தகவலுக்கு வங்கியைத் தொடர்பு கொள்ளவும்.', gu:'વધુ માહિતી માટે બેંકનો સંપર્ક કરો.', kn:'ಹೆಚ್ಚಿನ ಮಾಹಿತಿಗಾಗಿ ಬ್ಯಾಂಕ್‌ನನ್ನು ಸಂಪರ್ಕಿಸಿ.', ml:'കൂടുതൽ വിവരങ്ങൾക്കായി ബാങ്കുമായി ബന്ധപ്പെടുക.', pa:'ਹੋਰ ਜਾਣਕਾਰੀ ਲਈ ਬੈਂਕ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।', ur:'مزید معلومات کے لیے بینک سے رابطہ کریں۔', es:'Contacta con el banco para más información.', fr:'Contactez la banque pour plus d\'informations.', de:'Wenden Sie sich an die Bank für weitere Informationen.', it:'Contatta la banca per maggiori informazioni.', pt:'Contate o banco para mais informações.', ru:'Свяжитесь с банком для получения дополнительной информации.', uk:'Зв\'яжіться з банком для отримання додаткової інформації.', pl:'Skontaktuj się z bankiem, aby uzyskać więcej informacji.', nl:'Neem contact op met de bank voor meer informatie.', sv:'Kontakta banken för mer information.', da:'Kontakt banken for yderligere information.', fi:'Ota yhteyttä pankkiin saadaksesi lisätietoja.', no:'Kontakt banken for mer informasjon.', cs:'Kontaktujte banku pro více informací.', sk:'Kontaktujte banku pre viac informácií.', ro:'Contactați banca pentru mai multe informații.', hu:'Lépjen kapcsolatba a bankkal további információkért.', el:'Επικοινωνήστε με την τράπεζα για περισσότερες πληροφορίες.', tr:'Daha fazla bilgi için bankayla iletişime geçin.', ar:'تواصل مع البنك للحصول على مزيد من المعلومات.', he:'צור קשר עם הבנק למידע נוסף.', fa:'برای اطلاعات بیشتر با بانک تماس بگیرید.', ja:'詳細については銀行にお問い合わせください。', ko:'자세한 정보는 은행에 문의하세요.', zh:'请联系银行获取更多信息。', 'zh-TW':'請聯繫銀行獲取更多信息。', th:'ติดต่อธนาคารสำหรับข้อมูลเพิ่มเติม', vi:'Liên hệ ngân hàng để biết thêm thông tin.', id:'Hubungi Bank untuk informasi lebih lanjut.', ms:'Hubungi Bank untuk maklumat lanjut.', tl:'Makipag-ugnayan sa Bangko para sa higit pang impormasyon.', my:'နောက်ထပ် အချက်အလက်များအတွက် ဘဏ်ကို ဆက်သွယ်ပါ။', km:'ទាក់ទងធនាគារសម្រាប់ព័ត៌មានបន្ថែម។', lo:'ຕິດຕໍ່ທະນາຄານສໍາລັບຂໍ້ມູນເພີ່ມເຕີມ.', si:'තවත් තොරතුරු සඳහා බැංකුවට සම්බන්ධ වන්න.', ne:'थप जानकारीका लागि बैंकसँग सम्पर्क गर्नुहोस्।', sw:'Wasiliana na benki kwa maelezo zaidi.', af:'Kontak die bank vir meer inligting.' },
    'CANCEL':              { hi:'रद्द करें', bn:'বাতিল', te:'రద్దు', mr:'रद्द करा', ta:'ரத்து', gu:'રદ કરો', kn:'ರದ್ದು', ml:'റദ്ദാക്കുക', pa:'ਰੱਦ ਕਰੋ', ur:'منسوخ', es:'CANCELAR', fr:'ANNULER', de:'ABBRECHEN', it:'ANNULLA', pt:'CANCELAR', ru:'ОТМЕНА', uk:'СКАСУВАТИ', pl:'ANULUJ', nl:'ANNULEER', sv:'AVBRYT', da:'ANNULLER', fi:'PERUUTA', no:'AVBRYT', cs:'ZRUŠIT', sk:'ZRUŠIŤ', ro:'ANULEAZĂ', hu:'MÉGSE', el:'ΑΚΥΡΩΣΗ', tr:'İPTAL', ar:'إلغاء', he:'בטל', fa:'لغو', ja:'キャンセル', ko:'취소', zh:'取消', 'zh-TW':'取消', th:'ยกเลิก', vi:'HỦY', id:'BATAL', ms:'BATAL', tl:'KANSELAHIN', my:'ပယ်ဖျက်', km:'បោះបង់', lo:'ຍົກເລີກ', si:'අවලංගු කරන්න', ne:'रद्द गर्नुहोस्', sw:'FUTA', af:'KANSELLEER' },
    'CONFIRM':             { hi:'पुष्टि करें', bn:'নিশ্চিত করুন', te:'నిర్ధారించు', mr:'पुष्टी करा', ta:'உறுதிப்படுத்து', gu:'પુષ્ટિ કરો', kn:'ಖಚಿತಪಡಿಸಿ', ml:'സ്ഥിരീകരിക്കുക', pa:'ਪੁਸ਼ਟੀ ਕਰੋ', ur:'تصدیق کریں', es:'CONFIRMAR', fr:'CONFIRMER', de:'BESTÄTIGEN', it:'CONFERMA', pt:'CONFIRMAR', ru:'ПОДТВЕРДИТЬ', uk:'ПІДТВЕРДИТИ', pl:'POTWIERDŹ', nl:'BEVESTIG', sv:'BEKRÄFTA', da:'BEKRÆFT', fi:'VAHVISTA', no:'BEKREFT', cs:'POTVRDIT', sk:'POTVRDIŤ', ro:'CONFIRMĂ', hu:'MEGERŐSÍT', el:'ΕΠΙΒΕΒΑΙΩΣΗ', tr:'ONAYLA', ar:'تأكيد', he:'אשר', fa:'تأیید', ja:'確認', ko:'확인', zh:'确认', 'zh-TW':'確認', th:'ยืนยัน', vi:'XÁC NHẬN', id:'KONFIRMASI', ms:'SAHKAN', tl:'KUMPIRM AHIN', my:'အတည်ပြုရန်', km:'បញ្ជាក់', lo:'ຢືນຢັນ', si:'තහවුරු කරන්න', ne:'पुष्टि गर्नुहोस्', sw:'THIBITISHA', af:'BEVESTIG' },

    // Fail page
    'Payment could not be completed': { hi:'भुगतान पूरा नहीं हो सका', bn:'পেমেন্ট সম্পন্ন করা যায়নি', te:'చెల్లింపు పూర్తి కాలేదు', mr:'पेमेंट पूर्ण झाले नाही', ta:'கட்டணம் முடிக்க முடியவில்லை', gu:'ચુકવણી પૂર્ણ થઈ શકી નહીં', kn:'ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಲಾಗಲಿಲ್ಲ', ml:'പേയ്മെന്റ് പൂർത്തിയാക്കാനായില്ല', pa:'ਭੁਗਤਾਨ ਪੂਰਾ ਨਹੀਂ ਹੋ ਸਕਿਆ', ur:'ادائیگی مکمل نہیں ہو سکی', es:'No se pudo completar el pago', fr:'Le paiement n\'a pas pu être effectué', de:'Zahlung konnte nicht abgeschlossen werden', it:'Pagamento non completato', pt:'Não foi possível concluir o pagamento', ru:'Платеж не может быть завершен', uk:'Платіж не може бути завершено', pl:'Płatność nie mogła zostać zrealizowana', nl:'Betaling kon niet worden voltooid', sv:'Betalningen kunde inte slutföras', da:'Betalingen kunne ikke fuldføres', fi:'Maksua ei voitu suorittaa', no:'Betalingen kunne ikke fullføres', cs:'Platbu nebylo možné dokončit', sk:'Platbu nebolo možné dokončiť', ro:'Plata nu a putut fi finalizată', hu:'A fizetés nem fejezhető be', el:'Η πληρωμή δεν μπόρεσε να ολοκληρωθεί', tr:'Ödeme tamamlanamadı', ar:'تعذر إتمام الدفع', he:'לא ניתן היה להשלים את התשלום', fa:'پرداخت تکمیل نشد', ja:'支払いを完了できませんでした', ko:'결제를 완료할 수 없습니다', zh:'无法完成支付', 'zh-TW':'無法完成付款', th:'ไม่สามารถทำธุรกรรมให้เสร็จสมบูรณ์ได้', vi:'Không thể hoàn tất thanh toán', id:'Pembayaran tidak dapat diselesaikan', ms:'Pembayaran tidak dapat diselesaikan', tl:'Hindi makumpleto ang pagbabayad', my:'ငွေပေးချေမှု ပြီးမြောက်နိုင်ခဲ့ခြင်းမရှိ', km:'មិនអាចបញ្ចប់ការបង់ប្រាក់បានទេ', lo:'ບໍ່ສາມາດສຳເລັດການຊຳລະໄດ້', si:'ගෙවීම සම්පූර්ණ කළ නොහැකි විය', ne:'भुक्तानी पूरा गर्न सकिएन', sw:'Malipo hayakukamilika', af:'Betaling kon nie voltooi word nie' },
    'Retry payment of ₹29,500 with': { hi:'₹29,500 का भुगतान इसके साथ पुनः प्रयास करें', bn:'₹29,500 এর পেমেন্ট পুনরায় চেষ্টা করুন', te:'₹29,500 చెల్లింపును దీనితో మళ్లీ ప్రయత్నించండి', mr:'₹29,500 चे पेमेंट यासह पुन्हा प्रयत्न करा', ta:'₹29,500 கட்டணத்தை இதனுடன் மீண்டும் முயற்சிக்கவும்', gu:'₹29,500 ની ચુકવણી ફરીથી પ્રયાસ કરો', kn:'₹29,500 ಪಾವತಿಯನ್ನು ಇದರೊಂದಿಗೆ ಮರುಪ್ರಯತ್ನಿಸಿ', ml:'₹29,500 പേയ്മെന്റ് വീണ്ടും ശ്രമിക്കുക', pa:'₹29,500 ਦਾ ਭੁਗਤਾਨ ਇਸ ਨਾਲ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ', ur:'₹29,500 کی ادائیگی اس کے ساتھ دوبارہ آزمائیں', es:'Reintentar pago de ₹29,500 con', fr:'Réessayer le paiement de ₹29,500 avec', de:'Zahlung von ₹29,500 erneut versuchen mit', it:'Riprova pagamento di ₹29,500 con', pt:'Tentar novamente pagamento de ₹29,500 com', ru:'Повторить платеж ₹29,500 с', uk:'Повторити платіж ₹29,500 з', pl:'Ponów próbę płatności ₹29,500 z', nl:'Probeer betaling van ₹29,500 opnieuw met', sv:'Försök betala ₹29,500 igen med', da:'Forsøg betaling af ₹29,500 igen med', fi:'Yritä ₹29,500 maksua uudelleen', no:'Prøv betaling av ₹29,500 igjen med', cs:'Zkusit znovu platbu ₹29,500 s', sk:'Skúsiť znova platbu ₹29,500 s', ro:'Reîncearcă plata de ₹29,500 cu', hu:'₹29,500 fizetés újrapróbálása ezzel', el:'Επανάληψη πληρωμής ₹29,500 με', tr:'₹29,500 ödemesini yeniden deneyin', ar:'إعادة محاولة دفع ₹29,500 بـ', he:'נסה שוב תשלום של ₹29,500 עם', fa:'تلاش مجدد پرداخت ₹29,500 با', ja:'₹29,500の支払いを再試行', ko:'₹29,500 결제 다시 시도', zh:'重试₹29,500支付', 'zh-TW':'重試₹29,500付款', th:'ลองชำระ ₹29,500 อีกครั้งด้วย', vi:'Thử lại thanh toán ₹29,500 với', id:'Coba lagi pembayaran ₹29,500 dengan', ms:'Cuba semula pembayaran ₹29,500 dengan', tl:'Subukang muli ang pagbabayad ng ₹29,500 gamit ang', my:'₹29,500 ငွေပေးချေမှု ပြန်ကြိုးစားရန်', km:'ព្យាយាមបង់ប្រាក់ ₹29,500 ម្តងទៀតជាមួយ', lo:'ລອງຊຳລະ ₹29,500 ອີກເທື່ອນ້ອຍກັບ', si:'₹29,500 ගෙවීම නැවත උත්සාහ කරන්න', ne:'₹29,500 भुक्तानी फेरि प्रयास गर्नुहोस्', sw:'Jaribu malipo ya ₹29,500 tena na', af:'Probeer betaling van ₹29,500 weer met' },
    'Show All Options':     { hi:'सभी विकल्प दिखाएं', bn:'সব বিকল্প দেখান', te:'అన్ని ఎంపికలను చూపండి', mr:'सर्व पर्याय दाखवा', ta:'அனைத்து விருப்பங்களையும் காட்டு', gu:'બધા જ વિકલ્પો બતાવો', kn:'ಎಲ್ಲಾ ಆಯ್ಕೆಗಳನ್ನು ತೋರಿಸಿ', ml:'എല്ലാ ഓപ്ഷനുകളും കാണിക്കുക', pa:'ਸਾਰੇ ਵਿਕਲਪ ਦਿਖਾਓ', ur:'تمام اختیارات دکھائیں', es:'Mostrar todas las opciones', fr:'Afficher toutes les options', de:'Alle Optionen anzeigen', it:'Mostra tutte le opzioni', pt:'Mostrar todas as opções', ru:'Показать все варианты', uk:'Показати всі варіанти', pl:'Pokaż wszystkie opcje', nl:'Alle opties weergeven', sv:'Visa alla alternativ', da:'Vis alle muligheder', fi:'Näytä kaikki vaihtoehdot', no:'Vis alle alternativer', cs:'Zobrazit všechny možnosti', sk:'Zobraziť všetky možnosti', ro:'Afișați toate opțiunile', hu:'Minden lehetőség megjelenítése', el:'Εμφάνιση όλων των επιλογών', tr:'Tüm seçenekleri göster', ar:'عرض جميع الخيارات', he:'הצג את כל האפשרויות', fa:'نمایش همه گزینه‌ها', ja:'すべてのオプションを表示', ko:'모든 옵션 표시', zh:'显示所有选项', 'zh-TW':'顯示所有選項', th:'แสดงตัวเลือกทั้งหมด', vi:'Hiển thị tất cả tùy chọn', id:'Tampilkan semua opsi', ms:'Tunjukkan semua pilihan', tl:'Ipakita ang lahat ng opsyon', my:'ရွေးချယ်စရာ အားလုံးကို ပြရန်', km:'បង្ហាញជម្រើសទាំងអស់', lo:'ສະແດງຕົວເລືອກທັງໝົດ', si:'සියලු විකල්ප පෙන්වන්න', ne:'सबै विकल्प देखाउनुहोस्', sw:'Onyesha chaguo zote', af:'Wys alle opsies' },

    // Account strip
    'Secured by':          { hi:'द्वारा सुरक्षित', bn:'দ্বারা সুরক্ষিত', te:'ద్వారా సురక్షితం', mr:'द्वारे सुरक्षित', ta:'மூலம் பாதுகாப்பான', gu:'દ્વારા સુરક્ષિત', kn:'ಮೂಲಕ ಸುರಕ್ಷಿತ', ml:'മുഖേന സുരക്ഷിതം', pa:'ਦੁਆਰਾ ਸੁਰੱਖਿਅਤ', ur:'کے ذریعے محفوظ', es:'Asegurado por', fr:'Sécurisé par', de:'Gesichert durch', it:'Protetto da', pt:'Protegido por', ru:'Защищено', uk:'Захищено', pl:'Zabezpieczone przez', nl:'Beveiligd door', sv:'Säkrad av', da:'Sikret af', fi:'Suojannut', no:'Sikret av', cs:'Zabezpečeno', sk:'Zabezpečené', ro:'Securizat de', hu:'Biztosítja', el:'Ασφαλισμένο από', tr:'Güvenli sağlayan', ar:'مؤمن بواسطة', he:'מאובטח על ידי', fa:'امن شده توسط', ja:'保護 by', ko:'제공', zh:'由...保护', 'zh-TW':'由...保護', th:'รักษาความปลอดภัยโดย', vi:'Bảo mật bởi', id:'Diamankan oleh', ms:'Dilindungi oleh', tl:'Pinangangalagaan ng', my:'ဒီမှ လုံခြုံစေသည်', km:'បានរក្សាសុវត្ថិភាពដោយ', lo:'ຮັກສາຄວາມປອດໄພໂດຍ', si:'ආරක්ෂා කරන ලද්දේ', ne:'द्वारा सुरक्षित', sw:'Imelindwa na', af:'Beveilig deur' },
    'Account & Terms':     { hi:'खाता और शर्तें', bn:'অ্যাকাউন্ট এবং শর্তাবলী', te:'అకౌంట్ మరియు నిబంధనలు', mr:'अकाउंट आणि अटी', ta:'கணக்கு மற்றும் விதிகள்', gu:'એકાઉન્ટ અને શરતો', kn:'ಖಾತೆ ಮತ್ತು ನಿಯಮಗಳು', ml:'അക്കൗണ്ടും നിബന്ധനകളും', pa:'ਖਾਤਾ ਅਤੇ ਸ਼ਰਤਾਂ', ur:'اکاؤنٹ اور شرائط', es:'Cuenta y Términos', fr:'Compte et Conditions', de:'Konto und AGB', it:'Account e Termini', pt:'Conta e Termos', ru:'Аккаунт и условия', uk:'Обліковий запис та умови', pl:'Konto i warunki', nl:'Account en voorwaarden', sv:'Konto och villkor', da:'Konto og vilkår', fi:'Tili ja ehdot', no:'Konto og vilkår', cs:'Účet a podmínky', sk:'Účet a podmienky', ro:'Cont și Termeni', hu:'Fiók és feltételek', el:'Λογαριασμός και Όροι', tr:'Hesap ve Şartlar', ar:'الحساب والشروط', he:'חשבון ותנאים', fa:'حساب و شرایط', ja:'アカウントと規約', ko:'계정 및 약관', zh:'账户和条款', 'zh-TW':'帳戶和條款', th:'บัญชีและเงื่อนไข', vi:'Tài khoản & Điều khoản', id:'Akun & Ketentuan', ms:'Akaun & Terma', tl:'Account at Mga Tuntunin', my:'အကောင့်နှင့် စည်းမျဉ်းများ', km:'គណនី និងលក្ខខណ្ឌ', lo:'ບັນຊີ ແລະ ເງື່ອນໄຂ', si:'ගිණුම සහ කොන්දේසි', ne:'खाता र सर्तहरू', sw:'Akaunti na Masharti', af:'Rekening en Voorwaardes' }
  };

  /* ------------------------------------------------------------------ *
   * Helpers
   * ------------------------------------------------------------------ */
  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
    } catch (e) {
      return DEFAULT_LANG;
    }
  }
  function setLang(code) {
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch (e) {}
  }

  // Translate a single English string to the current language
  function t(en) {
    if (!en) return en;
    var key = String(en).replace(/\s+/g, ' ').trim();
    if (!key) return en;
    var entry = STR[key];
    if (!entry) return en;
    var lang = getLang();
    return entry[lang] || entry[DEFAULT_LANG] || en;
  }

  // Walk every text node under root and translate it
  function walkTextNodes(root, fn) {
    var walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: function (node) {
          if (!node || !node.nodeValue) return NodeFilter.FILTER_REJECT;
          var p = node.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          var tag = p.tagName;
          if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return NodeFilter.FILTER_REJECT;
          var text = node.nodeValue.replace(/\s+/g, ' ').trim();
          if (!text) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );
    var nodes = [];
    var n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(fn);
  }

  // Walk all attributes that may contain visible text
  function walkAttributes(root, fn) {
    var SELECTORS = [
      'input[placeholder]',
      'textarea[placeholder]',
      '[title]',
      '[aria-label]',
      '[alt]'
    ];
    SELECTORS.forEach(function (sel) {
      try {
        root.querySelectorAll(sel).forEach(function (el) {
          ['placeholder', 'title', 'aria-label', 'alt'].forEach(function (attr) {
            var v = el.getAttribute(attr);
            if (v) fn(el, attr, v);
          });
        });
      } catch (e) {}
    });
  }

  function applyTranslations() {
    var lang = getLang();
    if (lang === DEFAULT_LANG) return; // nothing to do for English

    walkTextNodes(document.body, function (node) {
      var original = node.nodeValue;
      var normalized = original.replace(/\s+/g, ' ').trim();
      if (!normalized) return;
      // Try exact match first
      var translated = t(normalized);
      if (translated === normalized) {
        // Try suffix/prefix matches (e.g. "Using as +91 83700 30184")
        var m;
        if ((m = normalized.match(/^(Using as\s+)(.+)$/))) {
          translated = t('Using as') + ' ' + m[2];
        } else if ((m = normalized.match(/^(Resend OTP in\s+)(\d+s?)$/))) {
          translated = t('Resend OTP in 1s').replace('1s', m[2]);
        } else if ((m = normalized.match(/^(Timeout in\s+)(.+)$/))) {
          translated = t('Timeout in 2:30 mins').replace('2:30 mins', m[2]);
        } else if ((m = normalized.match(/^(Pay ₹[\d,]+ now, rest on delivery)$/))) {
          // already handled by exact-match STR if amount matches
        } else if ((m = normalized.match(/^Pay (₹[\d,]+) now, rest on delivery$/))) {
          translated = t('Pay ₹8,699 now, rest on delivery').replace('₹8,699', m[1]);
        } else if ((m = normalized.match(/^(Retry payment of\s+)(.+?)(\s+with)$/))) {
          translated = t('Retry payment of ₹29,500 with').replace('₹29,500', m[2]);
        }
      }
      if (translated && translated !== normalized) {
        // Preserve surrounding whitespace if present
        var leading = original.match(/^\s*/)[0];
        var trailing = original.match(/\s*$/)[0];
        node.nodeValue = leading + translated + trailing;
      }
    });

    walkAttributes(document.body, function (el, attr, v) {
      var normalized = v.trim();
      var translated = t(normalized);
      if (translated !== normalized) {
        el.setAttribute(attr, translated);
      }
    });

    // Mark document as translated so a future re-apply doesn't double-translate
    document.documentElement.setAttribute('data-rzp-i18n', lang);
  }

  /* ------------------------------------------------------------------ *
   * Language picker (bottom sheet — slides up to 70% viewport height)
   * ------------------------------------------------------------------ */
  var SHEET_ID = 'rzp-i18n-sheet';

  function getSheet() {
    return document.getElementById(SHEET_ID);
  }

  function buildSheet() {
    var existing = getSheet();
    if (existing) return existing;

    var sheet = document.createElement('div');
    sheet.id = SHEET_ID;
    sheet.setAttribute('data-rzp-i18n', '1');

    var current = getLang();
    var items = LANGS.map(function (l) {
      var sel = l.code === current ? ' selected' : '';
      return [
        '<button type="button" class="rzp-i18n-lang-item', sel, '" data-code="', l.code, '" data-testid="rzp-i18n-lang-', l.code, '">',
          '<span class="rzp-i18n-flag">', l.flag, '</span>',
          '<span class="rzp-i18n-names">',
            '<span class="rzp-i18n-native">', l.native, '</span>',
            '<span class="rzp-i18n-en">', l.name, '</span>',
          '</span>',
          '<span class="rzp-i18n-check">', checkSvg(), '</span>',
        '</button>'
      ].join('');
    }).join('');

    sheet.innerHTML = [
      '<div class="rzp-i18n-overlay"></div>',
      '<div class="rzp-i18n-sheet" role="dialog" aria-modal="true" aria-label="Select language">',
        '<div class="rzp-i18n-handle"></div>',
        '<div class="rzp-i18n-header">',
          '<span>Select a language</span>',
          '<button type="button" class="rzp-i18n-close" aria-label="Close">×</button>',
        '</div>',
        '<div class="rzp-i18n-search">',
          '<input type="text" placeholder="Search language" class="rzp-i18n-search-input" autocomplete="off" />',
        '</div>',
        '<div class="rzp-i18n-list">', items, '</div>',
      '</div>'
    ].join('');

    injectSheetStyles();
    document.body.appendChild(sheet);

    // Wire events
    var overlay = sheet.querySelector('.rzp-i18n-overlay');
    var closeBtn = sheet.querySelector('.rzp-i18n-close');
    overlay.addEventListener('click', close);
    closeBtn.addEventListener('click', close);

    var list = sheet.querySelector('.rzp-i18n-list');
    list.addEventListener('click', function (e) {
      var btn = e.target.closest('.rzp-i18n-lang-item');
      if (!btn) return;
      var code = btn.getAttribute('data-code');
      setLang(code);
      // Update selected state in UI
      list.querySelectorAll('.rzp-i18n-lang-item').forEach(function (b) {
        b.classList.toggle('selected', b.getAttribute('data-code') === code);
      });
      // Apply translations on this page immediately
      applyTranslations();
      // Notify parent so other iframes can re-render (they will read from localStorage on next load,
      // but we also postMessage for live refresh)
      try {
        parent.postMessage({ type: 'rzp-i18n-lang-changed', lang: code }, '*');
      } catch (e) {}
      // Close after a short delay for visual feedback
      setTimeout(close, 200);
    });

    // Search filter
    var searchInput = sheet.querySelector('.rzp-i18n-search-input');
    searchInput.addEventListener('input', function (e) {
      var q = e.target.value.toLowerCase().trim();
      list.querySelectorAll('.rzp-i18n-lang-item').forEach(function (btn) {
        var code = btn.getAttribute('data-code');
        var lang = LANGS.find(function (l) { return l.code === code; });
        if (!lang) return;
        var hay = (lang.name + ' ' + lang.native + ' ' + lang.code).toLowerCase();
        btn.style.display = hay.indexOf(q) !== -1 ? '' : 'none';
      });
    });

    return sheet;
  }

  function checkSvg() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function open() {
    var sheet = buildSheet();
    // Force reflow so transition runs
    void sheet.offsetWidth;
    sheet.classList.add('rzp-i18n-open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    var sheet = getSheet();
    if (!sheet) return;
    sheet.classList.remove('rzp-i18n-open');
    document.body.style.overflow = '';
    // Restore English text? No — keep applied translations until user picks again.
  }

  function injectSheetStyles() {
    if (document.getElementById('rzp-i18n-styles')) return;
    var s = document.createElement('style');
    s.id = 'rzp-i18n-styles';
    s.textContent = [
      '#' + SHEET_ID + ' { position: fixed; inset: 0; z-index: 99999; pointer-events: none; visibility: hidden; }',
      '#' + SHEET_ID + '.rzp-i18n-open { pointer-events: auto; visibility: visible; }',
      '#' + SHEET_ID + ' .rzp-i18n-overlay { position: absolute; inset: 0; background: rgba(15,24,36,0); transition: background 250ms ease; }',
      '#' + SHEET_ID + '.rzp-i18n-open .rzp-i18n-overlay { background: rgba(15,24,36,0.45); }',
      '#' + SHEET_ID + ' .rzp-i18n-sheet {',
        'position: absolute; left: 0; right: 0; bottom: 0;',
        'height: 70vh; max-height: 70vh; overflow: hidden;',
        'background: #ffffff; color: #0f1828;',
        'border-top-left-radius: 18px; border-top-right-radius: 18px;',
        'box-shadow: 0 -8px 32px rgba(15,24,36,0.18);',
        'display: flex; flex-direction: column;',
        'transform: translateY(100%);',
        'transition: transform 320ms cubic-bezier(0.22, 0.61, 0.36, 1);',
        'pointer-events: auto;',
      '}',
      '#' + SHEET_ID + '.rzp-i18n-open .rzp-i18n-sheet { transform: translateY(0); }',
      '#' + SHEET_ID + ' .rzp-i18n-handle {',
        'width: 36px; height: 4px; border-radius: 999px; background: #d6dde6;',
        'margin: 8px auto 0; flex-shrink: 0;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-header {',
        'display: flex; align-items: center; justify-content: space-between;',
        'padding: 12px 18px 6px; font-size: 16px; font-weight: 600;',
        'font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-close {',
        'background: transparent; border: 0; color: #6b7785; font-size: 24px; line-height: 1;',
        'cursor: pointer; padding: 4px 8px; border-radius: 8px;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-close:hover { background: #f1f4f8; color: #0f1828; }',
      '#' + SHEET_ID + ' .rzp-i18n-search { padding: 6px 18px 10px; flex-shrink: 0; }',
      '#' + SHEET_ID + ' .rzp-i18n-search-input {',
        'width: 100%; height: 38px; box-sizing: border-box;',
        'padding: 0 14px; border: 1px solid #d6dde6; border-radius: 10px;',
        'font-size: 14px; outline: none; transition: border-color 150ms, box-shadow 150ms;',
        'font-family: inherit; color: #0f1828; background: #f7f9fb;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-search-input:focus {',
        'border-color: #2950da; box-shadow: 0 0 0 3px rgba(41,80,218,0.12); background: #ffffff;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-list {',
        'flex: 1; overflow-y: auto; padding: 4px 8px 16px;',
        '-webkit-overflow-scrolling: touch;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-lang-item {',
        'display: flex; align-items: center; gap: 12px; width: 100%;',
        'padding: 10px 12px; border: 0; background: transparent; cursor: pointer;',
        'text-align: left; border-radius: 10px; transition: background 120ms;',
        'font-family: inherit;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-lang-item:hover { background: #f1f4f8; }',
      '#' + SHEET_ID + ' .rzp-i18n-lang-item.selected { background: rgba(41,80,218,0.08); }',
      '#' + SHEET_ID + ' .rzp-i18n-flag {',
        'width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;',
        'font-size: 22px; flex-shrink: 0; line-height: 1;',
      '}',
      '#' + SHEET_ID + ' .rzp-i18n-names { display: flex; flex-direction: column; flex: 1; min-width: 0; }',
      '#' + SHEET_ID + ' .rzp-i18n-native { font-size: 15px; font-weight: 500; color: #0f1828; line-height: 1.3; }',
      '#' + SHEET_ID + ' .rzp-i18n-en { font-size: 12px; color: #6b7785; line-height: 1.3; margin-top: 2px; }',
      '#' + SHEET_ID + ' .rzp-i18n-check { width: 18px; height: 18px; color: #2950da; opacity: 0; flex-shrink: 0; }',
      '#' + SHEET_ID + ' .rzp-i18n-lang-item.selected .rzp-i18n-check { opacity: 1; }',
      // RTL support for Arabic / Hebrew / Persian
      '#' + SHEET_ID + '[dir="rtl"] .rzp-i18n-lang-item { text-align: right; flex-direction: row-reverse; }',
      // The translate icon button itself (when injected as new button)
      '.rzp-i18n-trigger {',
        'display: inline-flex; align-items: center; justify-content: center;',
        'width: 32px; height: 32px; border-radius: 10px; border: 0;',
        'background: rgba(41,80,218,0.10); color: #2950da; cursor: pointer;',
        'transition: background 150ms, transform 120ms; padding: 0;',
      '}',
      '.rzp-i18n-trigger:hover { background: rgba(41,80,218,0.18); }',
      '.rzp-i18n-trigger:active { transform: scale(0.94); }',
      '.rzp-i18n-trigger svg { width: 18px; height: 18px; }'
    ].join('\n');
    document.head.appendChild(s);
  }

  function buildTriggerButton() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'rzp-i18n-trigger';
    btn.setAttribute('data-testid', 'rzp-i18n-trigger');
    btn.setAttribute('title', 'Translate');
    btn.setAttribute('aria-label', 'Translate');
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14M9 4v4m5 0c0 4-2 7-6 9m-3-7c0 4 3 7 6 8m1-9l5 9m-2-4h-3"/></svg>';
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      open();
    });
    return btn;
  }

  /* ------------------------------------------------------------------ *
   * Init
   * ------------------------------------------------------------------ */
  function init(opts) {
    opts = opts || {};

    // Apply translations on this page (deferred to DOM ready)
    function apply() { applyTranslations(); }
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', apply);
    } else {
      apply();
    }

    // Bind the translate icon — either:
    //   1. Make the existing [data-testid="account-menu-btn"] open the picker, OR
    //   2. Inject a new dedicated translate button next to it.
    // The existing account-menu-btn already has the Razorpay "A 文" language icon,
    // so we hijack its click to open our picker.
    if (opts.bindButton) {
      var attach = function () {
        // 1. Hijack existing account-menu-btn click
        var existing = document.querySelector('[data-testid="account-menu-btn"]');
        if (existing && !existing.__rzpI18nBound) {
          existing.__rzpI18nBound = true;
          existing.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            open();
          }, true);
        }
        // 2. Also inject a dedicated visible translate icon next to it for clarity
        if (existing && existing.parentElement && !existing.parentElement.querySelector('.rzp-i18n-trigger')) {
          var trigger = buildTriggerButton();
          existing.parentElement.insertBefore(trigger, existing);
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attach);
      } else {
        attach();
      }
    }

    // Live-refresh: when language is changed in another iframe, re-translate this iframe
    window.addEventListener('message', function (e) {
      if (!e || !e.data) return;
      if (e.data.type === 'rzp-i18n-lang-changed') {
        applyTranslations();
      }
    });

    // Re-apply when this iframe receives focus (cheap re-translation, idempotent)
    window.addEventListener('focus', apply, { passive: true });
  }

  // Expose
  window.RZP_I18N = {
    init: init,
    open: open,
    close: close,
    apply: applyTranslations,
    t: t,
    getLang: getLang,
    setLang: setLang,
    LANGS: LANGS
  };
})();
