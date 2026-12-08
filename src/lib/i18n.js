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
        matches: 'Matches', language: 'Language'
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
        matches: 'Партии', language: 'Язык'
    }
};

const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem('lang');
export const locale = writable(stored && translations[stored] ? stored : 'en');
locale.subscribe(value => {
    if (typeof localStorage !== 'undefined') localStorage.setItem('lang', value);
});

export function translate(lang, key) {
    return translations[lang]?.[key] ?? translations.en[key] ?? key;
}
