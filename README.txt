SUN NAILS — список дел перед публикацией (TODO)

1. ДОМЕН: в js/data.js, canonical/og-тегах и sitemap.xml стоит https://sunnails.ru.
   Старый адрес sunails.ru не открывается. Проверьте реальный домен и замените
   во всех файлах (поиск по строке "sunnails.ru").
2. Контакты: реальный телефон (data.js, index.html, contacts.html, все статьи),
   ссылки Telegram и WhatsApp (data.js: telegram, whatsapp).
3. Адрес студии, часы работы, как добраться — contacts.html + JSON-LD BeautySalon.
4. Реквизиты — contacts.html (наименование, ИНН, банк, счёт).
5. Текст "О себе" — about.html и краткий блок на index.html.
6. Фото images/about.jpg — положите своё фото.
7. Синие витражные стилеты: сделайте отдельное превью images/sinie_vintajnie_stileti_prev.jpeg,
   сейчас превью совпадает с полным фото.
8. Для каждой сторис можно добавить несколько кадров в slides (через запятую) —
   вьювер покажет прогресс-полоски и свайп вверх/вниз.
9. После публикации: Search Console + Яндекс.Вебмастер, отправить sitemap.xml.
10. SEO: alt-тексты описывают фото честно; полные фото — живые <img> в статьях,
    ранжируются в поиске картинок; превью — отдельные файлы _prev.

СТРУКТУРА
index.html   — главная: карусель сторис, работы, о студии, контакты
stories.html — галерея сторис (свайп вверх/вниз, scroll-snap)
works.html   — статьи: 2 в ряд, пагинация 4/8/12
work-1..8    — статьи с полными фото
about.html, contacts.html — о себе; контакты + реквизиты
css/style.css, js/data.js, js/app.js, js/works.js, js/stories.js
