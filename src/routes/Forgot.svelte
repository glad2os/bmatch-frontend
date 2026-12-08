<script>
    import "../styles/auth.scss";
    import {apiForgotPassword} from "../lib/utils/getProfile.js";
    import {navigate} from "svelte-routing";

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
            <p>If the address exists, a reset link was sent. Check your inbox.</p>
            <div class="red" role="button" tabindex="0" on:click={() => navigate('/login')} on:keydown={() => navigate('/login')}>Back to sign in</div>
        {:else}
            <form class="nav" on:submit|preventDefault={submit}>
                <input bind:value={email} placeholder="Gmail" type="email">
                <button type="submit" class="button" disabled={busy}>{busy ? 'Sending…' : 'Send reset link'}</button>
            </form>
        {/if}
    </div>
</div>
