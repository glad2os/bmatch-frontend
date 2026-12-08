<script>
    import "../../styles/logo.scss";
    import NavItem from "./NavItem.svelte";
    import {hasSession} from "../utils/cookies.js";
    import {apiLogout, getProfile} from "../utils/getProfile.js";
    import {onMount} from "svelte";
    import {Link} from "svelte-routing";
    import {generateRange} from "../utils/mmr.js";
    import guestSvg from "../../assets/guest.svg";
    import {locale, translate} from "../i18n.js";
    $: t = key => translate($locale, key);

    let signInVisible = true;
    let user = "GUEST";
    let mmr = 0;
    let profileImg = guestSvg;

    let lobbylink = "/login";

    // Profile dropdown: Profile Settings now, Friend List and Matches later.
    let menuOpen = false;
    let menuRoot;

    function closeMenuOnOutsideClick(event) {
        if (menuOpen && menuRoot && !menuRoot.contains(event.target)) menuOpen = false;
    }

    function closeMenuOnEscape(event) {
        if (event.key === 'Escape') menuOpen = false;
    }


    async function signOut() {
        await apiLogout();
        window.location.href = '/';
    }

    async function loadProfile() {
        if (hasSession()) {
            let profile = await getProfile();
            if (!profile) return;
            user = profile.username;
            mmr = profile.mmr;
            signInVisible = false;
            const roomNumber = `${profile.username}#${generateRange(profile.mmr)}`;
            lobbylink = `/create-lobby/${encodeURIComponent(roomNumber)}`
        }
    }



    onMount(() => {
        if (hasSession()) {
            loadProfile();
        }
    });

</script>

<svelte:window on:click={closeMenuOnOutsideClick} on:keydown={closeMenuOnEscape}/>

<div class="navigationMenu">
    <div class="left">
        <div class="logo">

        </div>
        <NavItem to="/" label={t('home')}/>
        <NavItem to="/faq" label={t('howToPlay')}/>
        <NavItem to="{lobbylink}" label={t('createLobby')}/>
        <NavItem to="/rules" label={t('rules')}/>
        <NavItem to="/leaderboard" label={t('leaderboard')}/>
    </div>
    <div class="right">
        {#if signInVisible}
            <button type="button" class="language-toggle" on:click={() => locale.set($locale === 'ru' ? 'en' : 'ru')}>
                {$locale === 'ru' ? 'RU' : 'EN'}
            </button>
            <NavItem to="/login" label={t('signIn')}/>
        {:else}
            <div class="profile-menu" bind:this={menuRoot}>
                <button type="button" class="nickname-block" aria-haspopup="menu" aria-expanded={menuOpen}
                        on:click={() => menuOpen = !menuOpen}>
                    <div class="info">
                        <div class="user">{user}</div>
                        <div class="mmr">{mmr} MMR</div>
                    </div>
                    <div class="img" style='background-image: url("{profileImg}")'></div>
                </button>
                {#if menuOpen}
                    <div class="profile-dropdown" role="menu">
                        <Link to="/me" class="profile-dropdown-item">{t('profileSettings')}</Link>
                        <button type="button" class="profile-dropdown-item" on:click={signOut}>{t('signOut')}</button>
                        <button type="button" class="profile-dropdown-item" on:click={() => locale.set($locale === 'ru' ? 'en' : 'ru')}>
                            {t('language')}: {$locale === 'ru' ? 'RU' : 'EN'}
                        </button>
                        <span class="profile-dropdown-item disabled" role="menuitem" aria-disabled="true">
                            {t('friendList')} <em>{t('soon')}</em>
                        </span>
                        <span class="profile-dropdown-item disabled" role="menuitem" aria-disabled="true">
                            {t('matches')} <em>{t('soon')}</em>
                        </span>
                    </div>
                {/if}
            </div>

        {/if}
    </div>
</div>
