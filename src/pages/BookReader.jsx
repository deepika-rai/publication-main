import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useAppContext } from "../context/AppContext";
import { PDFViewer } from "@embedpdf/react-pdf-viewer";

const baseURL = import.meta.env.VITE_BACKEND_URL;

const BookReader = () => {
    const { id: token } = useParams();
    const { navigate, setShowUserLogin } = useAppContext();

    const [book, setBook] = useState({});
    const [loading, setLoading] = useState(true);
    const [accessError, setAccessError] = useState(null); // { type: 'login' | 'purchase' }

    const readerRootRef = useRef(null);

    const fetchBook = useCallback(async () => {
        try {
            const { data } = await axios.get(`/api/book/bookReader/${token}`);

            if (data.success) {
                setBook(data.book);
            } else if (data.notPurchased) {
                setAccessError({ type: "purchase" });
            } else {
                // 401 — not logged in
                setAccessError({ type: "login" });
            }
        } catch (error) {
            const status = error.response?.status;
            if (status === 401) {
                setAccessError({ type: "login" });
            } else if (status === 403) {
                setAccessError({ type: "purchase" });
            } else {
                toast.error(error.message);
            }
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchBook();
    }, [fetchBook]);

    useEffect(() => {
        const blockActions = (e) => {
            if (readerRootRef.current?.contains(e.target)) {
                e.preventDefault();
            }
        };

        document.addEventListener("contextmenu", blockActions);

        return () => {
            document.removeEventListener("contextmenu", blockActions);
        };
    }, []);



    const pdfUrl = book?.pdf
        ? `${baseURL}${book.pdf}`
        : null;

    // ── Access error screens ──────────────────────────────────────────────────
    if (!loading && accessError) {
        return (
            <div className="min-h-[70vh] flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-white rounded-xl border border-gray-200 shadow-sm p-8 text-center">
                    {accessError.type === "login" ? (
                        <>
                            <div className="w-14 h-14 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-7 h-7 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-semibold text-gray-800 mb-2">Login Required</h2>
                            <p className="text-sm text-gray-500 mb-6">Please log in to read this book.</p>
                            <button
                                onClick={() => setShowUserLogin(true)}
                                className="bg-primary text-white px-6 py-2.5 rounded-md text-sm font-semibold hover:bg-primary-dull transition cursor-pointer"
                            >
                                Log In
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="w-14 h-14 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg className="w-7 h-7 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <h2 className="text-xl font-semibold text-gray-800 mb-2">Purchase Required</h2>
                            <p className="text-sm text-gray-500 mb-6">You need to purchase this book to read it.</p>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => navigate("/books")}
                                    className="bg-primary text-white px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-primary-dull transition cursor-pointer"
                                >
                                    Browse Books
                                </button>
                                <button
                                    onClick={() => navigate("/cart")}
                                    className="border border-primary text-primary px-5 py-2.5 rounded-md text-sm font-semibold hover:bg-primary/5 transition cursor-pointer"
                                >
                                    Go to Cart
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div
            ref={readerRootRef}
            className="min-h-screen bg-gray-100"
        >
            <div className="px-4 py-6">

                <p>
                    <Link to="/">Home</Link> /
                    <Link to="/books"> Books</Link> /
                    <span className="text-primary"> {book?.name}</span>
                </p>

                <div className="bg-white mt-4 p-4 rounded shadow">
                    <h1 className="text-2xl font-semibold">
                        {book?.name}
                    </h1>
                </div>

                <div className="mt-5 h-[85vh] bg-white border border-gray-300 rounded overflow-hidden" >

                    {loading ? (
                        <div className="h-full flex items-center justify-center">
                            Loading...
                        </div>
                    ) : pdfUrl ? (
                        <PDFViewer
                            key={pdfUrl}
                            config={{
                                src: pdfUrl,
                                theme: {
                                    preference: "light",
                                },
                                permissions: {
                                    overrides: {
                                        print: false,
                                        printHighQuality: false,
                                    },
                                },
                                // Optional
                                tabBar: "never",

                                // Hide unwanted tools
                                disabledCategories: [
                                    "document-print",
                                    "document-export",
                                    "document-capture",
                                    "capture-screenshot",
                                    "document-fullscreen",
                                ],
                            }}
                            style={{
                                height: "100%",
                                width: "100%",
                            }}
                        />
                    ) : (
                        <div className="h-full flex items-center justify-center">
                            PDF not available
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default BookReader;
