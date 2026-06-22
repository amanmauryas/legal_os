import os
import io
import json
from typing import Dict, Any, List
from docx import Document as DocxDocument
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from openai import OpenAI

from app.core.config import settings

# Initialize OpenAI client if key is present
openai_client = None
if settings.OPENAI_API_KEY and settings.OPENAI_API_KEY != "your_openai_api_key_here":
    try:
        openai_client = OpenAI(api_key=settings.OPENAI_API_KEY)
    except Exception as e:
        print(f"Failed to initialize OpenAI client: {e}")

# Templates Metadata with their required fields
TEMPLATES = {
    "affidavit": {
        "title": "Affidavit",
        "description": "General purpose legal affidavit for affirmation of facts.",
        "fields": ["deponent_name", "deponent_age", "deponent_address", "occupation", "statements", "place", "date"]
    },
    "legal_notice": {
        "title": "Legal Notice",
        "description": "Notice sent to another party demanding claims/remedies.",
        "fields": ["sender_name", "sender_address", "receiver_name", "receiver_address", "subject", "facts_dispute", "remedy_period", "legal_basis"]
    },
    "rent_agreement": {
        "title": "Rent Agreement",
        "description": "Residential or commercial lease agreement between landlord and tenant.",
        "fields": ["landlord_name", "landlord_address", "tenant_name", "tenant_address", "property_address", "rent_amount", "security_deposit", "lease_duration", "start_date"]
    },
    "power_of_attorney": {
        "title": "Power of Attorney",
        "description": "General Power of Attorney delegating authority to an agent.",
        "fields": ["principal_name", "principal_address", "agent_name", "agent_address", "powers", "place", "date"]
    },
    "partnership_deed": {
        "title": "Partnership Deed",
        "description": "Deed specifying terms between partners running a business.",
        "fields": ["firm_name", "partner_names", "business_nature", "capital_contributions", "profit_sharing_ratio", "registered_office", "date"]
    }
}

def generate_draft(template_type: str, prompt_data: Dict[str, Any]) -> str:
    """
    Generates a document draft. If OpenAI key is configured, uses GPT.
    Otherwise, compiles details into a high-quality formatted mock markdown document.
    """
    if template_type not in TEMPLATES:
        raise ValueError(f"Unknown template type: {template_type}")

    # Clean data keys
    clean_data = {k: prompt_data.get(k, f"[{k.replace('_', ' ').title()}]") for k in TEMPLATES[template_type]["fields"]}

    if openai_client:
        try:
            # Build prompt for OpenAI
            system_prompt = (
                "You are an expert corporate lawyer. Generate a comprehensive, professional, "
                "and legally sound draft based on the template type and user parameters. "
                "Respond in clean, standard Markdown format with headings, bullet points, and bracketed fillable fields if needed. "
                "Do not include any chat filler, conversational preambles, or postscript warnings; start directly with the document title."
            )
            user_prompt = f"Template Type: {template_type.upper()}\nParameters:\n{json.dumps(clean_data, indent=2)}"
            
            response = openai_client.chat.completions.create(
                model="gpt-4o",  # fallback or default
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.2
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"OpenAI Generation failed, falling back to local compiler: {e}")

    # Local template compiler fallback
    return compile_mock_template(template_type, clean_data)

def compile_mock_template(template_type: str, data: Dict[str, Any]) -> str:
    """
    Local template compiler creating standard, structured Markdown draft documents.
    """
    if template_type == "affidavit":
        statements_list = data["statements"]
        if isinstance(statements_list, str):
            statements_list = [s.strip() for s in statements_list.split("\n") if s.strip()]
        elif not isinstance(statements_list, list):
            statements_list = ["That the facts stated in this affidavit are true and correct."]

        statements_md = "\n".join(f"{i+1}. That {stmt}" for i, stmt in enumerate(statements_list))

        return f"""# AFFIDAVIT

Before the Appropriate Authority / Magistrate,

I, **{data['deponent_name']}**, son/daughter/wife of [Father/Spouse Name], aged about **{data['deponent_age']}** years, residing at **{data['deponent_address']}**, by occupation **{data['occupation']}**, do hereby solemnly affirm and state on oath as follows:

{statements_md}

## VERIFICATION

Verified at **{data['place']}** on this **{data['date']}** that the contents of my above affidavit are true and correct to the best of my knowledge and belief, and nothing material has been concealed therefrom.

**DEPONENT**
"""

    elif template_type == "legal_notice":
        return f"""# LEGAL NOTICE

**Date:** {datetime_date()}  
**BY REGISTERED AD / SPEED POST**

**To,**  
**{data['receiver_name']}**  
{data['receiver_address']}  

**SUBJECT:** {data['subject']}

Dear Sir/Madam,

Under instructions from and on behalf of my client **{data['sender_name']}**, residing at **{data['sender_address']}**, I do hereby serve you with the following legal notice:

1. That my client is a law-abiding citizen and has been engaged in business/dealings with you in good faith.
2. **Background of Dispute:** {data['facts_dispute']}
3. That despite repeated reminders, you have failed to resolve this matter or fulfill your contractual obligations under **{data['legal_basis']}**.

Therefore, I hereby call upon you to comply with my client's demands within **{data['remedy_period']}** from the receipt of this notice, failing which I have definitive instructions to initiate legal proceedings against you in a court of competent jurisdiction. You shall also be held liable for all legal expenses incurred.

Yours faithfully,

**[ADVOCATE NAME]**  
Apex Legal Chamber
"""

    elif template_type == "rent_agreement":
        return f"""# RESIDENTIAL RENT AGREEMENT

This Rent Agreement is made and executed on this **{data['start_date']}** by and between:

**LANDLORD:** **{data['landlord_name']}**, residing at **{data['landlord_address']}** (hereinafter referred to as the First Party)
AND
**TENANT:** **{data['tenant_name']}**, residing at **{data['tenant_address']}** (hereinafter referred to as the Second Party)

### 1. SUBJECT PROPERTY
The First Party agrees to let out, and the Second Party agrees to lease the residential premises located at:  
**{data['property_address']}**

### 2. DURATION & RENT
- **Duration:** This lease shall be valid for a period of **{data['lease_duration']}** starting from {data['start_date']}.
- **Monthly Rent:** The Second Party shall pay a monthly rent of **INR {data['rent_amount']}** on or before the 5th of each calendar month.
- **Security Deposit:** The Second Party has paid an interest-free security deposit of **INR {data['security_deposit']}** to the First Party, which is refundable upon peaceful handover of the vacant premises.

### 3. COVENANTS
- The Tenant shall use the premises for residential purposes only.
- The Tenant shall pay electricity and water utility bills directly as per usage.
- The Tenant shall not make structural changes without written permission.

In witness whereof, both parties have set their signatures:

_____________________  
**LANDLORD** (First Party)  

_____________________  
**TENANT** (Second Party)
"""

    elif template_type == "power_of_attorney":
        return f"""# GENERAL POWER OF ATTORNEY

Know all men by these presents, that I, **{data['principal_name']}**, residing at **{data['principal_address']}**, do hereby nominate, constitute, and appoint **{data['agent_name']}**, residing at **{data['agent_address']}**, as my true and lawful Attorney, to act in my name and place for the following purposes:

### DELEGATED POWERS
{data['powers']}

I hereby ratify and confirm all lawful acts, deeds, and things that my said attorney shall do or cause to be done by virtue of this Power of Attorney.

Signed at **{data['place']}** on this **{data['date']}**.

_____________________  
**PRINCIPAL**

**Witness 1:** ___________________  
**Witness 2:** ___________________  
"""

    elif template_type == "partnership_deed":
        return f"""# DEED OF PARTNERSHIP

This Deed of Partnership is executed on **{data['date']}** to establish a partnership business under the name of **{data['firm_name']}**.

### 1. PLACE AND NATURE
- **Registered Office:** {data['registered_office']}
- **Nature of Business:** {data['business_nature']}

### 2. PARTNERS & CONTRIBUTIONS
The partners in this firm are:  
**{data['partner_names']}**

- **Capital Contributions:** {data['capital_contributions']}
- **Profit and Loss Sharing Ratio:** {data['profit_sharing_ratio']}

### 3. GOVERNANCE
- All partners shall act in good faith and work diligently for the advancement of the partnership.
- Proper books of accounts shall be maintained and be accessible to all partners at all times.

In witness whereof, the partners have set their signatures:

_____________________  
Partner 1  

_____________________  
Partner 2  
"""

def datetime_date() -> str:
    import datetime
    return datetime.date.today().strftime("%B %d, %Y")

def export_markdown_to_docx(markdown_content: str) -> io.BytesIO:
    """
    Parses a simple markdown document and writes it into a clean,
    beautifully formatted Microsoft Word (DOCX) file structure.
    """
    doc = DocxDocument()

    # Apply document styles & margins
    for section in doc.sections:
        section.top_margin = Inches(1)
        section.bottom_margin = Inches(1)
        section.left_margin = Inches(1)
        section.right_margin = Inches(1)

    # Simple Markdown Parser
    lines = markdown_content.split("\n")
    for line in lines:
        stripped = line.strip()
        if not stripped:
            continue

        # Header 1
        if stripped.startswith("# "):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(stripped[2:])
            run.font.name = "Times New Roman"
            run.font.size = Pt(16)
            run.bold = True
            p.paragraph_format.space_before = Pt(12)
            p.paragraph_format.space_after = Pt(18)
        
        # Header 2 / 3
        elif stripped.startswith("## ") or stripped.startswith("### "):
            header_text = stripped.split(" ", 1)[1]
            p = doc.add_paragraph()
            run = p.add_run(header_text)
            run.font.name = "Times New Roman"
            run.font.size = Pt(13)
            run.bold = True
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(8)
            
        # Bullet list
        elif stripped.startswith("- ") or stripped.startswith("* "):
            p = doc.add_paragraph(style="List Bullet")
            parse_markdown_formatting(p, stripped[2:])
            p.paragraph_format.space_after = Pt(4)

        # Numbered list
        elif len(stripped) > 2 and stripped[0].isdigit() and stripped[1] == "." and stripped[2] == " ":
            p = doc.add_paragraph()
            # Indent number lists manually for cleaner Word formatting
            p.paragraph_format.left_indent = Inches(0.25)
            p.paragraph_format.space_after = Pt(6)
            parse_markdown_formatting(p, stripped)

        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(8)
            p.paragraph_format.line_spacing = 1.15
            parse_markdown_formatting(p, stripped)

    # Save to memory stream
    file_stream = io.BytesIO()
    doc.save(file_stream)
    file_stream.seek(0)
    return file_stream

def parse_markdown_formatting(paragraph, text: str):
    """
    Helper to parse bold text **bold** in markdown and add appropriate runs to docx paragraph.
    """
    parts = text.split("**")
    is_bold = False
    
    for part in parts:
        run = paragraph.add_run(part)
        run.font.name = "Times New Roman"
        run.font.size = Pt(11)
        if is_bold:
            run.bold = True
        is_bold = not is_bold
