import type { Lang } from '../lib/i18n';
import type { RegionId } from './regions';

type L = Record<Lang, string>;

/**
 * Articles written by the myzaffah team and guest journalists. Each one carries its own
 * Arabic, English and French text. Admins add more from the admin area; the yearly
 * al-Dana announcement for each country is generated from the honors data.
 */
export type Article = {
  id: string;
  kind: 'guide' | 'tradition' | 'dana';
  author: string;
  authorRole: 'team' | 'journalist';
  date: string;
  region?: RegionId;
  title: L;
  summary: L;
  body: L[];
};

export const KIND_LABEL: Record<Article['kind'], string> = { guide: 'دليل', tradition: 'عادات وتقاليد', dana: 'الدانة' };

export const ARTICLES: Article[] = [
  {
    id: 'plan-12-months',
    kind: 'guide',
    author: 'فريق myzaffah',
    authorRole: 'team',
    date: '2026-12-01',
    title: {
      ar: 'خطة الفرح في اثني عشر شهرًا',
      en: 'Your wedding plan in twelve months',
      fr: 'Votre mariage en douze mois',
    },
    summary: {
      ar: 'ما الذي تحجزونه أولًا، ومتى ترسلون الدعوات، وكيف توزعون المهام بين العائلتين.',
      en: 'What to book first, when to send invitations, and how to share the work between both families.',
      fr: 'Que réserver en premier, quand envoyer les invitations et comment partager les tâches entre les deux familles.',
    },
    body: [
      {
        ar: 'ابدؤوا بالقاعة والتاريخ، فالقاعات المميزة تُحجز قبل الموسم بعشرة أشهر أو أكثر، خاصة في الصيف وبعد العيدين.',
        en: 'Start with the venue and the date. Popular halls are booked ten months or more ahead, especially in summer and after the two Eids.',
        fr: 'Commencez par la salle et la date. Les salles prisées se réservent dix mois à l’avance ou plus, surtout l’été et après les deux Aïds.',
      },
      {
        ar: 'بعدها احجزوا المصورة وفرقة الزفة ومنسق الكوشة، ثم الفستان والتجميل. اتركوا التوزيعات والبطاقات للأشهر الثلاثة الأخيرة.',
        en: 'Next, book the photographer, the zaffa band and the kosha designer, then the dress and beauty. Leave favours and cards for the last three months.',
        fr: 'Réservez ensuite la photographe, la troupe de zaffa et le décorateur de la kosha, puis la robe et la beauté. Gardez les cadeaux et les cartes pour les trois derniers mois.',
      },
      {
        ar: 'شاركوا قائمة المهام مع أفراد العائلة من «فريق الفرح» في حسابكم، وحددوا لكل واحد صلاحية التعديل أو الاطلاع فقط.',
        en: 'Share the checklist with family through the Wedding team in your account, giving each person edit or view-only access.',
        fr: 'Partagez la liste avec la famille via l’équipe du mariage dans votre compte, en donnant à chacun un accès en modification ou en lecture seule.',
      },
    ],
  },
  {
    id: 'henna-night',
    kind: 'tradition',
    author: 'ريم الحسن',
    authorRole: 'journalist',
    date: '2026-11-20',
    title: {
      ar: 'ليلة الحناء: تقاليد من الخليج إلى الشام',
      en: 'Henna night: traditions from the Gulf to the Levant',
      fr: 'La nuit du henné : traditions du Golfe au Levant',
    },
    summary: {
      ar: 'كيف تحتفل العائلات بليلة الحناء في مدن مختلفة، وما الذي تحتاجونه لتنظيمها.',
      en: 'How families celebrate the henna night in different cities, and what you need to organise one.',
      fr: 'Comment les familles célèbrent la nuit du henné selon les villes, et ce qu’il faut pour l’organiser.',
    },
    body: [
      {
        ar: 'تبقى ليلة الحناء من أجمل ليالي الفرح، تجتمع فيها نساء العائلتين حول العروس بالأغاني والزي التقليدي.',
        en: 'The henna night remains one of the loveliest nights of a wedding, when the women of both families gather around the bride with songs and traditional dress.',
        fr: 'La nuit du henné reste l’une des plus belles du mariage : les femmes des deux familles entourent la mariée de chants et de tenues traditionnelles.',
      },
      {
        ar: 'تحتاجون نقاشة حناء، وتنسيقًا بسيطًا للمكان، وضيافة خفيفة. ويفضّل كثيرون طاقمًا نسائيًا بالكامل لهذه الليلة.',
        en: 'You need a henna artist, simple décor and light catering. Many families prefer a fully women-run team for this night.',
        fr: 'Il vous faut une artiste du henné, une décoration simple et un buffet léger. Beaucoup de familles préfèrent une équipe entièrement féminine pour cette soirée.',
      },
    ],
  },
  {
    id: 'whatsapp-invites',
    kind: 'guide',
    author: 'فريق myzaffah',
    authorRole: 'team',
    date: '2026-11-05',
    title: {
      ar: 'دعوات واتساب أنيقة وردود منظمة',
      en: 'Elegant WhatsApp invitations and tidy replies',
      fr: 'Des invitations WhatsApp élégantes et des réponses bien suivies',
    },
    summary: {
      ar: 'صمموا بطاقتكم، وأضيفوا صورتكم إن أحببتم، وأرسلوا رابطًا يرد منه الضيوف بضغطة واحدة.',
      en: 'Design your card, add your photo if you like, and send a link guests can reply to in one tap.',
      fr: 'Créez votre carte, ajoutez votre photo si vous le souhaitez et envoyez un lien auquel les invités répondent en un geste.',
    },
    body: [
      {
        ar: 'اختاروا من أربعة تصاميم، واكتبوا الأسماء ومكان الحفل ورسالتكم. تظهر البطاقة صورة في محادثة واتساب وتحتها رابط الرد.',
        en: 'Choose one of four designs and add the names, venue and your message. The card shows as an image in the WhatsApp chat with the reply link underneath.',
        fr: 'Choisissez parmi quatre modèles et ajoutez les noms, le lieu et votre message. La carte s’affiche en image dans WhatsApp, avec le lien de réponse en dessous.',
      },
      {
        ar: 'إن اخترتم قسمًا للرجال وآخر للنساء، يمكنكم إرسال دعوات كل قسم على حدة ومتابعة ردوده.',
        en: 'If you chose separate men’s and women’s sections, you can send each section its own invitations and follow its replies.',
        fr: 'Si vous avez choisi des espaces séparés pour les hommes et les femmes, vous pouvez envoyer des invitations distinctes et suivre les réponses de chacun.',
      },
    ],
  },
  {
    id: 'choose-hall',
    kind: 'guide',
    author: 'فريق myzaffah',
    authorRole: 'team',
    date: '2026-10-22',
    title: {
      ar: 'عشرة أسئلة قبل حجز القاعة',
      en: 'Ten questions before you book a hall',
      fr: 'Dix questions avant de réserver une salle',
    },
    summary: {
      ar: 'السعة، والأقسام المنفصلة، والمواقف، والضيافة، وسياسة الإلغاء: ما يجب أن تسألوه قبل دفع العربون.',
      en: 'Capacity, separate sections, parking, catering and the cancellation policy: what to ask before paying a deposit.',
      fr: 'Capacité, espaces séparés, parking, traiteur et conditions d’annulation : ce qu’il faut demander avant de verser un acompte.',
    },
    body: [
      {
        ar: 'اسألوا عن السعة الفعلية لكل قسم، وعن وقت الدخول والخروج، وهل الضيافة من القاعة أو من خارجها.',
        en: 'Ask about the real capacity of each section, the start and end times, and whether catering comes from the hall or outside.',
        fr: 'Demandez la capacité réelle de chaque espace, les horaires d’arrivée et de départ, et si le traiteur est celui de la salle ou externe.',
      },
      {
        ar: 'اقرؤوا سياسة الإلغاء في عرض الحجز داخل التطبيق قبل قبوله، فهي تحدد ما يُسترد إن تغيرت خططكم.',
        en: 'Read the cancellation policy in the booking offer in the app before accepting it; it sets what is refunded if your plans change.',
        fr: 'Lisez les conditions d’annulation dans l’offre de réservation avant de l’accepter : elles fixent ce qui est remboursé si vos projets changent.',
      },
    ],
  },
  {
    id: 'milka-guide',
    kind: 'tradition',
    author: 'هالة يوسف',
    authorRole: 'journalist',
    date: '2026-10-02',
    title: {
      ar: 'الملكة وكتب الكتاب: دليل مختصر',
      en: 'The milka and katb el-kitab: a short guide',
      fr: 'La milka et le katb el-kitab : petit guide',
    },
    summary: {
      ar: 'من المأذون إلى الضيافة: ترتيبات عقد القران كما تقيمها العائلات اليوم.',
      en: 'From the officiant to the catering: how families arrange the marriage contract today.',
      fr: 'Du célébrant au buffet : comment les familles organisent aujourd’hui le contrat de mariage.',
    },
    body: [
      {
        ar: 'يُحجز المأذون مبكرًا في المواسم، وتُجهَّز الأوراق المطلوبة قبل الموعد بأسبوعين على الأقل.',
        en: 'Book the officiant early in busy seasons, and have the required papers ready at least two weeks before.',
        fr: 'Réservez le célébrant tôt en haute saison et préparez les documents au moins deux semaines avant.',
      },
      {
        ar: 'يفضّل كثيرون حفلًا صغيرًا للعائلتين مع ضيافة وحلويات، ويمكن تأجير المستلزمات بدل شرائها.',
        en: 'Many prefer a small gathering of both families with refreshments and sweets, and supplies can be rented rather than bought.',
        fr: 'Beaucoup préfèrent une petite réception des deux familles avec rafraîchissements et douceurs, et le matériel peut se louer.',
      },
    ],
  },
];
