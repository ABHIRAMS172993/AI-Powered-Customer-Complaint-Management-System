from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class ComplaintRecord(Base):
    __tablename__ = "qms_complaints"

    id = Column(Integer, primary_key=True, autoincrement=True, index=True)
    complaint_source = Column(String(100), nullable=True)
    customer_name = Column(String(255), nullable=True)
    
    # Product & Batch Information
    product_name = Column(String(255), nullable=True)
    product_strength = Column(String(100), nullable=True)
    batch_number = Column(String(100), index=True, nullable=True)
    affected_quantity = Column(String(100), nullable=True)
    manufacturing_date = Column(String(100), nullable=True)
    expiry_date = Column(String(100), nullable=True)
    
    # Facility & Defect Analysis
    originating_site_block = Column(String(150), nullable=True)
    impacted_materials = Column(String(255), nullable=True)
    complaint_category = Column(String(200), nullable=True)
    complaint_description = Column(Text, nullable=True)
    
    # AI Assessment
    severity = Column(String(50), nullable=True)
    suggested_next_action = Column(Text, nullable=True)
    initial_risk_assessment = Column(Text, nullable=True)
    
    status = Column(String(50), default="Committed")
    created_at = Column(DateTime(timezone=True), server_default=func.now())