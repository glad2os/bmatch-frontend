<script>
    import "../styles/auth.scss";
    import {apiResetPassword} from "../lib/utils/getProfile.js";
    import {navigate} from "svelte-routing";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    let password = '';
    let confirm = '';
    let error = '';
    let busy = false;

    function token() {
        return new URLSearchParams(window.location.search).get('token') ?? '';
    }

    async function submit() {
        if (password.length < 6) return (error = t('minPassword'));
        if (password !== confirm) return (error = t('passwordsMismatch'));
        busy = true;
        const {ok, data} = await apiResetPassword(token(), password);
        busy = false;
        if (ok) navigate('/login');
        else error = data?.message ?? 'The link is invalid or expired';
    }
</script>

<div class="wrapper auth">
    <div class="signin-wrapper">BUBBLE MATCH</div>
    <div class="edits-wrapper">
        <form class="nav" on:submit|preventDefault={submit}>
            <input bind:value={password} placeholder={t('newPassword')} type="password">
            <input bind:value={confirm} placeholder={t('repeatPassword')} type="password">
            {#if error}<p class="red">{error}</p>{/if}
            <button type="submit" class="button" disabled={busy}>{busy ? t('saving') : t('setPassword')}</button>
        </form>
    </div>
</div>
