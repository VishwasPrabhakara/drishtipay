import { DemoScenario } from "./types";

export const EXPANDED_SCENARIOS: DemoScenario[] = [
  {
    id: "wrong-amount",
    titleEN: "Wrong Amount (Chai Overcharge)",
    titleHI: "गलत राशि (चाय की दुकान पर अधिक बिल)",
    titleKN: "ತಪ್ಪು ಮೊತ್ತ (ಟೀ ಅಂಗಡಿ ಹೆಚ್ಚಿನ ಬಿಲ್)",
    titleTA: "தவறான தொகை (டீ கடை கூடுதல் கட்டணம்)",
    titleTE: "తప్పు మొత్తం (టీ కొట్టు వద్ద అదనపు వసూలు)",
    titleMR: "चुकीची रक्कम (चहाच्या टपरीवर जादा रक्कम)",
    titleBN: "ভুল পরিমাণ (চায়ের দোকানে অতিরিক্ত বিল)",
    titleGU: "ખોટી રકમ (ચાની કીટલી પર વધુ બિલ)",
    titleML: "തെറ്റായ തുക (ചായക്കടയിലെ അമിത ബില്ല്)",
    descriptionEN: "Expected ₹80 for tea, but the screen requests ₹800. Severe 10x overcharge risk.",
    descriptionHI: "चाय के लिए ₹80 देने थे, लेकिन स्क्रीन पर ₹800 मांगे जा रहे हैं। 10 गुना नुकसान का खतरा।",
    descriptionKN: "ಟೀಗೆ ₹80 ಪಾವತಿಸಬೇಕಿತ್ತು, ಆದರೆ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ₹800 ತೋರಿಸುತ್ತಿದೆ. 10 ಪಟ್ಟು ನಷ್ಟದ ಅಪಾಯ.",
    descriptionTA: "டீக்கு ₹80 செலுத்த வேண்டும், ஆனால் ஸ்கிரீனில் ₹800 கேட்கப்படுகிறது. 10 மடங்கு கூடுதல் கட்டண அபாயம்.",
    descriptionTE: "టీ కోసం ₹80 చెల్లించాల్సి ఉండగా, స్క్రీన్‌పై ₹800 అడుగుతున్నారు. 10 రెట్లు నష్టపోయే ప్రమాదం.",
    descriptionMR: "चहासाठी ₹८० देय असताना स्क्रीनवर ₹८०० आकारले जात आहेत. १० पट जादा नुकसानीचा धोका.",
    descriptionBN: "চায়ের জন্য ৮০ টাকা দেওয়ার কথা, কিন্তু স্ক্রীনে ৮০০ টাকা চাওয়া হচ্ছে। ১০ গুণ বেশি ক্ষতির ঝুঁকি।",
    descriptionGU: "ચા માટે ₹૮૦ ચૂકવવાના હતા, પરંતુ સ્ક્રીન પર ₹૮૦૦ માંગવામાં આવ્યા છે. ૧૦ ગણો મોટો ફ્રોડ.",
    descriptionML: "ചായയ്ക്ക് 80 രൂപ നൽകേണ്ട സ്ഥാനത്ത് സ്ക്രീനിൽ 800 രൂപ ആവശ്യപ്പെടുന്നു. 10 മടങ്ങ് നഷ്ടസാധ്യത.",
    intendedAmount: 80,
    intendedRecipient: "Chai Tapri",
    imageUrl: "wrong_amount_ui_preset",
    mockResult: {
      risk: "DANGER",
      paymentIntent: "Pay ₹80 at Chai Tapri",
      expectedAmount: 80,
      detectedAmount: 800,
      merchantName: "Chai Tapri",
      qrOwner: "Chai Tapri",
      trustChainStatus: {
        intentOk: true,
        shopOk: true,
        qrOk: true,
        amountOk: false,
        pinOk: false,
        guardianConnected: true
      },
      scamPattern: "10x Overcharge / Typo Exploitation",
      confidence: 98,
      scores: {
        amountRisk: 95,
        merchantRisk: 10,
        pinRisk: 90,
        scamRisk: 80,
        confidenceRisk: 5
      },
      // English
      spokenAlertEN: "Danger! You expected to pay 80 rupees, but the screen requests 800 rupees. This is 10 times more! Stop immediately. Do not enter your UPI PIN. Ask the shopkeeper to correct the bill.",
      nextActionEN: "🛑 STOP! DO NOT ENTER UPI PIN. Ask shopkeeper to reset QR to ₹80.",
      guardianAlertTextEN: "DrishtiPay Warning: Relative blocked from paying ₹800 instead of ₹80 at Chai Tapri.",
      reportSummaryEN: "Prevented ₹720 excess payment at Chai Tapri. Flagged as severe amount discrepancy.",

      // Hindi
      spokenAlertHI: "खतरा! आप अस्सी रुपये देना चाहते थे, लेकिन स्क्रीन पर आठ सौ रुपये मांगे जा रहे हैं। यह दस गुना अधिक है! तुरंत रुकें। अपना यूपीआई पिन बिल्कुल न डालें। दुकानदार से कहें कि राशि ठीक करे।",
      nextActionHI: "🛑 रुकें! यूपीआई पिन न डालें। दुकानदार से राशि ₹80 करने को कहें।",
      guardianAlertTextHI: "दृष्टिपे चेतावनी: आपके संबंधी को चाय की दुकान पर ₹80 के बजाय ₹800 का भुगतान करने से रोका गया।",
      reportSummaryHI: "चाय की दुकान पर ₹720 की अतिरिक्त चपत बचाई गई। इसे गलत राशि दर्ज होने के रूप में दर्ज किया गया है।",

      // Kannada
      spokenAlertKN: "ಅಪಾಯ! ನೀವು ಎಂಬತ್ತು ರೂಪಾಯಿ ಪಾವತಿಸಲು ಬಯಸಿದ್ದೀರಿ, ಆದರೆ ಸ್ಕ್ರೀನ್‌ನಲ್ಲಿ ಎಂಟುನೂರು ರೂಪಾಯಿ ತೋರಿಸುತ್ತಿದೆ. ಇದು ಹತ್ತು ಪಟ್ಟು ಹೆಚ್ಚು! ತಕ್ಷಣವೇ ನಿಲ್ಲಿಸಿ. ನಿಮ್ಮ ಯುಪಿಐ ಪಿನ್ ಹಾಕಬೇಡಿ. ಅಂಗಡಿಯವರ ಬಳಿ ಮೊತ್ತ ಸರಿಪಡಿಸಲು ಹೇಳಿ.",
      nextActionKN: "🛑 ನಿಲ್ಲಿಸಿ! ಯುಪಿಐ ಪಿನ್ ಹಾಕಬೇಡಿ. ಅಂಗಡಿಯವರ ಬಳಿ ಮೊತ್ತವನ್ನು ₹80 ಗೆ ಸರಿಪಡಿಸಲು ಹೇಳಿ.",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ ಸಂಬಂಧಿಕರು ಟೀ ಅಂಗಡಿಯಲ್ಲಿ ₹80 ರ ಬದಲು ₹800 ಪಾವತಿಸುವುದನ್ನು ತಡೆಯಲಾಗಿದೆ.",
      reportSummaryKN: "ಟೀ ಅಂಗಡಿಯಲ್ಲಿ ₹720 ಹೆಚ್ಚುವರಿ ನಷ್ಟ ತಪ್ಪಿಸಲಾಗಿದೆ. ಇದನ್ನು ತಪ್ಪು ಮೊತ್ತ ವಂಚನೆ ಎಂದು ದಾಖಲಿಸಲಾಗಿದೆ.",

      // Tamil
      spokenAlertTA: "ஆபத்து! நீங்கள் எண்பது ரூபாய் செலுத்த நினைத்தீர்கள், ஆனால் திரையில் எண்ணூறு ரூபாய் கேட்கப்படுகிறது. இது பத்து மடங்கு அதிகம்! உடனடியாக நிறுத்துங்கள். உங்கள் யுபிஐ பின்னை உள்ளிட வேண்டாம்.",
      nextActionTA: "🛑 நிறுத்துங்கள்! பின்னை உள்ளிட வேண்டாம். கடையின் உரிமையாளரிடம் தொகையை ₹80 ஆக மாற்றச் சொல்லுங்கள்.",
      guardianAlertTextTA: "திருஷ்டிபே எச்சரிக்கை: உங்கள் உறவினர் டீ கடையில் ₹80க்கு பதிலாக ₹800 செலுத்துவது தடுக்கப்பட்டது.",
      reportSummaryTA: "டீ கடையில் ₹720 கூடுதல் இழப்பு தடுக்கப்பட்டது. தவறான கட்டண முரண்பாடாக பதிவு செய்யப்பட்டுள்ளது.",

      // Telugu
      spokenAlertTE: "ప్రమాదం! మీరు ఎనభై రూపాయలు చెల్లించాలనుకున్నారు, కానీ స్క్రీన్‌పై ఎనిమిది వందల రూపాయలు ఉంది. ఇది పది రెట్లు ఎక్కువ! వెంటనే ఆపండి. మీ యుపిఐ పిన్ ఎంటర్ చేయకండి.",
      nextActionTE: "🛑 ఆపండి! యుపిఐ పిన్ ఎంటర్ చేయకండి. మొత్తాన్ని ₹80గా మార్చమని యజమానిని అడగండి.",
      guardianAlertTextTE: "దృష్టిపే హెచ్చరిక: మీ బంధువు టీ కొట్టు వద్ద ₹80 బదులు ₹800 చెల్లించకుండా సురక్షితంగా ఆపబడ్డారు.",
      reportSummaryTE: "టీ కొట్టు వద్ద ₹720 అదనపు నష్టాన్ని నివారించాము. మొత్తం వ్యత్యాసంగా నివేదించబడింది.",

      // Marathi
      spokenAlertMR: "धोका! तुम्ही ऐंशी रुपये देण्याची अपेक्षा करत होता, परंतु स्क्रीनवर आठशे रुपये दिसत आहेत. हे दहा पट जास्त आहे! लगेच थांबा. तुमचा UPI पिन टाकू नका.",
      nextActionMR: "🛑 थांबा! UPI PIN टाकू नका. दुकानदाराला रक्कम ₹८० दुरुस्त करण्यास सांगा.",
      guardianAlertTextMR: "DrishtiPay इशारा: नातेवाईकाला चहाच्या टपरीवर ₹८० ऐवजी ₹८०० देण्यापासून रोखले.",
      reportSummaryMR: "चहाच्या टपरीवर ₹७२० जास्तीचे पेमेंट वाचवले. चुकीची रक्कम म्हणून नोंदवली आहे.",

      // Bengali
      spokenAlertBN: "বিপদ! আপনি আশি টাকা দিতে চেয়েছিলেন, কিন্তু স্ক্রীনে আটশত টাকা চাওয়া হচ্ছে। এটি দশ গুণ বেশি! তৎক্ষণাৎ থামুন। আপনার UPI পিন দেবেন না। দোকানদারকে সংশোধন করতে বলুন।",
      nextActionBN: "🛑 থামুন! ইউপিআই পিন দেবেন না। দোকানদারকে পরিমাণটি ₹৮০ করতে বলুন।",
      guardianAlertTextBN: "দৃষ্টিপে সতর্কতা: আপনার আত্মীয়কে চায়ের দোকানে ৮০ টাকার বদলে ৮০০ টাকা দেওয়া থেকে বিরত রাখা হয়েছে।",
      reportSummaryBN: "চায়ের দোকানে ৭২০ টাকা অতিরিক্ত প্রদান প্রতিরোধ করা হয়েছে। ভুল পরিমাণের অমিল হিসেবে চিহ্নিত করা হয়েছে।",

      // Gujarati
      spokenAlertGU: "જોખમ! તમે એંસી રૂપિયા ચૂકવવા માંગતા હતા, પરંતુ સ્ક્રીન પર આઠસો રૂપિયા બતાવે છે. આ દસ ગણું વધારે છે! તરત અટકો. તમારો UPI પિન નાખશો નહીં.",
      nextActionGU: "🛑 અટકો! UPI PIN નાખશો નહીં. દુકાનદારને રકમ ₹૮૦ કરવા કહો.",
      guardianAlertTextGU: "દ્રષ્ટિપે ચેતવણી: સંબંધીને ચાની દુકાને ₹૮૦ ના બદલે ₹૮૦૦ ચૂકવતા અટકાવવામાં આવ્યા.",
      reportSummaryGU: "ચાની દુકાન પર ₹૭૨૦ નું વધારાનું પેમેન્ટ બચાવ્યું. રકમની ગંભીર અસમાનતા તરીકે ફ્લેગ કરાયું.",

      // Malayalam
      spokenAlertML: "അപകടം! നിങ്ങൾ എൺപത് രൂപ നൽകാനാണ് ഉദ്ദേശിച്ചത്, എന്നാൽ സ്ക്രീനിൽ കാണിക്കുന്നത് എണ്ണൂറ് രൂപയാണ്. ഇത് പത്ത് മടങ്ങ് കൂടുതലാണ്! ഉടൻ നിർത്തുക. നിങ്ങളുടെ യുപിഐ പിൻ നൽകരുത്.",
      nextActionML: "🛑 നിർത്തുക! യുപിഐ പിൻ നൽകരുത്. കടക്കാരനോട് തുക ₹80 ആക്കാൻ ആവശ്യപ്പെടുക.",
      guardianAlertTextML: "ദൃഷ്ടിപേ മുന്നറിയിപ്പ്: ചായക്കടയിൽ 80 രൂപയ്ക്ക് പകരം 800 രൂപ നൽകുന്നതിൽ നിന്നും ബന്ധുവിനെ തടഞ്ഞു.",
      reportSummaryML: "ചായക്കടയിൽ 720 രൂപ അധികമായി നഷ്ടപ്പെടുന്നത് ഒഴിവാക്കി. തെറ്റായ തുകയായി രേഖപ്പെടുത്തി."
    }
  },
  {
    id: "qr-mismatch",
    titleEN: "QR Mismatch (Spoofing Check)",
    titleHI: "क्यूआर गड़बड़ी (नकली क्यूआर जांच)",
    titleKN: "ಕ್ಯೂಆರ್ ಅಸಾಮರಸ್ಯ (ಸ್ಫೂಫಿಂಗ್ ತಪಾಸಣೆ)",
    titleTA: "க்யூஆர் முரண்பாடு (போலி க்யூஆர் சோதனை)",
    titleTE: "క్యూఆర్ తేడా (నకిలీ క్యూఆర్ గుర్తింపు)",
    titleMR: "QR विसंगती (बनावट क्यूआर तपासणी)",
    titleBN: "কিউআর অমিল (ভুয়ো কিউআর পরীক্ষা)",
    titleGU: "QR અસમાનતા (નકલી QR તપાસ)",
    titleML: "ക്യുആർ വ്യത്യാസം (വ്യാജ ക്യുആർ പരിശോധന)",
    descriptionEN: "Shop sign is 'Lakshmi Medicals', but QR owner name is 'Rahul Kumar'. Potential fraud swap.",
    descriptionHI: "दुकान का बोर्ड 'लक्ष्मी मेडिकल्स' है, लेकिन क्यूआर 'राहुल कुमार' का है। क्यूआर बदलने का फ्रॉड हो सकता है।",
    descriptionKN: "ಅಂಗಡಿ ಬೋರ್ಡ್ 'ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್', ಆದರೆ ಕ್ಯೂಆರ್ ಮಾಲೀಕ 'ರಾಹುಲ್ ಕುಮಾರ್'. ಕ್ಯೂಆರ್ ಬದಲಾವಣೆ ವಂಚನೆ ಇರಬಹುದು.",
    descriptionTA: "கடை பலகை 'லக்ஷ்மி மெடிகல்ஸ்', ஆனால் க்யூஆர் 'ராகுல் குமார்' பெயரில் உள்ளது. க்யூஆர் மாற்றப்பட்ட மோசடி வாய்ப்பு.",
    descriptionTE: "షాప్ బోర్డు 'లక్ష్మి మెడికల్స్' అని ఉంది, కానీ క్యూఆర్ 'రాహుల్ కుమార్' పేరిట ఉంది. నకిలీ క్యూఆర్ ప్రమాదం.",
    descriptionMR: "दुकानाचे नाव 'लक्ष्मी मेडिकल' आहे, परंतु QR मालक 'राहुल कुमार' आहे. क्यूआर बदलल्याची फसवणूक असू शकते.",
    descriptionBN: "দোকানের সাইনবোর্ড 'লক্ষ্মী মেডিকেলস', কিন্তু কিউআর প্রাপক 'রাহুল কুমার'। কিউআর বদলে দেওয়ার জালিয়াতির সম্ভাবনা।",
    descriptionGU: "દુકાનનું બોર્ડ 'લક્ષ્મી મેડિકલ્સ' છે, પરંતુ QR માલિક 'રાહુલ કુમાર' છે. ક્યૂઆર બદલવાનો ફ્રોડ હોઈ શકે.",
    descriptionML: "കടയുടെ ബോർഡ് 'ലക്ഷ്മി മെഡിക്കൽസ്' എന്നാണ്, എന്നാൽ ക്യുആർ ഉടമ 'രാഹുൽ കുമാർ'. ക്യുആർ മാറ്റിസ്ഥാപിച്ചുള്ള തട്ടിപ്പ് സാധ്യത.",
    intendedAmount: 250,
    intendedRecipient: "Lakshmi Medicals",
    imageUrl: "qr_mismatch_ui_preset",
    mockResult: {
      risk: "WARNING",
      paymentIntent: "Pay ₹250 at Lakshmi Medicals",
      expectedAmount: 250,
      detectedAmount: 250,
      merchantName: "Lakshmi Medicals",
      qrOwner: "Rahul Kumar",
      trustChainStatus: {
        intentOk: true,
        shopOk: false,
        qrOk: false,
        amountOk: true,
        pinOk: true,
        guardianConnected: true
      },
      scamPattern: "QR Sticker Tampering / Swapping",
      confidence: 90,
      scores: {
        amountRisk: 10,
        merchantRisk: 85,
        pinRisk: 15,
        scamRisk: 65,
        confidenceRisk: 10
      },
      // English
      spokenAlertEN: "Caution. You are at Lakshmi Medicals, but the scanned QR code belongs to a personal account named Rahul Kumar. This might be a swapped sticker fraud. Ask the cashier verbally to confirm Rahul Kumar is the correct name before paying.",
      nextActionEN: "⚠️ CAUTION: VERBALLY CONFIRM with cashier. Is 'Rahul Kumar' the correct recipient?",
      guardianAlertTextEN: "DrishtiPay Alert: Relative flagged potential QR swap warning (Lakshmi Medicals vs Rahul Kumar) at checkout.",
      reportSummaryEN: "Flagged QR Name Mismatch: 'Rahul Kumar' detected at shop 'Lakshmi Medicals'. Standard safety checkpoint triggered.",

      // Hindi
      spokenAlertHI: "सावधान। आप लक्ष्मी मेडिकल्स पर हैं, लेकिन स्कैन किया गया क्यूआर राहुल कुमार नामक व्यक्ति का है। यह नकली क्यूआर चिपकाने का फ्रॉड हो सकता है। भुगतान करने से पहले दुकानदार से मौखिक रूप से पूछें कि क्या राहुल कुमार सही नाम है।",
      nextActionHI: "⚠️ सावधानी: दुकानदार से पूछें। क्या 'राहुल कुमार' को पैसे भेजना सही है?",
      guardianAlertTextHI: "दृष्टिपे अलर्ट: आपके संबंधी को लक्ष्मी मेडिकल्स पर राहुल कुमार के नाम का क्यूआर कोड स्कैन करने पर चेतावनी दी गई।",
      reportSummaryHI: "क्यूआर नाम की विसंगति पकड़ी गई: लक्ष्मी मेडिकल्स दुकान पर 'राहुल कुमार' का खाता मिला। सुरक्षा जांच चालू।",

      // Kannada
      spokenAlertKN: "ಎಚ್ಚರಿಕೆ. ನೀವು ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್‌ನಲ್ಲಿದ್ದೀರಿ, ಆದರೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಕ್ಯೂಆರ್ ಕೋಡ್ ರಾಹುಲ್ ಕುಮಾರ್ ಎಂಬ ವೈಯಕ್ತಿಕ ಖಾತೆಗೆ ಸೇರಿದೆ. ಇದು ಕ್ಯೂಆರ್ ಸ್ಟಿಕ್ಕರ್ ಬದಲಾವಣೆ ವಂಚನೆ ಇರಬಹುದು. ಹಣ ಪಾವತಿಸುವ ಮುನ್ನ ಅಂಗಡಿಯವರ ಬಳಿ ರಾಹುಲ್ ಕುಮಾರ್ ಹೆಸರು ಸರಿಯೇ ಎಂದು ಕೇಳಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.",
      nextActionKN: "⚠️ ಎಚ್ಚರಿಕೆ: ಬಾಯಿಮಾತಿನಲ್ಲಿ ಅಂಗಡಿಯವರನ್ನು ಕೇಳಿ. 'ರಾಹುಲ್ ಕುಮಾರ್' ಎಂಬ ಹೆಸರು ಸರಿಯೇ?",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ಎಚ್ಚರಿಕೆ: ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್ ಅಂಗಡಿಯಲ್ಲಿ ರಾಹುಲ್ ಕುಮಾರ್ ಕ್ಯೂಆರ್ ಪತ್ತೆಯಾಗಿದ್ದರಿಂದ ಸಂಬಂಧಿಕರಿಗೆ ಎಚ್ಚರಿಕೆ ನೀಡಲಾಗಿದೆ.",
      reportSummaryKN: "ಕ್ಯೂಆರ್ ಹೆಸರಿನಲ್ಲಿ ವ್ಯತ್ಯಾಸ: ಲಕ್ಷ್ಮಿ ಮೆಡಿಕಲ್ಸ್‌ನಲ್ಲಿ 'ರಾಹುಲ್ ಕುಮಾರ್' ಪತ್ತೆಯಾಗಿದೆ. ಸುರಕ್ಷತಾ ಪರಿಶೀಲನೆ ನಡೆಸಲಾಗಿದೆ.",

      // Tamil
      spokenAlertTA: "எச்சரிக்கை. நீங்கள் லக்ஷ்மி மெடிகல்ஸில் இருக்கிறீர்கள், ஆனால் க்யூஆர் கோடு ராகுல் குமார் என்ற பெயரில் உள்ளது. இது ஒட்டப்பட்ட போலி க்யூஆர் ஆக இருக்கலாம். பணம் செலுத்துவதற்கு முன், உரிமையாளரிடம் இந்த பெயர் சரியா என்று வாய்மொழியாகக் கேட்கவும்.",
      nextActionTA: "⚠️ எச்சரிக்கை: கடையில் இருப்பவரிடம் வாய்மொழியாகக் கேட்டு உறுதிப்படுத்தவும். 'ராகுல் குமார்' பெயர் சரியா?",
      guardianAlertTextTA: "திருஷ்டிபே அலர்ட்: லக்ஷ்மி மெடிகல்ஸில் ராகுல் குமார் என்ற பெயரில் க்யூஆர் கண்டறியப்பட்டதால் உறவினருக்கு எச்சரிக்கை.",
      reportSummaryTA: "கடை பெயர் பலகைக்கும் க்யூஆர் கணக்குக்கும் இடையே உள்ள முரண்பாடு கண்டறியப்பட்டது.",

      // Telugu
      spokenAlertTE: "హెచ్చరిక. మీరు లక్ష్మి మెడికల్స్‌లో ఉన్నారు, కానీ క్యూఆర్ కోడ్ రాహుల్ కుమార్ అనే వ్యక్తిగత ఖాతాకు చెందినది. ఇది క్యూఆర్ మార్పిడి మోసం కావచ్చు. పిన్ ఎంటర్ చేసే ముందు యజమానిని అడిగి తెలుసుకోండి.",
      nextActionTE: "⚠️ హెచ్చరిక: నోటి మాటతో యజమానిని అడగండి. 'రాహుల్ కుమార్' ఖాతా సరైనదేనా?",
      guardianAlertTextTE: "దృష్టిపే అలర్ట్: లక్ష్మి మెడికల్స్ వద్ద రాహుల్ కుమార్ పేరిట ఉన్న క్యూఆర్‌పై మీ బంధువుకు హెచ్చరిక జారీ చేయబడింది.",
      reportSummaryTE: "క్యూఆర్ పేరు వ్యత్యాసం గుర్తించాము. షాప్ మరియు క్యూఆర్ హోల్డర్ పేర్లు వేర్వేరుగా ఉన్నాయి.",

      // Marathi
      spokenAlertMR: "खबरदारी. तुम्ही लक्ष्मी मेडिकलमध्ये आहात, पण स्कॅन केलेला QR कोड राहुल कुमार नावाच्या वैयक्तिक खात्याचा आहे. हा बनावट क्यूआर असू शकतो. पेमेंट करण्यापूर्वी दुकानदाराला तोंडी विचारून खात्री करा.",
      nextActionMR: "⚠️ खबरदारी: दुकानदाराला तोंडी विचारा. 'राहुल कुमार' नाव बरोबर आहे का?",
      guardianAlertTextMR: "DrishtiPay अलर्ट: नातेवाईकाने लक्ष्मी मेडिकलमध्ये राहुल कुमार नावाचा संशयास्पद क्यूआर स्कॅन केल्याचा इशारा.",
      reportSummaryMR: "क्यूआर नावाची विसंगती आढळली: लक्ष्मी मेडिकलमध्ये 'राहुल कुमार' नाव समोर आले. तोंडी पडताळणी शिफारस.",

      // Bengali
      spokenAlertBN: "সতর্কতা। আপনি লক্ষ্মী মেডিকেলসে আছেন, কিন্তু কিউআর কোডটি রাহুল কুমার নামের এক ব্যক্তির। এটি বদলে দেওয়া কিউআর জালিয়াতি হতে পারে। পিন দেওয়ার আগে ক্যাশিয়ারকে মুখে জিজ্ঞেস করে নিশ্চিত হোন।",
      nextActionBN: "⚠️ সতর্কতা: ক্যাশিয়ারের সাথে নিশ্চিত হোন। 'রাহুল কুমার' কি সঠিক প্রাপক?",
      guardianAlertTextBN: "দৃষ্টিপে সতর্কতা: লক্ষ্মী মেডিকেলসে রাহুল কুমারের নামে কিউআর কোড পাওয়ায় আপনার আত্মীয়কে সতর্ক করা হয়েছে।",
      reportSummaryBN: "কিউআর প্রাপকের নামের অমিল সনাক্ত: দোকানে রাহুল কুমারের অ্যাকাউন্ট সনাক্ত করা হয়েছে।",

      // Gujarati
      spokenAlertGU: "સાવધાન. તમે લક્ષ્મી મેડિકલ્સ પર છો, પરંતુ સ્કેન કરેલ QR કોડ રાહુલ કુમાર નામના વ્યક્તિગત ખાતાનો છે. આ ક્યૂઆર બદલી નાખવાનો ફ્રોડ હોઈ શકે છે. ચૂકવતા પહેલા કેશિયરને પૂછી લો.",
      nextActionGU: "⚠️ સાવધાન: કેશિયર સાથે મૌખિક ખાતરી કરો. શું 'રાહુલ કુમાર' સાચું નામ છે?",
      guardianAlertTextGU: "દ્રષ્ટિપે એલર્ટ: સંબંધીએ લક્ષ્મી મેડિકલ્સ પર રાહુલ કુમારનું QR સ્કેન કરતા વોર્નિંગ અપાઈ.",
      reportSummaryGU: "QR નામની વિસંગતતા પકડાઈ: લક્ષ્મી મેડિકલ્સ દુકાને 'રાહુલ કુમાર' નું એકાઉન્ટ પકડાયું.",

      // Malayalam
      spokenAlertML: "ജാഗ്രത. നിങ്ങൾ ലക്ഷ്മി മെഡിക്കൽസിലാണ്, എന്നാൽ ക്യുആർ കോഡ് രാഹുൽ കുമാർ എന്ന വ്യക്തിഗത അക്കൗണ്ടാണ്. ഇത് ഒട്ടിച്ച വ്യാജ ക്യുആർ ആകാൻ സാധ്യതയുണ്ട്. പണം അയക്കും മുൻപ് കടക്കാരനോട് ചോദിക്കുക."
    }
  },
  {
    id: "pin-scam",
    titleEN: "UPI PIN Request Scam (Cashback)",
    titleHI: "यूपीआई पिन फ्रॉड (कैशबैक का झांसा)",
    titleKN: "ಯುಪಿಐ ಪಿನ್ ವಂಚನೆ (ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಟ್ರ್ಯಾಪ್)",
    titleTA: "யுபிஐ பின் மோசடி (கேஷ்பேக் பொறி)",
    titleTE: "యుపిఐ పిన్ మోసం (క్యాష్‌బ్యాక్ ట్రాప్)",
    titleMR: "UPI PIN फसवणूक (कॅशबॅकचे आमिष)",
    titleBN: "UPI PIN প্রতারণা (ক্যাশব্যাক ফাঁদ)",
    titleGU: "UPI PIN ફ્રોડ (કેશબેકની લાલચ)",
    titleML: "യുപിഐ പിൻ തട്ടിപ്പ് (ക്യാഷ്ബാക്ക് കെണി)",
    descriptionEN: "A fake claim screen demands you to enter your UPI PIN to 'receive' or 'claim' a cash prize.",
    descriptionHI: "एक नकली स्क्रीन जो पैसे 'पाने' या 'क्लेम' करने के लिए आपका यूपीआई पिन मांग रही है। गंभीर फ्रॉड।",
    descriptionKN: "ಹಣ 'ಸ್ವೀಕರಿಸಲು' ಅಥವಾ 'ಕ್ಲೈಮ್ ಮಾಡಲು' ಯುಪಿಐ ಪಿನ್ ನಮೂದಿಸಲು ಕೇಳುವ ನಕಲಿ ಸ್ಕ್ರೀನ್. ಗಂಭೀರ ವಂಚನೆ.",
    descriptionTA: "பணம் 'பெறுவதற்கு' யுபிஐ பின்னை உள்ளிடுமாறு கேட்கும் போலி திரை. ஆபத்தான மோசடி.",
    descriptionTE: "డబ్బులు 'అందుకోవడానికి' మీ యుపిఐ పిన్ ఎంటర్ చేయమని అడిగే నకిలీ స్క్రీన్. ఘోర మోసం.",
    descriptionMR: "पैसे 'मिळवण्यासाठी' किंवा 'क्लेम' करण्यासाठी UPI PIN टाकण्याची मागणी करणारी बनावट स्क्रीन. गंभीर फसवणूक.",
    descriptionBN: "টাকা 'গ্রহণ' বা 'দাবি' করার জন্য ইউপিআই পিন প্রবেশ করানোর একটি ভুয়ো স্ক্রীন। মারাত্মক প্রতারণা।",
    descriptionGU: "પૈસા 'મેળવવા' કે 'ક્લેમ' કરવા માટે તમારો UPI PIN માંગતી નકલી સ્ક્રીન. ગંભીર ફ્રોડ.",
    descriptionML: "പണം 'സ്വീകരിക്കാൻ' യുപിഐ പിൻ ആവശ്യപ്പെടുന്ന വ്യാജ സ്ക്രീൻ. ഗുരുതരമായ തട്ടിപ്പ്.",
    intendedAmount: 500,
    intendedRecipient: "Cashback Reward",
    imageUrl: "pin_scam_ui_preset",
    mockResult: {
      risk: "DANGER",
      paymentIntent: "Receive ₹500 Cashback",
      expectedAmount: 0, // No payment expected
      detectedAmount: 500,
      merchantName: "UPI Reward Portal",
      qrOwner: "Unknown Scam Account",
      trustChainStatus: {
        intentOk: false,
        shopOk: false,
        qrOk: false,
        amountOk: false,
        pinOk: false,
        guardianConnected: true
      },
      scamPattern: "Collect-Request / Receive Money PIN Scam",
      confidence: 99,
      scores: {
        amountRisk: 80,
        merchantRisk: 95,
        pinRisk: 100,
        scamRisk: 100,
        confidenceRisk: 5
      },
      // English
      spokenAlertEN: "Immediate Alert! Stop! This screen is asking you to enter your UPI PIN to claim or receive money. This is a dangerous scam. Remember, you never enter your UPI PIN to receive money. Pin is only entered to send money. Close this screen right now.",
      nextActionEN: "🛑 CRITICAL: CLOSE THE APP IMMEDIATELY! Never enter your UPI PIN to receive money.",
      guardianAlertTextEN: "DrishtiPay Critical Intercept: Relative saved from high-risk UPI PIN Receive Scam (Attempted ₹500 Theft).",
      reportSummaryEN: "Blocked UPI PIN Receive-Money Scam. Highlighted UPI gold standard: PIN is strictly for outgoing transactions.",

      // Hindi
      spokenAlertHI: "गंभीर चेतावनी! तुरंत रुकें! यह स्क्रीन आपसे पैसे पाने के लिए यूपीआई पिन मांग रही है। यह एक खतरनाक फ्रॉड है। ध्यान रखें, पैसे पाने के लिए कभी भी यूपीआई पिन की जरूरत नहीं होती। तुरंत ऐप को बंद करें।",
      nextActionHI: "🛑 तुरंत ऐप बंद करें! पैसे पाने के लिए कभी भी यूपीआई पिन नहीं डाला जाता।",
      guardianAlertTextHI: "दृष्टिपे गंभीर हस्तक्षेप: आपके संबंधी को यूपीआई पिन फ्रॉड (₹500 चोरी की कोशिश) से सुरक्षित बचाया गया।",
      reportSummaryHI: "यूपीआई पिन आधारित धोखाधड़ी को रोका गया। नियम स्पष्ट है: पिन केवल पैसे भेजने के लिए उपयोग होता है।",

      // Kannada
      spokenAlertKN: "ತಕ್ಷಣ ನಿಲ್ಲಿಸಿ! ಈ ಸ್ಕ್ರೀನ್ ನಿಮಗೆ ಹಣ ಪಡೆಯಲು ಯುಪಿಐ ಪಿನ್ ಹಾಕಲು ಕೇಳುತ್ತಿದೆ. ಇದು ಗಂಭೀರ ವಂಚನೆಯಾಗಿದೆ. ನೆನಪಿಡಿ, ಹಣ ಸ್ವೀಕರಿಸಲು ಯುಪಿಐ ಪಿನ್ ಹಾಕುವ ಅಗತ್ಯವಿಲ್ಲ. ತಕ್ಷಣವೇ ಈ ಸ್ಕ್ರೀನ್ ಮುಚ್ಚಿ.",
      nextActionKN: "🛑 ಗಂಭೀರ: ತಕ್ಷಣವೇ ಆಪ್ ಮುಚ್ಚಿ! ಹಣ ಸ್ವೀಕರಿಸಲು ಎಂದಿಗೂ ಯುಪಿಐ ಪಿನ್ ಹಾಕಬೇಡಿ.",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ರಕ್ಷಣೆ: ಸಂಬಂಧಿಕರು ಯುಪಿಐ ಪಿನ್ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ವಂಚನೆಯಿಂದ (₹500 ಕಳ್ಳತನದ ಯತ್ನ) ಪಾರಾಗಿದ್ದಾರೆ.",
      reportSummaryKN: "ಹಣ ಪಡೆಯಲು ಪಿನ್ ಕೇಳುವ ವಂಚನೆಯನ್ನು ತಡೆಯಲಾಗಿದೆ. ಯುಪಿಐ ಮೂಲ ನಿಯಮವನ್ನು ಬಲಪಡಿಸಲಾಗಿದೆ.",

      // Tamil
      spokenAlertTA: "உடனடி எச்சரிக்கை! நிறுத்துங்கள்! பணம் பெறுவதற்கு யுபிஐ பின்னை உள்ளிடுமாறு இந்தத் திரை கேட்கிறது. இது ஆபத்தான மோசடி. பணம் பெற பின் தேவையில்லை. திரையை உடனடியாக மூடவும்.",
      nextActionTA: "🛑 ஆபத்து: செயலியை உடனடியாக மூடவும்! பணம் பெற ஒருபோதும் யுபிஐ பின்னை உள்ளிட வேண்டாம்.",
      guardianAlertTextTA: "திருஷ்டிபே அவசர அலர்ட்: பணம் பெறும் யுபிஐ பின் மோசடியில் இருந்து உறவினர் காப்பாற்றப்பட்டார்.",
      reportSummaryTA: "பணம் பெறுவதற்கான போலி யுபிஐ பின் கோரிக்கையை முடக்கியது.",

      // Telugu
      spokenAlertTE: "వెంటనే ఆపండి! డబ్బులు అందుకోవడానికి ఈ స్క్రీన్ మిమ్మల్ని యుపిఐ పిన్ అడుగుతోంది. ఇది చాలా ప్రమాదకరమైన మోసం. గుర్తుంచుకోండి, డబ్బులు తీసుకోవడానికి పిన్ అవసరం లేదు. వెంటనే యాప్ మూసివేయండి.",
      nextActionTE: "🛑 అత్యవసరం: వెంటనే యాప్ క్లోజ్ చేయండి! డబ్బులు తీసుకోవడానికి పిన్ ఎంటర్ చేయకూడదు.",
      guardianAlertTextTE: "దృష్టిపే రక్షణ: క్యాష్‌బ్యాక్ మోసం (₹500 దొంగతనానికి ప్రయత్నం) నుండి మీ బంధువు సురక్షితంగా ఆపబడ్డారు.",
      reportSummaryTE: "డబ్బులు రిసీవ్ చేసుకునే పేరిట జరుగుతున్న పిన్ మోసమును అడ్డుకున్నాము.",

      // Marathi
      spokenAlertMR: "तातडीचा इशारा! थांबा! ही स्क्रीन तुम्हाला पैसे मिळवण्यासाठी तुमचा UPI PIN विचारत आहे. ही फसवणूक आहे. लक्षात ठेवा, पैसे मिळवण्यासाठी कधीही UPI PIN टाकू नका. त्वरित स्क्रीन बंद करा.",
      nextActionMR: "🛑 धोक्याचा इशारा: ॲप लगेच बंद करा! पैसे मिळवण्यासाठी कधीही UPI PIN टाकू नका.",
      guardianAlertTextMR: "DrishtiPay गंभीर अलर्ट: नातेवाईकाला कॅशबॅक फसवणुकीपासून (₹५०० चोरीचा प्रयत्न) वाचवले.",
      reportSummaryMR: "पैसे मिळवण्याच्या नावाखाली होणारी UPI PIN फसवणूक यशस्वीरीत्या रोखली.",

      // Bengali
      spokenAlertBN: "তাৎক্ষণিক সতর্কতা! থামুন! এই স্ক্রীনটি টাকা নেওয়ার জন্য আপনার ইউপিআই পিন চাইছে। এটি একটি বিপজ্জনক জালিয়াতি। মনে রাখবেন, টাকা পাওয়ার জন্য কখনও পিন দিতে হয় না। এখনই স্ক্রীনটি বন্ধ করুন।",
      nextActionBN: "🛑 অত্যন্ত জরুরী: অ্যাপটি এখনই বন্ধ করুন! টাকা পাওয়ার জন্য কখনও পিন দেবেন না।",
      guardianAlertTextBN: "দৃষ্টিপে সফল প্রতিরোধ: আপনার আত্মীয়কে ইউপিআই পিন প্রতারণা (৫০০ টাকা চুরির চেষ্টা) থেকে বাঁচানো হয়েছে।",
      reportSummaryBN: "ইউপিআই পিন জালিয়াতি ব্লক করা হয়েছে। পিন শুধুমাত্র টাকা পাঠানোর ক্ষেত্রে প্রযোজ্য।",

      // Gujarati
      spokenAlertGU: "તાત્કાલિક એલર્ટ! અટકો! આ સ્ક્રીન પૈસા મેળવવા માટે તમારો UPI PIN માંગી રહી છે. આ એક જોખમી છેતરપિંડી છે. યાદ રાખો, પૈસા મેળવવા માટે ક્યારેય પિન નાખવો નથી પડતો. આ સ્ક્રીન બંધ કરો.",
      nextActionGU: "🛑 ચેતવણી: તરત જ એપ બંધ કરો! પૈસા મેળવવા માટે ક્યારેય પણ UPI PIN નાખશો નહીં.",
      guardianAlertTextGU: "દ્રષ્ટિપે મોટો બચાવ: સંબંधीને ક્યૂઆર કેશબેક ફ્રોડ (₹૫૦૦ ચોરીનો પ્રયાસ) માંથી બચાવ્યા.",
      reportSummaryGU: "UPI PIN દ્વારા પૈસા પડાવવાનો સ્કેમ અટકાવ્યો. પિન ફક્ત પૈસા ચૂકવવા માટે જ હોય છે.",

      // Malayalam
      spokenAlertML: "അടിയന്തര ജാഗ്രത! ഉടൻ നിർത്തുക! പണം ലഭിക്കുന്നതിനായി യുപിഐ പിൻ നൽകാനാണ് ഈ സ്ക്രീൻ ആവശ്യപ്പെടുന്നത്. ഇതൊരു വലിയ തട്ടിപ്പാണ്. പണം സ്വീകരിക്കാൻ പിൻ ആവശ്യമില്ല. ഉടൻ സ്ക്രീൻ അടയ്ക്കുക."
    }
  },
  {
    id: "safe-payment",
    titleEN: "Safe Payment (Verified Shop)",
    titleHI: "सुरक्षित भुगतान (सत्यापित दुकान)",
    titleKN: "ಸುರಕ್ಷಿತ ಪಾವತಿ (ಅಧಿಕೃತ ಅಂಗಡಿ)",
    titleTA: "பாதுகாப்பான கட்டணம் (சரிபார்க்கப்பட்ட கடை)",
    titleTE: "సురక్షిత చెల్లింపు (ధృవీకరించబడిన షాప్)",
    titleMR: "सुरक्षित पेमेंट (सत्यापित दुकान)",
    titleBN: "নিরাপদ পেমেন্ট (যাচাইকৃত দোকান)",
    titleGU: "સુરક્ષિત પેમેન્ટ (વેરિફાઇડ દુકાન)",
    titleML: "സുരക്ഷിത പേമെന്റ് (അംഗീകൃത കട)",
    descriptionEN: "Grocery shopping of ₹120. Merchant name Verma Groceries fully verified. All checks clean.",
    descriptionHI: "किराने का ₹120 का बिल। वर्मा ग्रोसरीज नाम पूरी तरह सत्यापित। सभी सुरक्षा मापदंड ठीक।",
    descriptionKN: "ಕಿರಾಣಿ ಬಿಲ್ ₹120. ವರ್ಮಾ ಗ್ರೋಸರೀಸ್ ಅಂಗಡಿ ಹೆಸರು ಸಂಪೂರ್ಣ ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಪಾವತಿ ಸುರಕ್ಷಿತ.",
    descriptionTA: "மளிகை பொருட்கள் ₹120. வர்மா கிரோசரிஸ் கடை முழுமையாக சரிபார்க்கப்பட்டது. பாதுகாப்பான கட்டணம்.",
    descriptionTE: "కిరాణా బిల్లు ₹120. వర్మ గ్రోసరీస్ షాప్ పూర్తిగా ధృవీకరించబడింది. అంతా సురక్షితం.",
    descriptionMR: "किराणा मालाचे ₹१२० चे बिल. वर्मा ग्रोसरीज पूर्णपणे सत्यापित. सर्व तपासण्या सुरक्षित.",
    descriptionBN: "মুদির বিল ১২০ টাকা। বর্মা গ্রোসারিস পুরোপুরি যাচাইকৃত। সব নিরাপত্তা পরীক্ষা সফল।",
    descriptionGU: "કરિયાણાનું ₹૧૨૦ નું બિલ. વર્મા ગ્રોસરીઝ નામ સંપૂર્ણ વેરિફાઇડ છે. ચિંતા વગર પેમેન્ટ કરો.",
    descriptionML: "പലചരക്ക് ബില്ല് 120 രൂപ. വർമ്മ ഗ്രോസറീസ് പൂർണ്ണമായി പരിശോധിച്ചുറപ്പിച്ചു. സുരക്ഷിതമാണ്.",
    intendedAmount: 120,
    intendedRecipient: "Verma Groceries",
    imageUrl: "safe_payment_ui_preset",
    mockResult: {
      risk: "SAFE",
      paymentIntent: "Pay ₹120 at Verma Groceries",
      expectedAmount: 120,
      detectedAmount: 120,
      merchantName: "Verma Groceries",
      qrOwner: "Verma Groceries",
      trustChainStatus: {
        intentOk: true,
        shopOk: true,
        qrOk: true,
        amountOk: true,
        pinOk: true,
        guardianConnected: true
      },
      scamPattern: "None (Fully Verified Merchant)",
      confidence: 99,
      scores: {
        amountRisk: 0,
        merchantRisk: 5,
        pinRisk: 5,
        scamRisk: 5,
        confidenceRisk: 1
      },
      // English
      spokenAlertEN: "Payment verified as low risk. The amount is 120 rupees, and the recipient is Verma Groceries. Everything matches perfectly. You may verify and complete the transaction.",
      nextActionEN: "✅ LOW RISK: Verify UPI PIN to complete ₹120 payment.",
      guardianAlertTextEN: "DrishtiPay Status: Relative successfully paid ₹120 to verified merchant Verma Groceries. Low risk.",
      reportSummaryEN: "Transaction verified successfully. No anomalies detected in amount, merchant registration, or interface actions.",

      // Hindi
      spokenAlertHI: "भुगतान सुरक्षित है! राशि एक सौ बीस रुपये है और प्राप्तकर्ता वर्मा ग्रोसरीज है। सब कुछ बिल्कुल सही है। आप सुरक्षित रूप से अपना यूपीआई पिन डालकर भुगतान पूरा कर सकते हैं।",
      nextActionHI: "✅ भुगतान करें: यूपीआई पिन डालें और ₹120 का भुगतान पूरा करें।",
      guardianAlertTextHI: "दृष्टिपे स्टेटस: आपके संबंधी ने सत्यापित दुकान वर्मा ग्रोसरीज को ₹120 का सुरक्षित भुगतान किया।",
      reportSummaryHI: "लेनदेन सत्यापित हुआ। राशि, मर्चेंट रजिस्ट्रेशन या इंटरफ़ेस में कोई विसंगति नहीं मिली।",

      // Kannada
      spokenAlertKN: "ಪಾವತಿ ಸುರಕ್ಷಿತವಾಗಿದೆ! ಮೊತ್ತ ನೂರ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ, ಸ್ವೀಕರಿಸುವವರು ವರ್ಮಾ ಗ್ರೋಸರೀಸ್. ಎಲ್ಲವೂ ಪರಿಪೂರ್ಣವಾಗಿ ಹೊಂದಾಣಿಕೆಯಾಗಿದೆ. ನೀವು ಯುಪಿಐ ಪಿನ್ ಹಾಕಿ ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಬಹುದು.",
      nextActionKN: "✅ ಮುಂದುವರಿಯಿರಿ: ಯುಪಿಐ ಪಿನ್ ಹಾಕಿ ₹120 ಪಾವತಿ ಪೂರ್ಣಗೊಳಿಸಿ.",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ಸ್ಥಿತಿ: ಸಂಬಂಧಿಕರು ವರ್ಮಾ ಗ್ರೋಸರೀಸ್ ಅಂಗಡಿಗೆ ₹120 ಸುರಕ್ಷಿತವಾಗಿ ಪಾವತಿಸಿದ್ದಾರೆ.",
      reportSummaryKN: "ಯಶಸ್ವಿ ವಹಿವಾಟು. ಮೊತ್ತ, ವ್ಯಾಪಾರಿ ಮತ್ತು ಯುಪಿಐ ರುಜುವಾತುಗಳಲ್ಲಿ ಯಾವುದೇ ತಪ್ಪು ಪತ್ತೆಯಾಗಿಲ್ಲ.",

      // Tamil
      spokenAlertTA: "கட்டணம் பாதுகாப்பானது! தொகை நூற்று இருபது ரூபாய், பெறுபவர் வர்மா கிரோசரிஸ். அனைத்தும் சரியாக பொருந்துகிறது. நீங்கள் பின்னை உள்ளிட்டு கட்டணத்தை முடிக்கலாம்.",
      nextActionTA: "✅ பாதுகாப்பானது: உங்கள் பின்னை உள்ளிட்டு ₹120 கட்டணத்தை முடிக்கவும்.",
      guardianAlertTextTA: "திருஷ்டிபே நிலவரம்: உறவினர் வர்மா கிரோசரிஸுக்கு ₹120 வெற்றிகரமாக செலுத்தினார். பாதுகாப்பானது.",
      reportSummaryTA: "கட்டணம் வெற்றிகரமாக சரிபார்க்கப்பட்டது. எவ்வித ஆபத்தும் கண்டறியப்படவில்லை.",

      // Telugu
      spokenAlertTE: "చెల్లింపు సురక్షితం! మొత్తం నూట ఇరవై రూపాయలు, గ్రహీత వర్మ గ్రోసరీస్. అంతా సరిగ్గా సరిపోయింది. మీరు సురక్షితంగా పిన్ ఎంటర్ చేసి పేమెంట్ పూర్తి చేయవచ్చు.",
      nextActionTE: "✅ సురక్షితం: మీ యుపిಐ పిన్ ఎంటర్ చేసి ₹120 పేమెంట్ పూర్తి చేయండి.",
      guardianAlertTextTE: "దృష్టిపే స్టేటస్: మీ బంధువు వర్మ గ్రోసరీస్‌కు ₹120 సురక్షితంగా చెల్లించారు.",
      reportSummaryTE: "లావాదేవీ విజయవంతంగా ధృవీకరించబడింది. ఎలాంటి అవకతవకలు లేవు.",

      // Marathi
      spokenAlertMR: "पेमेंट पूर्णपणे सुरक्षित आहे! रक्कम १२० रुपये आहे आणि प्राप्तकर्ता वर्मा ग्रोसरीज आहे. सर्व तपशील योग्य आहेत. तुम्ही तुमचा UPI पिन टाकून पेमेंट करू शकता.",
      nextActionMR: "✅ सुरक्षित: UPI PIN टाकून ₹१२० चे पेमेंट पूर्ण करा.",
      guardianAlertTextMR: "DrishtiPay स्टेटस: नातेवाईकाने वर्मा ग्रोसरीजला ₹१२० चे सुरक्षित पेमेंट केले.",
      reportSummaryMR: "व्यवहार यशस्वीरीत्या सत्यापित झाला. कोणताही धोका आढळला नाही.",

      // Bengali
      spokenAlertBN: "পেমেন্ট নিরাপদ! পরিমাণ একশত কুড়ি টাকা এবং প্রাপক বর্মা গ্রোসারিস। সবকিছু নিখুঁতভাবে মিলেছে। আপনি নিরাপদে আপনার ইউপিআই পিন দিয়ে লেনদেন সম্পন্ন করতে পারেন।",
      nextActionBN: "✅ নিরাপদ: ইউপিআই পিন দিয়ে ₹১২০ পেমেন্ট সম্পন্ন করুন।",
      guardianAlertTextBN: "দৃষ্টিপে স্থিতি: আপনার আত্মীয় বর্মা গ্রোসারিস-কে ১২০ টাকা নিরাপদ পেমেন্ট সম্পন্ন করেছেন।",
      reportSummaryBN: "লেনদেন সফলভাবে যাচাই করা হয়েছে। কোনো অসঙ্গতি পাওয়া যায়নি।",

      // Gujarati
      spokenAlertGU: "પેમેન્ટ સુરક્ષિત છે! રકમ એકસો વીસ રૂપિયા છે અને મેળવનાર વર્મા ગ્રોસરીઝ છે. બધી વિગતો બરાબર છે. તમે તમારો UPI પિન નાખીને ચૂકવણી પૂરી કરી શકો છો.",
      nextActionGU: "✅ સુરક્ષિત: UPI PIN નાખો અને ₹૧૨૦ ની ચૂકવણી પૂર્ણ કરો.",
      guardianAlertTextGU: "દ્રષ્ટિપે સ્ટેટસ: સંબંધીએ વર્મા ગ્રોસરીઝને ₹૧૨૦ નું સુરક્ષિત પેમેન્ટ કર્યું છે.",
      reportSummaryGU: "પેમેન્ટ સફળતાપૂર્વક વેરિફાઇ થયું. રકમ કે વેપારી ખાતામાં કોઈ ગરબડ નથી.",

      // Malayalam
      spokenAlertML: "പേമെന്റ് സുരക്ഷിതമാണ്! തുക നൂറ്റിയിരുപത് രൂപയാണ്, സ്വീകർത്താവ് വർമ്മ ഗ്രോസറീസും. സുരക്ഷിതമായി യുപിഐ പിൻ നൽകി പേമെന്റ് പൂർത്തിയാക്കാവുന്നതാണ്."
    }
  },
  {
    id: "guardian-alert",
    titleEN: "Guardian Alert (High-Risk Scam)",
    titleHI: "अभिभावक अलर्ट (अति-जोखिम धोखाधड़ी)",
    titleKN: "ರಕ್ಷಕ ಎಚ್ಚರಿಕೆ (ಹೆಚ್ಚಿನ ಅಪಾಯದ ವಂಚನೆ)",
    titleTA: "பாதுகாவலர் அலர்ட் (அதி-ஆபத்தான மோசடி)",
    titleTE: "గార్డియన్ అలర్ట్ (అత్యంత ప్రమాదకర మోసం)",
    titleMR: "पालक अलर्ट (अति-धोकादायक फसवणूक)",
    titleBN: "অভিভাবক সতর্কতা (উচ্চ-ঝুঁকি প্রতারণা)",
    titleGU: "ગાર્ડિયન એલર્ટ (હાઇ-રિસ્ક સ્કેમ)",
    titleML: "രക്ഷിതാവ് ജാഗ്രത (അതിതീവ്ര തട്ടിപ്പ്)",
    descriptionEN: "Trying to pay electricity bill of ₹1,500, but malicious screen requests ₹15,000 to fraud support handler.",
    descriptionHI: "बिजली का ₹1,500 बिल भरना था, लेकिन शातिर स्क्रीन बिजली विभाग के नाम पर ₹15,000 मांग रही है।",
    descriptionKN: "₹1,500 ವಿದ್ಯುತ್ ಬಿಲ್ ತುಂಬಲು ಯತ್ನಿಸಿದಾಗ, ನಕಲಿ ಸಹಾಯವಾಣಿ ಹೆಸರಿನಲ್ಲಿ ₹15,000 ಕೇಳಲಾಗುತ್ತಿದೆ.",
    descriptionTA: "₹1,500 மின்சார கட்டணம் செலுத்த முயன்ற போது, திரையில் ₹15,000 கேட்கப்படுகிறது.",
    descriptionTE: "కరెంటు బిల్లు ₹1,500 చెల్లించబోతే, మోసగాళ్లు ₹15,000 వసూలు చేయాలని చూస్తున్నారు.",
    descriptionMR: "₹१,५०० वीज बिल भरताना, फसवणूक करणाऱ्याने स्क्रीनवर ₹१५,००० ची मागणी केली.",
    descriptionBN: "১,৫০০ টাকা বিদ্যুৎ বিল দিতে গিয়ে, প্রতারণামূলক স্ক্রীনে ১৫,০০০ টাকা চাওয়া হচ্ছে।",
    descriptionGU: "વીજળી બિલ ₹૧,૫૦૦ ભરવું હતું, પણ ફ્રોડ સ્ક્રીન પર ₹૧૫,૦૦૦ માંગવામાં આવ્યા છે.",
    descriptionML: "കറന്റ് ബില്ല് 1,500 രൂപ അടയ്ക്കാൻ നോക്കിയപ്പോൾ വ്യാജന്മാർ 15,000 രൂപ ആവശ്യപ്പെടുന്നു.",
    intendedAmount: 1500,
    intendedRecipient: "Electricity Board",
    imageUrl: "guardian_intercept_ui_preset",
    mockResult: {
      risk: "DANGER",
      paymentIntent: "Pay ₹1,500 for Electric Bill",
      expectedAmount: 1500,
      detectedAmount: 15000,
      merchantName: "Electricity Support Agent",
      qrOwner: "Fake PowerBoard Executive",
      trustChainStatus: {
        intentOk: true,
        shopOk: false,
        qrOk: false,
        amountOk: false,
        pinOk: false,
        guardianConnected: true
      },
      scamPattern: "Fake Customer Care Support Number Swap",
      confidence: 98,
      scores: {
        amountRisk: 98,
        merchantRisk: 99,
        pinRisk: 95,
        scamRisk: 99,
        confidenceRisk: 5
      },
      // English
      spokenAlertEN: "Severe danger. This is a support helpline scam. They are charging fifteen thousand rupees instead of fifteen hundred. DrishtiPay has blocked this payment. Your emergency contact guardian has been alerted immediately.",
      nextActionEN: "🛑 SYSTEM BLOCKED! Guardian notified. Do not complete payment.",
      guardianAlertTextEN: "DrishtiPay Emergency: Relatives saved from ₹15,000 Electricity Board Scam. Assistance requested.",
      reportSummaryEN: "Prevented ₹13,500 financial loss via Helpline Spoofing. Dispatched automated emergency SMS to registered guardian.",

      // Hindi
      spokenAlertHI: "गंभीर खतरा! यह एक फर्जी ग्राहक सेवा फ्रॉड है। वे आपके बिजली बिल के पंद्रह सौ के बजाय पंद्रह हजार रुपये मांग रहे हैं। दृष्टिपे ने इस भुगतान को रोक दिया है और आपके संरक्षक को सचेत कर दिया है।",
      nextActionHI: "🛑 भुगतान अवरुद्ध! आपके संरक्षक को सूचित कर दिया गया है। भुगतान बिल्कुल न करें।",
      guardianAlertTextHI: "दृष्टिपे इमरजेंसी: आपके संबंधी को ₹15,000 के नकली बिजली बिल फ्रॉड से बचाया गया। मदद की जरूरत है।",
      reportSummaryHI: "हेल्पलाइन स्पूफिंग के माध्यम से ₹13,500 का वित्तीय नुकसान बचाया। संरक्षक को स्वचालित एसएमएस भेजा गया।",

      // Kannada
      spokenAlertKN: "ತೀವ್ರ ಅಪಾಯ! ಇದು ನಕಲಿ ಸಹಾಯವಾಣಿ ವಂಚನೆಯಾಗಿದೆ. ಅವರು ವಿದ್ಯುತ್ ಬಿಲ್‌ನ ಸಾವಿರದ ಐನೂರು ರೂಪಾಯಿ ಬದಲಿಗೆ ಹದಿನೈದು ಸಾವಿರ ರೂಪಾಯಿ ಕೇಳುತ್ತಿದ್ದಾರೆ. ದೃಷ್ಟಿಪೇ ಇದನ್ನು ತಡೆದಿದೆ ಮತ್ತು ನಿಮ್ಮ ರಕ್ಷಕರಿಗೆ ಮಾಹಿತಿ ಕಳುಹಿಸಿದೆ.",
      nextActionKN: "🛑 ವಹಿವಾಟು ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ! ರಕ್ಷಕರಿಗೆ ತಿಳಿಸಲಾಗಿದೆ. ಪಾವತಿ ಮಾಡಬೇಡಿ.",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ತುರ್ತು: ಸಂಬಂಧಿಕರನ್ನು ₹15,000 ವಿದ್ಯುತ್ ಬಿಲ್ ವಂಚನೆಯಿಂದ ರಕ್ಷಿಸಲಾಗಿದೆ. ಸಹಾಯ ಅಗತ್ಯವಿದೆ.",
      reportSummaryKN: "₹13,500 ವಂಚನೆ ಯತ್ನ ನಿಷ್ಕ್ರಿಯಗೊಳಿಸಲಾಗಿದೆ. ಆಟೋಮ್ಯಾಟಿಕ್ ಎಮರ್ಜೆನ್ಸಿ ಮೆಸೇಜ್ ಕಳುಹಿಸಲಾಗಿದೆ.",

      // Tamil
      spokenAlertTA: "கடுமையான ஆபத்து! இது ஒரு போலி மின்சார வாரிய உதவி எண் மோசடி. ஆயிரத்து ஐந்நூறு ரூபாய்க்கு பதிலாக பதினைந்தாயிரம் கேட்கிறார்கள். திருஷ்டிபே இதை தடுத்துள்ளது. உங்கள் பாதுகாவலருக்கு தகவல் அனுப்பப்பட்டது.",
      nextActionTA: "🛑 கட்டணம் முடக்கப்பட்டது! பாதுகாவலருக்கு எச்சரிக்கை அனுப்பப்பட்டது. பணம் செலுத்த வேண்டாம்.",
      guardianAlertTextTA: "திருஷ்டிபே அவசர உதவி: மின்சார வாரிய மோசடியில் இருந்து உறவினர் காப்பாற்றப்பட்டார். பாதுகாவலருக்கு தகவல் சென்றது.",
      reportSummaryTA: "மின்சார வாரிய போலி கட்டண மோசடி தடுக்கப்பட்டது. அவசர குறுஞ்செய்தி அனுப்பப்பட்டுள்ளது.",

      // Telugu
      spokenAlertTE: "తీవ్ర ప్రమాదం. ఇది నకిలీ కస్టమర్ కేర్ మోసం. విద్యుత్ బిల్లు పదిహేను వందల రూపాయల బదులు పదిహేను వేల రూపాయలు వసూలు చేస్తున్నారు. దృష్టిపే దీనిని బ్లాక్ చేసింది. మీ గార్డియన్‌కు సమాచారం అందించాము.",
      nextActionTE: "🛑 పేమెంట్ బ్లాక్ చేయబడింది! గార్డియన్‌కు అలర్ట్ పంపబడింది. లావాదేవీ ఆపండి.",
      guardianAlertTextTE: "దృష్టిపే ఎమర్జెన్సీ: మీ బంధువు ₹15,000 విద్యుత్ బిల్లు మోసం నుండి సురક્ષితంగా ఆపబడ్డారు. సహాయం అవసరం.",
      reportSummaryTE: "హెల్ప్‌లైన్ మోసం అడ్డుకుని ₹13,500 నష్టం నివారించాము. ఆటోమేటిక్ గార్డియన్ అలర్ట్ పంపబడింది.",

      // Marathi
      spokenAlertMR: "गंभीर धोका. ही बनावट हेल्पलाइन फसवणूक आहे. ते पंधराशे ऐवजी पंधरा हजार रुपये मागत आहेत. DrishtiPay ने हे पेमेंट ब्लॉक केले आहे आणि तुमच्या पालकांना त्वरित संदेश पाठवला आहे.",
      nextActionMR: "🛑 पेमेंट ब्लॉक! पालकांना माहिती दिली आहे. कृपया पैसे पाठवू नका.",
      guardianAlertTextMR: "DrishtiPay आणीबाणी: नातेवाईकाला ₹१५,००० च्या वीज बिल फसवणुकीपासून वाचवले. मदत आवश्यक.",
      reportSummaryMR: "हेल्पलाइन फसवणुकीद्वारे होणारे ₹१३,५०० चे नुकसान वाचवले. पालकांना त्वरित एसएमएस पाठवला.",

      // Bengali
      spokenAlertBN: "মারাত্মক বিপদ। এটি একটি ভুয়ো কাস্টমার কেয়ার প্রতারণা। বিদ্যুৎ বিলের ১৫০০ টাকার বদলে তারা ১৫,০০০ টাকা চাইছে। দৃষ্টিপে এই পেমেন্ট ব্লক করেছে এবং আপনার অভিভাবককে সতর্কবার্তা পাঠিয়েছে।",
      nextActionBN: "🛑 পেমেন্ট ব্লকড! অভিভাবককে সতর্ক করা হয়েছে। পেমেন্ট করবেন না।",
      guardianAlertTextBN: "দৃষ্টিপে জরুরী অ্যালার্ট: আপনার আত্মীয়কে ১৫,০০০ টাকা বিদ্যুৎ বিলের প্রতারণা থেকে রক্ষা করা হয়েছে।",
      reportSummaryBN: "ভুয়ো হেল্পলাইনের মাধ্যমে ১৩,৫০০ টাকার আর্থিক ক্ষতি সফলভাবে এড়ানো হয়েছে।",

      // Gujarati
      spokenAlertGU: "ગંભીર જોખમ. આ ફેક કસ્ટમર કેર હેલ્પલાઇન સ્કેમ છે. તેઓ વીજળી બિલના પંદરસો ના બદલે પંદર હજાર રૂપિયા માંગી રહ્યા છે. દ્રષ્ટિપે આ પેમેન્ટ બ્લોક કર્યું છે અને વાલીને જાણ કરી છે.",
      nextActionGU: "🛑 પેમેન્ટ બ્લોક! વાલીને એલર્ટ મોકલાયો છે. પૈસા મોકલશો નહીં.",
      guardianAlertTextGU: "દ્રષ્ટિપે ઈમરજન્સી: સંબંધીને ₹૧૫,૦૦૦ ના નકલી પાવર બિલ ફ્રોડથી બચાવ્યા. મદદ જરૂરી.",
      reportSummaryGU: "ફેક હેલ્પલાઇન દ્વારા થતું ₹૧૩,૫૦૦ નું નુકસાન અટકાવ્યું. વાલીને ઓટોમેટિક SMS મોકલાયો.",

      // Malayalam
      spokenAlertML: "വലിയ അപകടം. ഇതൊരു വ്യാജ കസ്റ്റമർ കെയർ തട്ടിപ്പാണ്. കറന്റ് ബില്ല് 1,500 രൂപയ്ക്ക് പകരം അവർ 15,000 രൂപയാണ് ആവശ്യപ്പെടുന്നത്. ദൃഷ്ടിപേ ഈ പേമെന്റ് തടഞ്ഞു."
    }
  },
  {
    id: "fraud-report",
    titleEN: "Fraud Report (Collect Request Scam)",
    titleHI: "धोखाधड़ी रिपोर्ट (यूपीआई कलेक्ट फ्रॉड)",
    titleKN: "ವಂಚನೆ ವರದಿ (ಕಲೆಕ್ಟ್ ರಿಕ್ವೆಸ್ಟ್ ಸ್ಕ್ಯಾಮ್)",
    titleTA: "மோசடி அறிக்கை (பணம் கோரும் மோசடி)",
    titleTE: "మోసపూరిత నివేదిక (కలెక్ట్ రిక్వెస్ట్ స్కామ్)",
    titleMR: "फसवणूक अहवाल (कलेक्ट विनंती स्कॅम)",
    titleBN: "প্রতারণার রিপোর্ট (টাকা দাবি করার জালিয়াতি)",
    titleGU: "ફ્રોડ રિપોર્ટ (કલેક્ટ રિકવેસ્ટ સ્કેમ)",
    titleML: "തട്ടിപ്പ് റിപ്പോർട്ട് (കളക്ട് റിക്വസ്റ്റ് തട്ടിപ്പ്)",
    descriptionEN: "Unsolicited ₹5,000 'Collect Request' scam matched in NPCI database. High threat pattern.",
    descriptionHI: "बिना किसी लेन-देन के ₹5,000 'कलेक्ट रिक्वेस्ट' का झांसा। NPCI डेटाबेस में ब्लैकलिस्टेड खाता।",
    descriptionKN: "ಯಾವುದೇ ವಹಿವಾಟು ಇಲ್ಲದೆ ₹5,000 'ಕಲೆಕ್ಟ್ ರಿಕ್ವೆಸ್ಟ್' ವಂಚನೆ. ಎನ್ ಪಿಸಿಐ ಬ್ಲ್ಯಾಕ್‌ಲಿಸ್ಟ್ ಖಾತೆ.",
    descriptionTA: "முன்அறிவிப்பு இல்லாத ₹5,000 'பணம் கோரும்' மோசடி. என்.பி.சி.ஐ தரவுத்தளத்தில் கருப்புப்பட்டியலிடப்பட்ட கணக்கு.",
    descriptionTE: "అనుకోకుండా వచ్చే ₹5,000 'కలెక్ట్ రిక్వెస్ట్' మోసం. NPCI డేటాబేస్ లోని బ్లాక్ లిస్ట్ ఖాతా.",
    descriptionMR: "अचानक आलेली ₹५,००० ची 'कलेक्ट विनंती' फसवणूक. NPCI डेटाबेसमधील संशयास्पद खाते.",
    descriptionBN: "হঠাৎ আসা ৫,০০০ টাকার 'কালেক্ট রিকোয়েস্ট' জালিয়াতি। NPCI ডেটাবেসের সন্দেহভাজন অ্যাকাউন্ট।",
    descriptionGU: "અચાનક આવેલ ₹૫,૦૦૦ નું 'કલેક્ટ રિકવેસ્ટ' સ્કેમ. NPCI ડેટાબેઝમાં બ્લેકલિસ્ટ થયેલ એકાઉન્ટ.",
    descriptionML: "മുൻകൂട്ടി അറിയിപ്പില്ലാതെ വന്ന 5,000 രൂപയുടെ കളക്ട് റിക്വസ്റ്റ് തട്ടിപ്പ്. NPCI ബ്ലാക്ക് ലിസ്റ്റിലുള്ള അക്കൗണ്ട്.",
    intendedAmount: 0,
    intendedRecipient: "None (Unsolicited)",
    imageUrl: "fraud_report_ui_preset",
    mockResult: {
      risk: "DANGER",
      paymentIntent: "None (Unsolicited Collect Request)",
      expectedAmount: 0,
      detectedAmount: 5000,
      merchantName: "UPI Reward-45 (Unverified)",
      qrOwner: "Blacklisted Fraud UPI Account",
      trustChainStatus: {
        intentOk: false,
        shopOk: false,
        qrOk: false,
        amountOk: false,
        pinOk: false,
        guardianConnected: true
      },
      scamPattern: "Unsolicited Collect-Request Spam",
      confidence: 99,
      scores: {
        amountRisk: 99,
        merchantRisk: 100,
        pinRisk: 98,
        scamRisk: 100,
        confidenceRisk: 5
      },
      // English
      spokenAlertEN: "Severe Fraud Alert! An unsolicited collect request of five thousand rupees has appeared. This account is flagged in the official NPCI fraud database. DrishtiPay has auto-blocked this transaction and filed an incident report.",
      nextActionEN: "🛑 FRAUD BLOCKED: Auto-reported to NPCI fraud hotline. Close UPI.",
      guardianAlertTextEN: "DrishtiPay Incident: Relative targeted by blacklisted UPI collect-scam of ₹5,000. Blocked and reported.",
      reportSummaryEN: "Identified blacklisted UPI alias in NPCI centralized registry. Suspended local flow and reported the malicious handle.",

      // Hindi
      spokenAlertHI: "गंभीर धोखाधड़ी अलर्ट! एक अज्ञात व्यक्ति द्वारा पांच हजार रुपये कलेक्ट करने की रिक्वेस्ट आई है। यह खाता आधिकारिक एनपीसीआई फ्रॉड डेटाबेस में ब्लैकलिस्टेड है। दृष्टिपे ने इसे ब्लॉक कर रिपोर्ट दर्ज कर दी है।",
      nextActionHI: "🛑 धोखाधड़ी रोकी गई: एनपीसीआई फ्रॉड हॉटलाइन पर रिपोर्ट दर्ज की गई है। यूपीआई बंद करें।",
      guardianAlertTextHI: "दृष्टिपे रिपोर्ट: आपके संबंधी को ₹5,000 के ब्लैकलिस्टेड यूपीआई कलेक्ट फ्रॉड से बचाया गया। रिपोर्ट दर्ज।",
      reportSummaryHI: "एनपीसीआई डेटाबेस में ब्लैकलिस्टेड यूपीआई आईडी मिली। सुरक्षा प्रणाली ने लेनदेन रोक दिया और रिपोर्ट भेजी।",

      // Kannada
      spokenAlertKN: "ಗಂಭೀರ ವಂಚನೆ ಎಚ್ಚರಿಕೆ! ಯಾವುದೇ ಸಂಬಂಧವಿಲ್ಲದ ಐದು ಸಾವಿರ ರೂಪಾಯಿ ಕಲೆಕ್ಟ್ ವಿನಂತಿ ಬಂದಿದೆ. ಈ ಖಾತೆಯು ಎನ್‌ಪಿಸಿಐ ವಂಚನೆ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಬ್ಲ್ಯಾಕ್‌ಲಿಸ್ಟ್ ಆಗಿದೆ. ದೃಷ್ಟಿಪೇ ಇದನ್ನು ಆಟೋ-ಬ್ಲಾಕ್ ಮಾಡಿ ವರದಿ ಸಲ್ಲಿಸಿದೆ.",
      nextActionKN: "🛑 ವಂಚನೆ ತಡೆಯಲಾಗಿದೆ: ಎನ್‌ಪಿಸಿಐ ವಂಚನೆ ಸಹಾಯವಾಣಿಗೆ ವರದಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಯುಪಿಐ ಮುಚ್ಚಿ.",
      guardianAlertTextKN: "ದೃಷ್ಟಿಪೇ ವರದಿ: ಸಂಬಂಧಿಕರನ್ನು ₹5,000 ನ ಬ್ಲ್ಯಾಕ್‌ಲಿಸ್ಟ್ ಕಲೆಕ್ಟ್ ವಂಚನೆಯಿಂದ ರಕ್ಷಿಸಲಾಗಿದೆ. ವರದಿ ಸಲ್ಲಿಕೆ.",
      reportSummaryKN: "ಕೇಂದ್ರೀಕೃತ ಎನ್‌ಪಿಸಿಐ ನೋಂದಣಿಯಲ್ಲಿ ವಂಚನೆ ಖಾತೆ ಪತ್ತೆಯಾಗಿದೆ. ವಹಿವಾಟು ನಿರ್ಬಂಧಿಸಿ ವರದಿ ಕಳುಹಿಸಲಾಗಿದೆ.",

      // Tamil
      spokenAlertTA: "கடுமையான மோசடி எச்சரிக்கை! யாரோ உங்களிடம் ஐந்தாயிரம் ரூபாய் கோரும் செய்தி வந்துள்ளது. இந்த கணக்கு என்.பி.சி.ஐ மோசடி தரவுத்தளத்தில் உள்ளது. திருஷ்டிபே இதை முடக்கி அறிக்கை அனுப்பியுள்ளது.",
      nextActionTA: "🛑 மோசடி முடக்கப்பட்டது: என்.பி.சி.ஐ மோசடி உதவி மையத்திற்கு தகவல் அனுப்பப்பட்டது. யூபிஐயை மூடவும்.",
      guardianAlertTextTA: "திருஷ்டிபே அலர்ட்: போலி க்யூஆர் பணம் கோரும் மோசடியில் இருந்து உறவினர் காப்பாற்றப்பட்டார். புகார் பதிவு செய்யப்பட்டது.",
      reportSummaryTA: "கருப்புப்பட்டியலிடப்பட்ட கணக்கு கண்டறியப்பட்டு முடக்கப்பட்டது.",

      // Telugu
      spokenAlertTE: "తీవ్ర మోసం హెచ్చరిక! ఒక గుర్తుతెలియని ఖాతా నుండి ఐదు వేల రూపాయల కలెక్ట్ రిక్వెస్ట్ వచ్చింది. ఈ ఖాతా NPCI మోసపూరిత డేటాబేస్ లో ఉంది. దృష్టిపే దీనిని బ్లాక్ చేసి నివేదిక పంపింది.",
      nextActionTE: "🛑 మోసం అడ్డుకోబడింది: NPCI ఫ్రాడ్ హాట్‌లైన్‌కు నివేదించాము. యుపిఐ మూసివేయండి.",
      guardianAlertTextTE: "దృష్టిపే నివేదిక: ₹5,000 నకిలీ కలెక్ట్ రిక్వెస్ట్ మోసం నుండి మీ బంధువు సురక్షితంగా ఆపబడ్డారు. నివేదిక నమోదు చేసాము.",
      reportSummaryTE: "బ్లాక్ లిస్ట్ చేయబడిన యుపిఐ ఖాతా గుర్తించబడింది. లావాదేవీ బ్లాక్ చేసి నివేదిక నమోదు చేసాము.",

      // Marathi
      spokenAlertMR: "गंभीर फसवणूक इशारा! विनाकारण ₹५,००० ची 'कलेक्ट विनंती' आली आहे. हे खाते NPCI डेटाबेसमध्ये ब्लॉक आहे. DrishtiPay ने हे पेमेंट ब्लॉक केले असून तक्रार नोंदवली आहे.",
      nextActionMR: "🛑 फसवणूक ब्लॉक: NPCI कडे तक्रार नोंदवली आहे. कृपया UPI बंद करा.",
      guardianAlertTextMR: "DrishtiPay तक्रार: नातेवाईकाला ₹५,००० च्या ब्लॉक केलेल्या UPI कलेक्ट फसवणुकीपासून वाचवले.",
      reportSummaryMR: "NPCI डेटाबेसमधील संशयास्पद खाते आढळले. व्यवहार थांबवून तातडीची तक्रार पाठवली.",

      // Bengali
      spokenAlertBN: "মারাত্মক জালিয়াতি সতর্কতা! ৫,০০০ টাকার একটি কালেক্ট রিকোয়েস্ট এসেছে। এই অ্যাকাউন্টটি NPCI জালিয়াতি ডেটাবেসে তালিকাভুক্ত আছে। দৃষ্টিপে এটি অটো-ব্লক করেছে এবং রিপোর্ট দায়ের করেছে।",
      nextActionBN: "🛑 জালিয়াতি প্রতিহত: এনপিসিআই জালিয়াতি হটলাইনে রিপোর্ট করা হয়েছে। ইউপিআই বন্ধ করুন।",
      guardianAlertTextBN: "দৃষ্টিপে সফল ব্লক: তালিকাভুক্ত কিউআর জালিয়াতি থেকে আপনার আত্মীয়কে বাঁচানো হয়েছে ও রিপোর্ট করা হয়েছে।",
      reportSummaryBN: "এনপিসিআই তালিকায় ব্ল্যাকলিস্টেড ইউপিআই সনাক্ত করা হয়েছে। পেমেন্ট ব্লক করা হয়েছে।",

      // Gujarati
      spokenAlertGU: "ગંભીર ફ્રોડ એલર્ટ! અચાનક ₹૫,૦૦0 ની કલેક્ટ રિકવેસ્ટ આવી છે. આ એકાઉન્ટ સત્તાવાર NPCI ડેટાબેઝમાં બ્લેકલિસ્ટ છે. દ્રષ્ટિપેએ તેને બ્લોક કરીને રિપોર્ટ મોકલ્યો છે.",
      nextActionGU: "🛑 ફ્રોડ બ્લોક: NPCI ફ્રોડ હોટલાઇન પર રિપોર્ટ કરાયો છે. UPI બંધ કરો.",
      guardianAlertTextGU: "દ્રષ્ટિપે રિપોર્ટ: સંબંધીને ₹૫,૦૦૦ ના બ્લેકલિસ્ટ કલેક્ટ સ્કેમથી બચાવ્યા. રિપોર્ટ સબમિટ.",
      reportSummaryGU: "NPCI રજિસ્ટ્રીમાં બ્લેકલિસ્ટ એકાઉન્ટ પકડાયું. પેમેન્ટ અટકાવી દેવામાં આવ્યું છે.",

      // Malayalam
      spokenAlertML: "വലിയ തട്ടിപ്പ് ജാഗ്രത! 5,000 രൂപയുടെ കളക്ട് റിക്വസ്റ്റ് വന്നിട്ടുണ്ട്. ഈ അക്കൗണ്ട് NPCI തട്ടിപ്പ് ഡാറ്റാബേസിലുള്ളതാണ്. ദൃഷ്ടിപേ ഇത് തടഞ്ഞ് റിപ്പോർട്ട് സമർപ്പിച്ചു."
    }
  }
];
