import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import Landing from './pages/Landing'
import InputForm from './pages/InputForm'
import Dashboard from './pages/Dashboard'
import Chat from './pages/Chat'
import MoneyHealthScore from './pages/tools/MoneyHealthScore'
import LifeEventAdvisor from './pages/tools/LifeEventAdvisor'
import TaxWizard from './pages/tools/TaxWizard'
import CouplesPlanner from './pages/tools/CouplesPlanner'
import MFPortfolioXRay from './pages/tools/MFPortfolioXRay'

const API_BASE = '/api'

function App() {
  const [currentPage, setCurrentPage] = useState('landing')
  const [financialPlan, setFinancialPlan] = useState(null)
  const [userInput, setUserInput] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const { user } = useAuth()

  const handleStartPlanning = () => {
    setCurrentPage('input')
  }

  const handleSubmitForm = async (formData) => {
    setIsLoading(true)
    setError(null)
    setUserInput(formData)

    try {
      const response = await fetch(`${API_BASE}/generate-plan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.detail || 'Failed to generate plan')
      }

      const data = await response.json()
      setFinancialPlan(data)
      setCurrentPage('dashboard')
    } catch (err) {
      setError(err.message)
      console.error('API Error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleNavigate = (page) => {
    setCurrentPage(page)
  }

  const handleOpenChat = () => {
    setCurrentPage('chat')
  }

  const handleBackToDashboard = () => {
    setCurrentPage('dashboard')
  }

  const handleBackToForm = () => {
    setCurrentPage('input')
  }

  const handleBackToLanding = () => {
    setCurrentPage('landing')
    setFinancialPlan(null)
    setUserInput(null)
  }

  // Pages that show the navbar
  const showNavbar = ['landing', 'health-score', 'life-event', 'tax-wizard', 'couples-planner', 'mf-xray']

  return (
    <div className="min-h-screen">
      {/* Navbar on applicable pages */}
      {showNavbar.includes(currentPage) && (
        <Navbar
          onNavigate={handleNavigate}
          currentPage={currentPage}
          onSupport={handleOpenChat}
        />
      )}

      <AnimatePresence mode="wait">
        {currentPage === 'landing' && (
          <Landing
            key="landing"
            onStart={handleStartPlanning}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'input' && (
          <InputForm
            key="input"
            onSubmit={handleSubmitForm}
            onBack={handleBackToLanding}
            isLoading={isLoading}
            error={error}
          />
        )}

        {currentPage === 'dashboard' && financialPlan && (
          <Dashboard
            key="dashboard"
            plan={financialPlan}
            userInput={userInput}
            onChat={handleOpenChat}
            onBack={handleBackToForm}
            onHome={handleBackToLanding}
          />
        )}

        {currentPage === 'chat' && (
          <Chat
            key="chat"
            userInput={userInput}
            onBack={financialPlan ? handleBackToDashboard : handleBackToLanding}
          />
        )}

        {/* Tool Pages */}
        {currentPage === 'health-score' && (
          <MoneyHealthScore key="health-score" onBack={() => handleNavigate('landing')} />
        )}

        {currentPage === 'life-event' && (
          <LifeEventAdvisor key="life-event" onBack={() => handleNavigate('landing')} />
        )}

        {currentPage === 'tax-wizard' && (
          <TaxWizard key="tax-wizard" onBack={() => handleNavigate('landing')} />
        )}

        {currentPage === 'couples-planner' && (
          <CouplesPlanner key="couples-planner" onBack={() => handleNavigate('landing')} />
        )}

        {currentPage === 'mf-xray' && (
          <MFPortfolioXRay key="mf-xray" onBack={() => handleNavigate('landing')} />
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
