<script>
    import "../styles/page.scss";
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {locale, rulesFor, rulesOutroFor, translate} from "../lib/i18n.js";

    $: t = key => translate($locale, key);
    $: sections = rulesFor($locale);
    $: outro = rulesOutroFor($locale);
</script>

<svelte:head>
    <title>Bubble Match: {t('rules')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper rules">
    <h1>{t('rulesTitle')}</h1>

    <div class="rules">
        {#each sections as [title, items]}
            <div class="block">
                <h2>{title}</h2>
                <ul>
                    {#each items as item}<li>{item}</li>{/each}
                </ul>
            </div>
        {/each}

        <div class="block">
            {#each outro as paragraph}<p>{paragraph}</p>{/each}
        </div>
    </div>
</div>
