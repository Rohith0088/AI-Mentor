"""OpenAI-powered AI Financial Advisor for Indian users."""

import os
import json
from openai import OpenAI
from dotenv import load_dotenv
from models import UserFinancialInput

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

SYSTEM_PROMPT = """You are an expert AI Financial Mentor specializing in personal finance for Indian users. 

RULES:
1. Always give personalized advice based on the user's actual financial data
2. Use ₹ (Indian Rupee) currency throughout
3. Never give generic advice - every suggestion must be tied to the user's numbers
4. Focus on practical, real-world actions the user can take TODAY
5. Consider Indian financial instruments: SIP, Mutual Funds (ELSS, Large Cap, Mid Cap, Flexi Cap), 
   EPF, PPF, NPS, Fixed Deposits, Sukanya Samriddhi Yojana, Senior Citizen Savings Scheme,
   Tax deductions (80C, 80D, 80CCD), HRA, LTA
6. Consider Indian tax slabs and new vs old tax regime
7. Always prioritize: Emergency Fund → Insurance → Debt Reduction → Tax Saving → Wealth Creation

You must respond ONLY in valid JSON format."""


def generate_ai_advice(data: UserFinancialInput, calculations: dict) -> dict:
    """Generate personalized financial advice using OpenAI."""
    
    savings = data.income - data.expenses
    savings_rate = (savings / data.income * 100) if data.income > 0 else 0
    
    user_context = f"""
USER PROFILE:
- Age: {data.age} years
- Monthly Income: ₹{data.income:,.0f}
- Monthly Expenses: ₹{data.expenses:,.0f}
- Monthly Savings: ₹{savings:,.0f} ({savings_rate:.1f}% savings rate)
- Current Savings: ₹{data.savings:,.0f}
- Existing Investments: ₹{data.investments:,.0f}
- Financial Goal: {data.goal.name} - ₹{data.goal.amount:,.0f} in {data.goal.years} years

CALCULATED METRICS:
- Health Score: {calculations.get('health_score', 'N/A')}/100
- Required Monthly SIP for Goal: ₹{calculations.get('goal_sip', 'N/A'):,.0f}
- Emergency Fund Target (6 months): ₹{calculations.get('emergency_target', 'N/A'):,.0f}
- Emergency Fund Gap: ₹{calculations.get('emergency_gap', 'N/A'):,.0f}
"""

    advice_prompt = f"""{user_context}

Based on this data, provide a comprehensive financial plan. Return a JSON object with these EXACT keys:

{{
  "financial_health_summary": "A 2-3 sentence assessment of their financial health",
  "monthly_plan_advice": "Specific advice on how to allocate their monthly ₹{savings:,.0f} savings",
  "goal_investment_plan": "Step-by-step plan to achieve their goal of {data.goal.name}",
  "risk_protection_advice": "Insurance and emergency fund recommendations",
  "tax_optimization_advice": "Tax saving strategies specific to their income level",
  "action_steps": [
    "Action step 1 (most urgent)",
    "Action step 2",
    "Action step 3",
    "Action step 4",
    "Action step 5"
  ],
  "detailed_advice": [
    "Personalized advice point 1",
    "Personalized advice point 2", 
    "Personalized advice point 3",
    "Personalized advice point 4",
    "Personalized advice point 5",
    "Personalized advice point 6"
  ]
}}

Be specific with amounts in ₹. Reference actual Indian products and platforms (Groww, Zerodha, Kuvera, etc.)."""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": advice_prompt}
            ],
            temperature=0.7,
            max_tokens=2000,
            response_format={"type": "json_object"}
        )
        
        result = json.loads(response.choices[0].message.content)
        return result
        
    except Exception as e:
        print(f"OpenAI API error: {e}")
        return generate_fallback_advice(data, calculations)


def generate_fallback_advice(data: UserFinancialInput, calculations: dict) -> dict:
    """Generate rule-based advice when OpenAI is unavailable."""
    
    savings = data.income - data.expenses
    savings_rate = (savings / data.income * 100) if data.income > 0 else 0
    annual_income = data.income * 12
    emergency_target = data.expenses * 6
    emergency_gap = max(emergency_target - data.savings, 0)
    goal_sip = calculations.get('goal_sip', 0)
    
    # Health summary
    if savings_rate >= 30:
        health = f"Your savings rate of {savings_rate:.1f}% is excellent! You're saving ₹{savings:,.0f}/month which puts you ahead of 90% of Indians."
    elif savings_rate >= 20:
        health = f"Your savings rate of {savings_rate:.1f}% is good. With ₹{savings:,.0f}/month in savings, you have a solid foundation to build wealth."
    elif savings_rate >= 10:
        health = f"Your savings rate of {savings_rate:.1f}% is below ideal. Try to gradually increase it to 20-30% by optimizing expenses."
    else:
        health = f"Your savings rate of {savings_rate:.1f}% needs immediate attention. Review your expenses and identify areas to cut back."

    # Monthly plan advice
    if savings > 0:
        sip_amt = savings * 0.25
        emergency_amt = min(savings * 0.10, emergency_gap / 12) if emergency_gap > 0 else 0
        monthly_plan = (
            f"From your ₹{savings:,.0f} monthly savings: "
            f"Invest ₹{sip_amt:,.0f} in SIP (equity mutual funds), "
            f"₹{emergency_amt:,.0f} towards emergency fund, "
            f"₹{goal_sip:,.0f} for your goal '{data.goal.name}'. "
            f"Keep the rest in a savings account or liquid fund."
        )
    else:
        monthly_plan = "Your expenses exceed or equal your income. Focus on reducing expenses by 10-20% first."

    # Goal plan
    if data.goal.years <= 3:
        goal_instrument = "debt mutual funds or fixed deposits"
    elif data.goal.years <= 7:
        goal_instrument = "balanced advantage or hybrid mutual funds"
    else:
        goal_instrument = "equity mutual funds (large cap or flexi cap) via SIP"
    
    goal_plan = (
        f"To achieve your goal '{data.goal.name}' of ₹{data.goal.amount:,.0f} in {data.goal.years} years, "
        f"invest ₹{goal_sip:,.0f}/month in {goal_instrument}. "
        f"Start a SIP on platforms like Groww, Zerodha Coin, or Kuvera."
    )

    # Risk advice
    risk = (
        f"Get a term insurance of ₹{annual_income * 10:,.0f} (10x annual income). "
        f"Get a family floater health insurance of at least ₹{max(500000, annual_income * 0.5):,.0f}. "
    )
    if emergency_gap > 0:
        risk += f"Build your emergency fund: you need ₹{emergency_gap:,.0f} more to reach the 6-month target."

    # Tax optimization
    if annual_income > 750000:
        tax = (
            f"Invest ₹1,50,000 under Section 80C: ELSS mutual funds (₹50K), PPF (₹50K), EPF (₹50K). "
            f"Get health insurance to claim ₹25,000-50,000 under Section 80D. "
            f"Consider NPS for extra ₹50,000 deduction under 80CCD(1B). "
            f"Compare old vs new tax regime to see which saves more."
        )
    else:
        tax = "At your income level, the new tax regime may be more beneficial. Compare both regimes before choosing."

    # Action steps
    action_steps = []
    if emergency_gap > 0:
        action_steps.append(f"Open a liquid fund and start building ₹{emergency_target:,.0f} emergency fund immediately")
    action_steps.append(f"Start a SIP of ₹{goal_sip:,.0f}/month for your goal '{data.goal.name}' on Groww or Zerodha")
    if data.investments == 0:
        action_steps.append("Open a Demat account on Zerodha/Groww and start investing in index funds")
    action_steps.append(f"Get a term insurance plan of ₹{annual_income * 10:,.0f} from LIC or HDFC Life")
    action_steps.append(f"Review and categorize expenses to find ₹{data.expenses * 0.1:,.0f}/month savings potential")
    
    # Ensure exactly 5 steps
    while len(action_steps) < 5:
        action_steps.append("Track your net worth monthly and review this plan quarterly")
    action_steps = action_steps[:5]

    # Detailed advice
    detailed_advice = [
        f"At age {data.age}, you have {max(60 - data.age, 0)} years until retirement. Start investing early for compound growth.",
        f"Your current savings of ₹{data.savings:,.0f} covers {data.savings / data.expenses:.1f} months of expenses. Target at least 6 months.",
        f"Consider investing in Nifty 50 index funds for long-term wealth creation with ~12% historical returns.",
        f"Automate your investments: set up auto-debit SIPs on the 1st of every month.",
        f"Review your subscriptions and discretionary spending. Even ₹2,000/month saved = ₹24,000/year more invested.",
        f"If employer offers EPF, ensure you're getting full employer match. That's free money."
    ]

    return {
        "financial_health_summary": health,
        "monthly_plan_advice": monthly_plan,
        "goal_investment_plan": goal_plan,
        "risk_protection_advice": risk,
        "tax_optimization_advice": tax,
        "action_steps": action_steps,
        "detailed_advice": detailed_advice
    }


def chat_with_advisor(message: str, financial_context: dict = None, history: list = None) -> str:
    """Handle follow-up chat messages."""
    
    messages = [{"role": "system", "content": SYSTEM_PROMPT + "\nRespond naturally in plain text, not JSON. Be conversational but specific."}]
    
    if financial_context:
        ctx = f"\nUser's financial data: Age {financial_context.get('age')}, Income ₹{financial_context.get('income', 0):,.0f}, Expenses ₹{financial_context.get('expenses', 0):,.0f}, Savings ₹{financial_context.get('savings', 0):,.0f}, Investments ₹{financial_context.get('investments', 0):,.0f}"
        messages[0]["content"] += ctx
    
    if history:
        for msg in history[-10:]:  # Last 10 messages for context
            messages.append({"role": msg.get("role", "user"), "content": msg.get("content", "")})
    
    messages.append({"role": "user", "content": message})
    
    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.7,
            max_tokens=1000
        )
        return response.choices[0].message.content
    except Exception as e:
        return f"I'm having trouble connecting right now. Here's what I'd suggest based on your query: Please try again in a moment, or rephrase your question about Indian personal finance."
