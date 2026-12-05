export interface SiteContentMap {
  brand_name: string;
  city: string;
  hero_title: string;
  hero_subtitle: string;
  hero_cta_primary: string;
  hero_cta_secondary: string;
  address: string;
  phone_primary: string;
  phone_secondary: string;
  work_hours: string;
  warranty_note: string;
  about_summary: string;
}

export interface ServiceItem {
  id: number;
  code: string;
  category: string;
  title: string;
  description: string;
  priceUzs: number;
  durationText: string;
  isActive: boolean;
  sortOrder: number;
}

export interface QaEntryItem {
  id: number;
  question: string;
  answer: string;
  source: "admin" | "ai";
  isActive: boolean;
  hitCount: number;
  createdAt: string;
}

export interface UserMessageItem {
  id: number;
  sessionId: string;
  userQuestion: string;
  assistantAnswer: string;
  answerSource: "admin_db" | "gemini" | "groq";
  createdAt: string;
}

export interface FeedbackItem {
  id: number;
  name: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  message: string;
  source: "web" | "tma";
  status: "new" | "in_progress" | "done";
  telegramSent: boolean;
  createdAt: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentMap = {
  brand_name: "UstaGarage",
  city: "Ташкент",
  hero_title: "Точный ремонт и диагностика автомобилей в Ташкенте",
  hero_subtitle:
    "Обслуживаем Chevrolet, Kia, Hyundai, BYD и Toyota. Фиксируем стоимость работ в сумах до начала ремонта и показываем состояние узлов на подъёмнике.",
  hero_cta_primary: "Записаться на сервис",
  hero_cta_secondary: "Смотреть прайс",
  address: "г. Ташкент, Мирзо-Улугбекский район, ул. Паркентская, 148",
  phone_primary: "+998 (90) 842-15-00",
  phone_secondary: "+998 (71) 205-44-10",
  work_hours: "Пн–Сб: 09:00 – 20:00, Вс: 10:00 – 17:00",
  warranty_note: "Гарантия на выполненные работы 6 месяцев или 10 000 км пробега",
  about_summary:
    "Четыре поста с подъёмниками до 4 тонн, дилерские сканеры Launch и GDS, склад оригинальных расходников и масел под популярные в Узбекистане модели.",
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    code: "TO-01",
    category: "Плановое ТО",
    title: "Замена масла двигателя и масляного фильтра",
    description: "Слив отработки, замена фильтра, сброс межсервисного интервала, проверка уровня технических жидкостей.",
    priceUzs: 180000,
    durationText: "40 мин",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 2,
    code: "DGN-02",
    category: "Диагностика",
    title: "Компьютерная диагностика всех блоков",
    description: "Чтение и расшифровка ошибок ЭБУ, АКПП, ABS, подушек безопасности, проверка коррекций форсунок.",
    priceUzs: 220000,
    durationText: "45 мин",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 3,
    code: "CHS-03",
    category: "Ходовая часть",
    title: "Диагностика и протяжка ходовой части",
    description: "Осмотр шаровых, сайлентблоков, амортизаторов, рулевых наконечников и ступичных подшипников.",
    priceUzs: 150000,
    durationText: "35 мин",
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 4,
    code: "BRK-04",
    category: "Тормозная система",
    title: "Замена передних тормозных колодок",
    description: "Замена комплекта колодок, очистка и смазка направляющих суппорта, проверка состояния дисков.",
    priceUzs: 210000,
    durationText: "50 мин",
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 5,
    code: "TRN-05",
    category: "Двигатель и КПП",
    title: "Частичная замена масла АКПП",
    description: "Замена трансмиссионной жидкости с проверкой уровня по температуре и контролем поддона.",
    priceUzs: 480000,
    durationText: "1.5 ч",
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 6,
    code: "CLM-06",
    category: "Климат и электрика",
    title: "Заправка автокондиционера фреоном R134a",
    description: "Вакуумирование контура, тест герметичности, заправка фреоном и компрессорным маслом.",
    priceUzs: 360000,
    durationText: "50 мин",
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 7,
    code: "ALIGN-07",
    category: "Ходовая часть",
    title: "3D развал-схождение передней и задней оси",
    description: "Точная калибровка углов установки колёс на оптическом стенде с распечаткой протокола.",
    priceUzs: 250000,
    durationText: "45 мин",
    isActive: true,
    sortOrder: 7,
  },
  {
    id: 8,
    code: "ENG-08",
    category: "Двигатель и КПП",
    title: "Промывка топливных форсунок на стенде",
    description: "Снятие, ультразвуковая очистка и проверка производительности на стенде для снижения расхода.",
    priceUzs: 540000,
    durationText: "2 ч",
    isActive: true,
    sortOrder: 8,
  },
];

export const DEFAULT_QA_ENTRIES: QaEntryItem[] = [
  {
    id: 1,
    question: "Сколько стоит замена масла двигателя?",
    answer:
      "Работа по замене моторного масла и фильтра стоит 180 000 сум и занимает около 40 минут. Расходники можно привезти свои или подобрать на нашем складе.",
    source: "admin",
    isActive: true,
    hitCount: 14,
    createdAt: "2026-12-01T09:00:00Z",
  },
  {
    id: 2,
    question: "Как вы работаете в выходные и какой адрес?",
    answer:
      "Мы находимся в Ташкенте по адресу: Мирзо-Улугбекский район, ул. Паркентская, 148. График работы: Пн–Сб с 09:00 до 20:00, Вс с 10:00 до 17:00. Телефон для записи: +998 (90) 842-15-00.",
    source: "admin",
    isActive: true,
    hitCount: 9,
    createdAt: "2026-12-01T09:05:00Z",
  },
  {
    id: 3,
    question: "Обслуживаете ли вы Chevrolet Cobalt, Gentra и BYD?",
    answer:
      "Да, Chevrolet (Cobalt, Gentra, Tracker, Monza), Kia, Hyundai и гибридные модели BYD — наши профильные автомобили. В наличии дилерские сканеры и расходники.",
    source: "admin",
    isActive: true,
    hitCount: 22,
    createdAt: "2026-12-01T09:10:00Z",
  },
];

export const WORKSHOP_BAYS = [
  { bay: "Бокс 01", status: "Свободен", vehicle: "Подъёмник 4т • Приёмка", code: "READY" },
  { bay: "Бокс 02", status: "В работе", vehicle: "Chevrolet Tracker • ТО-01", code: "BUSY" },
  { bay: "Бокс 03", status: "В работе", vehicle: "Kia K5 • 3D Развал", code: "BUSY" },
  { bay: "Бокс 04", status: "Свободен", vehicle: "Диагностический пост", code: "READY" },
];
