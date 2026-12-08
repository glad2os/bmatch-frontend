<script>
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import ProfileCard from "../lib/profile/ProfileCard.svelte";
    import {hasSession} from "../lib/utils/cookies.js";
    import {getProfile} from "../lib/utils/getProfile.js";
    import {onMount} from "svelte";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);

    let profile = null;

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
    {:else}
        <p class="profile-loading">{t('loading')}</p>
    {/if}
</div>
