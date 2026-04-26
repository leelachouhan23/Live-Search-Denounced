import { useReducer, useEffect } from "react";

// 1. Initial State
const initialState = {
  query: "",
  results: [],
  loading: false,
  error: null,
};

// 2. Reducer
function reducer(state, action) {
  switch (action.type) {
    case "SET_QUERY":
      return { ...state, query: action.payload };

    case "FETCH_START":
      return { ...state, loading: true, error: null };

    case "FETCH_SUCCESS":
      return { ...state, loading: false, results: action.payload };

    case "FETCH_ERROR":
      return { ...state, loading: false, error: "Something went wrong" };

    case "CLEAR_RESULTS":
      return { ...state, results: [] };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  // 🔍 Highlight function
  const highlightText = (text, query) => {
    if (!query) return text;

    const parts = text.split(new RegExp(`(${query})`, "gi"));

    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i}>{part}</mark>
      ) : (
        part
      )
    );
  };

  // 3. Debounced API Call
  useEffect(() => {
    if (!state.query.trim()) {
      dispatch({ type: "CLEAR_RESULTS" });
      return;
    }

    const timer = setTimeout(() => {
      fetchData();
    }, 500);

    return () => clearTimeout(timer);
  }, [state.query]);

  // 4. API Function
  const fetchData = async () => {
    dispatch({ type: "FETCH_START" });

    try {
      const res = await fetch(
        `https://demo.dataverse.org/api/search?q=${state.query}`
      );
      const data = await res.json();

      // ✅ Filter only matching results
      const filtered = (data.data.items || []).filter((item) =>
        item.name.toLowerCase().includes(state.query.toLowerCase())
      );

      dispatch({
        type: "FETCH_SUCCESS",
        payload: filtered,
      });
    } catch (err) {
      dispatch({ type: "FETCH_ERROR" });
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Live Search (Debounced)</h2>

      <input
        type="text"
        value={state.query}
        onChange={(e) =>
          dispatch({ type: "SET_QUERY", payload: e.target.value })
        }
        placeholder="Search..."
        style={{ padding: "8px", width: "300px" }}
      />

      {state.loading && <p>Loading...</p>}
      {state.error && <p>{state.error}</p>}

      <ul>
        {state.results.map((item, index) => (
          <li key={index}>
            {highlightText(item.name, state.query)}
          </li>
        ))}
      </ul>
    </div>
  );
}