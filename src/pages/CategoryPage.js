import React from "react";
import { useParams } from "react-router-dom";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  doc,
  deleteDoc,
  getDoc,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebaseConfig";
import * as XLSX from "xlsx";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";



export default function CategoryPage({ user }) {
  const { categoryId } = useParams();
  const [category, setCategory] = React.useState(null);
  const [words, setWords] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [english, setEnglish] = React.useState("");
  const [german, setGerman] = React.useState("");
  const [nepali, setNepali] = React.useState("");
  const [editWord, setEditWord] = React.useState(null);
  const navigate = useNavigate();


  const updateWord = async (e) => {
    e.preventDefault();
    try {
      const ref = doc(db, "users", user.uid, "categories", categoryId, "words", editWord.id);
      await updateDoc(ref, { english, german, nepali });
      toast.success("Word updated successfully!");
      setEditWord(null);
      setShowModal(false);
      setEnglish("");
      setGerman("");
      setNepali("");
    } catch (error) {
      console.error("Error updating word:", error);
      toast.error("Failed to update word!");
    }
  };


  // Fetch category info
 // 🟩 Declare this ref at the top of your component
const firstCategoryFetch = React.useRef(true);

React.useEffect(() => {
  if (!user?.uid || !categoryId) return;

  const fetchCategory = async () => {
    try {
      const ref = doc(db, "users", user.uid, "categories", categoryId);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setCategory(snap.data());

        // ✅ Toast only on the very first successful fetch
        if (firstCategoryFetch.current) {
          toast.success("Category loaded successfully!");
          firstCategoryFetch.current = false;
        }
      } else {
        toast.warn("Category not found!");
      }
    } catch (error) {
      console.error("Error fetching category:", error);
      toast.error("Failed to load category!");
    }
  };

  fetchCategory();
}, [user?.uid, categoryId]);



const initialLoad = React.useRef(true); // Track if it's the first fetch
  React.useEffect(() => {

  const q = query(
    collection(db, "users", user.uid, "categories", categoryId, "words"),
    orderBy("english")
  );

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      setWords(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));

      // Show toast only on first successful fetch
      if (initialLoad.current) {
        toast.success("Words loaded successfully!",{delay:1000,autoClose:3000});
        initialLoad.current = false;
      }
    },
    (error) => {
      console.error("Error fetching words:", error);
      toast.error("Failed to fetch words!");
    }
  );

  return () => unsub();
}, [user, categoryId]);


  const exportToExcel = async() => {
  if (words.length === 0) {
    toast.error("Now words to export!!!")
    return;
  }

  // Prepare worksheet data
  const worksheetData = words.map((w, i) => ({
    "S.N.": i + 1,
    English: w.english,
    German: w.german,
    Nepali: w.nepali,
  }));

  // Create worksheet and workbook
  const ws = XLSX.utils.json_to_sheet(worksheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Words");

  // Generate filename
  const filename = `${category?.englishName || "Words"}_chapter_${
    category?.chapterNumber || ""
  }.xlsx`;

  // Trigger download
  await XLSX.writeFile(wb, filename);
  toast.success("File downloaded Successfully!!!")
  
};


  const addWord = async (e) => {
    e.preventDefault();
    await addDoc(
      collection(db, "users", user.uid, "categories", categoryId, "words"),
      { english, german, nepali }
    );
    setEnglish("");
    setGerman("");
    setNepali("");
    setShowModal(false);
    toast.success("Word Added Successfully!!!")
  };

  const removeWord = async (id) => {
    await deleteDoc(doc(db, "users", user.uid, "categories", categoryId, "words", id));
    toast.success("Word Removed Successfully!!!")
  };

 

  return (
    <div className="page">
      <div className="topbar">
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
        {category ? (
          <div className="category-header">
            <span className="chapter">Chapter {category.chapterNumber || "-"}</span>
            <span className="english">{category.englishName || "-"}</span>
            <span className="german">{category.germanName || "-"}</span>
            <span className="nepali">{category.nepaliName || "-"}</span>
          </div>
        ) : (
          <h2>Loading...</h2>
        )}

        <div className="topbar-actions">

          <button onClick={exportToExcel}>Export to Excel</button>

          <button className="add-word-btn" onClick={() => setShowModal(true)}>
            + Add Word
          </button>
        </div>

      </div>

      <div className="word-table-container">
        <table className="word-table">
          <thead>
            <tr>
              <th>English</th>
              <th>German</th>
              <th>Nepali</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {words.map((w) => (
              <tr key={w.id}>
                <td>{w.english}</td>
                <td>{w.german}</td>
                <td>{w.nepali}</td>
                <td>
                    <button
                      className="edit"
                      onClick={() => {
                        setEditWord(w);
                        setEnglish(w.english);
                        setGerman(w.german);
                        setNepali(w.nepali);
                        setShowModal(true);
                      }}
                    >
                      Edit
                    </button>
                    <button className="danger" onClick={() => removeWord(w.id)}>
                      Delete
                    </button>
                  </td>

              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal">
          <div className="modal-card">
            <h3>Add New Word</h3>
            <form onSubmit={addWord}>
              <input
                placeholder="English"
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                required
              />
              <input
                placeholder="German"
                value={german}
                onChange={(e) => setGerman(e.target.value)}
                required
              />
              <input
                placeholder="Nepali"
                value={nepali}
                onChange={(e) => setNepali(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit">Add Word</button>
                <button type="button" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModal && (
        <div className="modal">
          <div className="modal-card">
            <h3>{editWord ? "Edit Word" : "Add New Word"}</h3>
            <form onSubmit={editWord ? updateWord : addWord}>
              <input
                placeholder="English"
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                required
              />
              <input
                placeholder="German"
                value={german}
                onChange={(e) => setGerman(e.target.value)}
                required
              />
              <input
                placeholder="Nepali"
                value={nepali}
                onChange={(e) => setNepali(e.target.value)}
                required
              />
              <div className="modal-actions">
                <button type="submit">{editWord ? "Update" : "Add Word"}</button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditWord(null);
                    setEnglish("");
                    setGerman("");
                    setNepali("");
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
