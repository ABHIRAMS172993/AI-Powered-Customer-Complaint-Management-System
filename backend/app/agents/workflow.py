from typing import Dict, Any, List
from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from sqlalchemy.orm import Session

from app.core.config import settings
from app.agents.state import ComplaintGraphState, QMSComplaintSchema
from app.database.session import SessionLocal
from app.database.models import ComplaintRecord

# 1. Initialize Groq LLM with low temperature for deterministic QMS extraction
llm_agent = ChatGroq(
    model=settings.EXTRACTION_MODEL,
    groq_api_key=settings.GROQ_API_KEY,
    temperature=0.1
)


# 2. Helper: Check for duplicate / recurring batch complaints in MySQL
def check_duplicate_complaints(batch_number: str, product_name: str) -> Dict[str, Any]:
    if not batch_number or batch_number.strip().lower() in ["not provided", "", "none"]:
        return {
            "is_recurring": False,
            "duplicate_count": 0,
            "duplicate_alert": ""
        }
    
    db: Session = SessionLocal()
    try:
        matches = db.query(ComplaintRecord).filter(
            ComplaintRecord.batch_number.ilike(f"%{batch_number.strip()}%")
        ).all()
        
        count = len(matches)
        if count > 0:
            return {
                "is_recurring": True,
                "duplicate_count": count,
                "duplicate_alert": (
                    f"⚠️ Quality Alert: Found {count} previous complaint record(s) "
                    f"for Batch '{batch_number}'. This indicates potential systemic recurrence."
                )
            }
        return {
            "is_recurring": False,
            "duplicate_count": 0,
            "duplicate_alert": ""
        }
    except Exception as err:
        print(f"[Duplicate Check Warning]: {err}")
        return {"is_recurring": False, "duplicate_count": 0, "duplicate_alert": ""}
    finally:
        db.close()


# 3. Node 1: AI Extraction, Risk Classification, CAPA, & Completeness Node
def extraction_and_correction_node(state: ComplaintGraphState):
    input_text = state["input_text"]
    current_form = state.get("current_form", {})

    prompt = f"""
    You are an enterprise AI Copilot for a Pharma Quality Management System (QMS) compliant with 21 CFR Part 211 and ICH Q9.
    
    Current Form State:
    {current_form}

    Incoming Input / Report Content:
    "{input_text}"

    Instructions:
    1. Extract and map all available complaint details into the structured fields.
    2. If the user input represents an update/correction, update ONLY those parameters and preserve existing form data.
    3. Calculate 'completenessScore' (0 to 100%) based on populated mandatory fields and list any unpopulated critical keys in 'missingFields'.
    4. Perform Risk Classification strictly into 'Critical', 'Major', or 'Minor' per ICH Q9 guidelines with technical rationale in 'initialRiskAssessment'.
    5. MANDATORY: You MUST populate 'suggestedNextAction'. Provide an actionable immediate QA containment/quarantine step (e.g., "Quarantine warehouse stock of batch HYD260218, request 3 retain samples for visual inspection, and initiate Phase 1 deviation investigation within 24 hours").
    6. Provide 2-3 likely Root Cause hypotheses in 'potentialRootCauses'.
    7. Provide at least 2 CAPA recommendations (1 Corrective Action, 1 Preventive Action) in 'capaRecommendations'.
    8. Write a concise 2-sentence 'executiveSummary' for QA sign-off.
    """

    structured_llm = llm_agent.with_structured_output(QMSComplaintSchema)
    extracted_obj = structured_llm.invoke(prompt)
    extracted_data = extracted_obj.model_dump() if hasattr(extracted_obj, "model_dump") else dict(extracted_obj)

    # Merge extracted data into current form
    final_form = {**current_form}
    for field_name, field_value in extracted_data.items():
        if field_value is not None and str(field_value).strip() != "":
            final_form[field_name] = field_value

    # Safe Fallback: Guarantee 'suggestedNextAction' is never blank
    if not final_form.get("suggestedNextAction") or str(final_form["suggestedNextAction"]).strip() == "":
        capas = final_form.get("capaRecommendations", [])
        if capas and len(capas) > 0:
            first_action = capas[0]
            action_text = (
                first_action.get("action") 
                if isinstance(first_action, dict) 
                else getattr(first_action, "action", "")
            )
            final_form["suggestedNextAction"] = f"Initiate immediate containment: {action_text}"
        else:
            batch = final_form.get("batchNumber", "affected lot")
            final_form["suggestedNextAction"] = (
                f"Quarantine remaining warehouse inventory for batch {batch}, "
                "retrieve batch manufacturing records (BMR), and inspect quality retain samples."
            )

    # Run Database Recurrence & Duplicate Detection
    dup_check = check_duplicate_complaints(
        final_form.get("batchNumber", ""),
        final_form.get("productName", "")
    )
    final_form["isRecurringBatch"] = dup_check["is_recurring"]
    final_form["duplicateAlert"] = dup_check["duplicate_alert"]

    return {"updated_form": final_form}


# 4. Node 2: Copilot Summary & Conversation Response Node
def copilot_response_node(state: ComplaintGraphState):
    form = state["updated_form"]
    input_text = state["input_text"].lower()

    # Recurrence alert prefix
    alert_prefix = f"\n\n{form.get('duplicateAlert')}" if form.get("isRecurringBatch") else ""

    if any(k in input_text for k in ["sorry", "update", "correction", "change"]):
        reply = (
            f"Got it. I have updated the record with Batch / Lot: \"{form.get('batchNumber', '')}\" "
            f"and Affected Quantity: \"{form.get('affectedQuantity', '')}\". "
            f"Completeness is now at {form.get('completenessScore', 0)}%.{alert_prefix}"
        )
    elif "pdf" in input_text or "document" in input_text:
        customer = form.get("customerName") or "Customer"
        category = form.get("complaintCategory") or "reported issue"
        product = form.get("productName") or "product"
        score = form.get("completenessScore", 0)
        
        reply = (
            f"PDF analysis complete. Extracted {customer}'s complaint regarding {category.lower()} "
            f"in {product}. Form populated (Completeness: {score}%). "
            f"Initial Risk Classification: {form.get('severity', 'Major')}.{alert_prefix}"
        )
    else:
        product = form.get("productName", "product")
        category = form.get("complaintCategory", "issue")
        score = form.get("completenessScore", 0)
        severity = form.get("severity", "Major")
        
        reply = (
            f"Complaint processed for {product} ({category.lower()}). "
            f"Assigned Risk Level: {severity} (Completeness: {score}%). "
            f"CAPA and root cause hypotheses have been generated.{alert_prefix}"
        )

    return {"reply_text": reply}


# 5. Build and Compile LangGraph Workflow
builder = StateGraph(ComplaintGraphState)
builder.add_node("extract_or_update", extraction_and_correction_node)
builder.add_node("generate_reply", copilot_response_node)

builder.set_entry_point("extract_or_update")
builder.add_edge("extract_or_update", "generate_reply")
builder.add_edge("generate_reply", END)

complaint_workflow = builder.compile()