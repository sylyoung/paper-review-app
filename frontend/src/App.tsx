import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import PaperDetailPage from './pages/PaperDetailPage'
import ReviewFormPage from './pages/ReviewFormPage'
import MeetingPage from './pages/MeetingPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/papers/:id" element={<PaperDetailPage />} />
        <Route path="/papers/:id/review" element={<ReviewFormPage />} />
        <Route path="/papers/:id/meeting" element={<MeetingPage />} />
      </Routes>
    </BrowserRouter>
  )
}
