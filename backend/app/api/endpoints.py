from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, Any
import pypdf
import io

from app.database.session import get_db
from app.database.models import ComplaintRecord
from app.agents.workflow import complaint_workflow

router = APIRouter()

# 1. Chat Interaction Route
@router.post("/chat")
@router.post("/chat/")
async def chat_interaction(request: Dict[str, Any]):
    try:
        prompt = request.get("prompt", "")
        current_state = request.get("current_state", {})
        
        initial_state = {
            "input_text": prompt,
            "current_form": current_state,
            "updated_form": {},
            "reply_text": "",
            "is_correction": False
        }
        
        result = complaint_workflow.invoke(initial_state)
        
        return {
            "updated_form": result["updated_form"],
            "reply_text": result["reply_text"]
        }
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"LangGraph Agent execution failed: {str(exc)}"
        )

# 2. Document Extraction Route (PDF / Text)
@router.post("/extract-doc")
@router.post("/extract-doc/")
async def extract_document(
    file: UploadFile = File(...),
    current_state: str = Form("{}")
):
    try:
        contents = await file.read()
        extracted_text = ""
        
        if file.filename.endswith(".pdf"):
            pdf_reader = pypdf.PdfReader(io.BytesIO(contents))
            for page in pdf_reader.pages:
                extracted_text += page.extract_text() or ""
        else:
            extracted_text = contents.decode("utf-8", errors="ignore")
            
        import json
        try:
            state_dict = json.loads(current_state)
        except Exception:
            state_dict = {}

        initial_state = {
            "input_text": f"Document: {file.filename}\n{extracted_text}",
            "current_form": state_dict,
            "updated_form": {},
            "reply_text": "",
            "is_correction": False
        }
        
        result = complaint_workflow.invoke(initial_state)
        
        return {
            "updated_form": result["updated_form"],
            "reply_text": result["reply_text"]
        }
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Document extraction failed: {str(exc)}"
        )

# 3. Commit to MySQL Ledger Route
@router.post("/commit")
@router.post("/commit/")
async def commit_to_qms_ledger(
    payload: Dict[str, Any],
    db: Session = Depends(get_db)
):
    try:
        new_record = ComplaintRecord(
            complaint_source=payload.get("complaintSource"),
            customer_name=payload.get("customerName"),
            product_name=payload.get("productName"),
            product_strength=payload.get("productStrength"),
            batch_number=payload.get("batchNumber"),
            affected_quantity=payload.get("affectedQuantity"),
            manufacturing_date=payload.get("manufacturingDate"),
            expiry_date=payload.get("expiryDate"),
            originating_site_block=payload.get("originatingSiteBlock"),
            impacted_materials=payload.get("impactedMaterials"),
            complaint_category=payload.get("complaintCategory"),
            complaint_description=payload.get("complaintDescription"),
            severity=payload.get("severity"),
            suggested_next_action=payload.get("suggestedNextAction"),
            initial_risk_assessment=payload.get("initialRiskAssessment"),
            status="Committed"
        )
        db.add(new_record)
        db.commit()
        db.refresh(new_record)

        return {
            "status": "success",
            "message": f"Complaint successfully committed to QMS Ledger with ID #{new_record.id}",
            "complaint_id": new_record.id
        }
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database commit failed: {str(exc)}"
        )