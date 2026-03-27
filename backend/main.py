"""FastAPI backend for AI Financial Mentor."""

import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from models import (
    UserFinancialInput, FinancialPlanResponse, ChatRequest,
    InvestmentProjection
)
from financial import (
    calculate_health_score, calculate_monthly_plan, calculate_goal_plan,
    calculate_risk_protection, suggest_tax_optimization,
    generate_investment_projections, generate_health_summary,
    calculate_goal_sip
)
from ai_advisor import generate_ai_advice, generate_fallback_advice, chat_with_advisor

load_dotenv()

app = FastAPI(
    title="AI Financial Mentor API",
    description="Personalized financial planning API for Indian users",
    version="1.0.0"
)

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "AI Financial Mentor API is running", "status": "healthy"}


@app.post("/generate-plan")
async def generate_plan(data: UserFinancialInput):
    """Generate a complete personalized financial plan."""
    try:
        # Validate income > expenses for meaningful plan
        savings = data.income - data.expenses
        
        # Core calculations
        health_score = calculate_health_score(data)
        monthly_plan = calculate_monthly_plan(data)
        goal_plan = calculate_goal_plan(data)
        risk_protection = calculate_risk_protection(data)
        tax_optimization = suggest_tax_optimization(data)
        
        goal_sip = calculate_goal_sip(data.goal.amount, data.goal.years)
        emergency_target = data.expenses * 6
        emergency_gap = max(emergency_target - data.savings, 0)
        
        # Investment projections
        projections = generate_investment_projections(data, monthly_plan.sip_amount)
        
        # AI-powered advice
        calc_context = {
            "health_score": health_score,
            "goal_sip": goal_sip,
            "emergency_target": emergency_target,
            "emergency_gap": emergency_gap
        }
        
        ai_advice = generate_ai_advice(data, calc_context)
        
        # Build response
        health_summary = ai_advice.get("financial_health_summary", generate_health_summary(health_score, data))
        action_steps = ai_advice.get("action_steps", [])[:5]
        advice = ai_advice.get("detailed_advice", [])
        
        # Savings vs Expenses chart data
        savings_vs_expenses = {
            "income": data.income,
            "expenses": data.expenses,
            "savings": savings,
            "investments_monthly": monthly_plan.sip_amount,
            "emergency_fund": monthly_plan.emergency_fund_contribution,
            "discretionary": monthly_plan.discretionary
        }
        
        response = FinancialPlanResponse(
            health_score=health_score,
            health_summary=health_summary,
            monthly_plan=monthly_plan,
            monthly_savings=round(savings, 2),
            sip=round(monthly_plan.sip_amount, 2),
            emergency_fund=round(emergency_target, 2),
            emergency_fund_gap=round(emergency_gap, 2),
            goal_plan=goal_plan,
            risk_protection=risk_protection,
            tax_optimization=tax_optimization,
            action_steps=action_steps,
            advice=advice,
            savings_vs_expenses=savings_vs_expenses,
            investment_projections=projections
        )
        
        return response
        
    except Exception as e:
        print(f"Error generating plan: {e}")
        raise HTTPException(status_code=500, detail=f"Error generating financial plan: {str(e)}")


@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """Handle follow-up chat messages with AI advisor."""
    try:
        financial_context = None
        if request.financial_context:
            financial_context = {
                "age": request.financial_context.age,
                "income": request.financial_context.income,
                "expenses": request.financial_context.expenses,
                "savings": request.financial_context.savings,
                "investments": request.financial_context.investments,
            }
        
        history = [{"role": msg.role, "content": msg.content} for msg in request.history]
        
        response = chat_with_advisor(request.message, financial_context, history)
        
        return {"response": response}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat error: {str(e)}")


@app.get("/health")
async def health_check():
    return {"status": "ok", "api_key_configured": bool(os.getenv("OPENAI_API_KEY"))}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
