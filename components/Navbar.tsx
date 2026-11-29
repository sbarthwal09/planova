import {Box} from "lucide-react";
import {useState} from "react";
import {useOutletContext} from "react-router";
import Button from "./ui/Button";

const Navbar = () => {
    const {authState, signIn, signOut} = useOutletContext<AuthContext>();
    const {isSignedIn, userName} = authState;
    const [isPending, setIsPending] = useState(false);
    const [authError, setAuthError] = useState<string | null>(null);

    const handleAuthClick = async () => {
        if (isPending) return;

        const wasSignedIn = isSignedIn;
        const action = wasSignedIn ? signOut : signIn;
        const failureMessage = wasSignedIn
            ? 'Unable to log out. Please try again.'
            : 'Unable to log in. Please try again.';

        setIsPending(true);
        setAuthError(null);

        try{
            const succeeded = await action();
            if (!succeeded) setAuthError(failureMessage);
        }catch (e){
            setAuthError(failureMessage);
            console.error(`Puter ${wasSignedIn ? 'sign out' : 'sign in'} failed: ${e}`);
        }finally{
            setIsPending(false);
        }
    };

    return(
        <header className="navbar">
            <nav className="inner">
                <div className="left">
                    <div className="brand">
                        <Box className="logo" />
                        <span className="name">
                            Planova
                        </span>
                    </div>
                    <ul className="links">
                        <a href="#">Product</a>
                        <a href="#">Pricing</a>
                        <a href="#">Community</a>
                        <a href="#">Enterprise</a>
                    </ul>
                </div>



                <div className="actions">
                    {authError && (
                        <span className="auth-error" role="alert" aria-live="polite">
                            {authError}
                        </span>
                    )}
                    {isSignedIn ? (
                        <>
                        <span className="greeting">
                            {userName ? `Hi, ${userName}` : 'Signed in'}
                        </span>
                            <Button size="sm" onClick={handleAuthClick} className="btn" disabled={isPending}>
                                {isPending ? 'Logging out...' : 'Log out'}
                            </Button>
                        </>
                        ) : (
                            <>
                    <Button onClick={handleAuthClick} size="sm" variant="ghost" disabled={isPending}>
                        {isPending ? 'Logging in...' : 'Log In'}
                    </Button>
                    <a href="#upload" className="cta">Get Started</a>
                            </>
                    )}
                </div>



            </nav>
        </header>
    )
}

export default Navbar;