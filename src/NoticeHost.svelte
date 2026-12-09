<script>
    import {dismiss, notices} from "./lib/utils/notices.js";
</script>

<!-- aria-live so a screen reader announces server and session messages. -->
<div class="notice-host" aria-live="polite" aria-atomic="false">
    {#each $notices as notice (notice.id)}
        <div class="notice {notice.type}" role="status">
            <p>{notice.message}</p>
            <button type="button" aria-label="Dismiss" on:click={() => dismiss(notice.id)}>×</button>
        </div>
    {/each}
</div>

<style>
    .notice-host {
        position: fixed;
        right: 16px;
        bottom: 16px;
        z-index: 1000;
        display: flex;
        flex-direction: column;
        gap: 8px;
        max-width: min(420px, calc(100vw - 32px));
    }

    .notice {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 10px;
        background: #FAFAFA;
        color: #111;
        box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
        font-family: Rubik, serif;
    }

    .notice.error {
        border-left: 4px solid #FF4C50;
    }

    .notice.info {
        border-left: 4px solid #2f80ed;
    }

    .notice p {
        margin: 0;
        flex: 1;
        overflow-wrap: anywhere;
    }

    .notice button {
        border: 0;
        background: transparent;
        color: #111;
        font-size: 20px;
        line-height: 1;
        cursor: pointer;
        padding: 0;
    }
</style>
