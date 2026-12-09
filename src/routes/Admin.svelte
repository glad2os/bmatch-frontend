<script>
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {apiAdminBan, apiAdminGames, apiAdminSetMmr, getProfile} from "../lib/utils/getProfile.js";
    import {hasSession} from "../lib/utils/cookies.js";
    import {notify} from "../lib/utils/notices.js";
    import {onMount} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    let games = [];
    let userId = '';
    let mmr = '';
    let checkingAccess = true;

    async function loadGames() {
        const {ok, data} = await apiAdminGames();
        if (ok) games = data.games ?? [];
        else notify(data?.message || t('adminError'));
    }

    onMount(async () => {
        if (!hasSession()) {
            window.location.href = '/login';
            return;
        }
        const profile = await getProfile();
        checkingAccess = false;
        if (!profile || profile.role !== 'ADMINISTRATOR') {
            window.location.href = '/';
            return;
        }
        await loadGames();
    });

    async function setMmr() {
        if (!userId || mmr === '') return;
        const {ok, data} = await apiAdminSetMmr(userId, Number(mmr));
        notify(ok ? t('mmrUpdated') : (data?.message || t('adminError')), ok ? 'info' : 'error');
        mmr = '';
    }

    async function setBan(banned) {
        if (!userId) return;
        const {ok, data} = await apiAdminBan(userId, banned);
        notify(ok ? t(banned ? 'userBanned' : 'userUnbanned') : (data?.message || t('adminError')), ok ? 'info' : 'error');
    }
</script>

<svelte:head>
    <title>Bubble Match: {t('admin')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper admin-page">
    {#if checkingAccess}
        <p>{t('loading')}</p>
    {:else}
        <h1>{t('admin')}</h1>

        <section>
            <h2>{t('activeGames')}</h2>
            {#if games.length}
                <ul>
                    {#each games as game}
                        <li><code>{game}</code></li>
                    {/each}
                </ul>
            {:else}
                <p>{t('noActiveGames')}</p>
            {/if}
            <button type="button" class="admin-button" on:click={loadGames}>{t('refresh')}</button>
        </section>

        <section>
            <h2>{t('managePlayer')}</h2>
            <label>
                <span>{t('userId')}</span>
                <input type="number" min="1" bind:value={userId}>
            </label>
            <label>
                <span>{t('mmr')}</span>
                <input type="number" min="0" max="10000" bind:value={mmr}>
            </label>
            <div class="actions">
                <button type="button" class="admin-button" on:click={setMmr}>{t('saveMmr')}</button>
                <button type="button" class="admin-button danger" on:click={() => setBan(true)}>{t('banUser')}</button>
                <button type="button" class="admin-button" on:click={() => setBan(false)}>{t('unbanUser')}</button>
            </div>
        </section>
    {/if}
</div>

<style>
    .admin-page {
        max-width: 760px;
        margin: 0 auto;
        padding: 140px 24px 60px;
        color: #fafafa;
        font-family: Rubik, serif;
    }

    .admin-page section {
        margin: 24px 0;
        padding: 20px;
        border-radius: 12px;
        background: rgba(17, 17, 17, 0.55);
    }

    .admin-page label {
        display: block;
        margin: 10px 0;
    }

    .admin-page input {
        display: block;
        width: 220px;
        margin-top: 6px;
        padding: 8px;
        border-radius: 8px;
        border: 1px solid #ccc;
    }

    .actions {
        margin-top: 8px;
    }

    .admin-button {
        margin: 6px 8px 6px 0;
        padding: 10px 16px;
        border: 0;
        border-radius: 8px;
        background: #fafafa;
        color: #111;
        font: inherit;
        cursor: pointer;
    }

    .admin-button.danger {
        background: #ff4c50;
        color: #fff;
    }

    code {
        overflow-wrap: anywhere;
    }
</style>
