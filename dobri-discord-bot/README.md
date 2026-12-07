# Dobri Discord Bot

Готов стартов Discord бот с команди `/ping`, `/help`, `/server` и `/say`.
Проектът е направен с JavaScript и `discord.js` и може да се качи в GitHub.

## 1. Създай Discord приложението

1. Отвори [Discord Developer Portal](https://discord.com/developers/applications).
2. Натисни **New Application** и дай име на бота.
3. Отвори **Bot** и създай/провери Bot user. Копирай токена чрез **Reset Token**.
4. От **General Information** копирай **Application ID**.
5. В **OAuth2 -> URL Generator** избери scopes `bot` и `applications.commands`.
6. В Bot Permissions избери поне `Send Messages` и `Embed Links`, после отвори генерирания URL и добави бота към своя сървър.

Не публикувай Bot Token. Той е като парола. Ако го качиш случайно в GitHub, смени го веднага от Developer Portal.

## 2. Качи проекта в GitHub

1. Създай нов празен repository в GitHub, например `dobri-discord-bot`.
2. Качи файловете от тази папка. Запази структурата им.
3. **Не качвай `.env` файла и никога не поставяй токена директно в `index.js`.** Файлът `.gitignore` вече изключва `.env`.

## 3. Пусни бота 24/7 чрез Render

GitHub съхранява проекта, а Render стартира и поддържа процеса на бота.

1. Влез в Render и свържи GitHub профила си.
2. Избери **New -> Blueprint** и посочи repository-то `dobri-discord-bot`.
3. Render ще прочете `render.yaml` и ще създаде Background Worker.
4. В Environment Variables добави:
   - `DISCORD_TOKEN` – Bot Token от Discord Developer Portal.
   - `CLIENT_ID` – Application ID.
   - `GUILD_ID` – ID на твоя Discord сървър (по желание; за по-бърза регистрация на командите).
5. Натисни Deploy. След успешен старт в логовете трябва да видиш `Logged in as ...` и `Registered ... slash commands`.

**Цена:** конфигурацията е за постоянно работещия `Starter` worker. Според текущата ценова страница на Render най-малкият платен compute вариант е $7/месец. Безплатните услуги имат ограничения и не гарантират непрекъсната работа на bot worker.

## 4. Тестване на командите

В сървъра напиши `/ping`, `/help` или `/server`.
Командата `/say` е ограничена до членове с разрешение **Manage Messages** и не изпраща известия към споменавания.

## 5. Стартиране на компютъра за тест

Нужен е Node.js 24.17.0 или по-нов.

```bash
npm install
```

Създай локален `.env` файл по образеца в `.env.example`, попълни трите стойности и стартирай:

```bash
npm start
```

Провери синтаксиса с:

```bash
npm run check
```

## Бележки

- Slash командите се регистрират автоматично при стартиране на бота.
- Ако е зададен `GUILD_ID`, командите се регистрират само за този сървър. Ако е празно, се регистрират глобално и може да отнеме време да се появят.
- Ботът използва само `Guilds` intent; не е нужно да включваш `Message Content Intent`.
- Не стартирай две копия на бота с един и същ токен едновременно.
