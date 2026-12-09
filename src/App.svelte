<script>
    import {Router, Route} from "svelte-routing";
    import Home from "./routes/Home.svelte";
    import Game from "./routes/Game.svelte";
    import Login from "./routes/Login.svelte";
    import Signup from "./routes/Signup.svelte";
    import Health from "./routes/Health.svelte";
    import FAQ from "./routes/Faq.svelte";
    import Rules from "./routes/Rules.svelte";
    import NewLobby from "./routes/NewLobby.svelte";
    import Profile from "./routes/Profile.svelte";
    import Me from "./routes/Me.svelte";
    import NotFound from "./routes/NotFound.svelte";
    import Leaderboard from "./routes/Leaderboard.svelte";
    import Replay from "./routes/Replay.svelte";
    import Forgot from "./routes/Forgot.svelte";
    import ResetPassword from "./routes/ResetPassword.svelte";
    import ConfirmEmail from "./routes/ConfirmEmail.svelte";
    import Privacy from "./routes/Privacy.svelte";
    import Admin from "./routes/Admin.svelte";
    import NoticeHost from "./NoticeHost.svelte";
</script>

<!-- Render pages through the default slot: svelte-routing's component={...} path calls every
     non-class component as a lazy-loader, which breaks Svelte 5 function components. -->
<Router>
    <Route path="/"><Home/></Route>
    <Route path="/game/:room" let:params><Game room={params.room}/></Route>
    <Route path="/faq"><FAQ/></Route>
    <Route path="/rules"><Rules/></Route>
    <Route path="/privacy"><Privacy/></Route>
    <Route path="/login"><Login/></Route>
    <Route path="/signup"><Signup/></Route>
    <Route path="/forgot-password"><Forgot/></Route>
    <Route path="/reset-password"><ResetPassword/></Route>
    <Route path="/confirm-email"><ConfirmEmail/></Route>
    <Route path="/health"><Health/></Route>
    <Route path="/create-lobby"><NewLobby/></Route>
    <Route path="/create-lobby/:room"><NewLobby/></Route>
    <Route path="/me"><Me/></Route>
    <Route path="/profile/:user_id" let:params><Profile user_id={params.user_id}/></Route>
    <Route path="/leaderboard"><Leaderboard/></Route>
    <Route path="/admin"><Admin/></Route>
    <Route path="/replay/:uuid" let:params><Replay uuid={params.uuid}/></Route>
    <Route path="/*">
        <NotFound />
    </Route>
</Router>
<NoticeHost/>
