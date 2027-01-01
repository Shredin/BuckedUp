/* ========================================
   BUCK UP SUPABASE CONNECTION
======================================== */

const BUCK_UP_SUPABASE_URL =
    "https://oxkvraecschyiofjlwog.supabase.co";

const BUCK_UP_SUPABASE_KEY =
    "sb_publishable_62hvNkEqCeas-yvXNvBZUg_EJCyP4w9";

const buckUpSupabase = (() => {

    try {

        if (!window.supabase?.createClient) {

            return null;

        }

        return window.supabase.createClient(

            BUCK_UP_SUPABASE_URL,
            BUCK_UP_SUPABASE_KEY

        );

    } catch (error) {

        console.error("Supabase initialization failed:", error);

        return null;

    }

})();

let buckUpStartupUserId;
let buckUpObservedUserId;

if (buckUpSupabase) {

    buckUpSupabase.auth.onAuthStateChange((event, session) => {

        buckUpObservedUserId = session?.user?.id ?? null;

        if (
            buckUpStartupUserId !== undefined &&
            buckUpObservedUserId !== buckUpStartupUserId
        ) {

            document.body.inert = true;
            document.body.style.visibility = "hidden";

            window.location.reload();

        }

    });

}

async function startBuckUp() {

    try {

        let userId = null;

        if (buckUpSupabase) {

            const { data, error } =
                await buckUpSupabase.auth.getSession();

            if (error) throw error;

            if (data.session) {

                const result =
                    await buckUpSupabase.auth.getUser();

                if (result.error) throw result.error;

                if (result.data.user?.id !== data.session.user.id) {
                    throw new Error("Account identity mismatch.");
                }

                userId = result.data.user.id;

            }

        } else {

            if (!confirm(
                "Account service unavailable. Continue as guest?"
            )) return;

        }

        buckUpStartupUserId = userId;

        if (
            buckUpObservedUserId !== undefined &&
            buckUpObservedUserId !== userId
        ) {
            window.location.reload();
            return;
        }

        const buckUpMainScript =
            document.createElement("script");

        buckUpMainScript.src = "script.js?v=20270101-qp2";

        buckUpMainScript.onerror = () => {
            alert("Unable to load Buck Up. Please refresh.");
        };

        document.body.appendChild(buckUpMainScript);

    } catch (error) {

        alert(
            "Unable to verify your account. " +
            "Please reconnect and refresh Buck Up."
        );

    }

}

startBuckUp();