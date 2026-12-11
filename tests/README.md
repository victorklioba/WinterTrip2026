# Тести сайту

    npm i -D playwright html-validate
    npx html-validate -c tests/.htmlvalidate.json *.html
    for f in index apple material; do node tests/test.mjs "$PWD/$f.html"; done

Перевіряють: валідність HTML, відсутність JS-помилок і горизонтального скролу на 360/390/768/1280 px у світлій і темній темі, розмір кнопок, вміст (герої і їхній вік, дні, міста, відео, Братислава лише ночівля), таймер подорожі, карту з автобусом, список речей і обидва бінго.

Розділ «В дорозі» і офлайн-режим (потрібен `npx http-server`):

    node tests/road.mjs "$PWD"

Погода й курси підміняються тестовими даними, а потім сторінки перевіряються без мережі через service worker.
