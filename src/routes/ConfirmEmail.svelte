<script>
    import "../styles/auth.scss";
    import {apiConfirmEmail} from "../lib/utils/getProfile.js";
    import {navigate} from "svelte-routing";
    import {onMount} from "svelte";

    let message = 'Confirming…';

    onMount(async () => {
        const token = new URLSearchParams(window.location.search).get('token') ?? '';
        const {ok, data} = await apiConfirmEmail(token);
        message = ok ? 'Email confirmed. You can sign in.' : (data?.message ?? 'The link is invalid or expired');
    });
</script>

<div class="wrapper auth">
    <div class="signin-wrapper">BUBBLE MATCH</div>
    <div class="edits-wrapper">
        <p>{message}</p>
        <div class="red" role="button" tabindex="0" on:click={() => navigate('/login')} on:keydown={() => navigate('/login')}>Sign in</div>
    </div>
</div>
