import type { ApiError } from './errors';

const PAGES: Record<number, { title: string; text: string }> = {
  400: {
    title: 'Некорректная ссылка',
    text: 'Ссылка на объявление повреждена.',
  },
  404: {
    title: 'Объявление не найдено',
    text: 'Возможно, ссылка устарела или объявление удалено.',
  },
  410: {
    title: 'Объявление снято',
    text: 'Мастер больше не размещает это объявление на площадке.',
  },
  500: {
    title: 'Что-то пошло не так',
    text: 'Мы уже разбираемся. Попробуйте открыть другое объявление.',
  },
};

export function renderErrorPage(error: ApiError): string {
  const page = PAGES[error.status] ?? PAGES[500];
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title} — JobbyHand</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 36rem; margin: 4rem auto; padding: 0 1rem; line-height: 1.5; }
    h1 { font-size: 1.5rem; margin-bottom: .5rem; }
    p { color: #444; }
    a { display: inline-block; margin-top: 1.5rem; }
  </style>
</head>
<body>
  <h1>${page.title}</h1>
  <p>${page.text}</p>
  <a href="/">Вернуться в каталог</a>
</body>
</html>`;
}