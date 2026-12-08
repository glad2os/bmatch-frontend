<script>
    import "../styles/auth.scss";
    import {apiConfirmEmail} from "../lib/utils/getProfile.js";
    import {navigate} from "svelte-routing";
    import {onMount} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = key => translate($locale, key);

    let messageText = '';
    $: message = messageText || t('confirming');

    onMount(async () => {
        const token = new URLSearchParams(window.location.search).get('token') ?? '';
        const {ok, data} = await apiConfirmEmail(token);
        messageText = ok ? t('emailConfirmed') : (data?.message ?? 'The link is invalid or expired');
    });
</script>

<div class="wrapper auth">
    <div class="signin-wrapper">BUBBLE MATCH</div>
    <div class="edits-wrapper">
        <p>{message}</p>
        <div class="red" role="button" tabindex="0" on:click={() => navigate('/login')} on:keydown={() => navigate('/login')}>{t('signIn')}</div>
    </div>
</div>
