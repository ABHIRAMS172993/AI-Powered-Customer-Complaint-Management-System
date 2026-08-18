from typing import TypedDict, Optional, Dict, Any
from pydantic import BaseModel, Field

class QMSComplaintSchema(BaseModel):
    complaintSource: Optional[str] = Field(default="", description="Source: Email, Portal, Phone, Pharmacy")
    customerName: Optional[str] = Field(default="", description="Name of customer or institution")
    productName: Optional[str] = Field(default="", description="Pharma drug name or API name")
    productStrength: Optional[str] = Field(default="", description="Strength or pharmacopoeial grade (e.g., 500 mg, IP/BP)")
    batchNumber: Optional[str] = Field(default="", description="Batch or lot number")
    affectedQuantity: Optional[str] = Field(default="", description="Quantity e.g., 12 capsules, 50 kg (2 HDPE Drums)")
    manufacturingDate: Optional[str] = Field(default="", description="Manufacturing date or 'Not Provided'")
    expiryDate: Optional[str] = Field(default="", description="Expiry date or 'Not Provided'")
    originatingSiteBlock: Optional[str] = Field(default="Manufacturing", description="Origin block e.g. Manufacturing, Packaging Line 1")
    impactedMaterials: Optional[str] = Field(default="", description="e.g. Primary Packaging (Bottle), HDPE Drum & Liner")
    complaintCategory: Optional[str] = Field(default="", description="Defect category e.g. Product Defect - Discoloration")
    complaintDescription: Optional[str] = Field(default="", description="Summary of defect and customer observations")
    severity: Optional[str] = Field(default="Major", description="Critical, Major, or Minor based on ICH Q9")
    suggestedNextAction: Optional[str] = Field(default="", description="Immediate QA containment or investigation action")
    initialRiskAssessment: Optional[str] = Field(default="", description="Technical risk rationale and hazard potential")

class ComplaintGraphState(TypedDict):
    input_text: str
    current_form: Dict[str, Any]
    updated_form: Dict[str, Any]
    reply_text: str
    is_correction: bool