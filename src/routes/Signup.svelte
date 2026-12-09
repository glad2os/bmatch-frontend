<script>
    import "../styles/auth.scss";
    import {apiSignUp} from "../lib/utils/getProfile.js";
    import {notify} from "../lib/utils/notices.js";
    import {navigate} from "svelte-routing";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    function navigateToLogin() {
        window.location.href = '/login';
    }

    let username = '';
    let email = '';
    let password = '';

    async function signup() {
        if (email.length < 6 || username.length < 3 || password.length < 6)
            return;

        let data = await apiSignUp(email, password, username);

        if (data?.statusCode === 200) {
               notify(t('confirmNotice'), 'info');
               navigate(`/login`);
        }
    }

</script>
<div class="wrapper auth">
    <div class="signin-wrapper">
        BUBBLE MATCH
    </div>
    <div class="edits-wrapper">
        <form class="nav" on:submit|preventDefault={signup}>
            <input name="email" bind:value={email} placeholder={t('email')} type="email">
            <input name="username" bind:value={username} placeholder="Username" type="text">
            <input name="password" bind:value={password} placeholder={t('password')} type="password">
            <button type="submit" class="button">{t('createAccount')}</button>
            <div class="info">
                <div class="grey">{t('alreadyHaveAccount')}</div>
                <div
                        class="red"
                        role="button"
                        tabindex="0"
                        on:click={navigateToLogin}
                        on:keydown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') navigateToLogin();
                        }}>
                    {t('logIn')}
                </div>
            </div>
            <div class="privacy">
            </div>
        </form>

    </div>
</div>
