<script>
    import "../styles/not-found.scss";
    import {locale, translate} from "../lib/i18n.js";
    $: t = (key, params) => translate($locale, key, params);
    function goHome(){
        window.location.href='/';
    }
</script>

<div class="wrapper page-missing">
    <div class="left">
        <div class="label">{t('notFoundLabel')}</div>
        <p>{t('notFoundText')}</p>
        <button type="button" class="button" on:click={goHome}>{t('goHomepage')}</button>
    </div>
    <div class="right">
        <div class="not-found"></div>
    </div>
</div>
