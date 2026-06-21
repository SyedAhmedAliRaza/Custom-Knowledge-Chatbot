"""
Document Loader Module
Handles converting uploaded files (Excel, CSV, TXT, MD, PDF, DOCX) into LangChain Document objects.
"""

import pandas as pd
from io import BytesIO
from langchain_core.documents import Document


def load_excel(file) -> list[Document]:
    """
    Load an Excel file and convert each row into a LangChain Document.
    
    Each row becomes a separate document with all column values concatenated.
    Metadata includes the sheet name, row index, and source filename.
    
    Args:
        file: An uploaded file object (.xlsx or .xls)
    
    Returns:
        List of Document objects
    """
    documents = []
    filename = file.name

    try:
        # Read all sheets from the Excel file
        excel_data = pd.read_excel(BytesIO(file.read()), sheet_name=None, engine="openpyxl")

        for sheet_name, df in excel_data.items():
            # Drop completely empty rows
            df = df.dropna(how="all")

            for row_idx, row in df.iterrows():
                # Build text content from all columns
                row_parts = []
                for col_name, value in row.items():
                    if pd.notna(value):
                        row_parts.append(f"{col_name}: {value}")

                if row_parts:
                    content = "\n".join(row_parts)
                    doc = Document(
                        page_content=content,
                        metadata={
                            "source": filename,
                            "sheet": sheet_name,
                            "row": int(row_idx),
                            "type": "excel",
                        },
                    )
                    documents.append(doc)

    except Exception as e:
        raise ValueError(f"Error processing Excel file '{filename}': {str(e)}")

    return documents


def load_csv(file) -> list[Document]:
    """
    Load a CSV file and convert each row into a LangChain Document.
    
    Each row becomes a separate document with all column values concatenated.
    Metadata includes the row index and source filename.
    
    Args:
        file: An uploaded file object (.csv)
    
    Returns:
        List of Document objects
    """
    documents = []
    filename = file.name

    try:
        # Read CSV from BytesIO. Try UTF-8 first, fallback to Latin-1
        try:
            df = pd.read_csv(BytesIO(file.read()))
        except UnicodeDecodeError:
            file.seek(0)
            df = pd.read_csv(BytesIO(file.read()), encoding="latin-1")

        df = df.dropna(how="all")

        for row_idx, row in df.iterrows():
            row_parts = []
            for col_name, value in row.items():
                if pd.notna(value):
                    row_parts.append(f"{col_name}: {value}")

            if row_parts:
                content = "\n".join(row_parts)
                doc = Document(
                    page_content=content,
                    metadata={
                        "source": filename,
                        "row": int(row_idx),
                        "type": "csv",
                    },
                )
                documents.append(doc)

    except Exception as e:
        raise ValueError(f"Error processing CSV file '{filename}': {str(e)}")

    return documents


def load_text(file) -> list[Document]:
    """
    Load a text file (.txt or .md) into a LangChain Document.
    
    The entire file content becomes a single Document.
    
    Args:
        file: An uploaded file object (.txt or .md)
    
    Returns:
        List containing a single Document object
    """
    filename = file.name

    try:
        content = file.read().decode("utf-8")
    except UnicodeDecodeError:
        file.seek(0)
        content = file.read().decode("latin-1")

    if not content.strip():
        return []

    doc = Document(
        page_content=content,
        metadata={
            "source": filename,
            "type": "text",
        },
    )
    return [doc]


def load_pdf(file) -> list[Document]:
    """
    Load a PDF file (.pdf) into a LangChain Document.
    
    Extracts text from all pages and merges them into a single Document.
    
    Args:
        file: An uploaded file object (.pdf)
    
    Returns:
        List containing a single Document object
    """
    filename = file.name
    try:
        # pyrefly: ignore [missing-import]
        from pypdf import PdfReader
        reader = PdfReader(BytesIO(file.read()))
        text_parts = []
        for page in reader.pages:
            text = page.extract_text()
            if text and text.strip():
                text_parts.append(text)
        
        content = "\n\n".join(text_parts)
        if not content.strip():
            return []

        doc = Document(
            page_content=content,
            metadata={
                "source": filename,
                "type": "pdf",
            },
        )
        return [doc]
    except Exception as e:
        raise ValueError(f"Error processing PDF file '{filename}': {str(e)}")


def load_docx(file) -> list[Document]:
    """
    Load a Word file (.docx) into a LangChain Document.
    
    Extracts paragraphs and merges them into a single Document.
    
    Args:
        file: An uploaded file object (.docx)
    
    Returns:
        List containing a single Document object
    """
    filename = file.name
    try:
        # pyrefly: ignore [missing-import]
        from docx import Document as DocxDocument
        docx_file = DocxDocument(BytesIO(file.read()))
        text_parts = []
        for paragraph in docx_file.paragraphs:
            if paragraph.text and paragraph.text.strip():
                text_parts.append(paragraph.text)
        
        content = "\n\n".join(text_parts)
        if not content.strip():
            return []

        doc = Document(
            page_content=content,
            metadata={
                "source": filename,
                "type": "docx",
            },
        )
        return [doc]
    except Exception as e:
        raise ValueError(f"Error processing Word file '{filename}': {str(e)}")


def process_uploaded_files(files) -> list[Document]:
    """
    Process a list of uploaded files and convert them into LangChain Documents.
    
    Dispatches to the correct loader based on file extension.
    
    Args:
        files: List of uploaded file objects
    
    Returns:
        Flat list of all Document objects from all files
    """
    all_documents = []
    supported_excel = {".xlsx", ".xls"}
    supported_csv = {".csv"}
    supported_text = {".txt", ".md"}
    supported_pdf = {".pdf"}
    supported_docx = {".docx"}

    for file in files:
        # Reset file pointer in case it was read before
        file.seek(0)

        filename = file.name.lower()

        if any(filename.endswith(ext) for ext in supported_excel):
            docs = load_excel(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_csv):
            docs = load_csv(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_text):
            docs = load_text(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_pdf):
            docs = load_pdf(file)
            all_documents.extend(docs)

        elif any(filename.endswith(ext) for ext in supported_docx):
            docs = load_docx(file)
            all_documents.extend(docs)

        else:
            raise ValueError(
                f"Unsupported file type: {file.name}. "
                f"Supported formats: {supported_excel | supported_csv | supported_text | supported_pdf | supported_docx}"
            )

    return all_documents
