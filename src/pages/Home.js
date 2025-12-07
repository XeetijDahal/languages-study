// src/pages/Home.js
import React from "react";
import { signOut } from "firebase/auth";
import { auth, db } from "../firebaseConfig";
import {
  collection,
  addDoc,
  query,
  onSnapshot,
  orderBy,
  doc,
  deleteDoc
} from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Home({ user }) {
  const [categories, setCategories] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [english, setEnglish] = React.useState("");
  const [german, setGerman] = React.useState("");
  const [nepali, setNepali] = React.useState("");
  const [chapterNumber, setChapterNumber] = React.useState("");
  const navigate = useNavigate();

  const categoriesRef = collection(db, "users", user.uid, "categories");

  // ✅ Move this OUTSIDE the useEffect, but inside the component
const initialLoad = React.useRef(true);

React.useEffect(() => {
  const q = query(categoriesRef, orderBy("createdAt"));

  const unsub = onSnapshot(
    q,
    (snap) => {
      const arr = [];
      snap.forEach((doc) => arr.push({ id: doc.id, ...doc.data() }));
      setCategories(arr);

      // ✅ This is fine now — we can use the ref here
      if (initialLoad.current) {
        toast.success("Categories loaded successfully!",{autoClose:3000,delay:1000});
        initialLoad.current = false;
      }
    },
    (error) => {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories!");
    }
  );

  return () => unsub();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [user.uid]);



  const createCategory = async () => {
    if (!english.trim()) return;
    await addDoc(categoriesRef, {
      englishName: english,
      germanName: german,
      nepaliName: nepali,
      chapterNumber: chapterNumber || null,
      createdAt: new Date()
    });
    setEnglish("");
    setGerman("");
    setNepali("");
    setChapterNumber("");
    setShowModal(false);
    toast.success("Category created successfully!!!")
  };

  const removeCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    await deleteDoc(doc(db, "users", user.uid, "categories", id));
    toast.success("Category deleted successfully!!!")
  };

  return (
    <div className="page">
      <header className="topbar">
        <div className="logo-title">
          <img src="/logos.png" alt="Logo" className="logo" />
          <h1>German Learning Chapters</h1>
        </div>
        <div className="top-actions">
          <button onClick={() => setShowModal(true)}>Create Category</button>
          <button className="danger" onClick={() => {
            signOut(auth) 
            toast.success("LoggedOut Successfully!!!")
            }}>
            Logout
          </button>
        </div>
      </header>


      <main className="grid">
        {categories.map((cat) => (
          <div key={cat.id} className="card category-card">
            <div className="card-body" onClick={() => navigate(`/category/${cat.id}`)}>
              <p className="chapter-number">Chapter: {cat.chapterNumber || "-"}</p>
              <p className="chapter-title">{cat.englishName || "No name"}</p>
              <p className="muted small">
                {cat.germanName || "-"} — {cat.nepaliName || "-"}
              </p>
            </div>

            <div className="card-actions">
              <button onClick={() => navigate(`/category/${cat.id}`)}>Open</button>
              <button
                className="danger"
                onClick={(e) => {
                  e.stopPropagation();
                  removeCategory(cat.id);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </main>

      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Create Category</h3>
            <input
              placeholder="English name"
              value={english}
              onChange={(e) => setEnglish(e.target.value)}
            />
            <input
              placeholder="German name"
              value={german}
              onChange={(e) => setGerman(e.target.value)}
            />
            <input
              placeholder="Nepali name"
              value={nepali}
              onChange={(e) => setNepali(e.target.value)}
            />
            <input
              placeholder="Chapter number"
              value={chapterNumber}
              onChange={(e) => setChapterNumber(e.target.value)}
            />
            <div className="modal-actions">
              <button onClick={createCategory}>Create</button>
              <button className="link" onClick={() => setShowModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
