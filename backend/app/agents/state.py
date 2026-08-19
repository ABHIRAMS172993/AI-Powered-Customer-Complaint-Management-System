from typing import TypedDict, Optional, Dict, Any, List
from pydantic import BaseModel, Field


# -------------------------------------------------------------
# Sub-models for structured Bonus Features
# -------------------------------------------------------------
class CAPAItem(BaseModel):
    action_type: str = Field(
        default="Corrective",
        description="Type of action: 'Corrective' (immediate fix/containment) or 'Preventive' (long-term recurrence prevention)"
    )
    action: str = Field(
        default="",
        description="Specific actionable step according to GMP / 21 CFR 211 guidelines"
    )
    target_timeline: str = Field(
        default="Immediate (24-48 hours)",
        description="Execution SLA, e.g., 'Immediate (24 hours)', '7 Days', '30 Days'"
    )


# -------------------------------------------------------------
# Main Extraction & AI Intelligence Schema
# -------------------------------------------------------------
class QMSComplaintSchema(BaseModel):
    # Core Intake Form Fields
    complaintSource: Optional[str] = Field(
        default="Email",
        description="Source of complaint: Email, Customer Portal, Phone, Pharmacy, Hospital, Distributor"
    )
    customerName: Optional[str] = Field(
        default="",
        description="Name of the reporting customer, pharmacy, or healthcare institution"
    )
    productName: Optional[str] = Field(
        default="",
        description="Pharma drug brand name, generic name, or active API"
    )
    productStrength: Optional[str] = Field(
        default="",
        description="Dosage strength or pharmacopoeial grade (e.g., 500 mg, 0.3% w/v, IP/BP/USP)"
    )
    batchNumber: Optional[str] = Field(
        default="",
        description="Batch or lot identifier number"
    )
    affectedQuantity: Optional[str] = Field(
        default="",
        description="Quantity affected with units, e.g., '120 capsules', '35 tubes', '50 kg'"
    )
    manufacturingDate: Optional[str] = Field(
        default="Not Provided",
        description="Manufacturing date (Month YYYY or DD/MM/YYYY) or 'Not Provided'"
    )
    expiryDate: Optional[str] = Field(
        default="Not Provided",
        description="Expiration date (Month YYYY or DD/MM/YYYY) or 'Not Provided'"
    )
    originatingSiteBlock: Optional[str] = Field(
        default="Packaging Line 1",
        description="Facility block or process unit: 'Manufacturing', 'Packaging Line 1', 'Quality Control', 'Warehouse Storage'"
    )
    impactedMaterials: Optional[str] = Field(
        default="",
        description="Impacted non-product or primary/secondary packaging materials (e.g., HDPE Drum, Blister Foil, Carton)"
    )
    complaintCategory: Optional[str] = Field(
        default="",
        description="Defect category: e.g., 'Physical Defect - Discoloration', 'Packaging Integrity', 'Labeling Error', 'Contamination'"
    )
    complaintDescription: Optional[str] = Field(
        default="",
        description="Comprehensive summary of the defect observed and conditions reported"
    )

    # 1. AI Risk Classification (ICH Q9)
    severity: Optional[str] = Field(
        default="Major",
        description="Risk level strictly classified into 'Critical', 'Major', or 'Minor' per ICH Q9 Quality Risk Management"
    )
    suggestedNextAction: Optional[str] = Field(
        default="",
        description="Immediate containment, quarantine, or retain sample testing protocol"
    )
    initialRiskAssessment: Optional[str] = Field(
        default="",
        description="Evaluation of patient safety risk, sterility risk, and GMP regulatory compliance exposure"
    )

    # 2. Bonus Feature: Completeness Checker
    completenessScore: Optional[int] = Field(
        default=0,
        description="Percentage of mandatory intake fields populated (0 to 100)"
    )
    missingFields: Optional[List[str]] = Field(
        default_factory=list,
        description="List of critical fields still missing (e.g., ['batchNumber', 'expiryDate'])"
    )

    # 3. Bonus Feature: Root Cause Recommendation (Ishikawa / 5-Whys)
    potentialRootCauses: Optional[List[str]] = Field(
        default_factory=list,
        description="Top 2-3 most probable root causes based on pharmaceutical manufacturing failure modes"
    )

    # 4. Bonus Feature: CAPA Recommendations
    capaRecommendations: Optional[List[CAPAItem]] = Field(
        default_factory=list,
        description="Structured list of recommended Corrective and Preventive actions"
    )

    # 5. Bonus Feature: Executive Complaint Summary
    executiveSummary: Optional[str] = Field(
        default="",
        description="Concise 2-3 sentence QA executive briefing suitable for regulatory review and QA management sign-off"
    )

    # 6. Bonus Feature: Duplicate / Recurrence Detection
    isRecurringBatch: Optional[bool] = Field(
        default=False,
        description="Whether this batch or defect has been previously logged"
    )
    duplicateAlert: Optional[str] = Field(
        default="",
        description="Recurrence warning message if matching batches or defects are found in the ledger"
    )


# -------------------------------------------------------------
# LangGraph Workflow State
# -------------------------------------------------------------
class ComplaintGraphState(TypedDict):
    input_text: str
    current_form: Dict[str, Any]
    updated_form: Dict[str, Any]
    reply_text: str
    is_correction: bool