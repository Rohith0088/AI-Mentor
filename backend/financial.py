"""Financial calculation engine for Indian personal finance planning."""

from models import (
    UserFinancialInput, MonthlyPlan, GoalPlan,
    RiskProtection, TaxOptimization, InvestmentProjection
)


def calculate_health_score(data: UserFinancialInput) -> int:
    """Calculate a financial health score from 0-100."""
    score = 0

    # Savings rate (max 30 points)
    savings = data.income - data.expenses
    if data.income > 0:
        savings_rate = (savings / data.income) * 100
        if savings_rate >= 30:
            score += 30
        elif savings_rate >= 20:
            score += 25
        elif savings_rate >= 10:
            score += 15
        elif savings_rate > 0:
            score += 8
        else:
            score += 0

    # Emergency fund coverage (max 20 points)
    emergency_months = data.savings / data.expenses if data.expenses > 0 else 0
    if emergency_months >= 6:
        score += 20
    elif emergency_months >= 3:
        score += 15
    elif emergency_months >= 1:
        score += 8
    else:
        score += 3

    # Investment to income ratio (max 20 points)
    if data.income > 0:
        inv_ratio = data.investments / (data.income * 12) * 100
        if inv_ratio >= 100:
            score += 20
        elif inv_ratio >= 50:
            score += 15
        elif inv_ratio >= 20:
            score += 10
        elif inv_ratio > 0:
            score += 5

    # Age-adjusted planning (max 15 points)
    years_to_retire = max(60 - data.age, 0)
    goal_monthly = calculate_goal_sip(data.goal.amount, data.goal.years)
    if savings > 0 and goal_monthly <= savings * 0.5:
        score += 15
    elif savings > 0 and goal_monthly <= savings * 0.8:
        score += 10
    elif savings > 0 and goal_monthly <= savings:
        score += 5
    else:
        score += 2

    # Diversification bonus (max 15 points)
    if data.investments > 0 and data.savings > 0:
        score += 10
        if data.investments > data.savings:
            score += 5
    elif data.savings > 0:
        score += 5

    return min(score, 100)


def calculate_goal_sip(target: float, years: int, annual_return: float = 0.12) -> float:
    """Calculate monthly SIP needed to reach a goal using Indian market returns."""
    monthly_rate = annual_return / 12
    months = years * 12
    if monthly_rate == 0:
        return target / months
    sip = target * monthly_rate / ((1 + monthly_rate) ** months - 1)
    return round(sip, 2)


def calculate_monthly_plan(data: UserFinancialInput) -> MonthlyPlan:
    """Generate a monthly financial plan."""
    savings = data.income - data.expenses
    savings_rate = (savings / data.income * 100) if data.income > 0 else 0

    # SIP: 25% of monthly savings (or at least goal SIP)
    goal_sip = calculate_goal_sip(data.goal.amount, data.goal.years)
    sip_amount = max(savings * 0.25, goal_sip) if savings > 0 else goal_sip

    # Emergency fund contribution
    emergency_target = data.expenses * 6
    emergency_gap = max(emergency_target - data.savings, 0)
    emergency_contribution = min(savings * 0.10, emergency_gap / 12) if savings > 0 else 0

    discretionary = max(savings - sip_amount - emergency_contribution, 0)

    return MonthlyPlan(
        total_income=data.income,
        total_expenses=data.expenses,
        savings=round(savings, 2),
        savings_rate=round(savings_rate, 2),
        sip_amount=round(sip_amount, 2),
        emergency_fund_contribution=round(emergency_contribution, 2),
        discretionary=round(discretionary, 2)
    )


def calculate_goal_plan(data: UserFinancialInput) -> GoalPlan:
    """Generate goal-based investment plan."""
    monthly_sip = calculate_goal_sip(data.goal.amount, data.goal.years)

    # Suggest investment type based on duration
    if data.goal.years <= 1:
        suggested_type = "Liquid Fund / Fixed Deposit"
    elif data.goal.years <= 3:
        suggested_type = "Short Duration Debt Fund / Corporate Bond Fund"
    elif data.goal.years <= 5:
        suggested_type = "Balanced Advantage Fund / Hybrid Fund"
    elif data.goal.years <= 10:
        suggested_type = "Large Cap Equity Mutual Fund via SIP"
    else:
        suggested_type = "Flexi Cap / Mid Cap Equity MF via SIP + PPF"

    # Project value with 12% annual return
    months = data.goal.years * 12
    monthly_rate = 0.12 / 12
    projected = monthly_sip * (((1 + monthly_rate) ** months - 1) / monthly_rate) * (1 + monthly_rate)

    return GoalPlan(
        name=data.goal.name,
        target_amount=data.goal.amount,
        monthly_investment=round(monthly_sip, 2),
        suggested_type=suggested_type,
        years=data.goal.years,
        projected_value=round(projected, 2)
    )


def calculate_risk_protection(data: UserFinancialInput) -> RiskProtection:
    """Calculate insurance and emergency fund needs."""
    annual_income = data.income * 12
    life_cover = annual_income * 10
    health_cover = max(500000, annual_income * 0.5)
    emergency_target = data.expenses * 6
    emergency_gap = max(emergency_target - data.savings, 0)

    return RiskProtection(
        life_insurance_cover=round(life_cover, 2),
        health_insurance_cover=round(health_cover, 2),
        emergency_fund_target=round(emergency_target, 2),
        emergency_fund_current=round(data.savings, 2),
        emergency_fund_gap=round(emergency_gap, 2)
    )


def suggest_tax_optimization(data: UserFinancialInput) -> TaxOptimization:
    """Suggest tax optimization strategies for Indian users."""
    annual_income = data.income * 12

    # Section 80C
    if annual_income > 1000000:
        sec_80c = "Maximize ₹1.5L limit: ELSS MF (₹50K) + PPF (₹50K) + EPF (₹50K). ELSS offers best returns with 3-year lock-in."
    elif annual_income > 500000:
        sec_80c = "Invest ₹1.5L in ELSS mutual funds for tax saving + wealth creation. 3-year lock-in with ~12% returns."
    else:
        sec_80c = "Your income may fall under new tax regime. Compare old vs new regime benefits before investing under 80C."

    # Section 80D
    if data.age >= 40:
        sec_80d = "Claim up to ₹75K: ₹50K (self, senior) + ₹25K (parents). Preventive health check-up ₹5K included."
    else:
        sec_80d = "Claim up to ₹50K: ₹25K (self/family health insurance) + ₹25K (parents). Get a ₹10L+ family floater plan."

    # NPS
    nps = f"Extra ₹50K deduction under Sec 80CCD(1B). At age {data.age}, allocate {max(75 - data.age, 25)}% to equity in NPS."

    # HRA
    if data.expenses > data.income * 0.3:
        hra = "If you pay rent, claim HRA exemption. Can save significant tax if rent > 10% of basic salary."
    else:
        hra = "Consider HRA exemption if applicable. Maintain rent receipts and landlord PAN for rent > ₹1L/year."

    return TaxOptimization(
        section_80c=sec_80c,
        section_80d=sec_80d,
        nps_benefit=nps,
        hra_benefit=hra
    )


def generate_investment_projections(data: UserFinancialInput, monthly_sip: float) -> list:
    """Generate year-wise investment projections."""
    projections = []
    monthly_rate = 0.12 / 12
    total_invested = 0
    accumulated = 0

    years_to_show = min(data.goal.years, 30)

    for year in range(1, years_to_show + 1):
        for month in range(12):
            total_invested += monthly_sip
            accumulated = (accumulated + monthly_sip) * (1 + monthly_rate)

        projections.append(InvestmentProjection(
            year=year,
            invested=round(total_invested, 2),
            projected_value=round(accumulated, 2)
        ))

    return projections


def generate_health_summary(score: int, data: UserFinancialInput) -> str:
    """Generate a textual health summary."""
    savings = data.income - data.expenses
    savings_rate = (savings / data.income * 100) if data.income > 0 else 0

    if score >= 80:
        status = "Excellent"
        msg = "Your finances are in great shape! Focus on optimizing returns and expanding your investment portfolio."
    elif score >= 60:
        status = "Good"
        msg = "You have a solid financial foundation. There's room to improve your savings rate and build a stronger emergency fund."
    elif score >= 40:
        status = "Fair"
        msg = "Your finances need attention. Focus on reducing expenses and building an emergency fund first."
    else:
        status = "Needs Improvement"
        msg = "Immediate action required. Start by tracking expenses, cutting unnecessary spending, and begin saving systematically."

    return f"Financial Health: {status} ({score}/100). Savings rate: {savings_rate:.1f}%. {msg}"
