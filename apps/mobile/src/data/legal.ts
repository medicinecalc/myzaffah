import type { Lang } from '../lib/i18n';

type L = Record<Lang, string>;
export type LegalDoc = { id: 'terms' | 'privacy' | 'vendor-agreement'; title: L; sections: { h: L; p: L }[] };

/**
 * First drafts of the legal pages, written to match how the app works. They must be reviewed by a
 * lawyer in each country before launch; the page says so at the top.
 */
export const LEGAL: LegalDoc[] = [
  {
    id: 'terms',
    title: { ar: 'شروط الاستخدام', en: 'Terms of use', fr: "Conditions d'utilisation" },
    sections: [
      {
        h: { ar: 'من نحن', en: 'Who we are', fr: 'Qui nous sommes' },
        p: {
          ar: 'myzaffah منصة تجمع العرسان وعائلاتهم بمقدمي خدمات الأفراح في السعودية والإمارات والأردن والعراق والكويت وقطر والبحرين وعُمان ولبنان. لسنا طرفًا في الاتفاق بينكم وبين مقدم الخدمة، لكننا نوثّقه ونساعد عند الخلاف.',
          en: 'myzaffah connects couples and their families with wedding vendors in Saudi Arabia, the UAE, Jordan, Iraq, Kuwait, Qatar, Bahrain, Oman and Lebanon. We are not a party to your agreement with a vendor, but we record it and help if there is a dispute.',
          fr: "myzaffah met en relation les couples et leurs familles avec des prestataires de mariage en Arabie saoudite, aux Émirats, en Jordanie, en Irak, au Koweït, au Qatar, à Bahreïn, à Oman et au Liban. Nous ne sommes pas partie à votre accord avec un prestataire, mais nous l'enregistrons et aidons en cas de litige.",
        },
      },
      {
        h: { ar: 'التصفح والحساب', en: 'Browsing and accounts', fr: 'Navigation et compte' },
        p: {
          ar: 'يمكن لأي شخص تصفح مقدمي الخدمات والأسعار والمقالات دون حساب. يلزم الحساب للمحادثة والحفظ والتخطيط والحجز، ويُنشأ برقم الجوال أو البريد الإلكتروني ورمز تحقق.',
          en: 'Anyone can browse vendors, prices and articles without an account. An account is needed to chat, save, plan and book, and is created with a phone number or email and a one-time code.',
          fr: 'Tout le monde peut consulter les prestataires, les prix et les articles sans compte. Un compte est nécessaire pour discuter, enregistrer, planifier et réserver ; il se crée avec un numéro de téléphone ou un e-mail et un code à usage unique.',
        },
      },
      {
        h: { ar: 'الحجز داخل التطبيق', en: 'Booking in the app', fr: "Réservation dans l'application" },
        p: {
          ar: 'يرسل مقدم الخدمة عرض الحجز في المحادثة، ويتأكد الحجز عندما توافقون عليه وعلى سياسة الإلغاء الخاصة به. يمكن الدفع داخل التطبيق أو مباشرة لمقدم الخدمة، لكن يجب أن يُسجَّل الحجز هنا. تُخفى أرقام الهاتف والبريد والروابط في المحادثة حتى يتأكد الحجز.',
          en: 'The vendor sends a booking offer in the chat, and the booking is confirmed when you accept it and the vendor’s cancellation policy. You may pay in the app or directly to the vendor, but the booking must be recorded here. Phone numbers, emails and links are hidden in the chat until a booking is confirmed.',
          fr: "Le prestataire envoie une offre de réservation dans la discussion ; la réservation est confirmée lorsque vous l'acceptez avec sa politique d'annulation. Le paiement peut se faire dans l'application ou directement au prestataire, mais la réservation doit être enregistrée ici. Les numéros, e-mails et liens sont masqués dans la discussion jusqu'à la confirmation.",
        },
      },
      {
        h: { ar: 'الإلغاء والخلافات', en: 'Cancellations and disputes', fr: 'Annulations et litiges' },
        p: {
          ar: 'يضع كل مقدم خدمة سياسة الإلغاء والاسترجاع الخاصة به، وتُطبَّق كما قبلتموها. إن حدثت مشكلة فأبلغوا مقدم الخدمة من صفحة الحجوزات أولًا، وإن لم تُحل خلال ٧ أيام فارفعوها إلى فريق myzaffah.',
          en: 'Each vendor sets their own cancellation and refund policy, which applies as you accepted it. If something goes wrong, report it to the vendor from your bookings page first; if it is not resolved within 7 days, pass it to the myzaffah team.',
          fr: "Chaque prestataire fixe sa propre politique d'annulation et de remboursement, appliquée telle que vous l'avez acceptée. En cas de problème, signalez-le d'abord au prestataire depuis vos réservations ; s'il n'est pas résolu sous 7 jours, transmettez-le à l'équipe myzaffah.",
        },
      },
      {
        h: { ar: 'التقييمات', en: 'Reviews', fr: 'Avis' },
        p: {
          ar: 'يقيّم فقط من حجز عبر التطبيق. قد يستورد مقدم الخدمة حتى ٥ تقييمات من عملاء سابقين بعد تحققنا منها، وتظهر معلَّمة. يمكن لمقدم الخدمة الرد على التقييم أو الإبلاغ عنه، ويقرر المشرف إبقاءه أو حذفه.',
          en: 'Only people who booked through the app can review. A vendor may import up to 5 reviews from past clients after we check them; they are marked as imported. Vendors can reply to or report a review, and an admin decides whether it stays.',
          fr: "Seules les personnes ayant réservé via l'application peuvent laisser un avis. Un prestataire peut importer jusqu'à 5 avis d'anciens clients après vérification ; ils sont signalés comme importés. Les prestataires peuvent répondre à un avis ou le signaler, et un administrateur décide de le conserver.",
        },
      },
      {
        h: { ar: 'الصور', en: 'Photos', fr: 'Photos' },
        p: {
          ar: 'من يرفع صورة مسؤول عن موافقة كل من يظهر فيها. نراجع الصور قبل نشرها، ونحذف أي صورة تصلنا شكوى بشأنها.',
          en: 'Whoever uploads a photo is responsible for the consent of everyone in it. We review photos before they appear and remove any photo we receive a complaint about.',
          fr: "La personne qui publie une photo est responsable du consentement de chacun de ceux qui y figurent. Nous vérifions les photos avant publication et retirons toute photo faisant l'objet d'une plainte.",
        },
      },
    ],
  },
  {
    id: 'privacy',
    title: { ar: 'سياسة الخصوصية', en: 'Privacy policy', fr: 'Politique de confidentialité' },
    sections: [
      {
        h: { ar: 'ما نجمعه', en: 'What we collect', fr: 'Ce que nous collectons' },
        p: {
          ar: 'رقم الجوال والبريد الإلكتروني، ومعلومات الفرح التي تدخلونها (المدينة والتاريخ والمناسبات)، وقائمة الضيوف وأرقامهم، والمحادثات مع مقدمي الخدمات، والصور التي ترفعونها.',
          en: 'Your phone number and email, the wedding details you enter (city, date, events), your guest list and their numbers, chats with vendors, and photos you upload.',
          fr: 'Votre numéro et votre e-mail, les détails du mariage que vous saisissez (ville, date, événements), votre liste d’invités et leurs numéros, les discussions avec les prestataires et les photos que vous publiez.',
        },
      },
      {
        h: { ar: 'كيف نستخدمه', en: 'How we use it', fr: 'Comment nous les utilisons' },
        p: {
          ar: 'لتشغيل حسابكم، وإرسال رموز التحقق وتأكيدات الحجز، وحل الخلافات. لا نبيع بياناتكم، ولا نشارك أرقامكم مع مقدمي الخدمات قبل تأكيد الحجز.',
          en: 'To run your account, send sign-in codes and booking confirmations, and resolve disputes. We do not sell your data, and we do not share your contact details with vendors before a booking is confirmed.',
          fr: 'Pour faire fonctionner votre compte, envoyer les codes de connexion et les confirmations, et résoudre les litiges. Nous ne vendons pas vos données et ne partageons pas vos coordonnées avec les prestataires avant la confirmation d’une réservation.',
        },
      },
      {
        h: { ar: 'أرقام الضيوف', en: 'Guests’ numbers', fr: 'Numéros des invités' },
        p: {
          ar: 'تُستخدم أرقام ضيوفكم فقط لفتح رسالة واتساب من جهازكم أنتم. لا نرسل إليهم شيئًا من طرفنا.',
          en: 'Your guests’ numbers are used only to open a WhatsApp message from your own phone. We never message them ourselves.',
          fr: 'Les numéros de vos invités servent uniquement à ouvrir un message WhatsApp depuis votre propre téléphone. Nous ne leur écrivons jamais nous-mêmes.',
        },
      },
      {
        h: { ar: 'الحذف', en: 'Deletion', fr: 'Suppression' },
        p: {
          ar: 'يمكنكم طلب حذف حسابكم وكل بياناته في أي وقت من صفحة حسابي، ونحذفها خلال ٣٠ يومًا إلا ما يلزمنا القانون بحفظه.',
          en: 'You can ask us to delete your account and all its data at any time from your account page. We delete it within 30 days, except what the law requires us to keep.',
          fr: 'Vous pouvez demander la suppression de votre compte et de toutes ses données à tout moment depuis votre page compte. Nous les supprimons sous 30 jours, sauf ce que la loi nous oblige à conserver.',
        },
      },
    ],
  },
  {
    id: 'vendor-agreement',
    title: { ar: 'اتفاقية مقدمي الخدمات', en: 'Vendor agreement', fr: 'Accord prestataires' },
    sections: [
      {
        h: { ar: 'الترخيص', en: 'Licence', fr: 'Licence' },
        p: {
          ar: 'نقبل الأنشطة المرخّصة فقط: رخصة تجارية حيث تُصدر، وإلا فسجل تجاري أو تصريح بلدية أو رخصة عمل حر سارية. يجب تحديث الترخيص قبل انتهائه، وإلا تُوقف الصفحة مؤقتًا.',
          en: 'We accept licensed businesses only: a trade licence where one is issued, otherwise a valid commercial registration, municipal permit or freelance licence. The licence must be renewed before it expires, or the page is paused.',
          fr: "Nous n'acceptons que les activités autorisées : licence commerciale là où elle existe, sinon registre du commerce, permis municipal ou licence de travailleur indépendant en cours de validité. La licence doit être renouvelée avant expiration, sinon la page est suspendue.",
        },
      },
      {
        h: { ar: 'الاتفاق داخل المنصة', en: 'Deals stay on the platform', fr: 'Les accords restent sur la plateforme' },
        p: {
          ar: 'كل اتفاق مع عرسان تعرفتم عليهم عبر myzaffah يُتم بعرض حجز داخل التطبيق. طلب التواصل خارج التطبيق قبل الحجز، أو إتمام الاتفاق خارجه، يؤدي إلى إيقاف الحساب، وقد يؤدي إلى حذفه مع كل صوره وتقييماته.',
          en: 'Every deal with a couple you met through myzaffah is made with a booking offer in the app. Asking to talk outside the app before a booking, or closing the deal outside it, leads to suspension and may lead to deletion of the account with all its photos and reviews.',
          fr: "Tout accord avec un couple rencontré via myzaffah se conclut par une offre de réservation dans l'application. Demander un contact extérieur avant la réservation, ou conclure en dehors, entraîne la suspension et peut entraîner la suppression du compte avec ses photos et avis.",
        },
      },
      {
        h: { ar: 'الصور والفيديو', en: 'Photos and video', fr: 'Photos et vidéos' },
        p: {
          ar: 'حتى ٤٠ صورة حقيقية من أعمالكم، والفيديو بروابط من يوتيوب وغيره. أنتم مسؤولون عن موافقة كل من يظهر في صوركم، خاصة النساء.',
          en: 'Up to 40 real photos of your work, and video as links from YouTube and other sites. You are responsible for the consent of everyone in your photos, especially women.',
          fr: "Jusqu'à 40 vraies photos de votre travail, et la vidéo sous forme de liens (YouTube, etc.). Vous êtes responsable du consentement de chaque personne figurant sur vos photos, en particulier les femmes.",
        },
      },
      {
        h: { ar: 'سياسة الإلغاء', en: 'Cancellation policy', fr: "Politique d'annulation" },
        p: {
          ar: 'تضعون سياسة إلغاء واسترجاع واضحة يقبلها العرسان مع كل حجز، وتلتزمون بها. البلاغات تصلكم أولًا، ولديكم ٧ أيام لحلها قبل أن تُرفع إلى فريقنا.',
          en: 'You set a clear cancellation and refund policy that couples accept with each booking, and you keep to it. Problems reach you first, and you have 7 days to resolve them before they go to our team.',
          fr: "Vous fixez une politique d'annulation et de remboursement claire, acceptée par les couples à chaque réservation, et vous la respectez. Les signalements vous parviennent d'abord ; vous avez 7 jours pour les résoudre avant qu'ils ne soient transmis à notre équipe.",
        },
      },
      {
        h: { ar: 'الرسوم', en: 'Fees', fr: 'Frais' },
        p: {
          ar: 'تبدأ المدة من يوم قبول طلبكم: أول ١٨٠ يومًا مجانًا، ثم رسم شهري رمزي حتى نهاية السنة الأولى، ثم السعر الشهري الكامل من بداية السنة الثانية. لا عمولة على الحجوزات. نعلن المبالغ قبل تطبيقها بثلاثين يومًا على الأقل.',
          en: 'The clock starts on the day your application is approved: the first 180 days are free, then a small flat monthly fee applies until the end of your first year, then the full monthly price from the start of your second year. We take no commission on bookings. We will announce the amounts at least 30 days before they apply.',
          fr: "La période commence le jour où votre demande est approuvée : les 180 premiers jours sont gratuits, puis des frais mensuels modestes s'appliquent jusqu'à la fin de votre première année, puis le prix mensuel complet à partir de la deuxième année. Nous ne prenons aucune commission sur les réservations. Nous annoncerons les montants au moins 30 jours avant leur application.",
        },
      },
      {
        h: { ar: 'الشارات', en: 'Badges', fr: 'Badges' },
        p: {
          ar: 'شارة «من المؤسسين» يمنحها فريقنا لأول ٢٠ مقدم خدمة يختارهم في كل مدينة. والدانة تكريم سنوي يمنحه المشرفون بأنفسهم، ولا يُشترى ولا يُطلب.',
          en: 'The Founding Vendor badge is given by our team to the first 20 vendors it picks in each city. Al-Dana is a yearly honour granted by admins themselves; it cannot be bought or requested.',
          fr: "Le badge « Fondateur » est attribué par notre équipe aux 20 premiers prestataires qu'elle choisit dans chaque ville. Al-Dana est une distinction annuelle décernée par les administrateurs ; elle ne s'achète ni ne se demande.",
        },
      },
    ],
  },
];
