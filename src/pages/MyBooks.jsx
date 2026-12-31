import { useEffect, useState } from "react";
import { useAppContext } from "../context/AppContext";
import { getBookToken } from "../utils/bookToken";
import toast from "react-hot-toast";

const baseURL = import.meta.env.VITE_BACKEND_URL;

const MyBooks = () => {
  const { axios, user, navigate } = useAppContext();
  const [myBooks, setMyBooks]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [opening, setOpening]     = useState(null); // bookId being opened

  const fetchMyBooks = async () => {
    try {
      const { data } = await axios.get("/api/order/mybooks");
      if (data.success) {
        setMyBooks(data.books);
      } else {
        toast.error(data.message || "Could not load your books.");
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) fetchMyBooks();
  }, [user]);

  const handleRead = async (bookId) => {
    setOpening(bookId);
    try {
      const token = await getBookToken(bookId);
      navigate(`/book-reader/${token}`);
      window.scrollTo(0, 0);
    } catch {
      toast.error("Could not open book. Please try again.");
    } finally {
      setOpening(null);
    }
  };

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="px-6 md:px-16 lg:px-24 xl:px-32 pb-16">
        <div className="mt-12 mb-8">
          <div className="h-7 w-32 bg-gray-200 rounded animate-pulse" />
          <div className="h-0.5 w-16 bg-gray-200 rounded mt-2 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="h-48 bg-gray-100" />
              <div className="p-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-200 rounded mt-3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── Empty state ───────────────────────────────────────────────────────────
  if (myBooks.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-5">
          <svg className="w-10 h-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">No Books Yet</h2>
        <p className="text-gray-500 text-sm mb-6 max-w-xs">
          You haven't purchased any books yet. Browse our collection and start reading today.
        </p>
        <button
          onClick={() => navigate("/books")}
          className="bg-primary text-white px-6 py-2.5 rounded-md text-sm font-semibold hover:bg-primary-dull transition cursor-pointer"
        >
          Browse Books
        </button>
      </div>
    );
  }

  // ── Book grid ─────────────────────────────────────────────────────────────
  return (
    <div className="px-6 md:px-16 lg:px-24 xl:px-32 pb-20">

      {/* Header */}
      <div className="mt-12 mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800 uppercase tracking-wide">My Books</h1>
          <div className="w-16 h-0.5 bg-primary rounded-full mt-1" />
        </div>
        <span className="text-sm text-gray-400">{myBooks.length} book{myBooks.length !== 1 ? "s" : ""}</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
        {myBooks.map((book) => (
          <div
            key={book.id}
            className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          >
            {/* Cover */}
            <div className="relative h-52 bg-gray-50 overflow-hidden flex items-center justify-center">
              <img
                src={`${baseURL}${book.image?.[0]}`}
                alt={book.name}
                className="h-full w-full object-contain p-3"
              />
              {/* "Purchased" badge */}
              <span className="absolute top-2 left-2 bg-green-600 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                Purchased
              </span>
            </div>

            {/* Info */}
            <div className="p-3 flex flex-col flex-1">
              <p className="text-sm font-semibold text-gray-800 leading-snug mb-1 line-clamp-2">
                {book.name}
              </p>
              {book.cat_name?.catName && (
                <p className="text-xs text-gray-400 mb-auto">{book.cat_name.catName}</p>
              )}

              <button
                onClick={() => handleRead(book.id)}
                disabled={opening === book.id}
                className="mt-3 w-full bg-primary text-white text-xs font-semibold py-2.5 rounded-md hover:bg-primary-dull transition disabled:opacity-60 cursor-pointer flex items-center justify-center gap-1.5"
              >
                {opening === book.id ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Opening…
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    Read Now
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyBooks;
