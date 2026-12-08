<script>
    import "../styles/page.scss";
    import NavigationMenu from "../lib/navigation/NavigationMenu.svelte";
    import {faqFor, locale, translate} from "../lib/i18n.js";

    $: t = key => translate($locale, key);
    $: sections = faqFor($locale);
</script>

<svelte:head>
    <title>Bubble Match: {t('howToPlay')}</title>
</svelte:head>

<NavigationMenu/>
<div class="wrapper rules faq">
    <h1>{t('faqTitle')}</h1>

    <div class="rules">
        {#each sections as [title, items]}
            <div class="block">
                <h2>{title}</h2>
                <ul>
                    {#each items as item}<li>{item}</li>{/each}
                </ul>
            </div>
        {/each}
    </div>
</div>
