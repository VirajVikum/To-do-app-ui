import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");
  const [editId, setEditId] = useState(null); // Tracks which note is being edited
  const API_URL = "http://localhost:5221/api/ToDoApp/"; 

  const refreshNotes = async () => {
    try {
      const response = await axios.get(`${API_URL}GetNotes`);
      setNotes(response.data);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => { refreshNotes(); }, []);

  // Combined Add/Update Logic
  const saveNote = async () => {
    if (newNote.trim() === "") return;

    const data = new FormData();
    data.append("description", newNote); // Note: must match C# parameter name

    if (editId) {
      // UPDATE logic
      data.append("id", editId);
      await axios.put(`${API_URL}UpdateNote`, data);
      setEditId(null);
    } else {
      // CREATE logic (Your controller uses 'newNotes' as param name for Add)
      const addData = new FormData();
      addData.append("newNotes", newNote);
      await axios.post(`${API_URL}AddNote`, addData);
    }

    setNewNote("");
    refreshNotes();
  };

  const deleteNote = async (id) => {
    await axios.delete(`${API_URL}DeleteNote?id=${id}`);
    refreshNotes();
  };

  // Pre-fill the input for editing
  const startEdit = (note) => {
    setEditId(note.id);
    setNewNote(note.description);
  };

  return (
    <div className="bg-gray-100 min-h-screen px-2 py-0 font-sans">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-md px-1 py-0">
        <h2 className="text-3xl font-bold text-gray-800 mb-6 mt-0 border-b pb-2">My Notes</h2>

        {/* Input Section */}
        <div className="flex gap-2 mb-8">
          <input 
            className={`flex-1 p-3 border rounded-lg focus:outline-none focus:ring-2 ${editId ? 'border-orange-400 ring-orange-200' : 'border-gray-300 ring-blue-500'}`}
            value={newNote} 
            onChange={(e) => setNewNote(e.target.value)} 
            placeholder={editId ? "Updating note..." : "Write a note..."}
          />
          <button 
            onClick={saveNote}
            className={`${editId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'} text-white px-6 py-3 rounded-lg font-semibold transition shadow-sm`}
          >
            {editId ? "Update" : "Add"}
          </button>
          {editId && (
            <button onClick={() => {setEditId(null); setNewNote("");}} className="text-gray-500 px-2">Cancel</button>
          )}
        </div>

        {/* Notes Table */}
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {notes.map(note => (
                <tr key={note.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{note.id}</td>
                  <td className="px-6 py-4 text-sm text-gray-800 font-medium">{note.description}</td>
                  <td className="px-6 py-4 text-right text-sm font-medium space-x-2">
                    <button 
                      onClick={() => startEdit(note)}
                      className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-md transition"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => deleteNote(note.id)}
                      className="text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100 px-3 py-1 rounded-md transition"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default App;