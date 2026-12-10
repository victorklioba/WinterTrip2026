# Тести сайту

    npm i -D playwright html-validate
    npx html-validate -c tests/.htmlvalidate.json index.html
    node tests/test.mjs "$PWD/index.html"
    node tests/test.mjs "$PWD/material.html"

Перевіряють: валідність HTML, відсутність JS-помилок, горизонтального скролу на 360/390/768/1280 px у світлій і темній темі, розмір кнопок, вміст (учасники, дні, міста, відео), таймер подорожі, список речей і бінго.
