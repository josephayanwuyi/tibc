import { Navigate, Route, Routes } from "react-router-dom";
import BookstoreHomePage from "./pages/BookstoreHomePage";

export default function BookstoreApp() {
  return (
    <Routes>
      <Route path="/" element={<BookstoreHomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
