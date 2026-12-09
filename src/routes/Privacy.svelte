<script>
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);
</script>

<svelte:head>
    <title>Bubble Match: {t('privacyTitle')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper privacy-page">
    <h1>{t('privacyTitle')}</h1>
    {#if $locale === 'ru'}
        <p>Bubble Match хранит данные, которые нужны для игры и рейтинга: адрес электронной почты,
            имя пользователя, пароль в виде хеша, дату рождения и ссылки профиля (если вы их указали),
            историю партий, метрики игрока и MMR.</p>
        <p>Данные используются только для работы аккаунта, матчмейкинга, рейтинга и восстановления
            доступа. Пароль хранится в виде необратимого хеша. Cookie содержат только сессионные
            токены; JWT и refresh-токен недоступны JavaScript (HttpOnly).</p>
        <p>Сыгранные партии и аналитика хранятся, чтобы показывать историю и рейтинг. Аккаунт можно
            удалить в настройках профиля: личные поля анонимизируются, а партии остаются без вашего
            имени. Там же можно скачать копию своих данных в JSON.</p>
        <p>Запросы по доступу, исправлению или удалению данных: <a href="mailto:privacy@bubblematch.io">privacy@bubblematch.io</a>.</p>
    {:else}
        <p>Bubble Match stores the data needed to play and to rate games: email address, username,
            password hash, birthday and profile links (if provided), game history, player metrics and MMR.</p>
        <p>The data is used only for the account, matchmaking, rating and account recovery. Passwords
            are stored as a one-way hash. Cookies hold session tokens only; the JWT and refresh token
            are HttpOnly and cannot be read by page scripts.</p>
        <p>Saved games and analytics are kept to show history and rating. You can delete the account in
            the profile settings: personal fields are anonymised and saved games keep no username.
            The same page lets you download a JSON copy of your data.</p>
        <p>Requests about access, correction or deletion: <a href="mailto:privacy@bubblematch.io">privacy@bubblematch.io</a>.</p>
    {/if}
</div>

<style>
    .privacy-page {
        max-width: 760px;
        margin: 0 auto;
        padding: 140px 24px 60px;
        color: #fafafa;
        font-family: Rubik, serif;
        line-height: 1.55;
    }

    .privacy-page h1 {
        margin-bottom: 24px;
    }

    .privacy-page a {
        color: #fafafa;
        text-decoration: underline;
    }
</style>
