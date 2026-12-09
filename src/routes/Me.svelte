<script>
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import ProfileCard from "../lib/profile/ProfileCard.svelte";
    import {clearSession, hasSession} from "../lib/utils/cookies.js";
    import {apiDeleteAccount, apiExportData, getProfile} from "../lib/utils/getProfile.js";
    import {notify} from "../lib/utils/notices.js";
    import {onMount} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    let profile = null;
    let showDelete = false;
    let password = '';
    let deleting = false;

    async function downloadData() {
        const blob = await apiExportData();
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'bmatch-data.json';
        link.click();
        URL.revokeObjectURL(url);
        notify(t('dataDownloaded'), 'info');
    }

    async function deleteAccount() {
        if (!password || deleting) return;
        deleting = true;
        const {ok, data} = await apiDeleteAccount(password);
        deleting = false;
        if (!ok) {
            notify(data?.message || t('accountDeleteError'));
            return;
        }
        notify(t('accountDeleted'), 'info');
        clearSession();
        window.location.href = '/';
    }

    onMount(async () => {
        if (!hasSession()) {
            window.location.href = '/login';
            return;
        }
        // getProfile redirects to /login when the session has expired.
        profile = await getProfile();
    });
</script>

<svelte:head>
    <title>Bubble Match: {t('profileSettingsTitle')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper profile-page">
    {#if profile}
        <ProfileCard {profile} editable/>
        <section class="account-actions">
            <h2>{t('accountData')}</h2>
            <button type="button" class="account-button" on:click={downloadData}>{t('downloadData')}</button>
            <a class="account-link" href="/privacy">{t('privacyPolicy')}</a>

            {#if !showDelete}
                <button type="button" class="account-button danger" on:click={() => showDelete = true}>
                    {t('deleteAccount')}
                </button>
            {:else}
                <p class="delete-warning">{t('deleteAccountWarning')}</p>
                <label>
                    <span>{t('enterPasswordToDelete')}</span>
                    <input type="password" bind:value={password} autocomplete="current-password">
                </label>
                <div class="delete-actions">
                    <button type="button" class="account-button danger" disabled={deleting || !password}
                            on:click={deleteAccount}>
                        {t('confirmDelete')}
                    </button>
                    <button type="button" class="account-button" on:click={() => {showDelete = false; password = '';}}>
                        {t('cancel')}
                    </button>
                </div>
            {/if}
        </section>
    {:else}
        <p class="profile-loading">{t('loading')}</p>
    {/if}
</div>

<style>
    .account-actions {
        max-width: 520px;
        margin: 24px auto 64px;
        padding: 20px;
        border-radius: 12px;
        background: rgba(17, 17, 17, 0.55);
        color: #fafafa;
        font-family: Rubik, serif;
    }

    .account-actions h2 {
        margin-top: 0;
    }

    .account-button {
        display: inline-block;
        margin: 6px 8px 6px 0;
        padding: 10px 16px;
        border: 0;
        border-radius: 8px;
        background: #fafafa;
        color: #111;
        font: inherit;
        cursor: pointer;
    }

    .account-button.danger {
        background: #ff4c50;
        color: #fff;
    }

    .account-button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
    }

    .account-link {
        color: #fafafa;
        margin-left: 4px;
    }

    .delete-warning {
        margin: 16px 0 8px;
    }

    .account-actions label {
        display: block;
        margin: 8px 0;
    }

    .account-actions input {
        display: block;
        width: 100%;
        margin-top: 6px;
        padding: 10px;
        border-radius: 8px;
        border: 1px solid #ccc;
        box-sizing: border-box;
    }

    .delete-actions {
        margin-top: 8px;
    }
</style>
