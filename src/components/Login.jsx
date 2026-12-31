import React from 'react';
import { useAppContext } from '../context/AppContext';
import { assets } from '../assets/assets';
import { toast } from 'react-hot-toast';

const Login = () => {
  const { setShowUserLogin, setUser, axios, navigate } = useAppContext();

  const [state, setState] = React.useState("login");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await axios.post(
        `/api/user/${state}`,
        { name, email, password },
        { withCredentials: true }
      );

      if (data.success) {
        setUser(data.user);
        setShowUserLogin(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setShowUserLogin(false);
    navigate('/forgot-password');
  };

  return (
    <div
      onClick={() => setShowUserLogin(false)}
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 text-sm text-gray-600"
    >
      <form
        onSubmit={onSubmitHandler}
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col gap-4 m-auto items-start p-6 w-80 sm:w-[352px] rounded-lg shadow-xl border border-gray-200 bg-white"
      >
        <div className="flex justify-center w-full">
          <img src={assets.logo} alt="logo" className="w-48 mb-1" />
        </div>

        <p className="text-2xl font-medium text-center w-full">
          <span className="text-primary">User</span>{" "}
          {state === "login" ? "Login" : "Sign Up"}
        </p>

        {state === "register" && (
          <div className="w-full">
            <p>Name</p>
            <input
              onChange={(e) => setName(e.target.value)}
              value={name}
              placeholder="Your full name"
              className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
              type="text"
              required
            />
          </div>
        )}

        <div className="w-full">
          <p>Email</p>
          <input
            onChange={(e) => setEmail(e.target.value)}
            value={email}
            placeholder="you@example.com"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            type="email"
            required
          />
        </div>

        <div className="w-full">
          <div className="flex justify-between items-center">
            <p>Password</p>
            {state === "login" && (
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-xs text-primary hover:underline cursor-pointer"
              >
                Forgot Password?
              </button>
            )}
          </div>
          <input
            onChange={(e) => setPassword(e.target.value)}
            value={password}
            placeholder="••••••••"
            className="border border-gray-200 rounded w-full p-2 mt-1 outline-primary"
            type="password"
            required
          />
        </div>

        {state === "register" ? (
          <p className="text-center w-full">
            Already have an account?{" "}
            <span
              onClick={() => setState("login")}
              className="text-primary cursor-pointer hover:underline"
            >
              Log in
            </span>
          </p>
        ) : (
          <p className="text-center w-full">
            Don't have an account?{" "}
            <span
              onClick={() => setState("register")}
              className="text-primary cursor-pointer hover:underline"
            >
              Sign up
            </span>
          </p>
        )}

        <button
          disabled={loading}
          className="bg-primary hover:bg-primary-dull transition-all text-white w-full py-2 rounded-md cursor-pointer disabled:opacity-60"
        >
          {loading
            ? state === "register"
              ? "Creating…"
              : "Logging in…"
            : state === "register"
            ? "Create Account"
            : "Login"}
        </button>
      </form>
    </div>
  );
};

export default Login;
