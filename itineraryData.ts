import { ItineraryDay } from './types';

export const FIXED_ITINERARY: ItineraryDay[] = [
  {
    id: 'd1',
    date: '01/17',
    dayLabel: 'DAY1',
    activities: [
      {
        id: 'd1-a1',
        title: '起床出門',
        type: 'transport',
        time: '05:00',
        subItems: [
          { time: '05:00-06:00', text: '起床 出門 搭捷運' },
          { time: '06:00-06:30', text: '捷運環狀線 大坪林-新北產業園區' },
          { time: '06:40-07:06', text: '機場捷運 直達車 A3-A12 第一航廈' }
        ]
      },
      {
        id: 'd1-a2',
        title: '桃園機場',
        type: 'activity',
        time: '07:20',
        subItems: [
          { time: '07:20-09:20', text: '機場報到 托運 出關 逛逛' }
        ]
      },
      {
        id: 'd1-a3',
        title: '大阪飛機',
        type: 'flight',
        time: '09:20',
        subItems: [
          { time: '09:20-12:50', text: 'AIRBUS A350-900' },
          { time: '12:50-14:00', text: '落地 出關 行李 搭車' }
        ]
      },
      {
        id: 'd1-a4',
        title: '前往京都 (HARUKA)',
        type: 'transport',
        time: '14:14',
        transportNote: '關西機場特快 HARUKA 約 80 min',
        subItems: [
          { time: '14:14-15:34', text: '預計班次' },
          { time: '14:44-16:04', text: '備選班次 (TBD)' }
        ]
      },
      {
        id: 'd1-a5',
        title: '飯店 OMO3 京都東寺',
        type: 'hotel',
        time: '16:00',
        mapUrl: 'https://maps.app.goo.gl/gYds524g6BeVPT1HA',
        subItems: [
          { time: '16:00-16:30', text: '從「京都」站 八條口出來步行約 13 分' },
          { time: '16:30-17:00', text: '飯店報到 行李' },
          { time: '17:00-17:30', text: '步行前往晚餐餐廳' }
        ]
      },
      {
        id: 'd1-a6',
        title: '晚餐 山內農場',
        type: 'food',
        time: '17:30',
        mapUrl: 'https://maps.app.goo.gl/DZqgkV95h9E6BhX29',
        subItems: [
          { text: '山內農場（日本九州料理） 京都中央口站前店' },
          { time: '17:30', text: '已訂位 Reserve with Google' }
        ]
      },
      {
        id: 'd1-a7',
        title: '京都車站逛街',
        type: 'shopping',
        time: '19:00',
        subItems: [
          { text: 'Yodobashi 友都八喜' },
          { text: 'AEON MALL 永旺夢樂城' }
        ],
        wishlist: ['行李箱', '無印良品', 'GU', 'UNIQLO']
      },
      {
        id: 'd1-a8',
        title: '飯店 OMO3 京都東寺',
        type: 'hotel',
        subItems: [{ text: '休息' }]
      }
    ]
  },
  {
    id: 'd2',
    date: '01/18',
    dayLabel: 'DAY2',
    activities: [
      {
        id: 'd2-a1',
        title: '起床出門',
        type: 'activity',
        time: '07:00',
        version: 'COMMON',
        subItems: [
          { time: '07:00-08:00', text: '起床 出門 退房' }
        ]
      },
      {
        id: 'd2-a2-A',
        title: '前往宇治 (方案A)',
        type: 'transport',
        time: '08:00',
        version: 'A',
        mapUrl: 'https://maps.app.goo.gl/cQA2hLao1PHBpC5X6',
        subItems: [
          { text: '行李服務: OMO3 Kyoto Toji -> OMO5 Kyoto Gion (JPY 1,300/件)' },
          { time: '08:00-09:00', text: 'OMO3 京都東寺 -> 京都車站 -> Uji Station' }
        ]
      },
      {
        id: 'd2-a2-B',
        title: '前往宇治 (方案B)',
        type: 'transport',
        time: '08:00',
        version: 'B',
        mapUrl: 'https://maps.app.goo.gl/rBn9LGdkPaqLarZcA',
        subItems: [
          { time: '08:00-08:30', text: '市區公車 202/207 (寄放行李至 OMO5 祇園)' },
          { time: '09:00-10:30', text: 'OMO5 祇園 -> 祇園四條 -> 中書島 -> 宇治' }
        ]
      },
      {
        id: 'd2-a3',
        title: '宇治車站 & 宇治工房',
        type: 'activity',
        time: '09:00',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/EU68eerMPeJd2og87',
        subItems: [
          { time: '09:00-11:00', text: '辻利宇治本店、平等院表參道、附近逛逛' },
          { time: '11:00-12:00', text: '福壽園 宇治茶工房 石臼製抹茶 (已預約, JPY 2,200)' }
        ]
      },
      {
        id: 'd2-a4',
        title: '宇治車站',
        type: 'transport',
        time: '12:30',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/SES5uj3Yhu2bNDXx9',
        subItems: [
          { time: '12:30-13:00', text: '步行回到宇治車站' }
        ]
      },
      {
        id: 'd2-a5',
        title: '前往奈良',
        type: 'transport',
        time: '13:00',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/iRGkMLFthQQZ6EnE7',
        subItems: [
          { time: '13:00-14:00', text: 'Uji -> 新田 -> 大久保 -> 近鐵奈良 -> 奈良公園' }
        ]
      },
      {
        id: 'd2-a6',
        title: '奈良公園',
        type: 'activity',
        time: '14:00',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/ApBrqnZi6dc2FdZXA',
        subItems: [
          { time: '14:00-18:00', text: '大佛布丁本舖、水谷茶屋、春日大社、中谷堂、草莓大福' }
        ],
        wishlist: ['大佛布丁', '春日大社', '中谷堂麻糬']
      },
      {
        id: 'd2-a7',
        title: '前往近鐵奈良車站',
        type: 'transport',
        time: '18:00',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/33PsnDAtc5w99g4W7',
        subItems: [
          { time: '18:00-18:15', text: '步行前往車站' }
        ]
      },
      {
        id: 'd2-a8',
        title: '前往祗園四條',
        type: 'transport',
        time: '18:20',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/jE2cRVZX9jrqfXmk6',
        subItems: [
          { time: '18:20-19:15', text: '近鐵奈良 -> 近鐵丹波橋 -> 丹波橋 -> 祗園四條' }
        ]
      },
      {
        id: 'd2-a9',
        title: '晚餐 鰻魚四代目菊川',
        type: 'food',
        time: '20:00',
        version: 'COMMON',
        mapUrl: 'https://maps.app.goo.gl/pkuR7q2iAoAwHku37',
        subItems: [
          { text: '已訂位 20:00 Reserve with Google' }
        ]
      },
      {
        id: 'd2-a10',
        title: '飯店 OMO5 祇園',
        type: 'hotel',
        version: 'COMMON',
        subItems: [{ text: '入住休息' }]
      }
    ]
  },
  {
    id: 'd3',
    date: '01/19',
    dayLabel: 'DAY3',
    activities: [
      {
        id: 'd3-a1',
        title: '起床出門',
        type: 'activity',
        time: '06:00',
        subItems: [{ time: '06:00-07:00', text: '起床 出門' }]
      },
      {
        id: 'd3-a2',
        title: '清水寺',
        type: 'activity',
        time: '07:00',
        mapUrl: 'https://maps.app.goo.gl/cZdd8DSyxcBcV4Jr9',
        subItems: [
          { time: '07:00-07:30', text: '搭公車/步行前往 (門票 JPY 400)' }
        ]
      },
      {
        id: 'd3-a3',
        title: '清水寺附近',
        type: 'activity',
        time: '09:30',
        mapUrl: 'https://maps.app.goo.gl/eZEno3L2opA7kazH8',
        subItems: [
          { time: '09:30-11:30', text: '二年坂、三年坂、星巴克、京都咖啡牛奶' }
        ]
      },
      {
        id: 'd3-a4',
        title: '挽肉與米 (領號碼牌)',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/NFRAeW9zbY2HoQm5A',
        subItems: [{ text: '前往領取晚餐號碼牌' }]
      },
      {
        id: 'd3-a5',
        title: '午餐 錦市場',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/GUJBY7HUUMtQBL6Z6',
        subItems: [{ text: '吃小吃' }]
      },
      {
        id: 'd3-a6',
        title: '前往花見小路',
        type: 'activity',
        time: '13:00',
        mapUrl: 'https://maps.app.goo.gl/gLET5t92YYpiPnVt5',
        subItems: [{ time: '13:00-14:00', text: '花見小路（南側）' }]
      },
      {
        id: 'd3-a7',
        title: '和服店 (岡本)',
        type: 'activity',
        time: '14:00',
        mapUrl: 'https://maps.app.goo.gl/by7Yn5ru9HYu8zmRA',
        subItems: [{ text: '預約 14:00 換和服' }]
      },
      {
        id: 'd3-a8',
        title: '八坂神社',
        type: 'activity',
        time: '14:00',
        mapUrl: 'https://maps.app.goo.gl/MCj44LrVTgRu86n56',
        subItems: [{ time: '14:00-16:00', text: '拍照 逛逛' }]
      },
      {
        id: 'd3-a9',
        title: '晚餐 挽肉與米',
        type: 'food',
        time: '17:00',
        mapUrl: 'https://maps.app.goo.gl/NFRAeW9zbY2HoQm5A',
        subItems: [{ text: '預計 17:00 (依號碼牌時間)' }]
      },
      {
        id: 'd3-a10',
        title: '晚餐/宵夜 拉麵',
        type: 'food',
        time: '18:00',
        mapUrl: 'https://maps.app.goo.gl/buYWXLqokEPmxvD38',
        subItems: [{ text: 'Dotombori Kamukura - Gion-Shijo Station' }]
      },
      {
        id: 'd3-a11',
        title: '鴨川納涼',
        type: 'activity',
        time: '18:00',
        mapUrl: 'https://maps.app.goo.gl/ehdsGCgZ8ckLnsHk7',
        subItems: [{ time: '18:00-19:00', text: '鴨川散步' }]
      },
      {
        id: 'd3-a12',
        title: '河原町',
        type: 'shopping',
        subItems: [{ text: '買宵夜回飯店' }]
      },
      {
        id: 'd3-a13',
        title: '飯店 OMO5 祇園',
        type: 'hotel',
        subItems: [{ text: '休息' }]
      }
    ]
  },
  {
    id: 'd4',
    date: '01/20',
    dayLabel: 'DAY4',
    activities: [
      {
        id: 'd4-a1',
        title: '起床出門',
        type: 'activity',
        subItems: [
          { text: '行李寄去 OMO7 大阪 (JPY 2,500/件)' }
        ]
      },
      {
        id: 'd4-a2',
        title: '前往大阪',
        type: 'transport',
        mapUrl: 'https://maps.app.goo.gl/REfpsnyKvMkuBtKY7',
        subItems: [
          { text: 'OMO5 祇園 -> OMO7 大阪 (約 ¥650)' }
        ]
      },
      {
        id: 'd4-a3',
        title: '通天閣',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/3rjfsNDtW6x6Jndv9?g_st=ic',
        subItems: [{ text: '吃炸和牛排 (Gyukatsu Daifuku)' }]
      },
      {
        id: 'd4-a4',
        title: '天王寺',
        type: 'food',
        subItems: [{ text: '和牛燒肉' }]
      },
      {
        id: 'd4-a5',
        title: '堂吉訶德 (新世界店)',
        type: 'shopping',
        mapUrl: 'https://maps.app.goo.gl/UKmkoBpLrxBNUVpr9',
        subItems: [{ text: 'MEGA 唐吉訶德 採購' }]
      },
      {
        id: 'd4-a6',
        title: '飯店 OMO7 大阪',
        type: 'hotel',
        subItems: [{ text: '休息' }]
      }
    ]
  },
  {
    id: 'd5',
    date: '01/21',
    dayLabel: 'DAY5',
    activities: [
      {
        id: 'd5-a1',
        title: '起床出門',
        type: 'activity',
        time: '06:00',
        subItems: [
          { time: '06:00-07:00', text: '起床 早餐' },
          { time: '07:00-07:30', text: '退房 寄放行李' }
        ]
      },
      {
        id: 'd5-a2',
        title: '搭接駁車去 USJ',
        type: 'transport',
        time: '08:00',
        subItems: [{ text: 'OMO7 to USJ Bus (已預訂)' }]
      },
      {
        id: 'd5-a3',
        title: '環球影城 (USJ)',
        type: 'activity',
        time: '09:30',
        subItems: [
          { text: '營業時間 09:30 - 19:00' },
          { text: '任天堂快速通關' }
        ]
      },
      {
        id: 'd5-a4',
        title: '麥當勞早餐',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/YK3fiw4dFRSb8JLq8',
        subItems: [{ text: '近鐵環球城飯店店' }]
      },
      {
        id: 'd5-a5',
        title: 'Shake Shack',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/eTWPWZndWkLvjLi2A',
        subItems: [{ text: 'The Park Front Hotel 店' }]
      },
      {
        id: 'd5-a6',
        title: '返回飯店 OMO7 大阪',
        type: 'transport',
        mapUrl: 'https://maps.app.goo.gl/XkExmyQGa8PpphDN9',
        subItems: [{ text: '從 USJ 返回 OMO7' }]
      }
    ]
  },
  {
    id: 'd6',
    date: '01/22',
    dayLabel: 'DAY6',
    activities: [
      {
        id: 'd6-a1',
        title: '起床出門',
        type: 'activity',
        time: '06:00',
        subItems: [{ time: '06:00-07:30', text: '起床 早餐 出門' }]
      },
      {
        id: 'd6-a2',
        title: '搭接駁車去 USJ',
        type: 'transport',
        time: '08:00',
        subItems: [{ text: 'OMO7 to USJ Bus (已預訂)' }]
      },
      {
        id: 'd6-a3',
        title: '環球影城 (USJ) Day 2',
        type: 'activity',
        time: '09:00',
        subItems: [
          { text: '營業時間 09:00 - 19:00' },
          { text: '哈利波特快速通關' }
        ]
      },
      {
        id: 'd6-a4',
        title: '麥當勞早餐',
        type: 'food',
        mapUrl: 'https://maps.app.goo.gl/YK3fiw4dFRSb8JLq8',
        subItems: [{ text: '近鐵環球城飯店店' }]
      },
      {
        id: 'd6-a5',
        title: 'USJ 周邊美食',
        type: 'food',
        subItems: [{ text: '找環球附近的食物吃' }]
      },
      {
        id: 'd6-a6',
        title: '返回飯店 OMO7 大阪',
        type: 'transport',
        mapUrl: 'https://maps.app.goo.gl/XkExmyQGa8PpphDN9',
        subItems: [{ text: '從 USJ 返回 OMO7' }]
      }
    ]
  },
  {
    id: 'd7',
    date: '01/23',
    dayLabel: 'DAY7',
    activities: [
      {
        id: 'd7-a1',
        title: '起床出門',
        type: 'activity',
        subItems: [{ text: '退房 (換房間)' }]
      },
      {
        id: 'd7-a2',
        title: '心齋橋',
        type: 'shopping',
        mapUrl: 'https://maps.app.goo.gl/rQbsH4ssAkggj2B3A?g_st=ic',
        subItems: [
          { text: 'Yakiniku KITAN 和牛飯' },
          { text: '逛街' }
        ]
      },
      {
        id: 'd7-a3',
        title: '飯店 OMO7 大阪',
        type: 'hotel',
        mapUrl: 'https://maps.app.goo.gl/ECVAnR14Cha1p3nEA',
        subItems: [{ text: '休息' }]
      }
    ]
  },
  {
    id: 'd8',
    date: '01/24',
    dayLabel: 'DAY8',
    activities: [
      {
        id: 'd8-a1',
        title: '起床 早餐',
        type: 'food',
        time: '07:00',
        subItems: [{ time: '07:00-10:00', text: '飯店早餐' }]
      },
      {
        id: 'd8-a2',
        title: '前往關西機場',
        type: 'transport',
        time: '11:00',
        mapUrl: 'https://maps.app.goo.gl/ECVAnR14Cha1p3nEA',
        subItems: [
          { time: '11:07-11:43', text: '南海特急 (特急 Rapi:t α)' },
          { time: '11:10-11:53', text: '南海本線 (空港急行)' }
        ]
      },
      {
        id: 'd8-a3',
        title: '關西機場 (KIX)',
        type: 'flight',
        time: '14:00',
        subItems: [
          { time: '14:00-16:15', text: '搭乘星宇 JX823' }
        ]
      },
      {
        id: 'd8-a4',
        title: '免稅店採購',
        type: 'shopping',
        subItems: [{ text: '日本機場免稅店' }]
      },
      {
        id: 'd8-a5',
        title: '回溫暖的家',
        type: 'activity',
        subItems: [{ text: '平安抵達' }]
      }
    ]
  }
];
