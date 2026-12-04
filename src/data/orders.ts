import type { Locale } from '@/types/intl';

import { ORDER_CLIENTS } from '@/data/orderClients';

import type { IOrderRow } from '@/modules/orders/types/orderTable.types';

export const ORDER_ROWS: readonly IOrderRow[] = [
  {
    id: 1001,
    client: 'Артель «Кедр»',
    topic: 'redesign',
    status: 'done',
    due: '2026-11-03',
    budget: 226000
  },
  {
    id: 1004,
    client: 'Лаборатория «Маяк»',
    topic: 'redesign',
    status: 'done',
    due: '2026-12-27',
    budget: 111000
  },
  {
    id: 1008,
    client: 'Мастерская «Причал»',
    topic: 'app',
    status: 'done',
    due: '2027-02-01',
    budget: 285000
  },
  {
    id: 1012,
    client: 'Студия «Лунный сад»',
    topic: 'other',
    status: 'progress',
    due: '2026-12-07',
    budget: 106000
  },
  {
    id: 1013,
    client: 'Лаборатория «Северный ветер»',
    topic: 'other',
    status: 'new',
    due: '2026-11-20',
    budget: 459000
  },
  {
    id: 1017,
    client: 'Бюро «Тихая гавань»',
    topic: 'other',
    status: 'done',
    due: '2027-01-07',
    budget: 463000
  },
  {
    id: 1019,
    client: 'Мастерская «Янтарь»',
    topic: 'app',
    status: 'progress',
    due: '2027-02-09',
    budget: 49000
  },
  {
    id: 1024,
    client: 'Студия «Малахит»',
    topic: 'app',
    status: 'progress',
    due: '2026-11-12',
    budget: 475000
  },
  {
    id: 1027,
    client: 'Студия «Левада»',
    topic: 'app',
    status: 'progress',
    due: '2027-01-25',
    budget: 101000
  },
  {
    id: 1028,
    client: 'Мастерская «Полярис»',
    topic: 'redesign',
    status: 'done',
    due: '2027-02-19',
    budget: 60000
  },
  {
    id: 1033,
    client: 'Лаборатория «Тропа»',
    topic: 'other',
    status: 'new',
    due: '2027-01-23',
    budget: 463000
  },
  {
    id: 1035,
    client: 'Бюро «Светлица»',
    topic: 'other',
    status: 'progress',
    due: '2026-11-16',
    budget: 425000
  },
  {
    id: 1039,
    client: 'Артель «Ольха»',
    topic: 'redesign',
    status: 'done',
    due: '2027-01-12',
    budget: 42000
  },
  {
    id: 1040,
    client: 'Бюро «Горизонт»',
    topic: 'redesign',
    status: 'done',
    due: '2027-01-02',
    budget: 489000
  },
  {
    id: 1045,
    client: 'Лаборатория «Весы»',
    topic: 'redesign',
    status: 'new',
    due: '2027-01-07',
    budget: 293000
  },
  {
    id: 1046,
    client: 'Мастерская «Рябина»',
    topic: 'site',
    status: 'progress',
    due: '2026-12-09',
    budget: 423000
  },
  {
    id: 1049,
    client: 'Бюро «Бирюза»',
    topic: 'redesign',
    status: 'new',
    due: '2027-01-16',
    budget: 497000
  },
  {
    id: 1054,
    client: 'Бюро «Сосновый бор»',
    topic: 'other',
    status: 'done',
    due: '2026-12-05',
    budget: 421000
  },
  {
    id: 1057,
    client: 'Лаборатория «Фарватер»',
    topic: 'redesign',
    status: 'progress',
    due: '2026-11-18',
    budget: 222000
  },
  {
    id: 1060,
    client: 'Артель «Лазурит»',
    topic: 'redesign',
    status: 'new',
    due: '2026-11-27',
    budget: 495000
  },
  {
    id: 1063,
    client: 'Артель «Мельница»',
    topic: 'app',
    status: 'progress',
    due: '2027-01-14',
    budget: 308000
  },
  {
    id: 1066,
    client: 'Мастерская «Перекресток»',
    topic: 'redesign',
    status: 'progress',
    due: '2027-02-05',
    budget: 281000
  },
  {
    id: 1067,
    client: 'Лаборатория «Звонница»',
    topic: 'app',
    status: 'progress',
    due: '2026-11-23',
    budget: 41000
  },
  {
    id: 1070,
    client: 'Мастерская «Ковчег»',
    topic: 'other',
    status: 'progress',
    due: '2026-11-22',
    budget: 67000
  },
  {
    id: 1074,
    client: 'Лаборатория «Сад камней»',
    topic: 'redesign',
    status: 'done',
    due: '2026-11-22',
    budget: 205000
  },
  {
    id: 1078,
    client: 'Артель «Ладья»',
    topic: 'redesign',
    status: 'done',
    due: '2027-02-04',
    budget: 229000
  },
  {
    id: 1079,
    client: 'Лаборатория «Родник»',
    topic: 'other',
    status: 'new',
    due: '2027-01-08',
    budget: 156000
  },
  {
    id: 1084,
    client: 'Бюро «Ясень»',
    topic: 'app',
    status: 'done',
    due: '2027-02-09',
    budget: 463000
  },
  {
    id: 1086,
    client: 'Лаборатория «Кристалл»',
    topic: 'other',
    status: 'progress',
    due: '2026-12-02',
    budget: 488000
  },
  {
    id: 1089,
    client: 'Студия «Прибой»',
    topic: 'redesign',
    status: 'done',
    due: '2027-01-07',
    budget: 446000
  },
  {
    id: 1093,
    client: 'Артель «Зарница»',
    topic: 'app',
    status: 'progress',
    due: '2027-01-09',
    budget: 360000
  },
  {
    id: 1095,
    client: 'Бюро «Дубрава»',
    topic: 'site',
    status: 'new',
    due: '2027-02-21',
    budget: 219000
  },
  {
    id: 1099,
    client: 'Студия «Опушка»',
    topic: 'app',
    status: 'new',
    due: '2027-01-14',
    budget: 354000
  },
  {
    id: 1102,
    client: 'Студия «Каравелла»',
    topic: 'app',
    status: 'new',
    due: '2027-01-28',
    budget: 371000
  },
  {
    id: 1105,
    client: 'Артель «Пристань»',
    topic: 'other',
    status: 'progress',
    due: '2027-02-21',
    budget: 490000
  },
  {
    id: 1107,
    client: 'Студия «Лагуна»',
    topic: 'redesign',
    status: 'done',
    due: '2026-12-05',
    budget: 326000
  },
  {
    id: 1110,
    client: 'Лаборатория «Утес»',
    topic: 'app',
    status: 'done',
    due: '2027-01-28',
    budget: 261000
  },
  {
    id: 1114,
    client: 'Лаборатория «Верста»',
    topic: 'redesign',
    status: 'done',
    due: '2026-11-18',
    budget: 448000
  },
  {
    id: 1115,
    client: 'Мастерская «Липа»',
    topic: 'app',
    status: 'done',
    due: '2027-02-24',
    budget: 220000
  },
  {
    id: 1120,
    client: 'Лаборатория «Бриз»',
    topic: 'other',
    status: 'done',
    due: '2027-02-19',
    budget: 266000
  },
  {
    id: 1123,
    client: 'Бюро «Зенит»',
    topic: 'app',
    status: 'progress',
    due: '2027-02-21',
    budget: 486000
  },
  {
    id: 1124,
    client: 'Мастерская «Пион»',
    topic: 'other',
    status: 'new',
    due: '2027-02-11',
    budget: 77000
  },
  {
    id: 1127,
    client: 'Лаборатория «Ясная поляна»',
    topic: 'app',
    status: 'done',
    due: '2027-02-19',
    budget: 371000
  },
  {
    id: 1131,
    client: 'Артель «Огниво»',
    topic: 'site',
    status: 'new',
    due: '2026-11-08',
    budget: 215000
  }
];

export const getOrderRows = (locale: Locale): readonly IOrderRow[] => {
  if (locale === 'ru') return ORDER_ROWS;

  const clients = ORDER_CLIENTS[locale];

  return ORDER_ROWS.map((row) => ({
    ...row,
    client: clients[row.id] ?? row.client
  }));
};
