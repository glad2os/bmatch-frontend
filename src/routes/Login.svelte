<script>
    import "../styles/auth.scss";

    import {setSession} from "../lib/utils/cookies.js";
    import {apiLogin, getProfile} from "../lib/utils/getProfile.js";
    import {generateRange} from "../lib/utils/mmr.js";
    import {navigate} from "svelte-routing";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    let email = "";
    let password = "";

    function navigateToSignup() {
        window.location.href = '/signup';
    }

    async function login() {
        if (email.length < 6 || password.length < 6) return;

        let data = await apiLogin(email, password);

        if (data?.message) {
            setSession()

            let profile = await getProfile();
            if (!profile) { navigate('/login'); return; }
            let roomNumber = `${profile.username}#${generateRange(profile.mmr)}`
            navigate(`/create-lobby/${encodeURIComponent(roomNumber)}`);
        }

    }

    function handleKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            navigateToSignup();
        }
    }
</script>

<div class="wrapper auth">
    <div class="signin-wrapper">
        BUBBLE MATCH
    </div>
    <div class="edits-wrapper">
        <form class="nav" on:submit|preventDefault={login}>
            <input name="email" bind:value={email} placeholder={t('email')} type="email">
            <input name="password" bind:value={password} placeholder={t('password')} type="password">
            <button type="submit" class="button">{t('signIn')}</button>
            <div class="grey"><a href="/forgot-password">{t('forgotPassword')}</a></div>
            <div class="info">
                <div class="grey">{t('stillNoAccount')}</div>
                <div
                        class="red"
                        role="button"
                        tabindex="0"
                        on:click={navigateToSignup}
                        on:keydown={handleKeydown}>
                    {t('signUp')}
                </div>
            </div>
            <div class="privacy">
            </div>
        </form>

    </div>
</div>
