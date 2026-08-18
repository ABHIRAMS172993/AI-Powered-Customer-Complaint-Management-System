from langchain_groq import ChatGroq
from langgraph.graph import StateGraph, END
from app.core.config import settings
from app.agents.state import ComplaintGraphState, QMSComplaintSchema

# Initialize Groq LLM with the supported model
llm_agent = ChatGroq(
    model=settings.EXTRACTION_MODEL,
    groq_api_key=settings.GROQ_API_KEY,
    temperature=0.1
)

def extraction_and_correction_node(state: ComplaintGraphState):
    input_text = state["input_text"]
    current_form = state.get("current_form", {})

    prompt = f"""
    You are an expert AI Copilot for a Pharma Quality Management System (QMS).
    
    Current Form Values:
    {current_form}

    Incoming User Input / Report Content:
    "{input_text}"

    Instructions:
    1. Parse and extract all valid pharmaceutical complaint entities into structured format.
    2. If the user is submitting a correction (e.g., updating batch or quantity), update ONLY those parameters and preserve the remaining existing form fields.
    3. Categorize Severity strictly into 'Critical', 'Major', or 'Minor' following ICH Q9 / GMP guidelines.
    4. Provide Suggested Next Actions and Initial Risk Assessment.
    """

    structured_llm = llm_agent.with_structured_output(QMSComplaintSchema)
    extracted_obj = structured_llm.invoke(prompt)
    extracted_data = extracted_obj.model_dump() if hasattr(extracted_obj, "model_dump") else dict(extracted_obj)

    final_form = {**current_form}
    for field_name, field_value in extracted_data.items():
        if field_value and str(field_value).strip():
            final_form[field_name] = field_value

    return {"updated_form": final_form}

def copilot_response_node(state: ComplaintGraphState):
    form = state["updated_form"]
    input_text = state["input_text"].lower()

    if any(k in input_text for k in ["sorry", "update", "correction", "change"]):
        reply = (
            f"Got it. I have updated the Batch / Lot Number to \"{form.get('batchNumber', '')}\" "
            f"and the Affected Quantity to \"{form.get('affectedQuantity', '')}\" in the form."
        )
    elif "pdf" in input_text or "document:" in input_text:
        customer = form.get("customerName") or "Pharma"
        category = form.get("complaintCategory") or "the reported defect"
        product = form.get("productName") or "product"
        reply = (
            f"PDF analysis complete. I've successfully extracted the {customer} complaint report. "
            f"The issue is {category.lower()} in the {product}. Form populated on the left."
        )
    else:
        product = form.get("productName", "product")
        category = form.get("complaintCategory", "issue")
        reply = (
            f"Complaint parsed successfully. I've extracted the product details for {product}, "
            f"mapped the batch information, and generated an initial risk assessment for {category.lower()}."
        )

    return {"reply_text": reply}

builder = StateGraph(ComplaintGraphState)
builder.add_node("extract_or_update", extraction_and_correction_node)
builder.add_node("generate_reply", copilot_response_node)

builder.set_entry_point("extract_or_update")
builder.add_edge("extract_or_update", "generate_reply")
builder.add_edge("generate_reply", END)

complaint_workflow = builder.compile()