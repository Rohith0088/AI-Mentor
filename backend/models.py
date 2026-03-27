from pydantic import BaseModel, Field
from typing import List, Optional


class FinancialGoal(BaseModel):
    name: str = Field(..., description="Name of the financial goal")
    amount: float = Field(..., gt=0, description="Target amount in INR")
    years: int = Field(..., gt=0, le=50, description="Time duration in years")


class UserFinancialInput(BaseModel):
    age: int = Field(..., ge=18, le=100, description="User's age")
    income: float = Field(..., gt=0, description="Monthly income in INR")
    expenses: float = Field(..., ge=0, description="Monthly expenses in INR")
    savings: float = Field(..., ge=0, description="Current savings in INR")
    investments: float = Field(0, ge=0, description="Existing investments in INR")
    goal: FinancialGoal


class GoalPlan(BaseModel):
    name: str
    target_amount: float
    monthly_investment: float
    suggested_type: str
    years: int
    projected_value: float


class MonthlyPlan(BaseModel):
    total_income: float
    total_expenses: float
    savings: float
    savings_rate: float
    sip_amount: float
    emergency_fund_contribution: float
    discretionary: float


class RiskProtection(BaseModel):
    life_insurance_cover: float
    health_insurance_cover: float
    emergency_fund_target: float
    emergency_fund_current: float
    emergency_fund_gap: float


class TaxOptimization(BaseModel):
    section_80c: str
    section_80d: str
    nps_benefit: str
    hra_benefit: str


class InvestmentProjection(BaseModel):
    year: int
    invested: float
    projected_value: float


class FinancialPlanResponse(BaseModel):
    health_score: int = Field(..., ge=0, le=100)
    health_summary: str
    monthly_plan: MonthlyPlan
    monthly_savings: float
    sip: float
    emergency_fund: float
    emergency_fund_gap: float
    goal_plan: GoalPlan
    risk_protection: RiskProtection
    tax_optimization: TaxOptimization
    action_steps: List[str]
    advice: List[str]
    savings_vs_expenses: dict
    investment_projections: List[InvestmentProjection]


class ChatMessage(BaseModel):
    role: str = Field(..., pattern="^(user|assistant)$")
    content: str


class ChatRequest(BaseModel):
    message: str
    financial_context: Optional[UserFinancialInput] = None
    history: List[ChatMessage] = []
