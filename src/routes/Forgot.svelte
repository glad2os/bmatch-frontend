<script>
    import "../styles/auth.scss";
    import {apiForgotPassword} from "../lib/utils/getProfile.js";
    import {navigate} from "svelte-routing";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    let email = '';
    let sent = false;
    let busy = false;

    async function submit() {
        if (email.length < 6 || busy) return;
        busy = true;
        await apiForgotPassword(email);
        busy = false;
        sent = true;
    }
</script>

<div class="wrapper auth">
    <div class="signin-wrapper">BUBBLE MATCH</div>
    <div class="edits-wrapper">
        {#if sent}
            <p>{t('resetSent')}</p>
            <div class="red" role="button" tabindex="0" on:click={() => navigate('/login')} on:keydown={() => navigate('/login')}>{t('backToSignIn')}</div>
        {:else}
            <form class="nav" on:submit|preventDefault={submit}>
                <input bind:value={email} placeholder={t('email')} type="email">
                <button type="submit" class="button" disabled={busy}>{busy ? t('sending') : t('sendResetLink')}</button>
            </form>
        {/if}
    </div>
</div>
