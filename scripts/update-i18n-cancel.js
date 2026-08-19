#!/usr/bin/env python3
"""
Add 4 new translation entries to rzp-i18n.js for the new Cancel Payment popup.
Replaces the 3 old cancel-transaction strings with the new Razorpay source UI strings.
"""
import re

I18N_FILE = '/home/z/my-project/public/rzp-i18n.js'

# New translations for the 4 new strings
# Format: { 'lang_code': 'translation', ... }
# Languages must match the existing LANGS list in rzp-i18n.js

CANCEL_PAYMENT = {
    'en': 'Cancel Payment',
    'hi': 'भुगतान रद्द करें',
    'bn': 'পেমেন্ট বাতিল করুন',
    'te': 'చెల్లింప రద్దు చేయండి',
    'mr': 'पेमेंट रद्द करा',
    'ta': 'கட்டணத்தை ரத்து செய்',
    'gu': 'ચુકવણી રદ કરો',
    'kn': 'ಪಾವತಿ ರದ್ದುಗೊಳಿಸಿ',
    'ml': 'പേയ്മെന്റ് റദ്ദാക്കുക',
    'pa': 'ਭੁਗਤਾਨ ਰੱਦ ਕਰੋ',
    'ur': 'ادائیگی منسوخ کریں',
    'or': 'ଦେୟ ବାତିଲ କରନ୍ତୁ',
    'as': 'পেমেণ্ট বাতিল কৰক',
    'es': 'Cancelar pago',
    'fr': 'Annuler le paiement',
    'de': 'Zahlung abbrechen',
    'it': 'Annulla pagamento',
    'pt': 'Cancelar pagamento',
    'ru': 'Отменить платеж',
    'uk': 'Скасувати платіж',
    'pl': 'Anuluj płatność',
    'nl': 'Betaling annuleren',
    'sv': 'Avbryt betalning',
    'da': 'Annullér betaling',
    'fi': 'Peruuta maksu',
    'no': 'Avbryt betaling',
    'cs': 'Zrušit platbu',
    'sk': 'Zrušiť platbu',
    'ro': 'Anulează plata',
    'hu': 'Fizetés megszakítása',
    'el': 'Ακύρωση πληρωμής',
    'tr': 'Ödemeyi iptal et',
    'ar': 'إلغاء الدفع',
    'he': 'בטל תשלום',
    'fa': 'لغو پرداخت',
    'ja': '支払いをキャンセル',
    'ko': '결제 취소',
    'zh': '取消支付',
    'zh-TW': '取消付款',
    'th': 'ยกเลิกการชำระเงิน',
    'vi': 'Hủy thanh toán',
    'id': 'Batalkan pembayaran',
    'ms': 'Batalkan pembayaran',
    'tl': 'Kanselahin ang pagbabayad',
    'my': 'ငွေပေးချေမှု ပယ်ဖျက်ပါ',
    'km': 'បោះបង់ការបង់ប្រាក់',
    'lo': 'ຍົກເລີກການຊຳລະ',
    'si': 'ගෙවීම අවලංගු කරන්න',
    'ne': 'भुक्तानी रद्द गर्नुहोस्',
    'sw': 'Futa malipo',
    'af': 'Kanselleer betaling',
}

CANCEL_SUBTITLE = {
    'en': 'Your payment is ongoing. Are you sure you want to cancel the payment?',
    'hi': 'आपका भुगतान जारी है। क्या आप वाकई भुगतान रद्द करना चाहते हैं?',
    'bn': 'আপনার পেমেন্ট চলছে। আপনি কি নিশ্চিত যে পেমেন্ট বাতিল করতে চান?',
    'te': 'మీ చెల్లింప జరుగుతోంది. మీరు ఖచితంగా చెల్లింప రద్దు చేయాలనుకుంటున్నారా?',
    'mr': 'तुमची पेमेंट सुरू आहे. तुम्हाला नक्की पेमेंट रद्द करायचे आहे का?',
    'ta': 'உங்கள் கட்டணம் நடைபெறுகிறது. கட்டணத்தை நிச்சயமாக ரத்து செய்ய விரும்புகிறீர்களா?',
    'gu': 'તમારી ચુકવણી ચાલુ છે. શું તમે ખરેખર ચુકવણી રદ કરવા માંગો છો?',
    'kn': 'ನಿಮ್ಮ ಪಾವತಿ ಪ್ರಗತಿಯಲ್ಲಿದೆ. ನೀವು ಖಂಡಿತ ಪಾವತಿ ರದ್ದುಗೊಳಿಸಲು ಬಯಸುವಿರಾ?',
    'ml': 'നിങ്ങളുടെ പേയ്മെന്റ് പുരോഗമിക്കുകയാണ്. നിങ്ങൾക്ക് തീർച്ചയായും പേയ്മെന്റ് റദ്ദാക്കണമെന്ന് ഉറപ്പാണോ?',
    'pa': 'ਤੁਹਾਡਾ ਭੁਗਤਾਨ ਜਾਰੀ ਹੈ। ਕੀ ਤੁਸੀਂ ਯਕੀਨਨ ਭੁਗਤਾਨ ਰੱਦ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?',
    'ur': 'آپ کی ادائیگی جاری ہے۔ کیا آپ واقعی ادائیگی منسوخ کرنا چاہتے ہیں؟',
    'or': 'ଆପଣଙ୍କର ଦେୟ ଚାଲୁଅଛି। ଆପଣ ନିଶ୍ଚିତ ଦେୟ ବାତିଲ କରିବାକୁ ଚାହୁଁଛନ୍ତି କି?',
    'as': 'আপোনাৰ পেমেণ্ট চলি আছে। আপুনি নিশ্চিতভাৱে পেমেণ্ট বাতিল কৰিব বিচাৰে নেকি?',
    'es': 'Su pago está en proceso. ¿Está seguro de que desea cancelar el pago?',
    'fr': 'Votre paiement est en cours. Êtes-vous sûr de vouloir annuler le paiement ?',
    'de': 'Ihre Zahlung wird gerade verarbeitet. Sind Sie sicher, dass Sie die Zahlung abbrechen möchten?',
    'it': 'Il tuo pagamento è in corso. Sei sicuro di voler annullare il pagamento?',
    'pt': 'Seu pagamento está em andamento. Tem certeza de que deseja cancelar o pagamento?',
    'ru': 'Ваш платеж обрабатывается. Вы уверены, что хотите отменить платеж?',
    'uk': 'Ваш платіж обробляється. Ви впевнені, що хочете скасувати платіж?',
    'pl': 'Twoja płatność jest w toku. Czy na pewno chcesz anulować płatność?',
    'nl': 'Uw betaling wordt verwerkt. Weet u zeker dat u de betaling wilt annuleren?',
    'sv': 'Din betalning pågår. Är du säker på att du vill avbryta betalningen?',
    'da': 'Din betaling er i gang. Er du sikker på, at du vil annullere betalingen?',
    'fi': 'Maksusi on käynnissä. Oletko varma, että haluat peruuttaa maksun?',
    'no': 'Betalingen din pågår. Er du sikker på at du vil avbryte betalingen?',
    'cs': 'Vaše platba se zpracovává. Opravdu chcete zrušit platbu?',
    'sk': 'Vaša platba sa spracováva. Naozaj chcete zrušiť platbu?',
    'ro': 'Plata dumneavoastră este în curs. Sunteți sigur că doriți să anulați plata?',
    'hu': 'A fizetés feldolgozás alatt áll. Biztosan meg akarja szakítani a fizetést?',
    'el': 'Η πληρωμή σας βρίσκεται σε εξέλιξη. Είστε σίγουροι ότι θέλετε να ακυρώσετε την πληρωμή;',
    'tr': 'Ödemeniz devam ediyor. Ödemeyi iptal etmek istediğinizden emin misiniz?',
    'ar': 'الدفع الخاص بك قيد المعالجة. هل أنت متأكد من أنك تريد إلغاء الدفع؟',
    'he': 'התשלום שלך בתהליך. האם אתה בטוח שברצונך לבטל את התשלום?',
    'fa': 'پرداخت شما در حال پردازش است. آیا مطمئن هستید که می‌خواهید پرداخت را لغو کنید؟',
    'ja': 'お支払いは処理中です。支払いをキャンセルしてもよろしいですか？',
    'ko': '결제가 진행 중입니다. 결제를 취소하시겠습니까?',
    'zh': '您的付款正在处理中。您确定要取消付款吗？',
    'zh-TW': '您的付款正在處理中。您確定要取消付款嗎？',
    'th': 'การชำระเงินของคุณกำลังดำเนินการอยู่ คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการชำระเงิน?',
    'vi': 'Thanh toán của bạn đang được xử lý. Bạn có chắc chắn muốn hủy thanh toán không?',
    'id': 'Pembayaran Anda sedang diproses. Apakah Anda yakin ingin membatalkan pembayaran?',
    'ms': 'Pembayaran anda sedang diproses. Adakah anda pasti mahu membatalkan pembayaran?',
    'tl': 'Ang iyong pagbabayad ay isinasagawa. Sigurado ka bang gusto mong kanselahin ang pagbabayad?',
    'my': 'သင့်ငွေပေးချေမှု လုပ်ဆောင်နေသည်။ ငွေပေးချေမှုကို ဆက်လက် ပယ်ဖျက်လိုသည်မှာ သေချာပါသလား?',
    'km': 'ការបង់ប្រាក់របស់អ្នកកំពុងដំណើរការ។ តើអ្នកប្រាកដទេថាចង់បោះបង់ការបង់ប្រាក់?',
    'lo': 'ການຊຳລະເງິນຂອງທ່ານກຳລັງດຳເນີນຢູ່. ແມ່ນແທ້ບໍ່ທີ່ທ່ານຕ້ອງການຍົກເລີກການຊຳລະ?',
    'si': 'ඔබේ ගෙවීම සිදුවෙමින් පවතී. ඔබට විශ්වාසද ගෙවීම අවලංගු කිරීමට අවශ්‍ය බව?',
    'ne': 'तपाईंको भुक्तानी प्रक्रिया भइरहेको छ। के तपाईं निश्चित रूपमा भुक्तानी रद्द गर्न चाहनुहुन्छ?',
    'sw': 'Malipo yako yanaendelea. Je, una uhakika unataka kufuta malipo?',
    'af': 'Jou betaling word verwerk. Is jy seker jy wil die betaling kanselleer?',
}

NO_WAIT = {
    'en': 'No, wait',
    'hi': 'नहीं, रुकिए',
    'bn': 'না, অপেক্ষা করুন',
    'te': 'లేదు, ఆగండి',
    'mr': 'नाही, थांबा',
    'ta': 'இல்லை, காத்திருங்கள்',
    'gu': 'ના, રોકાઓ',
    'kn': 'ಇಲ್ಲ, ನಿಲ್ಲಿ',
    'ml': 'ഇല്ല, കാത്തിരിക്കൂ',
    'pa': 'ਨਹੀਂ, ਉਡੀਕ ਕਰੋ',
    'ur': 'نہیں، انتظار کریں',
    'or': 'ନାଁ, ଅପେକ୍ଷା କରନ୍ତୁ',
    'as': 'নাহয়, অপেক্ষা কৰক',
    'es': 'No, esperar',
    'fr': 'Non, attendre',
    'de': 'Nein, warten',
    'it': 'No, aspetta',
    'pt': 'Não, esperar',
    'ru': 'Нет, подождать',
    'uk': 'Ні, зачекати',
    'pl': 'Nie, czekać',
    'nl': 'Nee, wachten',
    'sv': 'Nej, vänta',
    'da': 'Nej, vent',
    'fi': 'Ei, odota',
    'no': 'Nei, vent',
    'cs': 'Ne, počkat',
    'sk': 'Nie, počkať',
    'ro': 'Nu, așteaptă',
    'hu': 'Nem, várjon',
    'el': 'Όχι, περίμενε',
    'tr': 'Hayır, bekle',
    'ar': 'لا، انتظر',
    'he': 'לא, חכה',
    'fa': 'خیر، صبر کنید',
    'ja': 'いいえ、待って',
    'ko': '아니오, 기다리세요',
    'zh': '不，等等',
    'zh-TW': '不，等等',
    'th': 'ไม่ รอสักครู่',
    'vi': 'Không, đợi đã',
    'id': 'Tidak, tunggu',
    'ms': 'Tidak, tunggu',
    'tl': 'Hindi, maghintay',
    'my': 'မဟုတ်ပါ၊ စောင့်ပါ',
    'km': 'ទេ រង់ចាំ',
    'lo': 'ບໍ່ ລໍຖ້າ',
    'si': 'නැහැ රැඳී සිටින්න',
    'ne': 'होइन पर्खनुहोस्',
    'sw': 'Hapana, subiri',
    'af': 'Nee, wag',
}

YES_CANCEL = {
    'en': 'Yes, Cancel',
    'hi': 'हां, रद्द करें',
    'bn': 'হ্যাঁ, বাতিল করুন',
    'te': 'అవును, రద్దు చేయండి',
    'mr': 'होय, रद्द करा',
    'ta': 'ஆமாம், ரத்து செய்',
    'gu': 'હા, રદ કરો',
    'kn': 'ಹಾಗು, ರದ್ದುಗೊಳಿಸಿ',
    'ml': 'അതെ, റദ്ദാക്കുക',
    'pa': 'ਹਾਂ, ਰੱਦ ਕਰੋ',
    'ur': 'ہاں، منسوخ کریں',
    'or': 'ହଁ ବାତିଲ କରନ୍ତୁ',
    'as': 'হয় বাতিল কৰক',
    'es': 'Sí, cancelar',
    'fr': 'Oui, annuler',
    'de': 'Ja, abbrechen',
    'it': 'Sì, annulla',
    'pt': 'Sim, cancelar',
    'ru': 'Да, отменить',
    'uk': 'Так, скасувати',
    'pl': 'Tak, anuluj',
    'nl': 'Ja, annuleren',
    'sv': 'Ja, avbryt',
    'da': 'Ja, annullér',
    'fi': 'Kyllä, peruuta',
    'no': 'Ja, avbryt',
    'cs': 'Ano, zrušit',
    'sk': 'Áno, zrušiť',
    'ro': 'Da, anulează',
    'hu': 'Igen, megszakít',
    'el': 'Ναι, ακύρωση',
    'tr': 'Evet, iptal et',
    'ar': 'نعم، إلغاء',
    'he': 'כן, בטל',
    'fa': 'بله، لغو',
    'ja': 'はい、キャンセル',
    'ko': '예, 취소',
    'zh': '是，取消',
    'zh-TW': '是，取消',
    'th': 'ใช่ ยกเลิก',
    'vi': 'Có, hủy',
    'id': 'Ya, batalkan',
    'ms': 'Ya, batalkan',
    'tl': 'Oo, kanselahin',
    'my': 'ဟုတ်ကဲ့ ပယ်ဖျက်ပါ',
    'km': 'បាទ/ចាស បោះបង់',
    'lo': 'ແມ່ນ ຍົກເລີກ',
    'si': 'ඔව් අවලංගු කරන්න',
    'ne': 'हो रद्द गर्नुहोस्',
    'sw': 'Ndiyo, futa',
    'af': 'Ja, kanselleer',
}

# Read the file
with open(I18N_FILE, 'r', encoding='utf-8') as f:
    content = f.read()

# Build the 4 new entries as JS source
def format_entry(en_str, translations):
    """Format a translation entry as a JS source line."""
    pairs = []
    for lang, val in translations.items():
        # Escape single quotes in value
        escaped = val.replace("'", "\\'")
        pairs.append(f"{lang}:'{escaped}'")
    return f"    '{en_str}': {{ {','.join(pairs)} }},\n"

new_entries = ""
new_entries += format_entry('Cancel Payment', CANCEL_PAYMENT)
new_entries += format_entry('Your payment is ongoing. Are you sure you want to cancel the payment?', CANCEL_SUBTITLE)
new_entries += format_entry('No, wait', NO_WAIT)
new_entries += format_entry('Yes, Cancel', YES_CANCEL)

# Find the old 3 entries and replace them with the 4 new entries
# Old entries start with: 'Do you want to cancel this transaction?':
# and end before: "Pay on bank's page":

# Use regex to find the 3 old entries (they're on 3 consecutive lines)
old_pattern = r"    'Do you want to cancel this transaction\?': \{[^}]*\},\n    'No, continue payment': \{[^}]*\},\n    'Yes, cancel payment':  \{[^}]*\},\n"

if re.search(old_pattern, content):
    content = re.sub(old_pattern, new_entries, content)
    print("Replaced 3 old cancel-transaction strings with 4 new Cancel Payment strings")
else:
    print("ERROR: Could not find the 3 old cancel-transaction strings to replace")
    # Fallback: just insert the new entries before "Pay on bank's page"
    insert_before = "    \"Pay on bank's page\":"
    if insert_before in content:
        content = content.replace(insert_before, new_entries + insert_before)
        print("Inserted 4 new Cancel Payment strings before 'Pay on bank\\'s page'")

# Write back
with open(I18N_FILE, 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Updated {I18N_FILE}")
