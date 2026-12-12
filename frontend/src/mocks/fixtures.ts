import type { Category, ListingDetail, PriceUnit, Source } from '../api/types'

export const CATEGORIES: Category[] = [
  { id: 'plumbing', name: 'Сантехника' },
  { id: 'electric', name: 'Электрика' },
  { id: 'furniture', name: 'Сборка мебели' },
  { id: 'cleaning', name: 'Уборка' },
  { id: 'moving', name: 'Грузчики' },
  { id: 'repair', name: 'Ремонт' },
]

type Seed = {
  id: number
  categoryId: string
  title: string
  specialistName: string
  price: number | null
  priceUnit: PriceUnit | null
  rating: number | null
  reviewsCount: number | null
  source: Source
  description: string | null
  updatedDays: number
  active?: boolean
}

const SEEDS: Seed[] = [
  { id: 1, categoryId: 'plumbing', title: 'Установка смесителя', specialistName: 'Иван П.', price: 1500, priceUnit: 'service', rating: 4.8, reviewsCount: 37, source: 'avito', description: 'Меняет смеситель за час, старый снимает и забирает. Выезд по Москве, цена за работу.', updatedDays: 0 },
  { id: 2, categoryId: 'plumbing', title: 'Повесить полку и зеркало', specialistName: 'Алексей Р.', price: 800, priceUnit: 'service', rating: 5, reviewsCount: 3, source: 'profi', description: 'Работает с бетоном и гипсокартоном, привозит крепёж под вес полки.', updatedDays: 1 },
  { id: 3, categoryId: 'plumbing', title: 'Замена унитаза', specialistName: 'Дмитрий О.', price: 2500, priceUnit: 'service', rating: 4.6, reviewsCount: 21, source: 'yandex', description: 'Снимает старый унитаз, ставит новый на гофру или жёсткий выпуск. Вывоз старого по договорённости.', updatedDays: 2 },
  { id: 4, categoryId: 'plumbing', title: 'Прочистка засора', specialistName: 'Мурат С.', price: 1200, priceUnit: 'hour', rating: 4.4, reviewsCount: 12, source: 'avito', description: 'Приезжает с тросом и камерой, работает по часам, минимальный заказ два часа.', updatedDays: 4 },
  { id: 5, categoryId: 'plumbing', title: 'Установка фильтра для воды', specialistName: 'Николай В.', price: null, priceUnit: null, rating: 4.2, reviewsCount: 8, source: 'profi', description: 'Цену называет после осмотра: зависит от модели фильтра и разводки.', updatedDays: 9 },
  { id: 6, categoryId: 'electric', title: 'Замена проводки в комнате', specialistName: 'Сергей М.', price: 2400, priceUnit: 'service', rating: 4.6, reviewsCount: 12, source: 'profi', description: 'Меняет проводку в комнате до 18 метров, штробит и ставит подрозетники.', updatedDays: 1 },
  { id: 7, categoryId: 'electric', title: 'Установка розеток, шесть штук', specialistName: 'Павел К.', price: 900, priceUnit: 'service', rating: 4.9, reviewsCount: 44, source: 'avito', description: 'Ставит розетки в бетон и гипсокартон, проверяет заземление.', updatedDays: 0 },
  { id: 8, categoryId: 'electric', title: 'Сборка электрощита', specialistName: 'Артём Б.', price: 3500, priceUnit: 'service', rating: 4.7, reviewsCount: 18, source: 'yandex', description: 'Собирает щит на 12 модулей с автоматами и УЗО, подписывает линии.', updatedDays: 3 },
  { id: 9, categoryId: 'electric', title: 'Поиск и устранение замыкания', specialistName: 'Виктор Н.', price: 1500, priceUnit: 'hour', rating: null, reviewsCount: null, source: 'profi', description: 'Ищет неисправность тепловизором и мультиметром, оплата по часам.', updatedDays: 6 },
  { id: 10, categoryId: 'furniture', title: 'Сборка шкафа на 2 метра', specialistName: 'Анна К.', price: null, priceUnit: null, rating: 4.9, reviewsCount: 54, source: 'yandex', description: 'Собирает корпусную мебель по инструкции, стоимость зависит от числа деталей.', updatedDays: 2 },
  { id: 11, categoryId: 'furniture', title: 'Сборка кухни', specialistName: 'Олег Т.', price: 3000, priceUnit: 'service', rating: 4.5, reviewsCount: 31, source: 'avito', description: 'Собирает кухонные шкафы, вешает фасады, настраивает доводчики.', updatedDays: 1 },
  { id: 12, categoryId: 'furniture', title: 'Повесить гардину', specialistName: 'Ирина С.', price: 900, priceUnit: 'service', rating: 4.8, reviewsCount: 9, source: 'profi', description: 'Разметка, крепёж, установка карниза до трёх метров.', updatedDays: 7 },
  { id: 13, categoryId: 'furniture', title: 'Сборка кровати с подъёмным механизмом', specialistName: 'Роман Ж.', price: 2500, priceUnit: 'service', rating: 4.3, reviewsCount: 16, source: 'yandex', description: 'Собирает основание, ставит газлифт и регулирует ход механизма.', updatedDays: 5 },
  { id: 14, categoryId: 'cleaning', title: 'Мытьё окон, шесть створок', specialistName: 'Дмитрий О.', price: 1200, priceUnit: 'service', rating: null, reviewsCount: null, source: 'avito', description: 'Моет стёкла, рамы и подоконники с двух сторон, привозит свой инвентарь.', updatedDays: 3 },
  { id: 15, categoryId: 'cleaning', title: 'Уборка после ремонта', specialistName: 'Елена Ф.', price: 90, priceUnit: 'm2', rating: 4.8, reviewsCount: 26, source: 'profi', description: 'Собирает пыль, отмывает следы краски и затирки, выносит мусор.', updatedDays: 1 },
  { id: 16, categoryId: 'cleaning', title: 'Генеральная уборка квартиры', specialistName: 'Ольга Д.', price: 2500, priceUnit: 'service', rating: 4.9, reviewsCount: 61, source: 'yandex', description: 'Убирает кухню, санузел и комнаты, работает вдвоём, время от четырёх часов.', updatedDays: 0 },
  { id: 17, categoryId: 'cleaning', title: 'Химчистка дивана', specialistName: 'Тимур А.', price: 3500, priceUnit: 'service', rating: 4.6, reviewsCount: 14, source: 'avito', description: 'Чистит обивку экстрактором, выводит пятна и запахи, сохнет за четыре часа.', updatedDays: 8 },
  { id: 18, categoryId: 'moving', title: 'Вынести старую мебель', specialistName: 'Мурат С.', price: 1500, priceUnit: 'hour', rating: 4.4, reviewsCount: 21, source: 'yandex', description: 'Разбирает и выносит мебель, вывоз на своей газели, оплата по часам.', updatedDays: 2 },
  { id: 19, categoryId: 'moving', title: 'Переезд офиса', specialistName: 'Григорий Л.', price: 700, priceUnit: 'hour', rating: 4.1, reviewsCount: 7, source: 'avito', description: 'Перевозит столы и технику, упаковывает хрупкое, работает бригадой из трёх человек.', updatedDays: 11 },
  { id: 20, categoryId: 'moving', title: 'Грузчики на день', specialistName: 'Сергей М.', price: 2000, priceUnit: 'hour', rating: 4.7, reviewsCount: 33, source: 'profi', description: 'Два грузчика на целый день, погрузка и разгрузка без подъёмника.', updatedDays: 1 },
  { id: 21, categoryId: 'moving', title: 'Собрать и перевезти пианино', specialistName: 'Андрей Ю.', price: null, priceUnit: null, rating: null, reviewsCount: null, source: 'yandex', description: 'Работает со струнными инструментами, цену называет после осмотра.', updatedDays: 14 },
  { id: 22, categoryId: 'repair', title: 'Косметический ремонт комнаты', specialistName: 'Илья В.', price: 5000, priceUnit: 'service', rating: 4.5, reviewsCount: 19, source: 'avito', description: 'Шпаклёвка, покраска, замена плинтуса. Смета после замера.', updatedDays: 2 },
  { id: 23, categoryId: 'repair', title: 'Штукатурка стен', specialistName: 'Максим П.', price: 300, priceUnit: 'm2', rating: 4.8, reviewsCount: 40, source: 'profi', description: 'Штукатурит по маякам, выводит углы, работает с гипсовыми смесями.', updatedDays: 40, active: false },
  { id: 24, categoryId: 'repair', title: 'Укладка плитки в санузле', specialistName: 'Денис К.', price: 4500, priceUnit: 'service', rating: 4.6, reviewsCount: 23, source: 'yandex', description: 'Кладёт плитку на стены и пол, режет под углы, затирает швы.', updatedDays: 3 },
  { id: 25, categoryId: 'repair', title: 'Натяжной потолок', specialistName: 'Артур Г.', price: 7000, priceUnit: 'service', rating: 4.2, reviewsCount: 11, source: 'avito', description: 'Ставит потолок до 20 метров с освещением, срок два дня.', updatedDays: 6 },
]

const categoryName = (id: string) => CATEGORIES.find((item) => item.id === id)?.name ?? id

export type FixtureListing = ListingDetail & { active: boolean }

export const LISTINGS: FixtureListing[] = SEEDS.map((seed) => ({
  id: seed.id,
  title: seed.title,
  specialistName: seed.specialistName,
  categoryId: seed.categoryId,
  categoryName: categoryName(seed.categoryId),
  city: 'Москва',
  price: seed.price,
  priceUnit: seed.priceUnit,
  rating: seed.rating,
  reviewsCount: seed.reviewsCount,
  source: seed.source,
  description: seed.description,
  updatedAt: new Date(Date.now() - seed.updatedDays * 86_400_000).toISOString(),
  active: seed.active ?? true,
}))
