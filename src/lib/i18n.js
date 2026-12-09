import {writable} from 'svelte/store';

// Small dictionary-driven localization: no build step, no extra dependency.
export const translations = {
    en: {
        home: 'Home', howToPlay: 'How to play', createLobby: 'Create a lobby', rules: 'Rules',
        leaderboard: 'Leaderboard', signIn: 'Sign in', signOut: 'Sign out', profileSettings: 'Profile Settings',
        startGame: 'start game', quickPlay: 'quick play', lookingForPlayers: 'Looking for players with a similar MMR…',
        cancel: 'Cancel', email: 'Gmail', password: 'Password', stillNoAccount: 'Still not have an account?',
        signUp: 'Sign up', createAccount: 'Create account', alreadyHaveAccount: 'Already have an account?',
        logIn: 'Log in', forgotPassword: 'Forgot password?', sendResetLink: 'Send reset link', sending: 'Sending…',
        resetSent: 'If the address exists, a reset link was sent. Check your inbox.', backToSignIn: 'Back to sign in',
        newPassword: 'New password', repeatPassword: 'Repeat password', setPassword: 'Set password', saving: 'Saving…',
        passwordsMismatch: 'Passwords do not match', minPassword: 'At least 6 characters',
        emailConfirmed: 'Email confirmed. You can sign in.', confirming: 'Confirming…',
        confirmNotice: 'Account created. Check your email to confirm the address.',
        loading: 'Loading…', noPlayers: 'No ranked players yet.', noGames: 'No saved games yet',
        matches: 'Matches', language: 'Language', profile: 'Profile', lobby: 'Lobby', gameTitle: 'Game',
        timeLeft: 'Time left', toggleChat: 'Toggle chat', chatPlaceholder: 'GG, WP',
        left: 'Left', botProgress: 'Progress towards a guaranteed pair: the closer to 100%, the more likely the bot finds one',
        debugBadge: 'Debug · every turn is played automatically', results: 'Results',
        exitQuestion: 'Are you sure you want to exit the game?', exit: 'Exit', stay: 'Stay',
        disconnected: 'Disconnected', alreadyInGame: 'You are signed in game {game}',
        sessionExpired: 'Your session has expired, please sign in again',
        boardError: 'The game board needs WebGL. Please enable hardware acceleration or try another browser.',
        gameOver: 'Game over', sharedVictory: 'Shared victory!', victory: 'Victory!',
        place: '{place} place', everyoneLeft: 'Everyone left the game', allPairs: 'All 50 pairs found',
        youFound: 'you found {pairs}', debugNotRated: 'Debug game · not rated', you: 'you',
        pair: 'pair', pairs: 'pairs', viewBoard: 'View board', myProfile: 'My profile', backToLobby: 'Back to lobby',
        stillInGame: 'You are still in a running game.', returnToGame: 'Return to game', copyLink: 'Copy link',
        addBot: 'Add bot', ready: 'READY', noPlayersLobby: 'No players yet',
        replay: 'Replay', back: 'Back', play: 'Play', pause: 'Pause', next: 'Next',
        playersCount: '{count} players', stepOf: 'step {step} / {total}', debugGame: '(debug game)',
        profileNotFound: 'Profile not found', profileSettingsTitle: 'Profile settings',
        notFoundLabel: 'Something went missing', notFoundText: "You didn't break the internet, but we can’t find what you're looking for.",
        goHomepage: 'Go Homepage',
        rulesTitle: 'Bubble Match Code of Conduct', faqTitle: 'How to play Bubble Match',
        usernameLabel: 'Username', firstName: 'First name', lastName: 'Last name', birthday: 'Birthday',
        share: 'Share', edit: 'Edit', save: 'Save', remove: 'Remove', addLink: 'Add link',
        linksHeading: 'Links to your accounts', noLinks: 'No links yet', background: 'Background',
        profileBackground: 'Profile background', currentPassword: 'Current password',
        repeatNewPassword: 'Repeat new password', changePassword: 'Change password', editPassword: 'Edit password',
        profileSaved: 'Profile saved', profileSaveError: 'Could not save the profile',
        linkInvalid: 'A link must start with http:// or https://', usernameInvalid: 'Username: 3-50 letters, digits, "_", "." or "-"',
        passwordChanged: 'Password changed', passwordChangeError: 'Could not change the password',
        passwordTooShort: 'The new password must be 6-72 characters', passwordsNotMatch: 'The passwords do not match',
        linkCopied: 'Profile link copied', lastGame: 'Last game', game: 'game', games: 'games',
        noStats: 'No stats yet', memory: 'Memory', speed: 'Speed', accuracy: 'Accuracy', streaks: 'Streaks',
        consistency: 'Consistency', performance: 'Performance', debugOnly: 'Debug games only · not rated',
        soon: 'soon', friendList: 'Friend List', debug: 'debug', currentPasswordShort: 'Current password',
        invalidBirthday: 'Birthday must be in the past',
        accountData: 'Account and data', downloadData: 'Download my data', privacyPolicy: 'Privacy policy',
        deleteAccount: 'Delete account', deleteAccountWarning: 'This anonymises your profile and saved games. This cannot be undone.',
        enterPasswordToDelete: 'Enter your password to confirm', confirmDelete: 'Delete permanently',
        dataDownloaded: 'Your data has been downloaded', accountDeleted: 'Account deleted',
        accountDeleteError: 'Could not delete the account',
        privacyTitle: 'Privacy policy',
        admin: 'Administration', activeGames: 'Active games', noActiveGames: 'No active games',
        refresh: 'Refresh', managePlayer: 'Manage a player', userId: 'Player id', mmr: 'MMR',
        saveMmr: 'Save MMR', banUser: 'Ban', unbanUser: 'Unban',
        mmrUpdated: 'MMR updated', userBanned: 'Player banned', userUnbanned: 'Player unbanned',
        adminError: 'The request failed',

    },
    ru: {
        home: 'Главная', howToPlay: 'Как играть', createLobby: 'Создать лобби', rules: 'Правила',
        leaderboard: 'Рейтинг', signIn: 'Войти', signOut: 'Выйти', profileSettings: 'Настройки профиля',
        startGame: 'начать игру', quickPlay: 'быстрая игра', lookingForPlayers: 'Ищем игроков с похожим MMR…',
        cancel: 'Отмена', email: 'Почта', password: 'Пароль', stillNoAccount: 'Ещё нет аккаунта?',
        signUp: 'Зарегистрироваться', createAccount: 'Создать аккаунт', alreadyHaveAccount: 'Уже есть аккаунт?',
        logIn: 'Войти', forgotPassword: 'Забыли пароль?', sendResetLink: 'Отправить ссылку', sending: 'Отправляем…',
        resetSent: 'Если адрес существует, ссылка отправлена. Проверьте почту.', backToSignIn: 'К входу',
        newPassword: 'Новый пароль', repeatPassword: 'Повторите пароль', setPassword: 'Сохранить пароль', saving: 'Сохраняем…',
        passwordsMismatch: 'Пароли не совпадают', minPassword: 'Минимум 6 символов',
        emailConfirmed: 'Почта подтверждена. Можно входить.', confirming: 'Подтверждаем…',
        confirmNotice: 'Аккаунт создан. Подтвердите адрес по ссылке в письме.',
        loading: 'Загрузка…', noPlayers: 'Пока нет игроков с рейтингом.', noGames: 'Сыгранных партий пока нет',
        matches: 'Партии', language: 'Язык', profile: 'Профиль', lobby: 'Лобби', gameTitle: 'Игра',
        timeLeft: 'Осталось', toggleChat: 'Переключить чат', chatPlaceholder: 'GG, WP',
        left: 'Вышел', botProgress: 'Прогресс к гарантированной паре: чем ближе к 100%, тем вероятнее бот её найдёт',
        debugBadge: 'Отладка · все ходы играются автоматически', results: 'Итоги',
        exitQuestion: 'Точно выйти из игры?', exit: 'Выйти', stay: 'Остаться',
        disconnected: 'Соединение закрыто', alreadyInGame: 'Вы уже в игре {game}',
        sessionExpired: 'Сессия истекла, войдите снова',
        boardError: 'Для поля нужен WebGL. Включите аппаратное ускорение или откройте другой браузер.',
        gameOver: 'Игра окончена', sharedVictory: 'Ничья!', victory: 'Победа!',
        place: '{place}-е место', everyoneLeft: 'Все вышли из игры', allPairs: 'Найдены все 50 пар',
        youFound: 'вы нашли {pairs}', debugNotRated: 'Отладочная игра · без рейтинга', you: 'вы',
        pair: 'пара', pairs: 'пар', viewBoard: 'Показать поле', myProfile: 'Мой профиль', backToLobby: 'В лобби',
        stillInGame: 'Вы всё ещё в идущей игре.', returnToGame: 'Вернуться в игру', copyLink: 'Скопировать ссылку',
        addBot: 'Добавить бота', ready: 'ГОТОВО', noPlayersLobby: 'Пока нет игроков',
        replay: 'Повтор', back: 'Назад', play: 'Играть', pause: 'Пауза', next: 'Далее',
        playersCount: 'Игроков: {count}', stepOf: 'шаг {step} / {total}', debugGame: '(отладочная игра)',
        profileNotFound: 'Профиль не найден', profileSettingsTitle: 'Настройки профиля',
        notFoundLabel: 'Что-то потерялось', notFoundText: 'Интернет вы не сломали, но страницу мы найти не можем.',
        goHomepage: 'На главную',
        rulesTitle: 'Кодекс поведения Bubble Match', faqTitle: 'Как играть в Bubble Match',
        usernameLabel: 'Имя', firstName: 'Имя', lastName: 'Фамилия', birthday: 'Дата рождения',
        share: 'Поделиться', edit: 'Изменить', save: 'Сохранить', remove: 'Удалить', addLink: 'Добавить ссылку',
        linksHeading: 'Ссылки на ваши аккаунты', noLinks: 'Ссылок пока нет', background: 'Фон',
        profileBackground: 'Фон профиля', currentPassword: 'Текущий пароль',
        repeatNewPassword: 'Повторите новый пароль', changePassword: 'Сменить пароль', editPassword: 'Изменить пароль',
        profileSaved: 'Профиль сохранён', profileSaveError: 'Не удалось сохранить профиль',
        linkInvalid: 'Ссылка должна начинаться с http:// или https://', usernameInvalid: 'Имя: 3-50 букв, цифр, "_", "." или "-"',
        passwordChanged: 'Пароль изменён', passwordChangeError: 'Не удалось сменить пароль',
        passwordTooShort: 'Новый пароль должен быть 6-72 символа', passwordsNotMatch: 'Пароли не совпадают',
        linkCopied: 'Ссылка на профиль скопирована', lastGame: 'Последняя игра', game: 'игра', games: 'игр',
        noStats: 'Статистики пока нет', memory: 'Память', speed: 'Скорость', accuracy: 'Точность', streaks: 'Серии',
        consistency: 'Стабильность', performance: 'Результат', debugOnly: 'Только отладочные игры · без рейтинга',
        soon: 'скоро', friendList: 'Друзья', debug: 'отладка', currentPasswordShort: 'Текущий пароль',
        invalidBirthday: 'Дата рождения должна быть в прошлом',
        accountData: 'Аккаунт и данные', downloadData: 'Скачать мои данные', privacyPolicy: 'Политика конфиденциальности',
        deleteAccount: 'Удалить аккаунт', deleteAccountWarning: 'Профиль и сохранённые партии будут анонимизированы. Это действие необратимо.',
        enterPasswordToDelete: 'Введите пароль для подтверждения', confirmDelete: 'Удалить навсегда',
        dataDownloaded: 'Данные скачаны', accountDeleted: 'Аккаунт удалён',
        accountDeleteError: 'Не удалось удалить аккаунт',
        privacyTitle: 'Политика конфиденциальности',
        admin: 'Администрирование', activeGames: 'Активные партии', noActiveGames: 'Активных партий нет',
        refresh: 'Обновить', managePlayer: 'Управление игроком', userId: 'Id игрока', mmr: 'MMR',
        saveMmr: 'Сохранить MMR', banUser: 'Забанить', unbanUser: 'Разбанить',
        mmrUpdated: 'MMR обновлён', userBanned: 'Игрок забанен', userUnbanned: 'Игрок разбанен',
        adminError: 'Запрос не выполнен',

    }
};

const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem('lang');
export const locale = writable(stored && translations[stored] ? stored : 'en');
locale.subscribe(value => {
    if (typeof localStorage !== 'undefined') localStorage.setItem('lang', value);
});

export function translate(lang, key, params = {}) {
    const template = translations[lang]?.[key] ?? translations.en[key] ?? key;
    return Object.entries(params).reduce((text, [name, value]) => text.replaceAll(`{${name}}`, String(value)), template);
}

export function rulesFor(lang) {
    return lang === 'ru' ? RULES_RU : RULES_EN;
}

export function rulesOutroFor(lang) {
    return lang === 'ru' ? RULES_OUTRO_RU : RULES_OUTRO_EN;
}

export function faqFor(lang) {
    return lang === 'ru' ? FAQ_RU : FAQ_EN;
}

const RULES_EN = [
    ['1. Respect Others', [
        'Treat fellow players, moderators, and administrators with respect.',
        'No racial, sexual, religious, or any other kind of discrimination will be tolerated.',
        'Harassment, bullying, and hate speech are strictly prohibited.'
    ]],
    ['2. Fair Play', [
        'Do not use cheats, hacks, or any unauthorized third-party software that gives an unfair advantage.',
        'Do not intentionally exploit bugs or glitches.',
        'Play honestly and encourage fair competition.'
    ]],
    ['3. Language and Communication', [
        'Use appropriate language at all times. Profanity, offensive jokes, and insults are not allowed.',
        'Do not spam chat or other communication channels.',
        'Be mindful of the language and tone you use, especially when interacting with others.'
    ]],
    ['4. Account Security', [
        'Do not share your account information with others.',
        'Do not impersonate other players, moderators, or administrators.'
    ]],
    ['5. Rating and Points Integrity', [
        'Do not manipulate ratings or points through collusion or other dishonest means.',
        'Play each match with the intention to win and maintain the integrity of the game.'
    ]],
    ['6. Content Sharing and Intellectual Property', [
        'Respect intellectual property rights and only share content you have the right to use.',
        'Do not distribute or promote illegal content within the game environment.'
    ]],
    ['7. Community Engagement', [
        'Participate positively in forums, chats, and community activities.',
        'Offer constructive feedback and avoid destructive criticism.',
        'Report any suspicious or inappropriate behavior to the administrators promptly.'
    ]],
    ['8. Compliance with Local Laws', [
        'Comply with all applicable laws and regulations in your jurisdiction.'
    ]]
];
const RULES_RU = [
    ['1. Уважение к другим', [
        'Относитесь с уважением к игрокам, модераторам и администраторам.',
        'Расовая, половая, религиозная и любая другая дискриминация не допускается.',
        'Оскорбления, травля и язык вражды строго запрещены.'
    ]],
    ['2. Честная игра', [
        'Не используйте читы, взломы и стороннее ПО, дающее преимущество.',
        'Не эксплуатируйте ошибки и глюки намеренно.',
        'Играйте честно и поддерживайте здоровую конкуренцию.'
    ]],
    ['3. Общение', [
        'Следите за языком. Мат, оскорбительные шутки и унижения запрещены.',
        'Не спамьте в чате и других каналах связи.',
        'Помните о тоне общения, особенно с новыми игроками.'
    ]],
    ['4. Безопасность аккаунта', [
        'Не передавайте данные аккаунта другим.',
        'Не выдавайте себя за других игроков, модераторов или администраторов.'
    ]],
    ['5. Честность рейтинга', [
        'Не манипулируйте рейтингом и очками через сговор или обман.',
        'Играйте каждую партию на победу и сохраняйте честность игры.'
    ]],
    ['6. Контент и интеллектуальная собственность', [
        'Уважайте авторские права и делитесь только тем, что вправе использовать.',
        'Не распространяйте незаконный контент в игре.'
    ]],
    ['7. Сообщество', [
        'Участвуйте в жизни сообщества позитивно.',
        'Давайте конструктивную обратную связь и избегайте разрушительной критики.',
        'Сообщайте администраторам о подозрительном поведении.'
    ]],
    ['8. Соблюдение законов', [
        'Соблюдайте применимые законы и правила вашей юрисдикции.'
    ]]
];

const FAQ_EN = [
    ['1. The goal', [
        'Bubble Match is a memory game for up to 4 players: people and bots.',
        'The board has 100 bubbles that hide 50 pairs of pictures.',
        'Find more pairs than your opponents. The game ends when all 50 pairs are found.'
    ]],
    ['2. Starting a game', [
        'Press "Start game" on the home page or "Create a lobby" in the menu to open your lobby.',
        'Use "Copy link" to invite friends: anyone with the link joins your lobby.',
        'The lobby creator (Admin) can add bots to fill empty seats.',
        'When all 4 seats are taken, the Admin presses "Start game".'
    ]],
    ['3. Your turn', [
        'Open two bubbles, one after another.',
        'Same picture: the pair is yours, it stays open and you move again.',
        'Different pictures: both bubbles close after 2 seconds and the turn passes to the next player.',
        'You have 30 seconds per turn. If the time runs out, the turn passes.'
    ]],
    ['4. Colours', [
        'Every seat has its own colour: 1 blue, 2 amber, 3 green, 4 violet.',
        'The player whose turn it is has a filled, glowing block in the player list.',
        'Bubbles opened in the current turn pulse in the colour of the player who opened them.'
    ]],
    ['5. Bots', [
        'Bots open bubbles on their own and usually guess at random.',
        'A bot becomes more likely to find a pair the longer its turn lasts.'
    ]],
    ['6. Winning', [
        'When the last pair is found, the player with the most pairs wins. Equal scores share the win.',
        'Completed games are saved, so they can be replayed and analysed later.'
    ]],
    ['7. Pause and leaving', [
        'Pause is available once every five minutes.',
        'If every player leaves, or nobody moves for 5 minutes, the game is closed and not saved.',
        'Closed the page by accident? Open your lobby again and press "Return to game".'
    ]],
    ['8. Chat', [
        'Open the chat with the icon above the player list.',
        'Only players of the game can write; messages are up to 64 characters.',
        'Pressing Enter on an empty message sends "GG, WP", which asks whether you want to leave.'
    ]]
];
const FAQ_RU = [
    ['1. Цель', [
        'Bubble Match — игра на память для 4 игроков: людей и ботов.',
        'На поле 100 пузырей, скрывающих 50 пар картинок.',
        'Найдите больше пар, чем соперники. Игра заканчивается, когда найдены все 50 пар.'
    ]],
    ['2. Начало игры', [
        'Нажмите «Начать игру» на главной или «Создать лобби» в меню.',
        'Кнопка «Скопировать ссылку» приглашает друзей: любой по ссылке попадёт в ваше лобби.',
        'Создатель лобби (админ) может добавить ботов на пустые места.',
        'Когда все 4 места заняты, админ нажимает «Начать игру».'
    ]],
    ['3. Ваш ход', [
        'Открывайте по два пузыря за ход.',
        'Одинаковые картинки: пара ваша, она остаётся открытой, и вы ходите снова.',
        'Разные картинки: через 2 секунды оба пузыря закрываются, ход переходит дальше.',
        'На ход даётся 30 секунд. Если время вышло, ход переходит дальше.'
    ]],
    ['4. Цвета', [
        'У каждого места свой цвет: 1 синий, 2 янтарный, 3 зелёный, 4 фиолетовый.',
        'Игрок, чей сейчас ход, выделен в списке игроков.',
        'Пузыри, открытые в текущем ходу, пульсируют цветом открывшего.'
    ]],
    ['5. Боты', [
        'Боты играют сами и обычно угадывают случайно.',
        'Чем дольше ход бота, тем выше шанс, что он найдёт пару.'
    ]],
    ['6. Победа', [
        'Когда найдена последняя пара, побеждает игрок с наибольшим числом пар. При равенстве — ничья.',
        'Завершённые игры сохраняются: их можно пересмотреть и разобрать позже.'
    ]],
    ['7. Пауза и выход', [
        'Пауза доступна не чаще раза в пять минут.',
        'Если все вышли или никто не ходил 5 минут, игра закрывается и не сохраняется.',
        'Случайно закрыли вкладку? Откройте лобби снова и нажмите «Вернуться в игру».'
    ]],
    ['8. Чат', [
        'Чат открывается иконкой над списком игроков.',
        'Писать могут только участники игры; сообщения до 64 символов.',
        'Enter на пустом сообщении отправляет «GG, WP» и спрашивает, хотите ли вы выйти.'
    ]]
];

const RULES_OUTRO_EN = [
    'Bubble Match aims to provide an engaging and competitive environment where players can enjoy and challenge themselves. By adhering to this Code of Conduct, players contribute to a respectful and fair gaming community. Failure to comply with these guidelines may result in warnings, suspension, or permanent banning from the game at the discretion of the administrators.',
    'Players are encouraged to read and understand these guidelines fully and to act responsibly within the Bubble Match community. Your cooperation ensures an enjoyable gaming experience for everyone.'
];
const RULES_OUTRO_RU = [
    'Bubble Match стремится создать увлекательную и честную среду, где игроки получают удовольствие и проверяют себя. Соблюдая этот кодекс, вы помогаете сообществу оставаться уважительным и дружелюбным. За нарушение правил возможны предупреждение, приостановка или постоянная блокировка по решению администраторов.',
    'Пожалуйста, прочитайте правила целиком и ведите себя ответственно в сообществе Bubble Match. Ваше сотрудничество делает игру приятной для всех.'
];
