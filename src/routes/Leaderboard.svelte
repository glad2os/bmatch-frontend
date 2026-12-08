<script>
    import "../styles/profile.scss";
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {Link} from "svelte-routing";
    import {apiLeaderboard} from "../lib/utils/getProfile.js";
    import {onMount} from "svelte";

    let players = [];
    let loading = true;

    onMount(async () => {
        const {ok, data} = await apiLeaderboard();
        if (ok) players = Array.isArray(data) ? data : [];
        loading = false;
    });
</script>

<svelte:head>
    <title>Bubble Match: Leaderboard</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper profile-page">
    <section class="profile-card">
        <header class="profile-main-header"><h1>Leaderboard</h1></header>
        {#if loading}
            <p class="profile-loading">Loading…</p>
        {:else if !players.length}
            <p class="profile-loading">No ranked players yet.</p>
        {:else}
            <ol class="leaderboard">
                {#each players as player, index}
                    <li class:top={index < 3}>
                        <span class="leaderboard-rank">{index + 1}</span>
                        <Link to={`/profile/${player.id}`} class="leaderboard-name">{player.username}</Link>
                        <span class="leaderboard-mmr">{player.mmr} MMR</span>
                    </li>
                {/each}
            </ol>
        {/if}
    </section>
</div>
