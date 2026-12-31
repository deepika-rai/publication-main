import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import toast from "react-hot-toast";

const baseURL = import.meta.env.VITE_BACKEND_URL;

const INPUT =
  "w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";
const LABEL = "block text-sm font-medium text-gray-700 mb-1";

const Checkout = () => {
  const {
    user,
    books,
    cartItems,
    setCartItems,
    getCartAmount,
    setUser,
    navigate,
    axios,
    currency,
  } = useAppContext();

  // Build cart array from context
  const cartArray = Object.entries(cartItems)
    .map(([id, qty]) => {
      const book = books.find((b) => b.id == id);
      return book ? { ...book, quantity: qty } : null;
    })
    .filter(Boolean);

  const subtotal = getCartAmount();
  const tax = Math.round(subtotal * 0.02 * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;

  // Guest form state
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [formErrors, setFormErrors] = useState({});
  const [placing, setPlacing] = useState(false);

  // Inline login state — shown when backend returns emailExists: true
  const [showLoginBox, setShowLoginBox] = useState(false);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // If cart is empty, bounce back
  useEffect(() => {
    if (books.length > 0 && cartArray.length === 0) {
      navigate("/cart");
    }
  }, [cartArray.length, books.length]);

  // Pre-fill form from logged-in user
  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
      });
      setShowLoginBox(false);
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: "" }));
    // If user edits the email after the login box appeared, hide it
    if (name === "email") {
      setShowLoginBox(false);
      setLoginError("");
      setLoginPassword("");
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.name.trim()) errors.name = "Name is required.";
    if (!form.email.trim()) errors.email = "Email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errors.email = "Enter a valid email.";
    if (!form.phone.trim()) errors.phone = "Phone number is required.";
    return errors;
  };

  // ── Inline login handler ──────────────────────────────────────────────────
  const handleInlineLogin = async () => {
    if (!loginPassword.trim()) {
      setLoginError("Please enter your password.");
      return;
    }
    setLoggingIn(true);
    setLoginError("");
    try {
      const { data } = await axios.post("/api/user/login", {
        email: form.email.trim(),
        password: loginPassword,
      });

      if (!data.success) {
        setLoginError(data.message || "Incorrect password. Please try again.");
        return;
      }

      // Logged in — hydrate user context
      const authRes = await axios.get("/api/user/is-auth");
      if (authRes.data.success) {
        setUser(authRes.data.user);
        toast.success(`Welcome back, ${authRes.data.user.name}!`);
      }
      // useEffect on [user] will hide the login box and pre-fill the form
    } catch (err) {
      setLoginError(err.message || "Login failed. Please try again.");
    } finally {
      setLoggingIn(false);
    }
  };

  // ── Place order handler ───────────────────────────────────────────────────
  const handlePlaceOrder = async () => {
    const errors = validate();
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      return;
    }

    setPlacing(true);
    try {
      const payload = {
        items: cartArray.map((b) => ({ bookId: b.id, quantity: b.quantity })),
      };

      if (!user) {
        payload.guestDetails = {
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        };
      }

      const { data } = await axios.post("/api/order/place", payload);

      if (!data.success) {
        if (data.emailExists) {
          // Show inline login box — do NOT navigate away, cart stays intact
          setFormErrors((prev) => ({
            ...prev,
            email: "This email is already registered. Please log in below to continue.",
          }));
          setShowLoginBox(true);
          return;
        }
        toast.error(data.message);
        return;
      }

      // New guest user — backend returns token, auto-login
      if (data.isNewUser && data.token) {
        axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;
        try {
          const authRes = await axios.get("/api/user/is-auth");
          if (authRes.data.success) setUser(authRes.data.user);
        } catch (_) {}
      }

      setCartItems({});
      toast.success("Order placed! Check your email for details.");
      navigate("/my-books");
    } catch (err) {
      toast.error(err.message || "Something went wrong.");
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-8">Checkout</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* ── Left: buyer details ── */}
        <div className="lg:w-3/5">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-5">
              {user ? "Your Details" : "Create Your Account"}
            </h2>

            {!user && !showLoginBox && (
              <p className="text-sm text-gray-500 mb-5 bg-blue-50 border border-blue-100 rounded-md p-3">
                Checking out as a guest. We will create an account and send login
                credentials to your email so you can access your books anytime.
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label className={LABEL}>Full Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  disabled={!!user}
                  placeholder="Enter your full name"
                  className={`${INPUT} ${user ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {formErrors.name && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>
                )}
              </div>

              <div>
                <label className={LABEL}>Email Address *</label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  disabled={!!user}
                  placeholder="you@example.com"
                  className={`${INPUT} ${
                    user
                      ? "bg-gray-50 cursor-not-allowed"
                      : formErrors.email
                      ? "border-red-400 focus:ring-red-400"
                      : ""
                  }`}
                />
                {formErrors.email && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.email}</p>
                )}
              </div>

              {/* ── Inline login box — slides in when emailExists ── */}
              {showLoginBox && !user && (
                <div className="rounded-md border border-amber-300 bg-amber-50 p-4 space-y-3">
                  <p className="text-sm font-semibold text-amber-800">
                    Log in to continue checkout
                  </p>
                  <p className="text-xs text-amber-700">
                    Enter the password for{" "}
                    <span className="font-medium">{form.email}</span>
                  </p>
                  <div>
                    <label className={LABEL}>Password *</label>
                    <input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        setLoginError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleInlineLogin()}
                      placeholder="Your password"
                      className={`${INPUT} ${loginError ? "border-red-400" : "border-amber-300"}`}
                      autoFocus
                    />
                    {loginError && (
                      <p className="text-red-500 text-xs mt-1">{loginError}</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={handleInlineLogin}
                      disabled={loggingIn}
                      className="flex-1 bg-primary text-white text-sm font-semibold py-2 rounded-md hover:bg-primary-dull transition disabled:opacity-60 cursor-pointer"
                    >
                      {loggingIn ? "Logging in…" : "Log In & Continue"}
                    </button>
                    <button
                      onClick={() => {
                        setShowLoginBox(false);
                        setLoginPassword("");
                        setLoginError("");
                        setFormErrors((prev) => ({ ...prev, email: "" }));
                      }}
                      className="px-3 text-sm text-gray-500 hover:text-gray-700 border border-gray-300 rounded-md transition cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              <div>
                <label className={LABEL}>Phone Number *</label>
                <input
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  disabled={!!user}
                  placeholder="e.g. 9876543210"
                  className={`${INPUT} ${user ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
                {formErrors.phone && (
                  <p className="text-red-500 text-xs mt-1">{formErrors.phone}</p>
                )}
              </div>

              <div>
                <label className={LABEL}>Address (optional)</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  disabled={!!user}
                  rows={3}
                  placeholder="House no., Street, City, State, PIN"
                  className={`${INPUT} resize-none ${user ? "bg-gray-50 cursor-not-allowed" : ""}`}
                />
              </div>
            </div>

            {user && (
              <p className="text-xs text-gray-400 mt-4">
                Logged in as{" "}
                <span className="font-medium text-gray-600">{user.email}</span>.
                Not you?{" "}
                <button
                  className="text-primary underline cursor-pointer"
                  onClick={async () => {
                    await axios.get("/api/user/logout");
                    setUser(null);
                    setForm({ name: "", email: "", phone: "", address: "" });
                  }}
                >
                  Sign out
                </button>
              </p>
            )}
          </div>
        </div>

        {/* ── Right: order summary ── */}
        <div className="lg:w-2/5">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-5">Order Summary</h2>

            <div className="divide-y divide-gray-100 mb-5">
              {cartArray.map((book) => (
                <div key={book.id} className="flex items-center gap-3 py-3">
                  <img
                    src={`${baseURL}${book.image?.[0]}`}
                    alt={book.name}
                    className="w-12 h-14 object-contain rounded border border-gray-100 bg-gray-50 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{book.name}</p>
                    <p className="text-xs text-gray-400">Qty: {book.quantity}</p>
                  </div>
                  <p className="text-sm font-semibold text-gray-700 flex-shrink-0">
                    {currency}
                    {(parseFloat(book.offerPrice) * book.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm text-gray-600 border-t border-gray-100 pt-4">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{currency}{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-green-600">Free (Digital)</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (2%)</span>
                <span>{currency}{tax.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-between font-bold text-base text-gray-900 border-t border-gray-200 pt-4 mt-3">
              <span>Total</span>
              <span>{currency}{total.toFixed(2)}</span>
            </div>

            <div className="mt-4 text-xs text-gray-500 bg-gray-50 rounded p-3">
              <strong>Payment:</strong> Online payment (PayU integration coming soon).
              Your order will be confirmed immediately after this step.
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={placing || cartArray.length === 0 || showLoginBox}
              className="mt-5 w-full bg-primary hover:bg-primary-dull text-white py-3 rounded-md font-semibold text-sm transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {placing ? "Placing Order…" : `Confirm & Pay ${currency}${total.toFixed(2)}`}
            </button>

            <button
              onClick={() => navigate("/cart")}
              className="mt-3 w-full text-center text-sm text-gray-500 hover:text-primary transition cursor-pointer"
            >
              ← Back to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
