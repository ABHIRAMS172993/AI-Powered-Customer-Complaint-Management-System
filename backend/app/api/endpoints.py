from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Dict, Any
from datetime import date
import pypdf
import io
import json

# ReportLab modules for PDF generation
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

from app.database.session import get_db
from app.database.models import ComplaintRecord
from app.agents.workflow import complaint_workflow

router = APIRouter()

# ---------------------------------------------------------------------------
# Helper: Generate Compliant Pharma QMS Complaint Dossier PDF
# ---------------------------------------------------------------------------
def generate_pdf_buffer(record: ComplaintRecord) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    styles = getSampleStyleSheet()

    # Custom ReportLab Typography Styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=15,
        leading=18,
        textColor=colors.HexColor('#0f172a'),
        alignment=1, # Center
        spaceAfter=4
    )
    subtitle_style = ParagraphStyle(
        'DocSub',
        parent=styles['Normal'],
        fontSize=8,
        leading=10,
        textColor=colors.HexColor('#64748b'),
        alignment=1,
        spaceAfter=12
    )
    section_style = ParagraphStyle(
        'SectionHeader',
        parent=styles['Heading2'],
        fontSize=10,
        leading=13,
        textColor=colors.HexColor('#4338ca'),
        spaceBefore=8,
        spaceAfter=4
    )
    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontSize=8.5,
        leading=11.5,
        textColor=colors.HexColor('#334155')
    )

    story = []

    # Title & Header
    story.append(Paragraph("<b>PHARMA QUALITY MANAGEMENT SYSTEM (QMS)</b>", title_style))
    story.append(Paragraph("<b>OFFICIAL COMPLAINT INTAKE DOSSIER</b>", subtitle_style))
    
    # Metadata Strip
    created_date = record.created_at.strftime('%Y-%m-%d %H:%M') if hasattr(record, 'created_at') and record.created_at else str(date.today())
    meta_text = (
        f"<b>Complaint ID:</b> #{record.id} &nbsp;|&nbsp; "
        f"<b>Status:</b> {record.status or 'Committed'} &nbsp;|&nbsp; "
        f"<b>Logged Date:</b> {created_date} &nbsp;|&nbsp; "
        f"<b>Standard:</b> ICH Q9 / 21 CFR Part 211"
    )
    story.append(Paragraph(meta_text, body_style))
    story.append(Spacer(1, 8))

    # Core Parameters Grid Table
    data_general = [
        [
            Paragraph("<b>Customer Name:</b>", body_style),
            Paragraph(record.customer_name or "Not Specified", body_style),
            Paragraph("<b>Complaint Source:</b>", body_style),
            Paragraph(record.complaint_source or "Not Specified", body_style)
        ],
        [
            Paragraph("<b>Product Name:</b>", body_style),
            Paragraph(record.product_name or "Not Specified", body_style),
            Paragraph("<b>Product Strength:</b>", body_style),
            Paragraph(record.product_strength or "Not Specified", body_style)
        ],
        [
            Paragraph("<b>Batch / Lot No:</b>", body_style),
            Paragraph(record.batch_number or "Not Specified", body_style),
            Paragraph("<b>Affected Quantity:</b>", body_style),
            Paragraph(record.affected_quantity or "Not Specified", body_style)
        ],
        [
            Paragraph("<b>Manufacturing Date:</b>", body_style),
            Paragraph(record.manufacturing_date or "Not Provided", body_style),
            Paragraph("<b>Expiry Date:</b>", body_style),
            Paragraph(record.expiry_date or "Not Provided", body_style)
        ],
        [
            Paragraph("<b>Originating Unit:</b>", body_style),
            Paragraph(record.originating_site_block or "Packaging Line 1", body_style),
            Paragraph("<b>ICH Q9 Severity:</b>", body_style),
            Paragraph(f"<b>{record.severity or 'Major'}</b>", body_style)
        ],
        [
            Paragraph("<b>Impacted Materials:</b>", body_style),
            Paragraph(record.impacted_materials or "N/A", body_style),
            Paragraph("<b>Defect Category:</b>", body_style),
            Paragraph(record.complaint_category or "N/A", body_style)
        ]
    ]

    t = Table(data_general, colWidths=[110, 160, 110, 160])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#f8fafc')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('PADDING', (0, 0), (-1, -1), 4.5),
    ]))
    story.append(t)
    story.append(Spacer(1, 10))

    # Narrative Quality & Risk Sections
    story.append(Paragraph("<b>Defect Analysis & Customer Observations</b>", section_style))
    story.append(Paragraph(record.complaint_description or "No customer description provided.", body_style))
    story.append(Spacer(1, 6))

    story.append(Paragraph("<b>Initial Risk Assessment (Safety & Compliance Rationale)</b>", section_style))
    story.append(Paragraph(record.initial_risk_assessment or "Initial risk assessment pending.", body_style))
    story.append(Spacer(1, 6))

    story.append(Paragraph("<b>Suggested Immediate Containment & Next Action</b>", section_style))
    story.append(Paragraph(record.suggested_next_action or "No immediate action recorded.", body_style))
    story.append(Spacer(1, 16))

    # Formal Sign-off Section
    signoff_data = [
        [
            Paragraph("<b>Logged & Extracted By:</b> AIVOA AI Copilot (Validated)", body_style),
            Paragraph("<b>QA Lead Signature:</b> ___________________________", body_style)
        ],
        [
            Paragraph(f"<b>Generation Date:</b> {date.today().strftime('%Y-%m-%d')}", body_style),
            Paragraph("<b>Sign-off Date:</b> ___________________________", body_style)
        ]
    ]
    signoff_table = Table(signoff_data, colWidths=[270, 270])
    signoff_table.setStyle(TableStyle([
        ('LINEABOVE', (0, 0), (-1, -1), 0.5, colors.HexColor('#94a3b8')),
        ('PADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(signoff_table)

    doc.build(story)
    buffer.seek(0)
    return buffer


# ---------------------------------------------------------------------------
# 1. Chat Interaction Route
# ---------------------------------------------------------------------------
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


# ---------------------------------------------------------------------------
# 2. Document Extraction Route (PDF / Text)
# ---------------------------------------------------------------------------
@router.post("/extract-doc")
@router.post("/extract-doc/")
async def extract_document(
    file: UploadFile = File(...),
    current_state: str = Form("{}")
):
    try:
        contents = await file.read()
        extracted_text = ""
        
        if file.filename.lower().endswith(".pdf"):
            pdf_reader = pypdf.PdfReader(io.BytesIO(contents))
            for page in pdf_reader.pages:
                extracted_text += (page.extract_text() or "") + "\n"
        else:
            extracted_text = contents.decode("utf-8", errors="ignore")
            
        try:
            state_dict = json.loads(current_state) if current_state else {}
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


# ---------------------------------------------------------------------------
# 3. Commit to MySQL Ledger Route (Returns ID & Download URL)
# ---------------------------------------------------------------------------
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
            "complaint_id": new_record.id,
            "download_url": f"http://127.0.0.1:8000/api/export-pdf/{new_record.id}"
        }
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database commit failed: {str(exc)}"
        )


# ---------------------------------------------------------------------------
# 4. Stream Generated PDF Dossier for Download
# ---------------------------------------------------------------------------
@router.get("/export-pdf/{complaint_id}")
@router.get("/export-pdf/{complaint_id}/")
async def export_complaint_pdf(
    complaint_id: int, 
    db: Session = Depends(get_db)
):
    record = db.query(ComplaintRecord).filter(ComplaintRecord.id == complaint_id).first()
    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Complaint record with ID #{complaint_id} not found."
        )

    pdf_buffer = generate_pdf_buffer(record)
    filename = f"QMS_Complaint_Dossier_Batch_{record.batch_number or record.id}.pdf"
    
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )